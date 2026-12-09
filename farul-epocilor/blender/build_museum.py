"""
Muzeul Epocilor — trei exponate noi pentru Farul Epocilor (v1.1)
Autor: Laura Andreea

Rulează headless:  python3 build_museum.py [cabana|ceainaria|neon]   (fără argument: toate)
Fiecare exponat urmează același pipeline din blender-skills ca farul:
  blender-director (brief) -> environment/prop/vegetation (modelare) -> geometry-nodes (scatter)
  -> lod-pipeline (LOD0/LOD1) -> texture-workflow (AO în vertex colors) -> export-pipeline (GLB)
Skill-uri de stil:
  cabana     : psx-horror-style, horror-style, folk-horror-style, lighting (horror-lighting-setups)
  ceainaria  : cozy-wholesome-mood, stylized-style, vegetation-artist
  neon       : neon-retrofuturism, sci-fi-punk-worlds, hard-surface
Convenții: SM_, MAT_, COL_, GN_, PIV_ (PIV_SpinX/Y = se rotește în web, PIV_Light = lumina punctuală).
"""
import bpy, bmesh, math, json, os, random, sys, time
from mathutils import Vector, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from detail_pass import detail_pass

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets")
os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ helpers
def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

MATS = {}
def M(name, hexc, rough=0.8, metal=0.0, emit=None, strength=0.0):
    key = name
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new("MAT_" + name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*srgb(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = strength
    MATS[key] = m
    return m

class Builder:
    """Colectează primitive bmesh cu materiale, apoi creează un obiect."""
    def __init__(self):
        self.bm = bmesh.new(); self.mats = []
    def mi(self, mat):
        if mat not in self.mats: self.mats.append(mat)
        return self.mats.index(mat)
    def _paint(self, verts, mat):
        i = self.mi(mat)
        for v in verts:
            for f in v.link_faces: f.material_index = i
    def cone(self, r1, r2, depth, seg, at, mat, rot=None, caps=True):
        m = Matrix.Translation(at) @ (rot or Matrix()) @ Matrix.Translation((0, 0, depth / 2))
        res = bmesh.ops.create_cone(self.bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth, matrix=m)
        self._paint(res["verts"], mat); return res["verts"]
    def box(self, size, center, mat, rz=0.0, rot=None):
        m = Matrix.Translation(center) @ (rot or Matrix.Rotation(rz, 4, "Z")) @ Matrix.Diagonal((*size, 1))
        res = bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        self._paint(res["verts"], mat); return res["verts"]
    def ico(self, r, center, mat, sub=2, scale=(1, 1, 1), jitter=0.0, seed=0.0):
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r)
        for v in res["verts"]:
            p = v.co.copy()
            if jitter: p *= 1 + jitter * noise.noise(p * 2.1 + Vector((seed, seed * 1.7, 0)))
            v.co = Vector((p.x * scale[0], p.y * scale[1], p.z * scale[2])) + Vector(center)
        self._paint(res["verts"], mat); return res["verts"]
    def poly(self, pts, mat, thick=0.0):
        vs = [self.bm.verts.new(p) for p in pts]
        f = self.bm.faces.new(vs); f.material_index = self.mi(mat)
        if thick:
            r = bmesh.ops.extrude_face_region(self.bm, geom=[f])
            nv = [e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)]
            bmesh.ops.translate(self.bm, verts=nv, vec=f.normal * thick)
        return vs
    def obj(self, name, coll, parent=None, smooth=False):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(name); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(m)
        if smooth:
            for p in me.polygons: p.use_smooth = True
        o = bpy.data.objects.new(name, me); coll.objects.link(o)
        if parent: o.parent = parent
        return o

def empty(name, loc, coll, parent=None, rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.location = loc; e.rotation_euler = rot
    coll.objects.link(e)
    if parent: e.parent = parent
    return e

def n2(x, y, s=0.0, f=1.0):
    return noise.noise(Vector((x * f + s, y * f - s, s * 0.37)))

def plinth_and_ground(coll, root, lod, ground_mats, height_fn, R=5.6, sea=None):
    seg = 96 if lod == 0 else 24
    b = Builder()
    b.cone(R + 0.15, R + 0.05, 0.95, seg, (0, 0, -1.0), M("Wood_Plinth", "#3b2618", 0.5))
    b.cone(R + 0.22, R + 0.22, 0.08, seg, (0, 0, -0.16), M("Brass_Rim", "#c9a14a", 0.3, 1.0), caps=False)
    b.obj(f"SM_Env_Plinth_LOD{lod}", coll, root, smooth=(lod == 0))
    rings, sg = (46, 168) if lod == 0 else (7, 24)
    b = Builder(); bm = b.bm
    c = bm.verts.new((0, 0, height_fn(0, 0)))
    grid = []
    for i in range(1, rings + 1):
        row = []
        for j in range(sg):
            th = j / sg * math.tau; r = R * i / rings
            x, y = r * math.cos(th), r * math.sin(th)
            row.append(bm.verts.new((x, y, height_fn(x, y))))
        grid.append(row)
    rim = [bm.verts.new((R * math.cos(j / sg * math.tau), R * math.sin(j / sg * math.tau), -0.12)) for j in range(sg)]
    grid.append(rim)
    gm = ground_mats
    for j in range(sg):
        f = bm.faces.new((c, grid[0][j], grid[0][(j + 1) % sg])); f.material_index = b.mi(gm[0](0, 0))
    for i in range(len(grid) - 1):
        for j in range(sg):
            a, bb, cc, d = grid[i][j], grid[i][(j + 1) % sg], grid[i + 1][(j + 1) % sg], grid[i + 1][j]
            f = bm.faces.new((a, bb, cc, d))
            mx = (a.co + cc.co) / 2
            f.material_index = b.mi(gm[1] if i == len(grid) - 2 else gm[0](mx.x, mx.y))
    return b.obj(f"SM_Env_Ground_LOD{lod}", coll, root, smooth=(lod == 0))

def box_uv(o, scale=0.6):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    uv = bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            l[uv].uv = (p.y * scale, p.z * scale) if ax == 0 else (p.x * scale, p.z * scale) if ax == 1 else (p.x * scale, p.y * scale)
    bm.to_mesh(me); bm.free()

def gn_scatter(name, surface_bm, inst_coll, coll, root, seed, dist_min, density, smin, smax):
    me = bpy.data.meshes.new(name); surface_bm.to_mesh(me); surface_bm.free()
    o = bpy.data.objects.new(name, me); coll.objects.link(o); o.parent = root
    ng = bpy.data.node_groups.new(f"GN_Scatter_{name}", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi, go = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    d = N.new("GeometryNodeDistributePointsOnFaces"); d.distribute_method = "POISSON"
    d.inputs["Distance Min"].default_value = dist_min; d.inputs["Density Max"].default_value = density
    d.inputs["Seed"].default_value = seed
    ci = N.new("GeometryNodeCollectionInfo"); ci.transform_space = "ORIGINAL"
    ci.inputs["Separate Children"].default_value = True; ci.inputs["Reset Children"].default_value = True
    ci.inputs["Collection"].default_value = inst_coll
    ip = N.new("GeometryNodeInstanceOnPoints"); ip.inputs["Pick Instance"].default_value = True
    rv = N.new("FunctionNodeRandomValue"); rv.data_type = "FLOAT_VECTOR"
    for s in rv.inputs:
        if s.name == "Max" and s.type == "VECTOR": s.default_value = (0, 0, math.tau)
        if s.name == "Min" and s.type == "VECTOR": s.default_value = (0, 0, 0)
    sv = N.new("FunctionNodeRandomValue"); sv.data_type = "FLOAT"
    for s in sv.inputs:
        if s.name == "Min" and s.type == "VALUE": s.default_value = smin
        if s.name == "Max" and s.type == "VALUE": s.default_value = smax
    rl = N.new("GeometryNodeRealizeInstances")
    out = lambda n, t: next(x for x in n.outputs if x.type == t and x.enabled)
    L.new(gi.outputs["Geometry"], d.inputs["Mesh"]); L.new(d.outputs["Points"], ip.inputs["Points"])
    L.new(ci.outputs[0], ip.inputs["Instance"]); L.new(out(rv, "VECTOR"), ip.inputs["Rotation"])
    L.new(out(sv, "VALUE"), ip.inputs["Scale"]); L.new(ip.outputs["Instances"], rl.inputs[0])
    L.new(rl.outputs[0], go.inputs["Geometry"])
    o.modifiers.new("GN", "NODES").node_group = ng
    return o

def surface(height_fn, test, ext=5.0, N=40, dz=-0.04):
    bm = bmesh.new(); vs = {}
    for i in range(N + 1):
        for j in range(N + 1):
            x, y = -ext + 2 * ext * i / N, -ext + 2 * ext * j / N
            vs[i, j] = bm.verts.new((x, y, height_fn(x, y) + dz))
    for i in range(N):
        for j in range(N):
            cx = (vs[i, j].co.x + vs[i + 1, j + 1].co.x) / 2; cy = (vs[i, j].co.y + vs[i + 1, j + 1].co.y) / 2
            if test(cx, cy): bm.faces.new((vs[i, j], vs[i + 1, j], vs[i + 1, j + 1], vs[i, j + 1]))
    for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
    return bm

def inst_collection(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c

# ------------------------------------------------------------------ exponat 1: cabana (PS1 horror)
def cabana(lod, coll, root):
    s0 = lod == 0
    H = lambda x, y: 0.05 + 0.16 * n2(x, y, 2.2, 0.5) + 0.05 * n2(x, y, 5.1, 1.6) + 0.25 * math.exp(-((x - 2.6) ** 2 + (y - 2.2) ** 2) / 2.5)
    moss, mud = M("Moss_Dark", "#3d4a2c", 0.95), M("Mud", "#4a3a2a", 1.0)
    plinth_and_ground(coll, root, lod, [lambda x, y: mud if (abs(y + 0.4 * x + 0.6) < 0.45 and x < 0.6) or n2(x, y, 7, 1.2) > 0.3 else moss, M("Soil_Cut", "#2b2219", 1.0)], H)
    log, logd, roof = M("Log_Old", "#5a4636", 0.9), M("Log_Dark", "#3a2c22", 0.9), M("Roof_Moss", "#46523a", 0.95)
    win = M("Window_Candle", "#ffb35a", 0.3, 0, "#ff9a3c", 2.2)
    cx, cy, rz = -0.6, 0.5, math.radians(-14)
    T = Matrix.Translation((cx, cy, H(cx, cy) - 0.05)) @ Matrix.Rotation(rz, 4, "Z")
    b = Builder(); W, D, Hh = 2.2, 1.6, 1.15
    if s0:
        for k in range(8):  # bârne orizontale (log cabin)
            z = 0.08 + k * Hh / 8
            for sx in (-1, 1):
                b.cone(0.075, 0.075, W + 0.25, 10, (0, sx * D / 2, z), log if k % 2 else logd, rot=Matrix.Translation((-(W + 0.25) / 2, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Translation((0, 0, 0)))
                b.cone(0.075, 0.075, D + 0.25, 10, (sx * W / 2, 0, z + 0.07), logd if k % 2 else log, rot=Matrix.Translation((0, -(D + 0.25) / 2, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "X"))
        b.box((W - 0.1, D - 0.1, Hh), (0, 0, Hh / 2 + 0.05), logd)
    else:
        b.box((W, D, Hh), (0, 0, Hh / 2 + 0.05), log)
    rh, ov = 0.85, 0.2
    for sy in (-1, 1):  # acoperiș lăsat (folk horror: lemn vechi, ușor strâmb)
        b.box((W + ov * 2, (D / 2 + ov) * 1.17, 0.08), (0.04, sy * (D / 4 + ov / 2), Hh + rh / 2 + 0.02), roof,
              rot=Matrix.Rotation(sy * math.atan2(rh, D / 2 + ov) * -1 + sy * 0.02, 4, "X") if True else None)
    for sx in (-1, 1):
        b.poly([(sx * W / 2, -D / 2, Hh + 0.05), (sx * W / 2, D / 2, Hh + 0.05), (sx * W / 2, 0, Hh + rh)], logd)
    b.box((0.36, 0.06, 0.7), (-0.4, -D / 2 - 0.04, 0.42), logd, rz=0.25)       # ușă întredeschisă
    b.box((0.32, 0.05, 0.28), (0.45, -D / 2 - 0.04, 0.62), win)                # fereastră cu lumânare
    b.box((0.05, 0.3, 0.26), (W / 2 + 0.04, 0.1, 0.6), win)
    b.box((W + 0.4, 0.7, 0.07), (0, -D / 2 - 0.38, 0.12), log)                  # prispă
    for px in (-1.1, 0, 1.1):
        b.box((0.08, 0.08, 0.95), (px, -D / 2 - 0.68, 0.55), logd)
    b.box((W + 0.5, 0.75, 0.06), (0, -D / 2 - 0.36, 1.05), roof, rot=Matrix.Rotation(-0.25, 4, "X"))
    b.box((0.28, 0.28, 0.9), (0.65, 0.35, Hh + 0.6), M("Stone_Chimney", "#6b665e", 0.95))
    bmesh.ops.transform(b.bm, matrix=T, verts=b.bm.verts)
    b.obj(f"SM_Prop_Cabin_LOD{lod}", coll, root)
    # felinar pe stâlp + lumină
    lx, ly = 0.9, -1.6
    b = Builder()
    b.box((0.08, 0.08, 1.6), (lx, ly, H(lx, ly) + 0.75), logd)
    b.box((0.4, 0.06, 0.06), (lx + 0.16, ly, H(lx, ly) + 1.5), logd)
    b.cone(0.1, 0.08, 0.2, 8 if s0 else 4, (lx + 0.32, ly, H(lx, ly) + 1.18), M("Lantern_Flame", "#ffd08a", 0.2, 0, "#ff8a2a", 5.0))
    b.cone(0.13, 0.0, 0.1, 8 if s0 else 4, (lx + 0.32, ly, H(lx, ly) + 1.38), M("Iron_Rust", "#4a3328", 0.7, 0.6))
    b.obj(f"SM_Prop_Lantern_LOD{lod}", coll, root)
    empty(f"PIV_Light_Lantern_LOD{lod}", (lx + 0.32, ly, H(lx, ly) + 1.28), coll, root)
    # fântână
    wx, wy = 2.2, -0.7
    b = Builder(); st = M("Stone_Well", "#77736a", 0.95)
    b.cone(0.42, 0.42, 0.45, 16 if s0 else 6, (wx, wy, H(wx, wy) - 0.05), st)
    b.cone(0.33, 0.33, 0.06, 16 if s0 else 6, (wx, wy, H(wx, wy) + 0.36), M("Water_Black", "#05080a", 0.05))
    for sx in (-1, 1): b.box((0.06, 0.06, 0.9), (wx + sx * 0.38, wy, H(wx, wy) + 0.75), logd)
    b.box((1.0, 0.7, 0.05), (wx, wy, H(wx, wy) + 1.2), roof, rot=Matrix.Rotation(0.0, 4, "Z"))
    b.obj(f"SM_Prop_Well_LOD{lod}", coll, root)
    # morminte + gard rupt
    b = Builder(); gs = M("Stone_Grave", "#8a877f", 0.9)
    rng = random.Random(5)
    for i in range(6):
        gx, gy = 1.6 + (i % 3) * 0.6 + rng.uniform(-0.1, 0.1), 1.3 + (i // 3) * 0.7
        b.box((0.32, 0.09, 0.45 + rng.uniform(0, 0.15)), (gx, gy, H(gx, gy) + 0.18), gs, rot=Matrix.Rotation(rng.uniform(-0.25, 0.25), 4, "Y") @ Matrix.Rotation(rng.uniform(-0.3, 0.3), 4, "Z"))
    for k in range(10):
        th = math.radians(200 + k * 11); r = 4.6
        x, y = r * math.cos(th), r * math.sin(th)
        if k in (3, 7): continue
        b.box((0.07, 0.07, 0.6 + rng.uniform(-0.15, 0.1)), (x, y, H(x, y) + 0.25), logd, rot=Matrix.Rotation(rng.uniform(-0.2, 0.2), 4, "X"))
    b.obj(f"SM_Prop_Graves_Fence_LOD{lod}", coll, root)
    # copaci uscați (instanțe GN)
    ic = inst_collection(f"COL_DeadTrees_LOD{lod}")
    for v in range(2):
        tb = Builder(); bark = M("Bark_Dead", "#2e2620", 0.95)
        r = random.Random(11 + v)
        def branch(p, d, l, rad, depth):
            end = p + d * l
            rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
            tb.cone(rad, rad * 0.6, l, 6 if s0 else 4, p, bark, rot=rot)
            if depth == 0: return
            for k in range(2 if not s0 else 3):
                nd = (d + Vector((r.uniform(-.9, .9), r.uniform(-.9, .9), r.uniform(-.1, .5)))).normalized()
                branch(end, nd, l * 0.62, rad * 0.6, depth - 1)
        branch(Vector((0, 0, -0.1)), Vector((0, 0, 1)), 1.3 + v * 0.3, 0.09, 3 if s0 else 2)
        to = tb.obj(f"SM_Veg_DeadTree_{v}_LOD{lod}", ic)
    test = lambda x, y: math.hypot(x, y) < 5.0 and (x - y) < 2.2 and math.hypot(x - cx, y - cy) > 2.0 and math.hypot(x - 2.0, y - 0.3) > 1.6 and not (abs(y + 0.4 * x + 0.6) < 0.7 and x < 1.2)
    gn_scatter(f"SM_Veg_DeadForest_LOD{lod}", surface(H, test, N=34), ic, coll, root, 4, 1.35, 0.35, 0.7, 1.15)
    bpy.context.scene.collection.children.unlink(ic)
    # roci
    b = Builder(); rk = M("Rock_Wet", "#55534c", 0.6)
    for i in range(9):
        th = r_ = random.Random(i).uniform(0, math.tau); rr = random.Random(i + 50).uniform(1.0, 5.0)
        x, y = rr * math.cos(th), rr * math.sin(th)
        s = random.Random(i + 9).uniform(0.12, 0.3)
        b.ico(1, (x, y, H(x, y)), rk, sub=2 if s0 else 1, scale=(s * 1.3, s, s * 0.7), jitter=0.3, seed=i)
    b.obj(f"SM_Env_Rocks_LOD{lod}", coll, root, smooth=s0)

# ------------------------------------------------------------------ exponat 2: ceainăria (cozy)
def ceainaria(lod, coll, root):
    s0 = lod == 0
    PX, PY = 1.7, -1.5
    def H(x, y):
        h = 0.15 + 0.1 * n2(x, y, 1.1, 0.6) + 0.55 * math.exp(-((x + 1.0) ** 2 + (y - 1.2) ** 2) / 4.0)
        d = math.hypot(x - PX, y - PY)
        return h - 0.32 * max(0, 1 - d / 1.25) ** 0.6
    grass, grass2, path = M("Grass_Soft", "#8cbf5a", 0.9), M("Grass_Mint", "#a6cf6e", 0.9), M("Path_Sand", "#e2c894", 0.95)
    plinth_and_ground(coll, root, lod, [lambda x, y: path if abs(y - (x * 0.55 - 0.2)) < 0.28 and x < 1.0 and x > -2.6 else (grass2 if n2(x, y, 3, 1.4) > 0.25 else grass), M("Soil_Warm", "#6e4e33", 1.0)], H)
    b = Builder()
    b.cone(1.15, 1.15, 0.02, 32 if s0 else 10, (PX, PY, -0.02), M("Pond_Water", "#5fb3c9", 0.08))
    b.obj(f"SM_Env_Pond_LOD{lod}", coll, root)
    # casa de ceai
    cx, cy = -1.0, 1.2
    z0 = H(cx, cy) - 0.06
    T = Matrix.Translation((cx, cy, z0)) @ Matrix.Rotation(math.radians(-20), 4, "Z")
    b = Builder(); wall, roof, wood = M("Wall_Cream", "#f4e6cc", 0.85), M("Roof_Terracotta", "#c8664a", 0.75), M("Wood_Honey", "#a86d3c", 0.8)
    win = M("Window_Honey", "#ffd890", 0.2, 0, "#ffbe5c", 2.0)
    seg = 24 if s0 else 8
    b.cone(1.0, 1.0, 1.0, seg, (0, 0, 0), wall)                  # turn rotund
    b.cone(1.25, 0.0, 0.95, seg, (0, 0, 1.0), roof)              # acoperiș conic
    b.cone(0.08, 0.08, 0.3, 6, (0, 0, 1.9), wood)
    b.box((0.36, 0.05, 0.6), (0, -1.0, 0.3), wood)               # ușă
    for a in (-0.9, 0.9, 2.3):
        b.cone(0.16, 0.16, 0.05, 12 if s0 else 6, (math.sin(a) * 1.0, -math.cos(a) * 1.0, 0.62), win, rot=Matrix.Rotation(-a, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "X"))
    b.box((1.2, 0.5, 0.06), (0, -1.25, 0.03), wood)              # terasă
    for sx in (-1, 1): b.box((0.07, 0.07, 0.7), (sx * 0.55, -1.42, 0.38), wood)
    b.box((1.3, 0.55, 0.05), (0, -1.3, 0.75), roof, rot=Matrix.Rotation(-0.3, 4, "X"))
    bmesh.ops.transform(b.bm, matrix=T, verts=b.bm.verts)
    b.obj(f"SM_Prop_TeaHouse_LOD{lod}", coll, root)
    lp = T @ Vector((0.0, -1.35, 0.62))
    empty(f"PIV_Light_Porch_LOD{lod}", lp, coll, root)
    b = Builder(); b.ico(0.07, lp, M("Lamp_Paper", "#ffe0a8", 0.4, 0, "#ffb85c", 4.0), sub=1)
    b.obj(f"SM_Prop_PorchLamp_LOD{lod}", coll, root)
    # moară de vânt mică (palele se rotesc în web: PIV_SpinX)
    mx, my = 2.6, 1.8; mz = H(mx, my) - 0.05
    b = Builder()
    b.cone(0.45, 0.28, 1.5, seg, (mx, my, mz), wall)
    b.cone(0.36, 0.0, 0.45, seg, (mx, my, mz + 1.5), roof)
    b.box((0.2, 0.04, 0.35), (mx, my - 0.42, mz + 0.18), wood)
    b.obj(f"SM_Prop_Windmill_LOD{lod}", coll, root)
    hub = empty(f"PIV_SpinX_Blades_LOD{lod}", (mx, my - 0.42, mz + 1.35), coll, root, rot=(0, 0, math.radians(90)))
    b = Builder(); sail = M("Sail_Linen", "#fbf3e2", 0.9)
    b.cone(0.07, 0.07, 0.12, 8, (-0.06, 0, 0), wood, rot=Matrix.Rotation(math.pi / 2, 4, "Y"))
    for k in range(4):
        R = Matrix.Rotation(k * math.pi / 2, 4, "X")
        bl = b.box((0.03, 0.12, 0.85), (0.03, 0, 0.5), sail)
        bmesh.ops.transform(b.bm, matrix=R, verts=bl)
    b.obj(f"SM_Prop_Blades_LOD{lod}", coll, hub)
    # pod arcuit peste iaz
    b = Builder()
    n = 9 if s0 else 5
    for k in range(n):
        t = k / (n - 1); x = PX - 1.25 + 2.5 * t; z = 0.12 + 0.28 * math.sin(math.pi * t)
        b.box((2.6 / n, 0.5, 0.05), (x, PY + 0.1, z), wood, rot=Matrix.Rotation(-math.cos(math.pi * t) * 0.35, 4, "Y"))
    for k in range(n):
        t = k / (n - 1)
        for sy in (-1, 1):
            b.box((0.04, 0.04, 0.22), (PX - 1.25 + 2.5 * t, PY + 0.1 + sy * 0.24, 0.24 + 0.28 * math.sin(math.pi * t)), M("Wood_Red", "#b5463a", 0.7))
    b.obj(f"SM_Prop_Bridge_LOD{lod}", coll, root)
    # copaci rotunzi + flori (GN)
    ic = inst_collection(f"COL_CozyTrees_LOD{lod}")
    for v, col in enumerate(("#5aa354", "#e7a6b7", "#7cbb59")):
        tb = Builder()
        tb.cone(0.06, 0.05, 0.5, 6 if s0 else 4, (0, 0, -0.05), M("Bark_Warm", "#7a5236", 0.9))
        tb.ico(0.36, (0, 0, 0.62), M(f"Leaf_{v}", col, 0.85), sub=2 if s0 else 1, scale=(1, 1, 0.9), jitter=0.12, seed=v)
        if s0: tb.ico(0.22, (0.18, 0.08, 0.82), M(f"Leaf_{v}", col, 0.85), sub=1, jitter=0.1, seed=v + 3)
        tb.obj(f"SM_Veg_CozyTree_{v}_LOD{lod}", ic)
    test = lambda x, y: 1.6 < math.hypot(x, y) < 5.0 and math.hypot(x - PX, y - PY) > 1.6 and math.hypot(x - cx, y - cy) > 1.9 and math.hypot(x - mx, y - my) > 0.9 and not (abs(y - (x * 0.55 - 0.2)) < 0.6)
    gn_scatter(f"SM_Veg_Grove_LOD{lod}", surface(H, test, N=34), ic, coll, root, 7, 0.95, 0.5, 0.75, 1.25)
    bpy.context.scene.collection.children.unlink(ic)
    fc = inst_collection(f"COL_Flowers_LOD{lod}")
    for v, col in enumerate(("#ff8fab", "#ffd166", "#ffffff", "#b39ddb")):
        fb = Builder()
        fb.cone(0.008, 0.008, 0.12, 4, (0, 0, -0.02), M("Stem", "#4f8a3c", 0.9))
        fb.ico(0.04, (0, 0, 0.11), M(f"Petal_{v}", col, 0.7), sub=1, scale=(1, 1, 0.6))
        fb.obj(f"SM_Veg_Flower_{v}_LOD{lod}", fc)
    ftest = lambda x, y: math.hypot(x, y) < 4.9 and abs(y - (x * 0.55 - 0.2)) > 0.32 and abs(y - (x * 0.55 - 0.2)) < 1.4 and math.hypot(x - PX, y - PY) > 1.25 and math.hypot(x - cx, y - cy) > 1.25
    gn_scatter(f"SM_Veg_Flowers_LOD{lod}", surface(H, ftest, N=40, dz=-0.01), fc, coll, root, 3, 0.22 if s0 else 0.4, 12, 0.8, 1.3)
    bpy.context.scene.collection.children.unlink(fc)
    # felinare pe sfoară
    b = Builder(); lanterns = M("Lantern_String", "#ffcf7d", 0.4, 0, "#ffa94d", 3.0)
    for k in range(7):
        t = k / 6; x = -0.2 + t * 2.2; y = -0.3 - t * 0.6
        b.ico(0.06, (x, y, 1.15 - 0.2 * math.sin(math.pi * t)), lanterns, sub=1)
    b.obj(f"SM_Prop_StringLights_LOD{lod}", coll, root)

# ------------------------------------------------------------------ exponat 3: neon (retrofuturism)
def neon(lod, coll, root):
    s0 = lod == 0
    H = lambda x, y: 0.02
    asph, plaza = M("Asphalt", "#20212b", 0.6, 0.2), M("Plaza_Tile", "#3a3d52", 0.4, 0.3)
    plinth_and_ground(coll, root, lod, [lambda x, y: plaza if math.hypot(x, y) < 1.5 else asph, M("Steel_Base", "#15161d", 0.4, 0.8)], H)
    cyan = M("Neon_Cyan", "#5ad1ff", 0.3, 0, "#3fd2ff", 6.0)
    pink = M("Neon_Pink", "#ff4fb3", 0.3, 0, "#ff3fa8", 6.0)
    amber = M("Neon_Amber", "#ffb347", 0.3, 0, "#ff9f2a", 5.0)
    glass = M("Tower_Glass", "#1d2a4a", 0.15, 0.7)
    steel = M("Steel_Panel", "#5a6175", 0.35, 0.85)
    b = Builder()
    for sgn in (-1, 1):  # benzi de drum luminoase
        b.box((10.4, 0.04, 0.012), (0, sgn * 0.6 + 0.0, 0.035), cyan)
        b.box((0.04, 10.4, 0.012), (sgn * 0.6, 0, 0.035), pink)
    b.cone(1.45, 1.45, 0.012, 48 if s0 else 12, (0, 0, 0.03), amber, caps=False) if s0 else None
    b.obj(f"SM_Env_RoadLines_LOD{lod}", coll, root)
    rng = random.Random(9)
    b = Builder()
    for i in range(16):
        qx, qy = rng.choice((-1, 1)), rng.choice((-1, 1))
        x = qx * rng.uniform(1.3, 4.0); y = qy * rng.uniform(1.3, 4.0)
        if math.hypot(x, y) > 4.6 or math.hypot(x, y) < 1.9: continue
        w, d = rng.uniform(0.55, 1.0), rng.uniform(0.55, 1.0); h = rng.uniform(1.2, 4.2)
        b.box((w, d, h), (x, y, h / 2), glass)
        b.box((w * 1.04, d * 1.04, 0.08), (x, y, h + 0.04), steel)
        strips = int(h / 0.45) if s0 else int(h / 0.9)
        nm = rng.choice((cyan, pink, amber))
        for k in range(strips):
            z = 0.35 + k * (h - 0.4) / max(1, strips)
            b.box((w * 1.01, d * 1.01, 0.035), (x, y, z), nm)
        if s0 and rng.random() < 0.6:
            b.cone(0.02, 0.005, 0.7, 4, (x + w * 0.3, y, h + 0.08), steel)
            b.ico(0.04, (x + w * 0.3, y, h + 0.8), pink, sub=1)
        if rng.random() < 0.5:  # panou-reclamă
            b.box((0.05, d * 0.7, h * 0.25), (x + qx * (w / 2 + 0.06), y, h * 0.62), rng.choice((pink, cyan)))
    b.obj(f"SM_Prop_Towers_LOD{lod}", coll, root)
    # hologramă centrală
    b = Builder()
    b.cone(0.5, 0.42, 0.25, 24 if s0 else 8, (0, 0, 0.02), steel)
    b.cone(0.35, 0.05, 1.4, 24 if s0 else 8, (0, 0, 0.27), M("Holo_Beam", "#7fe8ff", 1.0, 0, "#5ad1ff", 1.6))
    b.ico(0.22, (0, 0, 1.95), cyan, sub=2 if s0 else 1)
    b.obj(f"SM_Prop_Hologram_LOD{lod}", coll, root)
    empty(f"PIV_Light_Holo_LOD{lod}", (0, 0, 1.6), coll, root)
    # mașină zburătoare pe orbită (PIV_SpinY)
    piv = empty(f"PIV_SpinY_Car_LOD{lod}", (0, 0, 2.6), coll, root)
    b = Builder()
    body = b.box((0.7, 0.3, 0.16), (3.0, 0, 0), M("Car_Paint", "#e8ecf7", 0.25, 0.6))
    for v in body:
        if v.co.x > 3.2: v.co.y *= 0.6; v.co.z *= 0.7
    b.box((0.32, 0.24, 0.12), (2.95, 0, 0.13), glass)
    b.box((0.04, 0.34, 0.03), (2.66, 0, 0.0), pink)
    b.box((0.04, 0.2, 0.04), (3.35, 0, 0.0), cyan)
    b.obj(f"SM_Vehicle_HoverCar_LOD{lod}", coll, piv)
    # stâlpi de lumină
    b = Builder()
    for k in range(8):
        a = k / 8 * math.tau + 0.2; x, y = 1.25 * math.cos(a), 1.25 * math.sin(a)
        b.cone(0.03, 0.03, 0.7, 6 if s0 else 4, (x, y, 0.02), steel)
        b.ico(0.06, (x, y, 0.76), amber if k % 2 else cyan, sub=1)
    b.obj(f"SM_Prop_Lamps_LOD{lod}", coll, root)

EXHIBITS = {
    "cabana": {"fn": cabana, "skills": ["psx-horror-style", "horror-style", "folk-horror-style", "lighting", "vegetation-artist", "geometry-nodes"],
               "cam": ((12.5, -12.0, 7.4), 1.0), "tufts": ["#4a5a33", "#5c6b3a", "#6b6440"], "pebble": "#6a645a", "sun": (1.2, (0.75, 0.82, 1.0)), "world": ((0.08, 0.1, 0.14, 1), 0.6)},
    "ceainaria": {"fn": ceainaria, "skills": ["cozy-wholesome-mood", "stylized-style", "vegetation-artist", "prop-artist", "geometry-nodes"],
                  "cam": ((12.5, -12.0, 8.0), 1.0), "tufts": ["#7fb552", "#94c463", "#6aa046"], "pebble": "#cdb98f", "sun": (3.4, (1.0, 0.9, 0.75)), "world": ((0.6, 0.72, 0.85, 1), 0.9)},
    "neon": {"fn": neon, "skills": ["neon-retrofuturism", "sci-fi-punk-worlds", "hard-surface", "lighting"],
             "cam": ((12.5, -12.0, 8.6), 1.5), "pebble": "#3a3b45", "sun": (0.4, (0.6, 0.6, 1.0)), "world": ((0.03, 0.02, 0.07, 1), 0.5)},
}

def build(name):
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    scene = bpy.context.scene
    ex = EXHIBITS[name]
    for lod in (0, 1):
        coll = bpy.data.collections.new(f"COL_{name}_LOD{lod}"); scene.collection.children.link(coll)
        root = bpy.data.objects.new(f"LOD{lod}", None); coll.objects.link(root)
        ex["fn"](lod, coll, root)
        if lod == 0:
            ground = next(o for o in coll.objects if o.name.startswith("SM_Env_Ground"))
            detail_pass(coll, root, ground, tufts=ex.get("tufts"), pebble=ex.get("pebble"), seed=len(name))
    dg = bpy.context.evaluated_depsgraph_get()
    for o in list(scene.objects):
        if o.type == "MESH" and o.modifiers:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
            o.modifiers.clear(); o.data = me
    for o in scene.objects:
        if o.type == "MESH": box_uv(o)
    # AO bake
    scene.render.engine = "CYCLES"; scene.cycles.device = "CPU"; scene.cycles.samples = 24
    world = bpy.data.worlds.new("World"); scene.world = world; world.use_nodes = True
    bg = world.node_tree.nodes["Background"]; bg.inputs[0].default_value = ex["world"][0]; bg.inputs[1].default_value = ex["world"][1]
    ok = True
    for lod in (0, 1):
        meshes = [o for o in scene.objects if o.type == "MESH" and o.name.endswith(f"LOD{lod}")]
        for o in scene.objects:
            if o.type == "MESH": o.hide_render = not o.name.endswith(f"LOD{lod}")
        bpy.ops.object.select_all(action="DESELECT")
        for o in meshes:
            ca = o.data.color_attributes.new("AO", "BYTE_COLOR", "CORNER")
            o.data.color_attributes.active_color = ca
            o.data.color_attributes.render_color_index = o.data.color_attributes.active_color_index
            o.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        try:
            bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        except Exception as e:
            print("bake failed", e); ok = False
    for o in scene.objects: o.hide_render = False
    tris = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)
    st = {"skills": ex["skills"], "ao_baked": ok, "lods": {}}
    for lod in (0, 1):
        objs = [o for o in scene.objects if o.type == "MESH" and o.name.endswith(f"LOD{lod}")]
        st["lods"][f"LOD{lod}"] = {"tris": sum(tris(o) for o in objs), "objects": len(objs),
                                   "breakdown": {o.name.replace(f"_LOD{lod}", ""): tris(o) for o in objs}}
    st["ratio_lod1"] = round(st["lods"]["LOD1"]["tris"] / st["lods"]["LOD0"]["tris"], 3)
    st["materials"] = len([m for m in bpy.data.materials if m.users])
    glb = os.path.join(OUT, f"{name}.glb")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True, export_yup=True, export_vertex_color="ACTIVE",
                              export_lights=False, export_cameras=False, export_extras=False)
    st["glb_bytes"] = os.path.getsize(glb)
    # randare de referință
    for o in scene.objects:
        if o.name.endswith("LOD1"): o.hide_render = True
    sun = bpy.data.lights.new("LGT_Key", "SUN"); sun.energy = ex["sun"][0]; sun.color = ex["sun"][1]; sun.angle = math.radians(5)
    so = bpy.data.objects.new("LGT_Key", sun); scene.collection.objects.link(so)
    so.rotation_euler = (math.radians(52), math.radians(8), math.radians(35))
    for o in [o for o in scene.objects if o.name.startswith("PIV_Light") and o.name.endswith("LOD0")]:
        pl = bpy.data.lights.new("LGT_Practical", "POINT"); pl.energy = 60; pl.color = (1.0, 0.7, 0.4) if name != "neon" else (0.4, 0.8, 1.0)
        po = bpy.data.objects.new("LGT_Practical", pl); po.location = o.matrix_world.translation; scene.collection.objects.link(po)
    cd = bpy.data.cameras.new("CAM_Hero"); cd.lens = 42
    cam = bpy.data.objects.new("CAM_Hero", cd); scene.collection.objects.link(cam)
    cam.location = ex["cam"][0]
    cam.rotation_euler = (Vector((0, 0, ex["cam"][1])) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = 1200, 630
    scene.cycles.samples = int(os.environ.get("RENDER_SAMPLES", "40"))
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.file_format = "PNG"
    png = os.path.join(OUT, f"render-{name}.png"); scene.render.filepath = png
    bpy.ops.render.render(write_still=True)
    st["build_seconds"] = round(time.time() - t0, 1)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"{name}.blend"), compress=True)
    print(name, json.dumps({k: (v if k != "lods" else {l: v[l]["tris"] for l in v}) for k, v in st.items()}))
    return st

if __name__ == "__main__":
    names = sys.argv[1:] or list(EXHIBITS)
    path = os.path.join(OUT, "museum-stats.json")
    allst = json.load(open(path)) if os.path.exists(path) else {}
    for n in names:
        allst[n] = build(n)
    json.dump(allst, open(path, "w"), ensure_ascii=False, indent=2)
