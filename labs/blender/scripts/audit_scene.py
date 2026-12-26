"""Auditează o scenă înainte de export: triunghiuri, scale neaplicat, UV-uri, n-gons, materiale, texturi.

  blender -b scena.blend -P scripts/audit_scene.py -- --budget budgets/web.json --report raport.json

Iese cu codul 1 dacă scena depășește bugetul, ca să poată opri un CI sau un script de export.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

from _common import mesh_objects, open_blend, parse_args, triangle_count  # noqa: E402

DEFAULT_BUDGET = {"max_triangles": 100_000, "max_materials": 32, "max_texture_px": 2048, "max_object_triangles": 30_000}


def audit(collection=None, budget=None):
    budget = {**DEFAULT_BUDGET, **(budget or {})}
    objects, problems = [], []
    total = 0
    for obj in mesh_objects(collection):
        tris = triangle_count(obj)
        total += tris
        me = obj.data
        ngons = sum(1 for p in me.polygons if len(p.vertices) > 4)
        info = {
            "name": obj.name,
            "triangles": tris,
            "ngons": ngons,
            "uv_layers": len(me.uv_layers),
            "materials": [s.material.name for s in obj.material_slots if s.material],
            "scale_applied": all(abs(s - 1) < 1e-4 for s in obj.scale),
            "modifiers": [m.type for m in obj.modifiers],
        }
        objects.append(info)
        if not info["scale_applied"]:
            problems.append(f"{obj.name}: scale neaplicat {tuple(round(s, 3) for s in obj.scale)} (Ctrl+A → Scale)")
        if info["uv_layers"] == 0 and any(_material_uses_image(s.material) for s in obj.material_slots if s.material):
            problems.append(f"{obj.name}: are textură, dar nu are UV-uri")
        if tris > budget["max_object_triangles"]:
            problems.append(f"{obj.name}: {tris} triunghiuri, peste {budget['max_object_triangles']} pe obiect")

    materials = sorted({m for o in objects for m in o["materials"]})
    textures = []
    for img in bpy.data.images:
        if img.users and img.size[0]:
            textures.append({"name": img.name, "px": list(img.size)})
            if max(img.size) > budget["max_texture_px"]:
                problems.append(f"textura {img.name}: {img.size[0]}×{img.size[1]}, peste {budget['max_texture_px']} px")
    if total > budget["max_triangles"]:
        problems.append(f"scena: {total} triunghiuri, peste bugetul de {budget['max_triangles']}")
    if len(materials) > budget["max_materials"]:
        problems.append(f"scena: {len(materials)} materiale, peste {budget['max_materials']}")

    objects.sort(key=lambda o: -o["triangles"])
    return {
        "triangles": total,
        "objects": len(objects),
        "materials": len(materials),
        "textures": textures,
        "heaviest": objects[:10],
        "problems": problems,
        "budget": budget,
        "ok": not problems,
    }


def _material_uses_image(mat):
    return bool(mat.use_nodes and any(n.type == "TEX_IMAGE" and n.image for n in mat.node_tree.nodes))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--blend", help="fișierul .blend (doar în modul python)")
    p.add_argument("--collection", help="auditează doar o colecție")
    p.add_argument("--budget", help="JSON cu limite, vezi budgets/web.json")
    p.add_argument("--report", help="scrie raportul JSON aici")
    a = parse_args(p)
    open_blend(a.blend)
    budget = json.load(open(a.budget, encoding="utf-8")) if a.budget else None
    result = audit(a.collection, budget)
    text = json.dumps(result, ensure_ascii=False, indent=2)
    if a.report:
        with open(a.report, "w", encoding="utf-8") as f:
            f.write(text)
    print(f"{result['triangles']} triunghiuri · {result['objects']} obiecte · {result['materials']} materiale")
    for prob in result["problems"]:
        print(f"  ✗ {prob}")
    print("✓ în buget" if result["ok"] else f"✗ {len(result['problems'])} probleme")
    sys.exit(0 if result["ok"] else 1)


if __name__ == "__main__":
    main()
