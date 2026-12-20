"""
Kygo în Blender — toy poodle roșcat, tuns teddy, pentru Forge3D (jocurile din portofoliu)
Autor: Laura Andreea

Rulează headless:  python3 build_kygo.py
Skill-uri din blender-skills: character-artist + creature-artist (forme), sculpting (metaball „clay” + bucle),
retopology/asset-optimization (decimate la buget), lod-pipeline, texture-workflow (AO în vertex colors),
export-pipeline. Ieșire: assets/forge3d/kygo-blender.json — blana pe părți, în aceleași pivoturi ca modelul
procedural din Forge3D, ca jocurile să-l animeze fără nicio schimbare.
Coordonatele din fișier sunt în spațiul three.js (Y sus, Z spre cameră).
"""
import bpy, bmesh, math, json, os, base64, struct, sys
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "assets", "kygo-blender.json")

def B(x, y, z):  # three (Y sus) -> Blender (Z sus)
    return Vector((x, -z, y))

HEAD = (0.0, 1.15, 0.42); HS = 1.14
PARTS = {
    # nume: (pivot three, [(centru local three, raze, tip blană)], buget triunghiuri)
    # v2 (după poza lui Kygo): cap mai mare și pufos, obraji, bot scurt cu maxilar, urechi lungi până sub bărbie,
    # piept bogat, picioare groase cu labe rotunde, coada un pompon mare.
    "body": ((0, 0, 0), [((0, 0.7, -0.02), (0.36, 0.32, 0.46), 0), ((0, 0.8, 0.28), (0.27, 0.29, 0.18), 0),
                         ((0, 0.62, 0.3), (0.2, 0.18, 0.14), 0)], 3400),
    "head": (HEAD, [((0, 0, 0), (0.33, 0.31, 0.31), 0), ((0, 0.27, -0.03), (0.26, 0.17, 0.22), 0),
                    ((-0.19, -0.07, 0.13), (0.15, 0.14, 0.14), 0), ((0.19, -0.07, 0.13), (0.15, 0.14, 0.14), 0),
                    ((0, -0.09, 0.27), (0.16, 0.12, 0.15), 2), ((0, -0.21, 0.23), (0.11, 0.06, 0.11), 2)], 3800),
    "earL": ((HEAD[0] - 0.3 * HS, HEAD[1] + 0.06 * HS, HEAD[2] + 0.02 * HS),
             [((-0.05, -0.22, 0), (0.13, 0.27, 0.11), 1), ((-0.07, -0.45, 0.02), (0.12, 0.11, 0.1), 1)], 900),
    "earR": ((HEAD[0] + 0.3 * HS, HEAD[1] + 0.06 * HS, HEAD[2] + 0.02 * HS),
             [((0.05, -0.22, 0), (0.13, 0.27, 0.11), 1), ((0.07, -0.45, 0.02), (0.12, 0.11, 0.1), 1)], 900),
    "tail": ((0, 0.92, -0.46), [((0, 0.1, -0.03), (0.06, 0.1, 0.06), 0), ((0, 0.28, -0.08), (0.16, 0.16, 0.15), 0)], 700),
}
for i, (x, z) in enumerate(((-0.19, 0.27), (0.19, 0.27), (-0.19, -0.27), (0.19, -0.27))):
    PARTS[f"leg{i}"] = ((x, 0.5, z), [((0, -0.17, 0), (0.105, 0.2, 0.105), 0), ((0, -0.39, 0.015), (0.135, 0.1, 0.145), 1)], 650)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
objs = {}
for name, (piv, balls, budget) in PARTS.items():
    # scara capului (și a urechilor, copii ai capului) se aplică în Blender doar pt. bake-ul AO, ca la asamblarea din joc
    sc = HS if name in ("head", "earL", "earR") else 1.0
    mb = bpy.data.metaballs.new(f"MB_{name}")
    mb.resolution = 0.012; mb.render_resolution = 0.012; mb.threshold = 0.6
    for (c, r, kind) in balls:
        el = mb.elements.new(type="ELLIPSOID")
        el.co = B(*piv) + B(*c) * sc
        el.size_x, el.size_y, el.size_z = r[0] * sc * 2.0, r[2] * sc * 2.0, r[1] * sc * 2.0  # three (x,y,z) radii -> blender (x, z, y)
        el.radius = 1.0; el.stiffness = 1.6
    o = bpy.data.objects.new(f"MBO_{name}", mb); scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    bpy.data.objects.remove(o)
    pv = B(*piv)
    for v in me.vertices: v.co -= pv  # mesh local față de pivot
    m = bpy.data.objects.new(f"SM_Char_Kygo_{name}", me); scene.collection.objects.link(m)
    m.location = B(*piv)
    # bucle teddy: deplasare pe normală cu zgomot celular + fractal (sculpting: „curl” brush)
    bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
    seed = Vector((sum(map(ord, name)) % 97, 3.1, 7.7))
    for v in bm.verts:
        p = v.co * (26 / sc) + seed
        cell = noise.voronoi(p)[0][0]
        d = 0.022 * (1.0 - min(1.0, cell * 1.6)) ** 1.5 + 0.005 * noise.noise(v.co * 60 + seed)
        v.co += v.normal * d * sc
    bm.to_mesh(me); bm.free()
    # retopo rapid la buget (asset-optimization)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    dec = m.modifiers.new("Decimate", "DECIMATE"); dec.ratio = min(1.0, budget / max(1, tris))
    dg = bpy.context.evaluated_depsgraph_get()
    me2 = bpy.data.meshes.new_from_object(m.evaluated_get(dg), depsgraph=dg)
    m.modifiers.clear(); m.data = me2
    for p in me2.polygons: p.use_smooth = True
    # tipul de blană pe vârf (0 coat, 1 dark, 2 muzzle) după cel mai apropiat elipsoid
    m["kinds"] = [k for (_, _, k) in balls]
    objs[name] = (m, piv, balls, sc)

# bake AO în vertex colors, pe Kygo asamblat (texture-workflow)
scene.render.engine = "CYCLES"; scene.cycles.device = "CPU"; scene.cycles.samples = 32
w = bpy.data.worlds.new("W"); scene.world = w; w.use_nodes = True
bpy.ops.object.select_all(action="DESELECT")
for name, (m, *_r) in objs.items():
    me = m.data
    ca = me.color_attributes.new("AO", "BYTE_COLOR", "POINT")
    me.color_attributes.active_color = ca
    m.select_set(True)
bpy.context.view_layer.objects.active = next(iter(objs.values()))[0]
scene.render.bake.target = "VERTEX_COLORS"
scene.render.bake.use_selected_to_active = False
bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")

def pack(fmt, arr):
    return base64.b64encode(struct.pack("<%d%s" % (len(arr), fmt), *arr)).decode()

out = {"version": 1, "author": "Laura Andreea", "tool": f"Blender {bpy.app.version_string} (bpy)",
       "note": "Spațiu three.js, pe părți, relativ la pivoturile din Forge3D.models.kygo. k: 0 coat, 1 dark, 2 muzzle. s: umbrire (AO × variație) 0-255.",
       "parts": {}}
total = 0
for name, (m, piv, balls, sc) in objs.items():
    me = m.data
    me.calc_loop_triangles()
    ao = me.color_attributes["AO"].data
    pos, ks, ss = [], [], []
    for i, v in enumerate(me.vertices):
        bx, by, bz = v.co  # local față de pivot, în Blender, cu scara capului aplicată
        x, y, z = bx / sc, bz / sc, -by / sc  # înapoi în three, fără scară (jocul o aplică)
        pos += [round(x, 5), round(y, 5), round(z, 5)]
        best, bk = 1e9, 0
        for (c, r, k) in balls:
            d = ((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2
            if d < best: best, bk = d, k
        ks.append(bk)
        a = ao[i].color[0]
        var = 0.93 + 0.07 * noise.noise(Vector((x, y, z)) * 22)
        ss.append(max(0, min(255, int(255 * (0.35 + 0.65 * a) * var))))
    idx = [i for t in me.loop_triangles for i in t.vertices]
    total += len(me.loop_triangles)
    out["parts"][name] = {"count": len(me.vertices), "p": pack("f", pos), "k": pack("B", ks), "s": pack("B", ss), "i": pack("H", idx)}
out["tris"] = total
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, "w"), separators=(",", ":"))
print("tris", total, "bytes", os.path.getsize(OUT))

# randare de previzualizare (portret)
for name, (m, *_r) in objs.items():
    mat = bpy.data.materials.new("MAT_Kygo_Fur"); mat.use_nodes = True
    nt = mat.node_tree; bsdf = nt.nodes["Principled BSDF"]; bsdf.inputs["Roughness"].default_value = 0.95
    att = nt.nodes.new("ShaderNodeVertexColor"); att.layer_name = "AO"
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1.0
    mix.inputs[6].default_value = (0.69, 0.18, 0.04, 1)
    nt.links.new(att.outputs[0], mix.inputs[7]); nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    m.data.materials.append(mat)
sun = bpy.data.lights.new("LGT_Key", "SUN"); sun.energy = 3; so = bpy.data.objects.new("LGT_Key", sun); scene.collection.objects.link(so)
so.rotation_euler = (math.radians(50), 0, math.radians(30))
w.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.82, 0.9, 1)
cd = bpy.data.cameras.new("CAM_Portrait"); cd.lens = 50
cam = bpy.data.objects.new("CAM_Portrait", cd); scene.collection.objects.link(cam)
cam.location = B(2.3, 1.7, 3.4)
cam.rotation_euler = (B(0, 0.8, 0.05) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam; scene.render.resolution_x = scene.render.resolution_y = 640
scene.cycles.samples = 32; scene.cycles.use_denoising = True; scene.view_settings.view_transform = "AgX"
scene.render.filepath = os.path.join(HERE, "..", "assets", "render-kygo.png")
bpy.ops.render.render(write_still=True)
