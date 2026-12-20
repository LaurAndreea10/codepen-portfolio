"""
Blană realistă pentru Kygo în Blender: fire de păr (particule hair + copii cu bucle) pe fiecare parte.
Autor: Laura Andreea

Folosit de render_kygo_film.py și kygo_portrait.py. Skill-uri din blender-skills: groom/hair (densitate,
lungime pe zone, bucle „curl”, aglomerare), lookdev (Principled Hair BSDF cu melanină roșcată).
Firele sunt mai scurte pe bot și pe labe și lipsesc în jurul ochilor și al nasului, ca la tunsoarea teddy.
"""
import bpy, math
from mathutils import Vector

# părțile Kygo: (părinți, lungime, amplitudine buclă, frecvență buclă)
ZONES = {
    "body": (5200, 0.085, 0.022, 7.0), "head": (4200, 0.08, 0.02, 7.5),
    "earL": (1300, 0.1, 0.024, 6.0), "earR": (1300, 0.1, 0.024, 6.0),
    "tail": (900, 0.09, 0.022, 7.0),
    "leg0": (900, 0.06, 0.016, 8.0), "leg1": (900, 0.06, 0.016, 8.0),
    "leg2": (900, 0.06, 0.016, 8.0), "leg3": (900, 0.06, 0.016, 8.0),
}

def hair_material(tone=0.5):
    m = bpy.data.materials.new("MAT_Kygo_Hair"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    h = nt.nodes.new("ShaderNodeBsdfHairPrincipled")
    try:
        h.model = "CHIANG"
    except Exception:
        pass
    h.parametrization = "COLOR"  # culoare directă: caisă-roșcat saturat, ca în poza lui Kygo
    h.inputs["Roughness"].default_value = 0.36
    h.inputs["Radial Roughness"].default_value = 0.6
    h.inputs["Coat"].default_value = 0.1
    # variație între fire (Random din Hair Info): de la roșcat închis la caisă deschis
    info = nt.nodes.new("ShaderNodeHairInfo"); ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.42 * tone, 0.1 * tone, 0.022 * tone, 1)
    ramp.color_ramp.elements[1].color = (0.78 * tone, 0.3 * tone, 0.07 * tone, 1)
    mid = ramp.color_ramp.elements.new(0.55); mid.color = (0.62 * tone, 0.19 * tone, 0.04 * tone, 1)
    nt.links.new(info.outputs["Random"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], h.inputs["Color"])
    nt.links.new(h.outputs[0], out.inputs["Surface"])
    return m

def _face_weights(obj, avoid, radius):
    """Pondere 0 în jurul ochilor și al nasului (puncte în spațiul lumii), 1 în rest."""
    vg = obj.vertex_groups.new(name="VG_Fur_Density")
    mw = obj.matrix_world
    for v in obj.data.vertices:
        p = mw @ v.co; w = 1.0
        for a, r in avoid:
            d = (p - a).length
            if d < r * radius: w = min(w, max(0.0, (d / (r * radius) - 0.55) / 0.45))
        vg.add([v.index], w, "REPLACE")
    return vg

def add_fur(parts, avoid=(), quality=1.0, children=26, tone=0.5):
    """parts: dict nume -> obiect (fiecare cu mesh-ul unei părți). avoid: [(Vector lume, rază)]."""
    mat = hair_material(tone)
    made = []
    for name, (count, length, amp, freq) in ZONES.items():
        o = parts.get(name)
        if not o: continue
        o.data.materials.append(mat); slot = len(o.data.materials)
        mod = o.modifiers.new(f"Fur_{name}", "PARTICLE_SYSTEM")
        ps = mod.particle_system; st = ps.settings; st.name = f"PS_Kygo_{name}"
        st.type = "HAIR"; st.use_advanced_hair = False
        st.count = int(count * quality); st.hair_step = 5
        st.emit_from = "FACE"; st.use_emit_random = True; st.userjit = 0
        st.factor_random = 0.0; st.length_random = 0.25
        st.hair_length = length  # după factorii de viteză: hair_length e derivat din normal_factor
        st.child_type = "INTERPOLATED"
        st.child_percent = 4; st.rendered_child_count = int(children * quality) or 4
        st.child_length = 1.0; st.child_length_threshold = 0.25  # o parte din copii mai scurți
        st.child_radius = 0.02; st.child_roundness = 0.6
        st.clump_factor = 0.55; st.clump_shape = -0.25
        st.kink = "CURL"; st.kink_amplitude = amp; st.kink_frequency = freq
        st.kink_shape = 0.2; st.kink_amplitude_clump = 0.6
        st.roughness_1 = 0.012; st.roughness_1_size = 0.6
        st.roughness_endpoint = 0.01; st.roughness_end_shape = 1.0
        st.display_step = 2; st.render_step = 4
        st.material = slot
        st.root_radius = 1.0; st.tip_radius = 0.15; st.radius_scale = 0.0028; st.shape = -0.2
        if name == "head" and avoid:
            # bot mai scurt: lungimea scade spre nas
            vg = _face_weights(o, avoid, 1.0)
            ps.vertex_group_density = vg.name; ps.vertex_group_length = vg.name
        made.append(ps)
    sc = bpy.context.scene
    try:
        sc.cycles_curves.shape = "RIBBONS"; sc.cycles_curves.subdivisions = 2
    except Exception:
        pass
    return made
