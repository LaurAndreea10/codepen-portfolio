"""Animație turntable: camera face un cerc complet în jurul obiectului. Iese ca MP4 sau ca imagini PNG.

  blender -b produs.blend -P scripts/turntable.py -- --out renders/turntable.mp4 --seconds 6 --fps 30

Exercițiu de animație: keyframe-uri, interpolare liniară, cameră pe traseu, randare video.
"""
import argparse
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

from _common import mesh_objects, open_blend, parse_args  # noqa: E402
from _studio import setup_studio  # noqa: E402


def build_turntable(seconds=6, fps=30, elevation=20, size=(1080, 1080), samples=32, collection=None, transparent=False):
    objs = mesh_objects(collection)
    if not objs:
        raise SystemExit("Nu am găsit niciun obiect mesh.")
    cam, target, center, distance = setup_studio(objs, samples=samples, size=size, transparent=transparent)
    scene = bpy.context.scene
    scene.render.fps = fps
    scene.frame_start, scene.frame_end = 1, max(2, int(seconds * fps))

    # camera stă pe un „braț” (pivot gol în centru); se rotește pivotul, nu camera
    pivot = bpy.data.objects.get("STUDIO_Pivot") or bpy.data.objects.new("STUDIO_Pivot", None)
    if pivot.name not in scene.collection.objects:
        scene.collection.objects.link(pivot)
    pivot.location = center
    pivot.animation_data_clear()
    cam.parent = pivot
    el = math.radians(elevation)
    cam.location = (distance * math.cos(el), 0, distance * math.sin(el))

    pivot.rotation_euler = (0, 0, 0)
    pivot.keyframe_insert("rotation_euler", index=2, frame=scene.frame_start)
    pivot.rotation_euler = (0, 0, 2 * math.pi)
    pivot.keyframe_insert("rotation_euler", index=2, frame=scene.frame_end + 1)  # +1: ultimul cadru nu repetă primul
    _make_linear(pivot)
    return scene.frame_start, scene.frame_end


def _make_linear(obj):
    """Viteză constantă: fără accelerare la început și frânare la final."""
    action = obj.animation_data.action
    curves = getattr(action, "fcurves", None)
    if curves is None:  # Blender 5: canalele stau în straturi și sloturi
        curves = [fc for layer in action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def render(out):
    scene = bpy.context.scene
    out = os.path.abspath(out)
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    if out.lower().endswith(".mp4"):
        settings = scene.render.image_settings
        if "media_type" in settings.bl_rna.properties:  # Blender 5: întâi tipul (video), apoi formatul
            settings.media_type = "VIDEO"
        settings.file_format = "FFMPEG"
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
        scene.render.filepath = out
    else:  # folder de PNG-uri: frame_0001.png …
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = os.path.join(out, "frame_")
    bpy.ops.render.render(animation=True)
    print(f"✓ {out}")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--blend")
    p.add_argument("--out", default="renders/turntable.mp4", help=".mp4 sau un folder pentru PNG-uri")
    p.add_argument("--collection")
    p.add_argument("--seconds", type=float, default=6)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--elevation", type=float, default=20)
    p.add_argument("--size", type=int, nargs=2, default=[1080, 1080], metavar=("W", "H"))
    p.add_argument("--samples", type=int, default=32)
    p.add_argument("--save", help="salvează scena cu animația ca .blend nou")
    a = parse_args(p)
    open_blend(a.blend)
    build_turntable(a.seconds, a.fps, a.elevation, tuple(a.size), a.samples, a.collection)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.save), copy=True)
    render(a.out)


if __name__ == "__main__":
    main()
