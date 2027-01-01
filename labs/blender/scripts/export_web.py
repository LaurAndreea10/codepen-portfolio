"""Exportă scena (sau o colecție) ca .glb pentru web: modificatori aplicați, Y-up, doar ce e vizibil.

  blender -b scena.blend -P scripts/export_web.py -- --out ../proiect/assets/scena.glb

Pasul următor, comprimarea (gratuit, fără Blender):
  npx @gltf-transform/cli meshopt scena.glb scena.min.glb
În three.js: loader.setMeshoptDecoder(MeshoptDecoder) din 'three/addons/libs/meshopt_decoder.module.js'.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

from _common import mesh_objects, open_blend, parse_args, triangle_count  # noqa: E402


def export_glb(out, collection=None, animations=True, max_kb=None):
    out = os.path.abspath(out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    targets = mesh_objects(collection) if collection else [o for o in bpy.context.scene.objects if o.visible_get()]
    for o in targets:
        o.select_set(True)
    for o in [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]:  # scheletul vine cu mesh-ul animat
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLB",
        use_selection=True,
        export_apply=True,  # aplică modificatorii în fișier, nu în scenă
        export_yup=True,
        export_animations=animations,
        export_extras=False,
        export_cameras=False,
        export_lights=False,
    )
    kb = os.path.getsize(out) / 1024
    tris = sum(triangle_count(o) for o in targets if o.type == "MESH")
    print(f"✓ {out}: {kb:.0f} KB, {tris} triunghiuri")
    if max_kb and kb > max_kb:
        print(f"✗ peste {max_kb} KB; comprimă cu meshopt sau redu geometria")
        return False
    return True


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--blend")
    p.add_argument("--out", required=True)
    p.add_argument("--collection")
    p.add_argument("--no-animations", action="store_true")
    p.add_argument("--max-kb", type=float, help="limita de mărime, înainte de compresie")
    a = parse_args(p)
    open_blend(a.blend)
    ok = export_glb(a.out, a.collection, not a.no_animations, a.max_kb)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
