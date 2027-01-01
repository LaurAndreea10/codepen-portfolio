"""Creează niveluri de detaliu (LOD) pentru jocuri și web: copii decimate ale fiecărui obiect.

  blender -b asset.blend -P scripts/make_lods.py -- --ratios 0.5 0.2 --save asset_lods.blend

Pentru fiecare obiect `Nume` apar `Nume_LOD1`, `Nume_LOD2`… în colecțiile `LOD1`, `LOD2`…
Originalul rămâne neatins (LOD0). În three.js le pui într-un `THREE.LOD`.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

from _common import mesh_objects, open_blend, parse_args, triangle_count  # noqa: E402


def make_lods(ratios, collection=None):
    sources = [o for o in mesh_objects(collection) if "_LOD" not in o.name]
    report = []
    for level, ratio in enumerate(ratios, start=1):
        coll_name = f"LOD{level}"
        coll = bpy.data.collections.get(coll_name) or bpy.data.collections.new(coll_name)
        if coll.name not in bpy.context.scene.collection.children:
            bpy.context.scene.collection.children.link(coll)
        for src in sources:
            name = f"{src.name}_LOD{level}"
            if name in bpy.data.objects:
                bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)
            lod = src.copy()
            lod.data = src.data.copy()
            lod.name = name
            coll.objects.link(lod)
            dec = lod.modifiers.new("LOD_Decimate", "DECIMATE")
            dec.ratio = ratio
            dec.use_collapse_triangulate = True
            report.append({"object": src.name, "level": level, "ratio": ratio, "lod0": triangle_count(src), "triangles": triangle_count(lod)})
    return report


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--blend")
    p.add_argument("--collection")
    p.add_argument("--ratios", type=float, nargs="+", default=[0.5, 0.2])
    p.add_argument("--save", help="salvează rezultatul ca .blend nou (originalul nu se suprascrie)")
    a = parse_args(p)
    open_blend(a.blend)
    for r in make_lods(a.ratios, a.collection):
        print(f"{r['object']} LOD{r['level']}: {r['lod0']} → {r['triangles']} triunghiuri ({r['ratio']:.0%})")
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.save), copy=True)
        print(f"✓ salvat {a.save}")


if __name__ == "__main__":
    main()
