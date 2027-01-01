"""Randări de produs din mai multe unghiuri, pe fundal transparent: gata de pus în Canva sau pe o pagină.

  blender -b produs.blend -P scripts/product_shots.py -- --out renders/ --angles 0 45 90 --size 1080 1080

Folosește Cycles pe CPU (merge oriunde). Pentru previzualizări rapide: --samples 16.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

from _common import mesh_objects, open_blend, parse_args  # noqa: E402
from _studio import orbit, setup_studio  # noqa: E402


def render_shots(out_dir, angles, elevation=20, size=(1080, 1080), samples=64, transparent=True, collection=None, engine="CYCLES"):
    objs = mesh_objects(collection)
    if not objs:
        raise SystemExit("Nu am găsit niciun obiect mesh de randat.")
    cam, _target, center, distance = setup_studio(objs, engine=engine, samples=samples, size=size, transparent=transparent)
    os.makedirs(out_dir, exist_ok=True)
    files = []
    for az in angles:
        cam.location = center + orbit(az, elevation, distance)
        path = os.path.abspath(os.path.join(out_dir, f"shot_{int(az) % 360:03d}.png"))
        bpy.context.scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        files.append(path)
        print(f"✓ {path}")
    return files


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--blend")
    p.add_argument("--out", default="renders")
    p.add_argument("--collection")
    p.add_argument("--angles", type=float, nargs="+", default=[-90, -45, 0, -135], help="unghiuri în grade în jurul axei Z; -90 = din față (Blender privește dinspre -Y)")
    p.add_argument("--elevation", type=float, default=20)
    p.add_argument("--size", type=int, nargs=2, default=[1080, 1080], metavar=("W", "H"))
    p.add_argument("--samples", type=int, default=64)
    p.add_argument("--engine", default="CYCLES", choices=["CYCLES", "EEVEE"])
    p.add_argument("--opaque", action="store_true", help="fundal plin în loc de transparent")
    a = parse_args(p)
    open_blend(a.blend)
    render_shots(a.out, a.angles, a.elevation, tuple(a.size), a.samples, not a.opaque, a.collection, a.engine)


if __name__ == "__main__":
    main()
