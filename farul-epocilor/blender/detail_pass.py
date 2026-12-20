"""
Detail pass pentru LOD0 (v1.2 „mai realist”), comun tuturor exponatelor.
Autor: Laura Andreea

- hard-surface + asset-optimization: Bevel (2 segmente, limită pe unghi) + Weighted Normal pe clădiri,
  vehicule și soclu, ca muchiile să prindă lumină ca obiectele reale
- environment-artist + geometry-nodes: smocuri de iarbă pe fețele cu iarbă/mușchi și pietriș pe nisip,
  potecă și noroi; zonele acoperite de obiecte se exclud cu raycast (BVH)
Se aplică doar pe LOD0: epocile retro rămân cu bugetul lor.
"""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HARD = ("SM_Prop_", "SM_Vehicle_", "SM_Env_Plinth")

def _mat(name, rgb, rough=0.9):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    return m

def _srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def bevel_hard_surface(coll):
    for o in coll.objects:
        if o.type != "MESH" or not o.name.startswith(HARD): continue
        bv = o.modifiers.new("Bevel", "BEVEL")
        bv.width = 0.012; bv.segments = 2; bv.limit_method = "ANGLE"; bv.angle_limit = math.radians(35)
        bv.harden_normals = False
        for p in o.data.polygons: p.use_smooth = True
        wn = o.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL"); wn.keep_sharp = True; wn.mode = "FACE_AREA"

def _bvh(coll, ground, dg):
    bm = bmesh.new()
    for o in coll.objects:
        if o.type != "MESH" or o is ground or o.name.startswith(("SM_Env_Plinth", "SM_Env_Sea", "SM_Env_Pond", "SM_FX_")): continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        tmp = bmesh.new(); tmp.from_mesh(me); tmp.transform(o.matrix_world)
        me2 = bpy.data.meshes.new("_tmp"); tmp.to_mesh(me2); tmp.free(); bm.from_mesh(me2); bpy.data.meshes.remove(me2)
        ev.to_mesh_clear()
    t = BVHTree.FromBMesh(bm); bm.free(); return t

def _tuft_collection(name, palette, rng):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    for v, hexc in enumerate(palette):
        bm = bmesh.new()
        for k in range(6):  # 6 fire pe smoc, triunghiuri subțiri cu aplecare
            a = k / 6 * math.tau + rng.uniform(-0.3, 0.3); r = rng.uniform(0.0, 0.035)
            base = Vector((r * math.cos(a), r * math.sin(a), -0.01))
            h = rng.uniform(0.09, 0.19); lean = Vector((math.cos(a), math.sin(a), 0)) * rng.uniform(0.02, 0.06)
            side = Vector((-math.sin(a), math.cos(a), 0)) * 0.012
            vs = [bm.verts.new(base - side), bm.verts.new(base + side), bm.verts.new(base + lean + Vector((0, 0, h)))]
            bm.faces.new(vs)
        me = bpy.data.meshes.new(f"SM_Veg_Tuft_{v}"); bm.to_mesh(me); bm.free()
        me.materials.append(_mat(f"MAT_Tuft_{v}", _srgb(hexc), 0.85))
        o = bpy.data.objects.new(f"SM_Veg_Tuft_{v}", me); c.objects.link(o)
    return c

def _pebble_collection(name, hexc, rng):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    for v in range(3):
        bm = bmesh.new(); res = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.035)
        for vv in res["verts"]:
            vv.co.x *= rng.uniform(0.8, 1.5); vv.co.z *= 0.55; vv.co *= rng.uniform(0.85, 1.15)
        me = bpy.data.meshes.new(f"SM_Env_Pebble_{v}"); bm.to_mesh(me); bm.free()
        me.materials.append(_mat("MAT_Pebble", _srgb(hexc), 0.8))
        for p in me.polygons: p.use_smooth = True
        o = bpy.data.objects.new(f"SM_Env_Pebble_{v}", me); c.objects.link(o)
    return c

def _surface_from(ground, keywords, bvh, step_out=0.0):
    me = ground.data; bm = bmesh.new()
    mats = [m.name if m else "" for m in me.materials]
    vmap = {}
    for p in me.polygons:
        if not any(k in mats[p.material_index] for k in keywords): continue
        c = ground.matrix_world @ p.center
        hit = bvh.ray_cast(c + Vector((0, 0, 4)), Vector((0, 0, -1)), 4.2)
        if hit[0] is not None and hit[0].z > c.z + 0.03: continue
        vs = []
        for vi in p.vertices:
            if vi not in vmap: vmap[vi] = bm.verts.new(ground.matrix_world @ me.vertices[vi].co)
            vs.append(vmap[vi])
        try: bm.faces.new(vs)
        except ValueError: pass
    return bm

def _scatter(name, bm, inst, coll, root, seed, dist, dens, smin, smax):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); coll.objects.link(o); o.parent = root
    ng = bpy.data.node_groups.new(f"GN_{name}", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi, go = N.new("NodeGroupInput"), N.new("NodeGroupOutput")
    d = N.new("GeometryNodeDistributePointsOnFaces"); d.distribute_method = "POISSON"
    d.inputs["Distance Min"].default_value = dist; d.inputs["Density Max"].default_value = dens; d.inputs["Seed"].default_value = seed
    ci = N.new("GeometryNodeCollectionInfo"); ci.transform_space = "ORIGINAL"
    ci.inputs["Separate Children"].default_value = True; ci.inputs["Reset Children"].default_value = True
    ci.inputs["Collection"].default_value = inst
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
    L.new(out(sv, "VALUE"), ip.inputs["Scale"]); L.new(ip.outputs["Instances"], rl.inputs[0]); L.new(rl.outputs[0], go.inputs["Geometry"])
    o.modifiers.new("GN", "NODES").node_group = ng
    return o

def detail_pass(coll, root, ground, tufts=None, pebble=None, seed=1):
    """tufts: listă de culori hex pentru smocuri (None = fără); pebble: culoare hex pentru pietriș."""
    rng = random.Random(seed)
    bevel_hard_surface(coll)
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = _bvh(coll, ground, dg)
    if tufts:
        ic = _tuft_collection(f"COL_Tufts_{seed}", tufts, rng)
        _scatter("SM_Veg_GrassTufts_LOD0", _surface_from(ground, ("Grass", "Moss"), bvh), ic, coll, root, seed, 0.11, 110, 0.7, 1.35)
        bpy.context.scene.collection.children.unlink(ic)
    if pebble:
        pc = _pebble_collection(f"COL_Pebbles_{seed}", pebble, rng)
        _scatter("SM_Env_Pebbles_LOD0", _surface_from(ground, ("Sand", "Path", "Mud", "Asphalt", "Plaza"), bvh), pc, coll, root, seed + 3, 0.22, 16, 0.6, 1.4)
        bpy.context.scene.collection.children.unlink(pc)
