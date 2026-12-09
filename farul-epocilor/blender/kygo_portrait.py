"""
Portret de test pentru blana lui Kygo (Cycles). Rulează: python3 kygo_portrait.py [ieșire.png] [calitate]
Autor: Laura Andreea
"""
import bpy, math, os, sys, time, importlib.util
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
spec = importlib.util.spec_from_file_location("kygo_anim", os.path.join(HERE, "build_kygo_anim.py"))
KA = importlib.util.module_from_spec(spec); spec.loader.exec_module(KA)
import kygo_fur
out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/kygo-portrait.png"
q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
KA.SHINE_DOTS = False
parts = KA.build_kygo(extras=True)
base = bpy.data.materials.new("MAT_Kygo_Skin"); base.use_nodes = True
b = base.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.5, 0.17, 0.04, 1); b.inputs["Roughness"].default_value = 0.9
for n, o in parts.items():
    if not o.data.materials: o.data.materials.append(base)
def hp(x, y, z): return KA.B(KA.HEAD[0] + x * KA.HS, KA.HEAD[1] + y * KA.HS, KA.HEAD[2] + z * KA.HS)
F = KA.FACE; avoid = [(hp(-F["eye"][0], F["eye"][1], F["eye"][2]), 0.14), (hp(F["eye"][0], F["eye"][1], F["eye"][2]), 0.14), (hp(*F["nose"]), 0.12), (hp(*F["mouth"]), 0.14), (hp(*F["tongue"]), 0.12)]
kygo_fur.add_fur(parts, avoid, quality=q)
sun = bpy.data.lights.new("Sun", "SUN"); sun.energy = 3.2; sun.color = (1, 0.88, 0.75); sun.angle = math.radians(6)
so = bpy.data.objects.new("Sun", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-30))
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.95, 0.9, 0.85, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.8
cd = bpy.data.cameras.new("C"); cd.lens = 70; cam = bpy.data.objects.new("C", cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = KA.B(0.9, 1.35, 3.9); cam.rotation_euler = (KA.B(0, 0.95, 0.15) - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True
sc.render.resolution_x = sc.render.resolution_y = int(os.environ.get("KP_RES", "560")); sc.view_settings.view_transform = "AgX"
sc.render.film_transparent = False; sc.render.filepath = out
t = time.time(); bpy.ops.render.render(write_still=True); print("render", round(time.time() - t, 1), "s")
