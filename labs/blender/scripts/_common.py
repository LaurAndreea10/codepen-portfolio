"""Funcții comune pentru scripturile din labs/blender.

Fiecare script rulează în două feluri:
  blender -b scena.blend -P scripts/<script>.py -- [argumente]
  python scripts/<script>.py [argumente]   (cu modulul bpy instalat: pip install bpy)
"""
import argparse
import os
import sys

import bpy


def parse_args(parser: argparse.ArgumentParser) -> argparse.Namespace:
    """Argumentele de după `--` când rulează în Blender; altfel toate argumentele."""
    argv = sys.argv
    argv = argv[argv.index("--") + 1:] if "--" in argv else argv[1:]
    return parser.parse_args(argv)


def open_blend(path: str | None) -> None:
    """Deschide un .blend dacă e dat (util în modul `python`, unde nu există `-b scena.blend`)."""
    if path:
        bpy.ops.wm.open_mainfile(filepath=os.path.abspath(path))


def mesh_objects(collection: str | None = None):
    objs = bpy.data.collections[collection].all_objects if collection else bpy.context.scene.objects
    return [o for o in objs if o.type == "MESH"]


def triangle_count(obj, evaluated: bool = True) -> int:
    """Triunghiuri după modificatori (ce ajunge efectiv în export)."""
    if evaluated:
        deps = bpy.context.evaluated_depsgraph_get()
        eval_obj = obj.evaluated_get(deps)
        mesh = eval_obj.to_mesh()
        try:
            return sum(len(p.vertices) - 2 for p in mesh.polygons)
        finally:
            eval_obj.to_mesh_clear()
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)


def scene_bounds(objs):
    """Cutia (min, max) care cuprinde obiectele, în coordonate globale."""
    from mathutils import Vector

    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi
