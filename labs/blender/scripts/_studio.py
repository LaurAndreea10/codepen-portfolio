"""Studio comun pentru randări de produs și turntable: cameră care încadrează obiectul și lumină în trei puncte."""
import math

import bpy
from mathutils import Vector

from _common import scene_bounds


def setup_studio(objs, engine="CYCLES", samples=64, size=(1080, 1080), transparent=True, lens=50):
    scene = bpy.context.scene
    engines = [e.identifier for e in scene.render.bl_rna.properties["engine"].enum_items]
    if engine.upper().startswith("EEVEE"):  # numele diferă între versiuni: BLENDER_EEVEE_NEXT (4.2–4.x), BLENDER_EEVEE (5.x)
        scene.render.engine = next(e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT") if e in engines)
    else:
        scene.render.engine = engine.upper()
    if scene.render.engine == "CYCLES":
        scene.cycles.samples = samples
        scene.cycles.use_denoising = True
        scene.cycles.device = "CPU"
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"

    lo, hi = scene_bounds(objs)
    center = (lo + hi) / 2
    radius = max((hi - lo).length / 2, 0.01)

    target = bpy.data.objects.get("STUDIO_Target") or bpy.data.objects.new("STUDIO_Target", None)
    if target.name not in scene.collection.objects:
        scene.collection.objects.link(target)
    target.location = center

    cam_data = bpy.data.cameras.get("STUDIO_Cam") or bpy.data.cameras.new("STUDIO_Cam")
    cam_data.lens = lens
    cam = bpy.data.objects.get("STUDIO_Cam") or bpy.data.objects.new("STUDIO_Cam", cam_data)
    if cam.name not in scene.collection.objects:
        scene.collection.objects.link(cam)
    track = cam.constraints.get("Track") or cam.constraints.new("TRACK_TO")
    track.name = "Track"
    track.target = target
    track.track_axis, track.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    scene.camera = cam

    # distanța la care sfera care cuprinde obiectul încape în cadru (sfera e mai mare decât obiectul, deci rămâne margine)
    fov = 2 * math.atan(cam_data.sensor_width / (2 * lens))
    distance = radius * 0.95 / math.sin(fov / 2)

    for name, energy, (az, el) in (("STUDIO_Key", 400, (-45, 35)), ("STUDIO_Fill", 120, (-150, 15)), ("STUDIO_Rim", 300, (90, 50))):
        light_data = bpy.data.lights.get(name) or bpy.data.lights.new(name, "AREA")
        light_data.energy = energy * radius * radius
        light_data.size = radius * 1.5
        light = bpy.data.objects.get(name) or bpy.data.objects.new(name, light_data)
        if light.name not in scene.collection.objects:
            scene.collection.objects.link(light)
        light.location = center + orbit(az, el, distance * 1.2)
        light.rotation_euler = (center - light.location).to_track_quat("-Z", "Y").to_euler()

    if scene.world is None:
        scene.world = bpy.data.worlds.new("STUDIO_World")
    if bpy.app.version < (5, 0, 0):  # din Blender 5, lumea folosește mereu noduri
        scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.8, 0.8, 0.82, 1)
        bg.inputs[1].default_value = 0.3
    return cam, target, center, distance


def orbit(azimuth_deg, elevation_deg, distance):
    az, el = math.radians(azimuth_deg), math.radians(elevation_deg)
    return Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))) * distance
