"""
Farul Epocilor · Era Lighthouse — procedural diorama build
Autor: Laura Andreea

Rulează headless:  python3 build_diorama.py   (necesită `pip install bpy`)
Pipeline urmat din blender-skills (github.com/arjun988/blender-skills):
  blender-director  -> brief + bugete
  procedural-modeling / geometry-nodes -> teren, roci, scatter de pini (GN_Scatter_Pines)
  lowpoly-style + lod-pipeline -> LOD0 (detaliat) / LOD1 (low, ~40%)
  texture-workflow -> bake AO în vertex colors (Cycles)
  lighting + rendering -> render de referință Cycles
  export-pipeline -> GLB (Y-up, modificatori aplicați)
Convenții de nume: references/naming-conventions.md (SM_, MAT_, COL_, GN_, PIV_, CAM_, LGT_).
"""
import bpy, bmesh, math, json, os, random, time
from mathutils import Vector, Matrix, noise
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from detail_pass import detail_pass

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
os.makedirs(OUT, exist_ok=True)
T0 = time.time()

# ---------------------------------------------------------------- brief
BRIEF = {
    "asset": "Diorama · insulă cu far, căsuța paznicului, debarcader, barcă",
    "purpose": "Hero diorama pentru web (portofoliu)",
    "platform": "Web / WebGL2 (three.js)",
    "style": "Low-poly stilizat, citibil în 6 epoci de redare",
    "budget_tris": {"LOD0": "≤ 60 000", "LOD1": "15–30% din LOD0 (buget PS1 — treapta „silhouette” din lod-pipeline)"},
    "export": "GLB, Y-up, scale 1.0, modificatori aplicați, COLOR_0 = AO",
}

# ---------------------------------------------------------------- reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def collection(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.7, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

M = {
    "grass": mat("MAT_Grass", srgb("#6f9a4a"), 0.9),
    "grass2": mat("MAT_Grass_Dark", srgb("#4d7a3a"), 0.9),
    "rock": mat("MAT_Rock_Cliff", srgb("#8a8378"), 0.85),
    "sand": mat("MAT_Sand", srgb("#d9c49a"), 0.95),
    "sea": mat("MAT_Sea", srgb("#2f7f9e"), 0.15),
    "white": mat("MAT_Paint_White", srgb("#efe9df"), 0.6),
    "red": mat("MAT_Paint_Red", srgb("#c4423a"), 0.55),
    "iron": mat("MAT_Iron_Dark", srgb("#2c3036"), 0.45, 0.8),
    "glass": mat("MAT_Lamp_Glass", srgb("#ffe6a3"), 0.1, 0, srgb("#ffd36b"), 6.0),
    "roof": mat("MAT_Roof_Slate", srgb("#3f5163"), 0.7),
    "wall": mat("MAT_Wall_Lime", srgb("#e8dcc4"), 0.85),
    "window": mat("MAT_Window_Warm", srgb("#ffcf7a"), 0.2, 0, srgb("#ffb347"), 3.0),
    "wood": mat("MAT_Wood_Planks", srgb("#7a5536"), 0.8),
    "wood_dark": mat("MAT_Wood_Plinth", srgb("#3b2618"), 0.5),
    "brass": mat("MAT_Brass_Rim", srgb("#c9a14a"), 0.3, 1.0),
    "stone": mat("MAT_Path_Stone", srgb("#b8b2a6"), 0.9),
    "bark": mat("MAT_Bark", srgb("#5b3f2a"), 0.9),
    "pine": mat("MAT_Pine", srgb("#2f6b45"), 0.85),
    "pine2": mat("MAT_Pine_Light", srgb("#3f8452"), 0.85),
    "sail": mat("MAT_Sail", srgb("#f3eee4"), 0.9),
    "dog": mat("MAT_Kygo_Fur", srgb("#c99556"), 0.9),
    "dog_dark": mat("MAT_Kygo_Dark", srgb("#5a3a22"), 0.9),
    "cloud": mat("MAT_Cloud", srgb("#ffffff"), 1.0),
    "beam": mat("MAT_FX_Beam", srgb("#fff2c2"), 1.0, 0, srgb("#ffe7a0"), 2.0),
}

# ---------------------------------------------------------------- helpers
def new_obj(name, bm, coll, mats, smooth=False, parent=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    if parent:
        o.parent = parent
    return o

def cone(bm, r1, r2, depth, seg, z0, xy=(0, 0), mat_index=0, caps=True):
    m = Matrix.Translation((xy[0], xy[1], z0 + depth / 2))
    res = bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg,
                                radius1=r1, radius2=r2, depth=depth, matrix=m)
    for v in res["verts"]:
        for f in v.link_faces:
            f.material_index = mat_index
    return res

def box(bm, size, center, mat_index=0, rot_z=0.0):
    m = Matrix.Translation(center) @ Matrix.Rotation(rot_z, 4, "Z") @ Matrix.Diagonal((*size, 1))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    for v in res["verts"]:
        for f in v.link_faces:
            f.material_index = mat_index
    return res

def n2(x, y, s=0.0, f=1.0):
    return noise.noise(Vector((x * f + s, y * f - s, s * 0.37)))

def coast_r(theta):
    return 3.9 * (1 + 0.07 * n2(math.cos(theta), math.sin(theta), 3.1, 1.6)
                  + 0.04 * n2(math.cos(theta), math.sin(theta), 7.7, 3.5))

def height(x, y):
    r = math.hypot(x, y)
    th = math.atan2(y, x)
    R = coast_r(th)
    t = min(r / R, 1.0)
    h = 0.75 + 0.18 * n2(x, y, 1.3, 0.55) + 0.06 * n2(x, y, 4.2, 1.7)
    hill = 0.55 * math.exp(-((x + 1.6) ** 2 + (y - 1.9) ** 2) / 2.2)  # deal în spate
    h += hill
    h -= 0.25 * t ** 6
    return h

LIGHTHOUSE = Vector((1.55, 0.7))
COTTAGE = Vector((-1.15, -0.55))
DOCK_TH = math.radians(-58)

def box_uv(o, scale=0.6):
    """Proiecție box (uv-workflow, rapid) — UV-uri stabile pt. texturi afine PS1."""
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    uv = bm.loops.layers.uv.active or bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            if ax == 0: l[uv].uv = (p.y * scale, p.z * scale)
            elif ax == 1: l[uv].uv = (p.x * scale, p.z * scale)
            else: l[uv].uv = (p.x * scale, p.y * scale)
    bm.to_mesh(me); bm.free()

# ---------------------------------------------------------------- builders
def build_terrain(coll, lod, parent):
    rings, seg = (52, 180) if lod == 0 else (9, 30)
    bm = bmesh.new()
    center = bm.verts.new((0, 0, height(0, 0)))
    grid = []
    for i in range(1, rings + 1):
        row = []
        for j in range(seg):
            th = j / seg * math.tau
            R = coast_r(th)
            r = R * i / rings
            x, y = r * math.cos(th), r * math.sin(th)
            row.append(bm.verts.new((x, y, height(x, y))))
        grid.append(row)
    # cliff + plajă: inele exterioare
    beach = lambda th: max(0.0, math.cos(th - math.radians(-100)))  # plajă spre sud
    extra = [(1.03, -0.12), (1.07, -0.55), (1.10, -0.75)]
    for k, (rf, dz) in enumerate(extra):
        row = []
        for j in range(seg):
            th = j / seg * math.tau
            R = coast_r(th)
            b = beach(th)
            r = R * (rf + 0.06 * b * (k + 1))
            x, y = r * math.cos(th), r * math.sin(th)
            ztop = height(R * math.cos(th), R * math.sin(th))
            z = (ztop + dz * (1 + k * 0.3)) * (1 - b * 0.55) + (-0.25 * k) * b * 0.55
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(seg):
        f = bm.faces.new((center, grid[0][j], grid[0][(j + 1) % seg]))
        f.material_index = 0
    for i in range(len(grid) - 1):
        for j in range(seg):
            a, b_, c, d = grid[i][j], grid[i][(j + 1) % seg], grid[i + 1][(j + 1) % seg], grid[i + 1][j]
            f = bm.faces.new((a, b_, c, d))
            th = j / seg * math.tau
            if i >= rings - 1:
                f.material_index = 2 if beach(th) > 0.55 else 1
            else:
                f.material_index = 3 if n2(a.co.x, a.co.y, 9.0, 1.1) > 0.28 else 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj(f"SM_Env_Island_LOD{lod}", bm, coll,
                   [M["grass"], M["rock"], M["sand"], M["grass2"]], smooth=(lod == 0), parent=parent)

def build_plinth(coll, lod, parent):
    seg = 96 if lod == 0 else 24
    bm = bmesh.new()
    cone(bm, 6.55, 6.45, 0.95, seg, -1.0, mat_index=0)
    cone(bm, 6.62, 6.62, 0.08, seg, -0.16, mat_index=1, caps=False)
    o = new_obj(f"SM_Env_Plinth_LOD{lod}", bm, coll, [M["wood_dark"], M["brass"]], smooth=(lod == 0), parent=parent)
    bm = bmesh.new()
    rings = 10 if lod == 0 else 3
    bmesh.ops.create_circle(bm, cap_ends=True, segments=seg, radius=6.42)
    for v in bm.verts:
        v.co.z = 0.0
    if lod == 0:
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=rings, use_grid_fill=True)
    new_obj(f"SM_Env_Sea_LOD{lod}", bm, coll, [M["sea"]], parent=parent)
    return o

def build_lighthouse(coll, lod, parent):
    seg = 40 if lod == 0 else 10
    x, y = LIGHTHOUSE
    z = height(x, y) - 0.05
    bm = bmesh.new()
    cone(bm, 0.62, 0.58, 0.32, seg, z, (x, y), 4)  # soclu piatră
    bands, H, r0, r1 = 6, 2.6, 0.48, 0.33
    for k in range(bands):
        a = r0 + (r1 - r0) * k / bands
        b = r0 + (r1 - r0) * (k + 1) / bands
        cone(bm, a, b, H / bands, seg, z + 0.32 + k * H / bands, (x, y), k % 2)
    zt = z + 0.32 + H
    cone(bm, 0.56, 0.56, 0.07, seg, zt, (x, y), 2)          # galerie
    cone(bm, 0.25, 0.25, 0.48, seg, zt + 0.07, (x, y), 3)   # camera lămpii
    cone(bm, 0.30, 0.30, 0.05, seg, zt + 0.55, (x, y), 2)
    cone(bm, 0.30, 0.0, 0.32, seg, zt + 0.60, (x, y), 1)    # cupolă
    cone(bm, 0.035, 0.035, 0.18, 6, zt + 0.92, (x, y), 2)   # paratrăsnet
    if lod == 0:  # balustradă — detaliu care dispare în LOD1 (lod-pipeline: delete small parts)
        for k in range(16):
            a = k / 16 * math.tau
            cone(bm, 0.012, 0.012, 0.2, 5, zt + 0.07, (x + 0.52 * math.cos(a), y + 0.52 * math.sin(a)), 2)
        bmesh.ops.create_cone(bm, cap_ends=False, cap_tris=False, segments=seg, radius1=0.53, radius2=0.53,
                              depth=0.02, matrix=Matrix.Translation((x, y, zt + 0.28)))
        for f in bm.faces:
            pass
        # ușă + ferestre mici
        box(bm, (0.04, 0.2, 0.36), (x - 0.47, y, z + 0.5), 2)
        for k in range(3):
            zz = z + 1.0 + k * 0.7
            rr = r0 + (r1 - r0) * (0.32 + k * 0.7) / H
            box(bm, (0.03, 0.09, 0.16), (x - rr - 0.005, y, zz), 3)
    o = new_obj(f"SM_Prop_Lighthouse_LOD{lod}", bm, coll,
                [M["white"], M["red"], M["iron"], M["glass"], M["stone"]], smooth=False, parent=parent)
    # pivot pentru fascicul (animat în web)
    piv = bpy.data.objects.new(f"PIV_Lamp_LOD{lod}", None)
    piv.location = (x, y, zt + 0.31)
    coll.objects.link(piv); piv.parent = parent
    bm = bmesh.new()
    for s in (1, -1):
        m = Matrix.Rotation(s * math.pi / 2, 4, "Y") @ Matrix.Translation((0, 0, 2.6))
        bmesh.ops.create_cone(bm, cap_ends=False, cap_tris=False, segments=12 if lod == 0 else 6,
                              radius1=0.75, radius2=0.04, depth=5.2, matrix=m)
    beam = new_obj(f"SM_FX_Beam_LOD{lod}", bm, coll, [M["beam"]], parent=piv)
    return o

def build_cottage(coll, lod, parent):
    x, y = COTTAGE
    z = height(x, y) - 0.08
    rz = math.radians(18)
    R = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, "Z")
    bm = bmesh.new()
    W, D, H = 1.45, 0.95, 0.78
    box(bm, (W, D, H), (0, 0, H / 2), 0)
    # acoperiș în două ape
    rh, ov = 0.55, 0.12
    pts = [(-W / 2 - ov, -D / 2 - ov, H), (W / 2 + ov, -D / 2 - ov, H), (W / 2 + ov, 0, H + rh), (-W / 2 - ov, 0, H + rh),
           (-W / 2 - ov, D / 2 + ov, H), (W / 2 + ov, D / 2 + ov, H)]
    v = [bm.verts.new(p) for p in pts]
    th = 0.06
    vb = [bm.verts.new((p[0], p[1], p[2] + th)) for p in pts]
    for fa in ((0, 1, 2, 3), (3, 2, 5, 4)):
        f = bm.faces.new([vb[i] for i in fa]); f.material_index = 1
        f = bm.faces.new([v[i] for i in reversed(fa)]); f.material_index = 1
    for a, b in ((0, 1), (1, 2), (2, 5), (5, 4), (4, 3), (3, 0)):
        f = bm.faces.new((v[a], v[b], vb[b], vb[a])); f.material_index = 1
    # frontoane
    for sx in (-1, 1):
        g = [bm.verts.new((sx * W / 2, -D / 2, H)), bm.verts.new((sx * W / 2, D / 2, H)), bm.verts.new((sx * W / 2, 0, H + rh - 0.02))]
        f = bm.faces.new(g if sx > 0 else list(reversed(g))); f.material_index = 0
    box(bm, (0.18, 0.18, 0.5), (0.38, 0.22, H + 0.45), 4)  # coș
    box(bm, (0.26, 0.04, 0.46), (-0.25, -D / 2 - 0.01, 0.23), 2)  # ușă
    for wx in (0.25, 0.52):
        box(bm, (0.2, 0.04, 0.2), (wx, -D / 2 - 0.01, 0.46), 3)
    box(bm, (0.04, 0.22, 0.2), (W / 2 + 0.01, 0, 0.46), 3)
    box(bm, (0.04, 0.22, 0.2), (-W / 2 - 0.01, 0.1, 0.46), 3)
    if lod == 0:
        box(bm, (0.5, 0.3, 0.05), (-0.25, -D / 2 - 0.2, 0.025), 4)  # prag
        for wx in (0.25, 0.52):
            box(bm, (0.26, 0.06, 0.03), (wx, -D / 2 - 0.03, 0.35), 5)  # pervaz
    bmesh.ops.transform(bm, matrix=R, verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj(f"SM_Prop_Cottage_LOD{lod}", bm, coll,
                   [M["wall"], M["roof"], M["wood"], M["window"], M["stone"], M["white"]], parent=parent)

def build_dock_boat(coll, lod, parent):
    bm = bmesh.new()
    th = DOCK_TH
    d = Vector((math.cos(th), math.sin(th), 0)); side = Vector((-d.y, d.x, 0))
    R0 = coast_r(th) * 0.86
    n = 11 if lod == 0 else 6
    L = 2.1
    for k in range(n):
        c = d * (R0 + (k + 0.5) * L / n)
        box(bm, (L / n * 0.9 if lod == 0 else L / n, 0.6, 0.05), (c.x, c.y, 0.32), 0, th)
    for k in range(4):
        for s in (-1, 1):
            c = d * (R0 + 0.3 + k * 0.6) + side * s * 0.33
            cone(bm, 0.04, 0.04, 0.55, 8 if lod == 0 else 4, -0.2, (c.x, c.y), 1)
    dock = new_obj(f"SM_Prop_Dock_LOD{lod}", bm, coll, [M["wood"], M["wood_dark"]], parent=parent)
    # barcă
    bm = bmesh.new()
    hull = box(bm, (1.0, 0.42, 0.22), (0, 0, 0.11), 0)
    for v in hull["verts"]:
        if v.co.z < 0.05:
            v.co.y *= 0.45; v.co.x *= 0.8
        if v.co.x > 0.3:
            v.co.y *= 0.25 if v.co.z < 0.05 else 0.35
            v.co.x += 0.15
    if lod == 0:
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges], cuts=1)
    box(bm, (0.9, 0.05, 0.04), (0.05, 0.19, 0.22), 2)
    box(bm, (0.9, 0.05, 0.04), (0.05, -0.19, 0.22), 2)
    cone(bm, 0.022, 0.018, 1.0, 6, 0.15, (0.05, 0), 2)
    sv = [bm.verts.new(p) for p in ((0.08, 0, 0.3), (0.08, 0, 1.1), (0.6, 0, 0.32))]
    f = bm.faces.new(sv); f.material_index = 1
    f = bm.faces.new(list(reversed([bm.verts.new(v.co + Vector((0, -0.005, 0))) for v in sv]))); f.material_index = 1
    pos = d * (R0 + L + 0.55) + side * 0.65
    bmesh.ops.transform(bm, matrix=Matrix.Translation((pos.x, pos.y, -0.08)) @ Matrix.Rotation(th + 0.35, 4, "Z"), verts=bm.verts)
    boat = new_obj(f"SM_Vehicle_Boat_LOD{lod}", bm, coll, [M["red"], M["sail"], M["wood"]], parent=parent)
    return dock, boat

def rock_bm(bm, seed, center, scale, lod):
    res = bmesh.ops.create_icosphere(bm, subdivisions=3 if lod == 0 else 1, radius=1.0)
    for v in res["verts"]:
        p = v.co.copy()
        dsp = 0.28 * noise.noise(p * 1.3 + Vector((seed, seed * 2, 0))) + 0.1 * noise.noise(p * 3.1 + Vector((0, seed, seed)))
        p *= 1 + dsp
        p.z *= 0.7
        v.co = Vector((p.x * scale[0], p.y * scale[1], p.z * scale[2])) + center
    return res

def build_rocks(coll, lod, parent):
    rng = random.Random(42)
    bm = bmesh.new()
    for i in range(14):
        th = rng.uniform(0, math.tau)
        if abs(((th - DOCK_TH + math.pi) % math.tau) - math.pi) < 0.35:
            continue
        r = coast_r(th) * rng.uniform(1.08, 1.32)
        s = rng.uniform(0.18, 0.42)
        rock_bm(bm, i * 3.7, Vector((r * math.cos(th), r * math.sin(th), -0.05)),
                (s * rng.uniform(1, 1.6), s, s * rng.uniform(0.8, 1.4)), lod)
    return new_obj(f"SM_Env_Rocks_LOD{lod}", bm, coll, [M["rock"]], smooth=(lod == 0), parent=parent)

def build_path_fence(coll, lod, parent):
    bm = bmesh.new()
    pts = [COTTAGE + Vector((-0.1, -0.75)), Vector((0.0, -0.9)), Vector((0.9, -0.2)), LIGHTHOUSE + Vector((-0.6, -0.1))]
    dock_root = Vector((math.cos(DOCK_TH), math.sin(DOCK_TH))) * coast_r(DOCK_TH) * 0.86
    pts2 = [Vector((0.0, -0.9)), Vector((0.8, -1.8)), dock_root]
    rng = random.Random(7)
    for path in (pts, pts2):
        for a, b in zip(path, path[1:]):
            steps = int((b - a).length / 0.32)
            for k in range(steps):
                p = a.lerp(b, (k + 0.5) / steps) + Vector((rng.uniform(-0.06, 0.06), rng.uniform(-0.06, 0.06)))
                s = rng.uniform(0.09, 0.14)
                cone(bm, s, s * 0.9, 0.04, 9 if lod == 0 else 5, height(p.x, p.y) - 0.01, (p.x, p.y), 0)
    # gard pe faleză lângă far
    for k in range(9):
        th = math.radians(5 + k * 9)
        r = coast_r(th) * 0.9
        x, y = r * math.cos(th), r * math.sin(th)
        cone(bm, 0.03, 0.03, 0.32, 6 if lod == 0 else 4, height(x, y) - 0.02, (x, y), 1)
        if k < 8:
            th2 = math.radians(5 + (k + 1) * 9); r2 = coast_r(th2) * 0.9
            x2, y2 = r2 * math.cos(th2), r2 * math.sin(th2)
            mid = Vector(((x + x2) / 2, (y + y2) / 2, (height(x, y) + height(x2, y2)) / 2 + 0.22))
            ln = math.hypot(x2 - x, y2 - y)
            box(bm, (ln, 0.025, 0.03), mid, 1, math.atan2(y2 - y, x2 - x))
    return new_obj(f"SM_Prop_PathFence_LOD{lod}", bm, coll, [M["stone"], M["wood"]], parent=parent)

def build_kygo(coll, lod, parent):
    """Kygo — mascota din jocurile mele, low-poly (character archetype: companion)."""
    bm = bmesh.new()
    box(bm, (0.34, 0.14, 0.14), (0, 0, 0.2), 0)          # corp
    box(bm, (0.14, 0.13, 0.13), (0.2, 0, 0.32), 0)       # cap
    box(bm, (0.08, 0.08, 0.06), (0.3, 0, 0.3), 0)        # bot
    box(bm, (0.025, 0.03, 0.03), (0.345, 0, 0.32), 1)    # nas
    for s in (-1, 1):
        box(bm, (0.04, 0.03, 0.07), (0.18, s * 0.05, 0.41), 1)  # urechi
        for fx in (-0.12, 0.12):
            box(bm, (0.045, 0.045, 0.14), (fx, s * 0.045, 0.07), 0 if lod else 0)
    box(bm, (0.14, 0.03, 0.03), (-0.22, 0, 0.3), 0, 0)    # coadă
    bm.verts.ensure_lookup_table()
    x, y = COTTAGE + Vector((0.55, -0.95))
    bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y, height(x, y) - 0.02)) @ Matrix.Rotation(math.radians(-40), 4, "Z"), verts=bm.verts)
    return new_obj(f"SM_Char_Kygo_LOD{lod}", bm, coll, [M["dog"], M["dog_dark"]], parent=parent)

def build_clouds(coll, lod, parent):
    rng = random.Random(3)
    objs = []
    for i, (x, y, z) in enumerate(((-3.2, 2.4, 5.2), (2.8, 3.0, 6.0), (0.5, -3.4, 5.6))):
        bm = bmesh.new()
        for k in range(4):
            res = bmesh.ops.create_icosphere(bm, subdivisions=2 if lod == 0 else 1, radius=rng.uniform(0.45, 0.75))
            off = Vector((k * 0.55 - 0.8, rng.uniform(-0.2, 0.2), rng.uniform(-0.1, 0.15)))
            for v in res["verts"]:
                v.co.z *= 0.6
                v.co += off
        bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y, z)), verts=bm.verts)
        objs.append(new_obj(f"SM_FX_Cloud_{i + 1:02d}_LOD{lod}", bm, coll, [M["cloud"]], smooth=(lod == 0), parent=parent))
    return objs

# ---------------------------------------------------------------- pini (geometry nodes)
def build_pine_variants(lod):
    coll = collection(f"COL_Pines_LOD{lod}")
    coll.hide_render = True
    seg = 10 if lod == 0 else 5
    out = []
    for vi, (hgt, tiers, m2) in enumerate(((1.0, 3, M["pine"]), (0.8, 2, M["pine2"]))):
        bm = bmesh.new()
        cone(bm, 0.05, 0.04, 0.25, 6 if lod == 0 else 4, -0.1, mat_index=0)
        if lod == 0:  # vegetation-artist: etaje de ramuri cu margine zimțată și ușor lăsată, ca la molid
            tiers0 = tiers + 3
            rr = random.Random(vi * 7 + 3)
            for t in range(tiers0):
                f = t / (tiers0 - 1)
                r = 0.42 * (1 - f) + 0.07
                z0 = 0.05 + f * hgt * 0.95
                res = cone(bm, r, 0.0 if t == tiers0 - 1 else r * 0.18, hgt * 0.34, 18, z0, mat_index=1, caps=True)
                ring = sorted([v for v in res["verts"] if abs(v.co.z - z0) < 1e-4], key=lambda v: math.atan2(v.co.y, v.co.x))
                for k, v in enumerate(ring):
                    if math.hypot(v.co.x, v.co.y) < 1e-4: continue
                    sc = (0.62 if k % 2 else 1.0) * rr.uniform(0.9, 1.1)
                    v.co.x *= sc; v.co.y *= sc
                    v.co.z -= (0.05 if k % 2 == 0 else 0.0) * (1 - f)
        else:
            for t in range(tiers):
                r = 0.36 - t * 0.09
                cone(bm, r, 0.0 if t == tiers - 1 else r * 0.25, hgt * 0.5, seg, 0.12 + t * hgt * 0.27, mat_index=1)
        o = new_obj(f"SM_Veg_Pine_{chr(65 + vi)}_LOD{lod}", bm, coll, [M["bark"], m2])
        out.append(o)
    # scoatem colecția din view layer pt. bake (rămâne referită de GN)
    return coll

def scatter_surface():
    """Suprafață fixă (independentă de LOD) — layout identic în LOD0/LOD1."""
    bm = bmesh.new()
    N, ext = 46, 4.2
    vs = {}
    for i in range(N + 1):
        for j in range(N + 1):
            x, y = -ext + 2 * ext * i / N, -ext + 2 * ext * j / N
            vs[i, j] = bm.verts.new((x, y, height(x, y) - 0.06))
    for i in range(N):
        for j in range(N):
            c = Vector(((vs[i, j].co.x + vs[i + 1, j + 1].co.x) / 2, (vs[i, j].co.y + vs[i + 1, j + 1].co.y) / 2))
            th = math.atan2(c.y, c.x)
            ok = c.length < coast_r(th) * 0.84
            ok &= (c - LIGHTHOUSE).length > 1.05 and (c - COTTAGE).length > 1.35
            ok &= not (-1.2 < c.x < 1.4 and -2.2 < c.y < -0.4)          # poteci
            ok &= (c.y > -0.2 or c.x < -2.0)                             # pădure în spate + vest
            if ok:
                bm.faces.new((vs[i, j], vs[i + 1, j], vs[i + 1, j + 1], vs[i, j + 1]))
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    return bm

def gn_scatter_group(pines, lod):
    ng = bpy.data.node_groups.new(f"GN_Scatter_Pines_v01_LOD{lod}", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    sd = ng.interface.new_socket("Seed", in_out="INPUT", socket_type="NodeSocketInt")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = ng.nodes; L = ng.links
    gi = N.new("NodeGroupInput"); go = N.new("NodeGroupOutput")
    dist = N.new("GeometryNodeDistributePointsOnFaces")
    dist.distribute_method = "POISSON"
    dist.inputs["Distance Min"].default_value = 0.42
    dist.inputs["Density Max"].default_value = 3.2
    ci = N.new("GeometryNodeCollectionInfo")
    ci.transform_space = "ORIGINAL"
    ci.inputs["Separate Children"].default_value = True
    ci.inputs["Reset Children"].default_value = True
    inst = N.new("GeometryNodeInstanceOnPoints")
    inst.inputs["Pick Instance"].default_value = True
    rot = N.new("FunctionNodeRandomValue"); rot.data_type = "FLOAT_VECTOR"
    rot.inputs["Max"].default_value = (0, 0, math.tau) if hasattr(rot.inputs["Max"].default_value, "__len__") else math.tau
    for sock in rot.inputs:
        if sock.name == "Max" and sock.type == "VECTOR":
            sock.default_value = (0, 0, math.tau)
        if sock.name == "Min" and sock.type == "VECTOR":
            sock.default_value = (0, 0, 0)
    scl = N.new("FunctionNodeRandomValue"); scl.data_type = "FLOAT"
    for sock in scl.inputs:
        if sock.name == "Min" and sock.type == "VALUE": sock.default_value = 0.7
        if sock.name == "Max" and sock.type == "VALUE": sock.default_value = 1.35
    real = N.new("GeometryNodeRealizeInstances")
    out_of = lambda node, t: next(o for o in node.outputs if o.type == t and o.enabled)
    L.new(gi.outputs["Geometry"], dist.inputs["Mesh"])
    L.new(gi.outputs["Seed"], dist.inputs["Seed"])
    ci.inputs["Collection"].default_value = pines
    L.new(dist.outputs["Points"], inst.inputs["Points"])
    L.new(ci.outputs[0], inst.inputs["Instance"])
    L.new(out_of(rot, "VECTOR"), inst.inputs["Rotation"])
    L.new(out_of(scl, "VALUE"), inst.inputs["Scale"])
    L.new(inst.outputs["Instances"], real.inputs[0])
    L.new(real.outputs[0], go.inputs["Geometry"])
    return ng


def build_forest(coll, lod, parent, pines):
    o = new_obj(f"SM_Veg_Forest_LOD{lod}", scatter_surface(), coll, [], parent=parent)
    mod = o.modifiers.new("GN_Scatter_Pines", "NODES")
    ng = gn_scatter_group(pines, lod)
    mod.node_group = ng
    for item in ng.interface.items_tree:
        if getattr(item, "in_out", "") == "INPUT" and item.name == "Seed":
            item.default_value = 11
    return o

# ---------------------------------------------------------------- assemble LODs
roots = {}
for lod in (0, 1):
    coll = collection(f"COL_Diorama_LOD{lod}")
    root = bpy.data.objects.new(f"LOD{lod}", None)
    coll.objects.link(root)
    roots[lod] = (coll, root)
    pines = build_pine_variants(lod)
    build_plinth(coll, lod, root)
    build_terrain(coll, lod, root)
    build_lighthouse(coll, lod, root)
    build_cottage(coll, lod, root)
    build_dock_boat(coll, lod, root)
    build_rocks(coll, lod, root)
    build_path_fence(coll, lod, root)
    build_kygo(coll, lod, root)
    build_clouds(coll, lod, root)
    build_forest(coll, lod, root, pines)
    if lod == 0:
        detail_pass(coll, root, bpy.data.objects["SM_Env_Island_LOD0"], tufts=["#7aa84f", "#5f8f3f", "#a9a35f"], pebble="#b8b0a0", seed=21)

# ---------------------------------------------------------------- realize modifiers (pre-bake)
dg = bpy.context.evaluated_depsgraph_get()
for o in list(scene.objects):
    if o.type == "MESH" and o.modifiers:
        ev = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
        o.modifiers.clear()
        o.data = me
# pinii-sursă nu se exportă
for lod in (0, 1):
    c = bpy.data.collections.get(f"COL_Pines_LOD{lod}")
    scene.collection.children.unlink(c)

# LOD1: decimate suplimentar pe pădure (lod-pipeline: collapse)
f1 = bpy.data.objects["SM_Veg_Forest_LOD1"]
print("forest LOD1 tris:", sum(len(p.vertices) - 2 for p in f1.data.polygons))

# auto-smooth pe LOD0 (weighted look), flat pe LOD1
for o in scene.objects:
    if o.type != "MESH":
        continue
    box_uv(o)

# ---------------------------------------------------------------- AO bake -> vertex colors
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24
world = bpy.data.worlds.new("World"); scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.7, 0.9, 1)

def bake_ao(lod):
    tb = time.time()
    meshes = [o for o in scene.objects if o.type == "MESH" and o.name.endswith(f"LOD{lod}") and "_FX_" not in o.name]
    for o in scene.objects:
        if o.type == "MESH":
            o.hide_render = not (o.name.endswith(f"LOD{lod}") and "_FX_" not in o.name)
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        ca = o.data.color_attributes.new("AO", "BYTE_COLOR", "CORNER")
        o.data.color_attributes.active_color = ca
        o.data.color_attributes.render_color_index = o.data.color_attributes.active_color_index
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    scene.render.bake.target = "VERTEX_COLORS"
    try:
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        print(f"AO bake LOD{lod}: {time.time() - tb:.1f}s")
        return True
    except Exception as e:
        print("AO bake failed:", e)
        return False

ao_ok = bake_ao(0) and bake_ao(1)
for o in scene.objects:
    o.hide_render = False

# ---------------------------------------------------------------- stats
def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)

stats = {"brief": BRIEF, "lods": {}, "ao_baked": ao_ok}
for lod in (0, 1):
    objs = [o for o in scene.objects if o.type == "MESH" and o.name.endswith(f"LOD{lod}")]
    stats["lods"][f"LOD{lod}"] = {
        "tris": sum(tris(o) for o in objs),
        "objects": len(objs),
        "breakdown": {o.name.replace(f"_LOD{lod}", ""): tris(o) for o in objs},
    }
stats["materials"] = len([m for m in bpy.data.materials if m.users])
stats["ratio_lod1"] = round(stats["lods"]["LOD1"]["tris"] / stats["lods"]["LOD0"]["tris"], 3)
stats["gn_group"] = "GN_Scatter_Pines_v01"
stats["blender"] = bpy.app.version_string

# ---------------------------------------------------------------- export (export-pipeline)
bpy.ops.object.select_all(action="SELECT")
glb = os.path.join(OUT, "farul-epocilor.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True, use_selection=False,
                          export_yup=True, export_vertex_color="ACTIVE", export_materials="EXPORT",
                          export_lights=False, export_cameras=False, export_extras=False)
stats["glb_bytes"] = os.path.getsize(glb)

# ---------------------------------------------------------------- render de referință (lighting + rendering)
for o in scene.objects:
    if o.name.endswith("LOD1") or o.name.startswith("SM_FX_Beam"):
        o.hide_render = True
sun = bpy.data.lights.new("LGT_Key_Sun", "SUN"); sun.energy = 3.2; sun.angle = math.radians(4)
sun.color = (1.0, 0.92, 0.8)
so = bpy.data.objects.new("LGT_Key_Sun", sun); scene.collection.objects.link(so)
so.rotation_euler = (math.radians(50), math.radians(10), math.radians(35))
bg = world.node_tree.nodes["Background"]; bg.inputs[1].default_value = 0.9
cam_d = bpy.data.cameras.new("CAM_Hero_Shot_01"); cam_d.lens = 42
cam = bpy.data.objects.new("CAM_Hero_Shot_01", cam_d); scene.collection.objects.link(cam)
cam.location = (13.5, -13.0, 9.4)
direction = Vector((0, 0, 1.25)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.camera = cam
scene.render.resolution_x, scene.render.resolution_y = 1200, 630
scene.cycles.samples = int(os.environ.get("RENDER_SAMPLES", "48"))
try:
    scene.cycles.use_denoising = True
except Exception:
    pass
scene.view_settings.view_transform = "AgX"
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(OUT, "render-cycles.png")
tr = time.time()
bpy.ops.render.render(write_still=True)
stats["render_seconds"] = round(time.time() - tr, 1)
stats["build_seconds"] = round(time.time() - T0, 1)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "farul-epocilor.blend"), compress=True)
with open(os.path.join(OUT, "stats.json"), "w", encoding="utf-8") as fh:
    json.dump(stats, fh, ensure_ascii=False, indent=2)
print(json.dumps({k: v for k, v in stats.items() if k != "brief"}, ensure_ascii=False, indent=1)[:1500])
