"""
Kygo în toamnă — clip scurt randat în Blender (Cycles), din aceleași clipuri ca în jocuri
Autor: Laura Andreea

Rulează headless:  python3 render_kygo_film.py [--preview] [--frames A-B]
Ieșire: farul-epocilor/assets/kygo-film.mp4, kygo-film.webm, kygo-film.gif, kygo-film-poster.jpg
Skill-uri din blender-skills: cinematography (cameră de urmărire, DOF), lighting (soare jos, contur cald),
cozy-wholesome-mood (paletă de toamnă), environment-artist (pajiște, frunze, copaci), rendering.

Coregrafia (secunde): repaus → mers → alergare → săritură → bucurie → șezut, cu tranziții de 0,25 s.
Pozele vin din build_kygo_anim.py (aceleași funcții care au generat acțiunile pentru jocuri).
"""
import bpy, bmesh, math, os, sys, random, subprocess, time, importlib.util
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kygo_fur
from mathutils import Vector, Matrix, Euler, Quaternion, noise

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("kygo_anim", os.path.join(HERE, "build_kygo_anim.py"))
KA = importlib.util.module_from_spec(spec); spec.loader.exec_module(KA)

ARGS = sys.argv[1:]
PREVIEW = "--preview" in ARGS
OUT = os.path.join(HERE, "..", "assets")
FR_DIR = os.path.join("/tmp", "kygo-film-frames-fur")
FPS = 24
W, H = (480, 270) if PREVIEW else (960, 540)
SAMPLES = 6 if PREVIEW else 14
FUR_Q = 0.3 if PREVIEW else 0.55

SEG = [  # (clip, start s, end s, viteză m/s)
    ("idle", 0.0, 2.2, 0.0), ("walk", 2.2, 4.6, 1.15), ("run", 4.6, 6.6, 3.6),
    ("jump", 6.6, 7.5, 2.8), ("happy", 7.5, 9.0, 0.0), ("sit", 9.0, 10.5, 0.0),
]
END = SEG[-1][2]; BLEND = 0.25
NFR = int(END * FPS)

def seg_at(t):
    for i, s in enumerate(SEG):
        if t < s[2] or i == len(SEG) - 1: return i
def pose_blend(t):
    i = seg_at(t); name, a, b, v = SEG[i]
    rot, tr = KA.pose_at(name, t - a)
    if i > 0 and t - a < BLEND:  # ieșire lină din clipul anterior
        pn, pa, pb, _ = SEG[i - 1]
        prot, ptr = KA.pose_at(pn, t - pa)
        w = (t - a) / BLEND; w = w * w * (3 - 2 * w)
        for k in rot:
            q0 = Euler(prot[k], "XYZ").to_quaternion(); q1 = Euler(rot[k], "XYZ").to_quaternion()
            rot[k] = q0.slerp(q1, w).to_euler("XYZ")[:]
        tr = [ptr[j] + (tr[j] - ptr[j]) * w for j in range(3)]
    return rot, tr
def speed_at(t):
    i = seg_at(t); v = SEG[i][3]
    if i > 0 and t - SEG[i][1] < 0.4:
        w = (t - SEG[i][1]) / 0.4; v = SEG[i - 1][3] + (v - SEG[i - 1][3]) * (w * w * (3 - 2 * w))
    return v
def hop_at(t):
    name, a, b, _ = SEG[seg_at(t)]
    if name != "jump": return 0.0
    u = (t - a) / (b - a)
    return 0.0 if u < 0.25 or u > 0.78 else 0.55 * math.sin(math.pi * (u - 0.25) / 0.53)

# ------------------------------------------------------------------ materiale
def mat(name, rgb, rough=0.8, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m
def vcol_mat(name, rough=0.85, sss=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rough
    a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"; nt.links.new(a.outputs[0], b.inputs["Base Color"])
    if sss:
        try:
            b.inputs["Subsurface Weight"].default_value = sss
        except KeyError:
            pass
    return m
def grass_mat():
    m = bpy.data.materials.new("MAT_Meadow"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.95
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 3.0; n.inputs["Detail"].default_value = 6
    r = nt.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = (0.2, 0.2, 0.05, 1)
    r.color_ramp.elements[1].color = (0.42, 0.3, 0.08, 1)
    nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.25
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 60
    nt.links.new(n2.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m

def link(o): bpy.context.scene.collection.objects.link(o); return o

# ------------------------------------------------------------------ decor de toamnă
def leaves(n, x0, x1, y0, y1, seed=3):
    rnd = random.Random(seed); bm = bmesh.new()
    cl = bm.loops.layers.float_color.new("Col")
    pal = [(0.62, 0.12, 0.02), (0.75, 0.3, 0.03), (0.8, 0.5, 0.05), (0.45, 0.08, 0.03), (0.55, 0.38, 0.06)]
    for i in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if abs(y) < 0.35 and rnd.random() < 0.7: continue  # cărare mai liberă pe unde trece Kygo
        s = rnd.uniform(0.05, 0.11); a = rnd.uniform(0, math.tau); c = pal[rnd.randrange(len(pal))]
        pts = [(0, 1), (0.55, 0.3), (0.35, -0.6), (0, -1), (-0.35, -0.6), (-0.55, 0.3)]
        tilt = Matrix.Rotation(rnd.uniform(-0.3, 0.3), 3, "X") @ Matrix.Rotation(rnd.uniform(-0.3, 0.3), 3, "Y")
        vs = []
        for px, py in pts:
            v = Vector((px * s * 0.7, py * s, 0)); v.rotate(Matrix.Rotation(a, 3, "Z")); v = tilt @ v
            vs.append(bm.verts.new((x + v.x, y + v.y, 0.012 + v.z * 0.4 + rnd.uniform(0, 0.01))))
        f = bm.faces.new(vs)
        k = rnd.uniform(0.8, 1.15)
        for lp in f.loops: lp[cl] = (c[0] * k, c[1] * k, c[2] * k, 1)
    me = bpy.data.meshes.new("ME_Leaves"); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new("SM_Env_Leaves", me)); o.data.materials.append(vcol_mat("MAT_Leaves", 0.6, 0.1))
    return o

def tree(x, y, h, crown, seed):
    rnd = random.Random(seed)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.12 * h / 3, depth=h, location=(x, y, h / 2))
    t = bpy.context.active_object; t.name = f"SM_Env_Trunk_{seed}"; t.data.materials.append(bark)
    for k in range(4):
        r = rnd.uniform(0.7, 1.1) * h / 3
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r,
            location=(x + rnd.uniform(-0.6, 0.6) * h / 4, y + rnd.uniform(-0.5, 0.5) * h / 4, h * rnd.uniform(0.85, 1.1)))
        c = bpy.context.active_object; c.name = f"SM_Env_Crown_{seed}_{k}"
        c.data.materials.append(crown); bpy.ops.object.shade_smooth()
        d = c.modifiers.new("Lumpy", "DISPLACE"); tx = bpy.data.textures.new(f"TX_Crown{seed}{k}", "CLOUDS")
        tx.noise_scale = 0.5; d.texture = tx; d.strength = 0.35

def pumpkin(x, y, s):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=s, segments=24, ring_count=14, location=(x, y, s * 0.72))
    p = bpy.context.active_object; p.scale = (1, 1, 0.75); p.data.materials.append(orange); bpy.ops.object.shade_smooth()
    me = p.data
    for v in me.vertices:  # nervuri
        a = math.atan2(v.co.y, v.co.x); v.co *= 1 - 0.06 * abs(math.cos(a * 5))
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=s * 0.1, depth=s * 0.4, location=(x, y, s * 1.45))
    st = bpy.context.active_object; st.rotation_euler = (0.2, 0.1, 0); st.data.materials.append(stem)

# ------------------------------------------------------------------ main
KA.bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
KA.SHINE_DOTS = False
parts = KA.build_kygo(extras=True)
furm = vcol_mat("MAT_Kygo_Fur", 0.88, 0.08)
try:
    b = furm.node_tree.nodes["Principled BSDF"]
    b.inputs["Sheen Weight"].default_value = 0.7; b.inputs["Sheen Roughness"].default_value = 0.45
    b.inputs["Sheen Tint"].default_value = (1.0, 0.7, 0.45, 1)
except KeyError:
    pass
rig = KA.build_rig()
for name, o in parts.items():
    bone = o.get("bone", name)
    if not o.data.materials: o.data.materials.append(furm)
    vg = o.vertex_groups.new(name=bone); vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    o.parent = rig; m = o.modifiers.new("Armature", "ARMATURE"); m.object = rig
rig.rotation_euler = (0, 0, math.pi / 2)  # botul spre +X
# blana realistă: fire de păr cu bucle (kygo_fur.py); pielea de sub ea, caisă închis
skin = mat("MAT_Kygo_Skin", (0.55, 0.2, 0.05), 0.9)
for n in kygo_fur.ZONES:
    if n in parts: parts[n].data.materials.clear(); parts[n].data.materials.append(skin)
def _hp(x, y, z): return KA.B(KA.HEAD[0] + x * KA.HS, KA.HEAD[1] + y * KA.HS, KA.HEAD[2] + z * KA.HS)
F = KA.FACE; AVOID = [(_hp(-F["eye"][0], F["eye"][1], F["eye"][2]), 0.14), (_hp(F["eye"][0], F["eye"][1], F["eye"][2]), 0.14), (_hp(*F["nose"]), 0.12), (_hp(*F["mouth"]), 0.14), (_hp(*F["tongue"]), 0.12)]
kygo_fur.add_fur(parts, AVOID, quality=FUR_Q, tone=0.5)

bark = mat("MAT_Bark", (0.12, 0.07, 0.04), 0.9)
orange = mat("MAT_Pumpkin", (0.75, 0.25, 0.02), 0.5); stem = mat("MAT_Stem", (0.2, 0.16, 0.05), 0.8)
crowns = [mat("MAT_Crown_Amber", (0.72, 0.32, 0.03), 0.7), mat("MAT_Crown_Gold", (0.78, 0.55, 0.06), 0.7),
          mat("MAT_Crown_Rust", (0.5, 0.1, 0.03), 0.7)]

bpy.ops.mesh.primitive_plane_add(size=60, location=(8, 6, 0))
g = bpy.context.active_object; g.name = "SM_Env_Meadow"; g.data.materials.append(grass_mat())
leaves(5200, -3, 18, -2.5, 7)
for i, (x, y, h) in enumerate(((-1.5, 6.5, 3.4), (4.0, 8.5, 4.2), (9.5, 6.8, 3.6), (14.5, 8.0, 4.4), (19, 6.2, 3.2), (1.5, 12, 4.8), (12, 13, 5))):
    tree(x, y, h, crowns[i % 3], i)
for x, y, s in ((3.2, 1.6, 0.32), (3.7, 2.1, 0.22), (13.2, 1.4, 0.36), (12.6, 1.9, 0.2), (-0.8, 1.8, 0.26)):
    pumpkin(x, y, s)

# lumină: soare jos, cald, plus cer
sun = bpy.data.lights.new("LGT_Key_Sun", "SUN"); sun.energy = 4.6; sun.angle = math.radians(9); sun.color = (1.0, 0.82, 0.62)
so = link(bpy.data.objects.new("LGT_Key_Sun", sun)); so.rotation_euler = (math.radians(62), 0, math.radians(-35))
rim = bpy.data.lights.new("LGT_Rim", "SUN"); rim.energy = 1.4; rim.color = (1.0, 0.7, 0.45)
ro = link(bpy.data.objects.new("LGT_Rim", rim)); ro.rotation_euler = (math.radians(70), 0, math.radians(160))
fill = bpy.data.lights.new("LGT_Fill", "SUN"); fill.energy = 1.6; fill.angle = math.radians(25); fill.color = (1.0, 0.86, 0.72)
fo = link(bpy.data.objects.new("LGT_Fill", fill)); fo.rotation_euler = (math.radians(78), 0, math.radians(15))  # umple blana dinspre cameră
w = bpy.data.worlds.new("W_Autumn"); scene.world = w; w.use_nodes = True
nt = w.node_tree; bg = nt.nodes["Background"]; bg.inputs["Strength"].default_value = 1.15
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB")  # cer de după-amiază târzie: piersică la orizont, albastru sus
ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (1.0, 0.62, 0.36, 1)
ramp.color_ramp.elements[1].position = 0.5; ramp.color_ramp.elements[1].color = (0.62, 0.72, 0.88, 1)
e = ramp.color_ramp.elements.new(0.12); e.color = (1.0, 0.88, 0.72, 1)
nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])

# cameră cu DOF
cd = bpy.data.cameras.new("CAM_Track"); cd.lens = 38; cd.dof.use_dof = True; cd.dof.aperture_fstop = 3.5
cam = link(bpy.data.objects.new("CAM_Track", cd)); scene.camera = cam
focus = link(bpy.data.objects.new("PIV_Focus", None)); cd.dof.focus_object = focus

# coregrafie: poza + deplasare + cameră, la fiecare cadru (keyframes în acțiunea „Kygo_Film”)
rig.animation_data_create(); act = bpy.data.actions.new("Kygo_Film"); rig.animation_data.action = act
x = 0.0; camx = 1.4
for f in range(NFR + 1):
    t = f / FPS
    rot, tr = pose_blend(t)
    KA.apply_pose(rig, rot, tr); KA.key_pose(rig, f)
    if f: x += speed_at(t) / FPS
    rig.location = (x, 0, hop_at(t)); rig.keyframe_insert("location", frame=f)
    # la final se întoarce spre cameră (bucurie + șezut), ca în poză
    turn = KA.smooth(0.0, 1.1, (t - 7.4) / 0.9)
    rig.rotation_euler = (0, 0, math.pi / 2 - turn); rig.keyframe_insert("rotation_euler", frame=f)
    camx += ((x + 1.2) - camx) * (1 - math.exp(-2.2 / FPS))
    zoom = KA.smooth(0.0, 1.0, (t - 8.6) / 1.6)  # final: apropiere pe fața lui Kygo
    cam.location = (camx + 3.4 - 2.6 * zoom, -5.6 + 2.3 * zoom, 1.3 - 0.15 * zoom); cam.keyframe_insert("location", frame=f)
    look = Vector((camx - 0.15 - 0.95 * zoom, 0, 0.72 + 0.28 * zoom))
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.keyframe_insert("rotation_euler", frame=f)
    focus.location = (x, 0, 0.7); focus.keyframe_insert("location", frame=f)

scene.frame_start, scene.frame_end = 0, NFR; scene.render.fps = FPS
scene.render.engine = "CYCLES"; scene.cycles.device = "CPU"; scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True; scene.cycles.max_bounces = 8; scene.cycles.diffuse_bounces = 2; scene.cycles.adaptive_threshold = 0.04
scene.cycles.glossy_bounces = 6; scene.cycles.transmission_bounces = 6;  # culoarea părului vine din împrăștieri multiple scene.cycles.use_adaptive_sampling = True
scene.render.resolution_x, scene.render.resolution_y = W, H; scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Base Contrast"
scene.render.image_settings.file_format = "PNG"
scene.render.threads_mode = "AUTO"

rng_arg = next((a.split("=", 1)[1] if "=" in a else ARGS[ARGS.index(a) + 1] for a in ARGS if a.startswith("--frames")), None)
fa, fb = (int(v) for v in rng_arg.split("-")) if rng_arg else (0, NFR)
os.makedirs(FR_DIR, exist_ok=True)
t0 = time.time()
for f in range(fa, fb + 1):
    p = os.path.join(FR_DIR, f"f{f:04d}.png")
    if os.path.exists(p): continue
    scene.frame_set(f); scene.render.filepath = p
    bpy.ops.render.render(write_still=True)
    print(f"frame {f}/{NFR} {time.time() - t0:.0f}s", flush=True)
if "--save" in ARGS:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "kygo-film.blend"), compress=True)
