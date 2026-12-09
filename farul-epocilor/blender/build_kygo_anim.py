"""
Kygo animat în Blender — schelet + 7 clipuri pentru jocuri (Forge3D) și pentru clipul video
Autor: Laura Andreea

Rulează headless:  python3 build_kygo_anim.py
Intrare : assets/forge3d/kygo-blender.json (modelul din build_kygo.py)
Ieșire  : assets/forge3d/kygo-anim.json       clipurile, eșantionate din acțiunile Blender (pentru jocuri)
          farul-epocilor/assets/kygo-animat.glb  mesh cu schelet + toate acțiunile (glTF, Y sus)
          farul-epocilor/assets/kygo-animat.blend scena, de deschis și ajustat de mână în Blender

Skill-uri din blender-skills: rigging (schelet pe pivoturile din joc, skinning rigid pe părți),
animation (acțiuni separate, bucle fără cusătură, ease la tranziții), export-pipeline (glTF + JSON compact).

Scheletul are exact articulațiile pe care le folosesc jocurile: body, head, earL, earR, tail, leg0..leg3.
Fiecare clip e o acțiune Blender. Exportul citește poza evaluată din Blender la fiecare cadru și o
transformă în rotații relative la poza de repaus din three.js, așa că o acțiune editată de mână în
.blend ajunge în joc rulând din nou scriptul.
"""
import bpy, math, json, os, base64, struct, sys
from mathutils import Vector, Matrix, Euler, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "assets", "forge3d", "kygo-blender.json")
OUT_JSON = os.path.join(ROOT, "assets", "forge3d", "kygo-anim.json")
OUT_DIR = os.path.join(HERE, "..", "assets")
FPS = 30

# three (Y sus, Z spre cameră)  <->  Blender (Z sus, -Y înainte)
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # three -> blender
CI = C.inverted()
def B(x, y, z):
    return Vector((x, -z, y))

HEAD = (0.0, 1.15, 0.42); HS = 1.14
EAR = {"earL": (-1, 0), "earR": (1, 1)}
PIV = {  # pivoturile grupurilor din Forge3D.models.kygo (spațiu three)
    "body": (0, 0, 0), "head": HEAD, "tail": (0, 0.92, -0.46),
    "earL": (HEAD[0] - 0.3 * HS, HEAD[1] + 0.06 * HS, HEAD[2] + 0.02 * HS),
    "earR": (HEAD[0] + 0.3 * HS, HEAD[1] + 0.06 * HS, HEAD[2] + 0.02 * HS),
}
for i, (x, z) in enumerate(((-0.19, 0.27), (0.19, 0.27), (-0.19, -0.27), (0.19, -0.27))):
    PIV[f"leg{i}"] = (x, 0.5, z)
BODY_CENTER = (0, 0.7, -0.02)  # corpul se rotește în jurul centrului, nu al originii
PARENT = {"body": None, "head": "body", "earL": "head", "earR": "head", "tail": "body",
          "leg0": "body", "leg1": "body", "leg2": "body", "leg3": "body"}
BONES = list(PARENT)
# fața (spațiul local al capului, three, nescalat) — aceleași valori ca în Forge3D
FACE = {"eye": (0.12, 0.055, 0.325), "nose": (0, -0.065, 0.445), "mouth": (0, -0.185, 0.385), "tongue": (0, -0.245, 0.415)}
BOW = (0.76, 0.6)  # papionul (y, z în spațiul corpului), scos din blana de pe piept
SHINE_DOTS = True  # randarea realistă le oprește: ochii lucioși reflectă lumina singuri
COATS = ("#d8762e", "#b85e22", "#e48d4a")

def srgb2lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c]

def unb64(s, fmt, size):
    raw = base64.b64decode(s); n = len(raw) // size
    return struct.unpack("<%d%s" % (n, fmt), raw)

# ------------------------------------------------------------------ clipurile (în termeni three.js)
# Fiecare clip întoarce, pentru momentul t (secunde), rotații Euler XYZ (three) pe articulație și
# deplasarea corpului. Pozitiv pe X la picioare = laba spre spate; la cap = botul în jos.
TAU = 2 * math.pi
def sn(t, T, k=1.0, ph=0.0):
    return math.sin(TAU * (k * t / T + ph))
def smooth(a, b, u):
    u = max(0.0, min(1.0, u)); u = u * u * (3 - 2 * u); return a + (b - a) * u
def keyed(t, keys):
    """keys: [(timp, valoare)], interpolare smoothstep între chei."""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1: return smooth(v0, v1, (t - t0) / max(1e-6, t1 - t0))
    return keys[-1][1]

def zero():
    return {b: [0.0, 0.0, 0.0] for b in BONES}, [0.0, 0.0, 0.0]

def clip_idle(t, T):
    r, p = zero()
    p[1] = 0.012 * sn(t, T)                       # respirație
    r["body"][0] = 0.015 * sn(t, T, 1, 0.25)
    r["head"][0] = 0.05 * sn(t, T, 1, 0.1) - 0.03
    r["head"][2] = 0.07 * sn(t, T, 1, 0.6)        # înclină capul, curios
    r["head"][1] = 0.08 * sn(t, T, 1, 0.35)
    r["tail"][2] = 0.32 * sn(t, T, 3)
    r["earL"][2] = -0.035 * sn(t, T, 1, 0.1); r["earR"][2] = 0.035 * sn(t, T, 1, 0.4)
    return r, p

def clip_walk(t, T):
    r, p = zero()
    for i, ph in enumerate((0.0, 0.5, 0.5, 0.0)):  # perechi în diagonală
        r[f"leg{i}"][0] = -0.5 * sn(t, T, 1, ph)
    p[1] = 0.022 * (0.5 + 0.5 * sn(t, T, 2, 0.25))
    r["body"][2] = 0.04 * sn(t, T)
    r["body"][0] = 0.015 * sn(t, T, 2)
    r["head"][0] = 0.06 * sn(t, T, 2, 0.6)
    r["head"][2] = -0.035 * sn(t, T)
    r["tail"][2] = 0.45 * sn(t, T, 2)
    for e, sd in (("earL", -1), ("earR", 1)):
        r[e][2] = sd * 0.12 * sn(t, T, 2, 0.1 + (0.2 if sd > 0 else 0))
        r[e][0] = 0.08 * sn(t, T, 2, 0.3)
    return r, p

def clip_run(t, T):
    r, p = zero()
    for i, ph in enumerate((0.0, 0.08, 0.5, 0.58)):  # galop: față împreună, spate împreună
        r[f"leg{i}"][0] = -0.85 * sn(t, T, 1, ph)
    r["body"][0] = 0.12 * sn(t, T, 1, 0.25)
    p[1] = 0.075 * (0.5 + 0.5 * sn(t, T, 1, 0.0))
    r["head"][0] = -0.1 * sn(t, T, 1, 0.25)
    r["tail"][0] = -0.25; r["tail"][2] = 0.3 * sn(t, T, 2)
    for e, sd in (("earL", -1), ("earR", 1)):
        r[e][0] = 0.4 + 0.18 * sn(t, T, 1, 0.1)   # urechile flutură pe spate
        r[e][2] = sd * (0.18 + 0.1 * sn(t, T, 1, 0.3))
    return r, p

def clip_jump(t, T):
    r, p = zero(); u = t / T
    p[1] = keyed(u, [(0, 0), (0.18, -0.07), (0.32, 0.05), (0.62, 0.03), (0.76, -0.06), (1, 0)])
    r["body"][0] = keyed(u, [(0, 0), (0.18, 0.1), (0.32, -0.28), (0.5, -0.05), (0.7, 0.16), (1, 0)])
    front = keyed(u, [(0, 0), (0.18, 0.15), (0.32, -0.75), (0.5, -1.0), (0.7, -0.45), (1, 0)])
    back = keyed(u, [(0, 0), (0.18, -0.2), (0.32, 0.85), (0.5, 0.45), (0.7, 0.2), (1, 0)])
    r["leg0"][0] = r["leg1"][0] = front; r["leg2"][0] = r["leg3"][0] = back
    r["leg1"][0] += 0.06 * math.sin(math.pi * u); r["leg3"][0] -= 0.06 * math.sin(math.pi * u)
    r["head"][0] = keyed(u, [(0, 0), (0.18, -0.08), (0.32, 0.12), (0.5, -0.05), (0.7, -0.12), (1, 0)])
    ear = keyed(u, [(0, 0), (0.2, -0.15), (0.35, 0.55), (0.6, 0.35), (0.75, -0.3), (0.88, 0.1), (1, 0)])
    r["earL"][0] = r["earR"][0] = ear
    r["tail"][0] = keyed(u, [(0, 0), (0.3, -0.35), (0.7, -0.2), (1, 0)])
    r["tail"][2] = 0.25 * math.sin(TAU * 2 * u)
    return r, p

def clip_sniff(t, T):
    r, p = zero()
    for i, ph in enumerate((0.0, 0.5, 0.5, 0.0)):
        r[f"leg{i}"][0] = -0.28 * sn(t, T, 2, ph) + (-0.08 if i < 2 else 0.04)
    r["body"][0] = 0.12; p[1] = -0.035 + 0.01 * sn(t, T, 4, 0.25)
    r["head"][0] = 0.48 + 0.05 * sn(t, T, 8)      # adulmecă: mișcări mici, repezi
    r["head"][1] = 0.3 * sn(t, T)                 # caută urma stânga-dreapta
    r["head"][2] = 0.06 * sn(t, T, 1, 0.25)
    r["tail"][0] = -0.12; r["tail"][2] = 0.5 * sn(t, T, 6)  # entuziasmat
    for e, sd in (("earL", -1), ("earR", 1)):
        r[e][0] = -0.22 + 0.05 * sn(t, T, 8, 0.2)
        r[e][2] = sd * 0.08 - 0.12 * sn(t, T, 1, 0.1)
    return r, p

def clip_sit(t, T):
    r, p = zero()
    r["body"][0] = -0.55; p[1] = -0.16; p[2] = -0.04
    r["leg0"][0] = r["leg1"][0] = 0.55
    r["leg2"][0] = r["leg3"][0] = -1.0
    r["leg2"][2] = -0.18; r["leg3"][2] = 0.18
    r["head"][0] = 0.42 + 0.03 * sn(t, T, 1, 0.2)
    r["head"][2] = 0.1 * sn(t, T)
    r["tail"][0] = -0.35; r["tail"][2] = 0.35 * sn(t, T, 4)
    r["earL"][2] = -0.04 * sn(t, T, 1, 0.1); r["earR"][2] = 0.04 * sn(t, T, 1, 0.3)
    return r, p

def clip_happy(t, T):
    r, p = zero()
    hop = 0.5 - 0.5 * math.cos(TAU * t / T)
    p[1] = 0.11 * hop
    r["body"][0] = -0.08 * sn(t, T, 1, 0.1)
    r["leg0"][0] = r["leg1"][0] = -0.35 * hop
    r["leg2"][0] = r["leg3"][0] = 0.3 * hop
    r["head"][2] = 0.14 * sn(t, T, 1, 0.5 / 2); r["head"][0] = -0.06 * hop
    r["tail"][2] = 0.6 * sn(t, T, 2)
    for e, sd in (("earL", -1), ("earR", 1)):
        r[e][0] = 0.35 * hop - 0.1; r[e][2] = sd * 0.15 * sn(t, T, 1, 0.2)
    return r, p

CLIPS = {  # nume: (funcție, durată s, buclă)
    "idle": (clip_idle, 2.4, True), "walk": (clip_walk, 0.8, True), "run": (clip_run, 0.42, True),
    "jump": (clip_jump, 0.9, False), "sniff": (clip_sniff, 1.6, True), "sit": (clip_sit, 2.0, True),
    "happy": (clip_happy, 0.5, True),
}

def pose_at(name, t):
    fn, T, loop = CLIPS[name]
    if loop: t = t % T
    return fn(min(t, T), T)

# ------------------------------------------------------------------ scena: Kygo din kygo-blender.json
def build_kygo(extras=True):
    data = json.load(open(SRC))
    cols = [srgb2lin(h) for h in COATS]
    parts = {}
    for name, part in data["parts"].items():
        n = part["count"]
        pos = unb64(part["p"], "f", 4); ks = unb64(part["k"], "B", 1); ss = unb64(part["s"], "B", 1)
        idx = unb64(part["i"], "H", 2)
        sc = HS if name in ("head", "earL", "earR") else 1.0
        rz = 0.0
        if name in EAR: rz = EAR[name][0] * 0.12
        R0 = Matrix.Rotation(rz, 4, "Z")  # înclinarea de repaus a urechilor (three Z)
        piv = Vector(PIV[name])
        verts = []
        for i in range(n):
            v3 = (R0 @ Vector((pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]))) * sc + piv
            verts.append(B(*v3))
        faces = [idx[i:i + 3] for i in range(0, len(idx), 3)]
        me = bpy.data.meshes.new(f"ME_Kygo_{name}"); me.from_pydata(verts, [], faces); me.update()
        for poly in me.polygons: poly.use_smooth = True
        ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        for i in range(n):
            c = cols[ks[i]]; f = (ss[i] / 255) ** 1.4
            ca.data[i].color = (c[0] * f, c[1] * f, c[2] * f, 1)
        o = bpy.data.objects.new(f"SM_Char_Kygo_{name}", me); bpy.context.scene.collection.objects.link(o)
        parts[name] = o
    if extras:  # nas, ochi, limbă, papion (în joc sunt deja geometrii separate)
        def head_pt(x, y, z):
            return B(HEAD[0] + x * HS, HEAD[1] + y * HS, HEAD[2] + z * HS)
        def ball(name, at, r, scl, mat, bone):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=10, location=at)
            o = bpy.context.active_object; o.name = name; o.scale = scl
            o.data.materials.append(mat); bpy.ops.object.shade_smooth(); o["bone"] = bone; return o
        dark = mat_simple("MAT_Kygo_Dark", (0.006, 0.004, 0.003), 0.06)
        nosem = mat_simple("MAT_Kygo_Nose", (0.01, 0.007, 0.006), 0.22)
        pink = mat_simple("MAT_Kygo_Tongue", (0.9, 0.22, 0.32), 0.3)
        shine = mat_simple("MAT_Kygo_Shine", (1, 1, 1), 0.1, emit=2.0)
        cream = polka_material()
        mouth = mat_simple("MAT_Kygo_Mouth", (0.09, 0.015, 0.015), 0.4)
        # v2, după poză: nas mare, gura deschisă cu limba scoasă, ochi mai mici și adânciți în blană
        parts["nose"] = ball("SM_Kygo_Nose", head_pt(*FACE["nose"]), 0.06 * HS, (1.3, 0.95, 0.95), nosem, "head")
        parts["mouth"] = ball("SM_Kygo_Mouth", head_pt(*FACE["mouth"]), 0.065 * HS, (1.5, 0.8, 0.55), mouth, "head")
        parts["tongue"] = ball("SM_Kygo_Tongue", head_pt(*FACE["tongue"]), 0.055 * HS, (1, 1.3, 0.45), pink, "head")
        parts["tongue"].rotation_euler = (0.5, 0, 0)
        for k, sd in enumerate((-1, 1)):
            x = sd * FACE["eye"][0]
            parts[f"eye{k}"] = ball(f"SM_Kygo_Eye{k}", head_pt(x, FACE["eye"][1], FACE["eye"][2]), 0.053 * HS, (1, 1, 1), dark, "head")
            if SHINE_DOTS:
                parts[f"shine{k}"] = ball(f"SM_Kygo_Shine{k}", head_pt(x + 0.015, FACE["eye"][1] + 0.02, FACE["eye"][2] + 0.045), 0.013 * HS, (1, 1, 1), shine, "head")
        for k, sd in enumerate((-1, 1)):
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.13, depth=0.24, location=B(sd * 0.12, BOW[0], BOW[1]))
            o = bpy.context.active_object; o.name = f"SM_Kygo_Bow{k}"
            o.rotation_euler = (0.3, -sd * math.pi / 2, 0); o.scale = (1, 0.45, 1)  # vârful aripii spre nod
            o.data.materials.append(cream); o["bone"] = "body"; parts[f"bow{k}"] = o
        parts["knot"] = ball("SM_Kygo_Knot", B(0, BOW[0], BOW[1] + 0.01), 0.052, (1, 0.7, 1), cream, "body")
    return parts

def mat_simple(name, rgb, rough, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1); b.inputs["Emission Strength"].default_value = emit
    return m

def polka_material():
    """Papion crem cu buline maro, ca în poza lui Kygo (Voronoi F1 pe coordonatele obiectului)."""
    m = bpy.data.materials.new("MAT_Kygo_Bow"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.55
    tc = nt.nodes.new("ShaderNodeTexCoord"); vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 24
    vo.inputs["Randomness"].default_value = 0.15
    cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
    cr.color_ramp.elements[0].color = (0.2, 0.08, 0.04, 1); cr.color_ramp.elements[1].position = 0.34
    cr.color_ramp.elements[1].color = (0.93, 0.89, 0.82, 1)
    nt.links.new(tc.outputs["Object"], vo.inputs["Vector"]); nt.links.new(vo.outputs["Distance"], cr.inputs["Fac"])
    nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    return m

def fur_material():
    m = bpy.data.materials.new("MAT_Kygo_Fur"); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.9
    try:
        b.inputs["Sheen Weight"].default_value = 0.6; b.inputs["Sheen Roughness"].default_value = 0.4
        b.inputs["Sheen Tint"].default_value = (1.0, 0.75, 0.55, 1)
    except KeyError:
        pass
    a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
    nt.links.new(a.outputs[0], b.inputs["Base Color"])
    return m

def build_rig():
    arm = bpy.data.armatures.new("ARM_Kygo"); rig = bpy.data.objects.new("RIG_Kygo", arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT")
    eb = {}
    for name in BONES:
        b = arm.edit_bones.new(name)
        h = Vector(BODY_CENTER if name == "body" else PIV[name])
        tail_dir = {"body": (0, 0, 0.35), "head": (0, 0.3, 0.1), "tail": (0, 0.25, -0.05)}.get(name, (0, -0.3, 0))
        b.head = B(*h); b.tail = B(*(h + Vector(tail_dir)))
        b.roll = 0; eb[name] = b
    for name, par in PARENT.items():
        if par: eb[name].parent = eb[par]; eb[name].use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in rig.pose.bones: pb.rotation_mode = "QUATERNION"
    return rig

# K_b: transformarea „delta” a articulației față de părinte, în spațiul armăturii, la repaus
def delta_matrix(name, eul, trans):
    q3 = Euler(eul, "XYZ").to_matrix().to_4x4()
    Rb = C @ q3 @ CI
    h = B(*(BODY_CENTER if name == "body" else PIV[name]))
    K = Matrix.Translation(h) @ Rb @ Matrix.Translation(-h)
    if name == "body": K = Matrix.Translation(B(*trans)) @ K
    return K

def apply_pose(rig, rot, trans):
    for pb in rig.pose.bones:
        A = pb.bone.matrix_local
        pb.matrix_basis = A.inverted() @ delta_matrix(pb.name, rot[pb.name], trans) @ A

def key_pose(rig, frame):
    for pb in rig.pose.bones:
        pb.keyframe_insert("rotation_quaternion", frame=frame)
        if pb.name == "body": pb.keyframe_insert("location", frame=frame)

def new_action(rig, name):
    rig.animation_data_create(); rig.animation_data.action = None
    act = bpy.data.actions.new(name); act.use_fake_user = True
    rig.animation_data.action = act
    return act

def bake_clip(rig, name):
    fn, T, loop = CLIPS[name]
    act = new_action(rig, f"Kygo_{name}")
    n = int(round(T * FPS))
    for f in range(n + 1):
        rot, tr = pose_at(name, f / FPS if f < n or not loop else 0.0)
        apply_pose(rig, rot, tr); key_pose(rig, f)
    for fc in iter_fcurves(act):
        for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    return act, n

def iter_fcurves(act):
    if hasattr(act, "fcurves") and len(getattr(act, "fcurves", [])):
        return list(act.fcurves)
    out = []  # acțiuni cu sloturi (Blender 4.4+)
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for bag in strip.channelbags: out += list(bag.fcurves)
    return out

def assign(rig, act):
    ad = rig.animation_data; ad.action = act
    if hasattr(ad, "action_slot") and ad.action_slot is None and len(act.slots):
        ad.action_slot = act.slots[0]

def sample(rig, act, n, loop):
    """Citește poza evaluată din Blender și o duce în spațiul grupurilor din three.js."""
    assign(rig, act); scene = bpy.context.scene
    rest = {b.name: b.matrix_local.copy() for b in rig.data.bones}
    track = {b: [] for b in BONES}; pos = []
    frames = range(n) if loop else range(n + 1)
    for f in frames:
        scene.frame_set(f)
        Mw = {pb.name: pb.matrix @ rest[pb.name].inverted() for pb in rig.pose.bones}
        for b in BONES:
            par = PARENT[b]
            K = (Mw[par].inverted() @ Mw[b]) if par else Mw[b]
            K3 = CI @ K @ C
            q = K3.to_quaternion().normalized()
            track[b] += [q.x, q.y, q.z, q.w]
            if b == "body":
                t = K3.to_translation(); pos += [t.x, t.y, t.z]
    return track, pos, len(frames)

def q16(vals, scale):
    return base64.b64encode(struct.pack("<%dh" % len(vals), *[max(-32767, min(32767, int(round(v * scale)))) for v in vals])).decode()

# ------------------------------------------------------------------ main
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene; scene.render.fps = FPS
    parts = build_kygo(extras=True)
    fur = fur_material()
    rig = build_rig()
    # skinning rigid: fiecare parte urmează o singură articulație (pondere 1)
    for name, o in parts.items():
        bone = o.get("bone", name)
        if o.data.materials.__len__() == 0: o.data.materials.append(fur)
        vg = o.vertex_groups.new(name=bone); vg.add(list(range(len(o.data.vertices))), 1.0, "REPLACE")
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts.values(): o.select_set(True)
    bpy.context.view_layer.objects.active = parts["body"]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); mesh = bpy.context.active_object; mesh.name = "SM_Char_Kygo"
    mesh.parent = rig; mod = mesh.modifiers.new("Armature", "ARMATURE"); mod.object = rig

    out = {"version": 1, "author": "Laura Andreea", "tool": f"Blender {bpy.app.version_string} (bpy)",
           "note": "Clipuri pentru Forge3D.models.kygo. q: cuaternioni (x,y,z,w) ×32767, relativi la repausul grupului "
                   "(se înmulțesc la stânga rotației de repaus). p: deplasarea grupului b ×10000. Eșantionat din acțiunile Blender.",
           "fps": FPS, "bones": BONES, "clips": {}}
    for name, (fn, T, loop) in CLIPS.items():
        act, n = bake_clip(rig, name)
        track, pos, count = sample(rig, act, n, loop)
        out["clips"][name] = {"loop": loop, "duration": round(T, 4), "frames": count,
                              "q": {b: q16(track[b], 32767) for b in BONES}, "p": q16(pos, 10000)}
        print(f"clip {name}: {count} cadre")
    json.dump(out, open(OUT_JSON, "w"), separators=(",", ":"))
    print("json", os.path.getsize(OUT_JSON), "bytes")

    # NLA: fiecare acțiune pe pista ei, ca exportul glTF să le ia pe toate
    ad = rig.animation_data; ad.action = None
    for act in [a for a in bpy.data.actions if a.name.startswith("Kygo_")]:
        tr = ad.nla_tracks.new(); tr.name = act.name; st = tr.strips.new(act.name, 0, act); tr.mute = True
    scene.frame_set(0)
    os.makedirs(OUT_DIR, exist_ok=True)
    glb = os.path.join(OUT_DIR, "kygo-animat.glb")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_yup=True, export_animations=True,
                              export_animation_mode="NLA_TRACKS", export_skins=True, export_vertex_color="ACTIVE",
                              export_materials="EXPORT", export_lights=False, export_cameras=False)
    print("glb", os.path.getsize(glb), "bytes")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, "kygo-animat.blend"), compress=True)

if __name__ == "__main__":
    main()
