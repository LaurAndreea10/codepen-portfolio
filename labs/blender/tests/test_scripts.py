"""Teste pentru scripturile din labs/blender. Rulează cu modulul bpy: pip install bpy pytest && pytest tests/"""
import json
import os
import sys

import pytest

bpy = pytest.importorskip("bpy")
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "scripts"))

from audit_scene import audit  # noqa: E402
from export_web import export_glb  # noqa: E402
from make_lods import make_lods  # noqa: E402
from product_shots import render_shots  # noqa: E402
from turntable import build_turntable, render  # noqa: E402


@pytest.fixture(autouse=True)
def empty_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    yield


def add_sphere(name="Sfera", subdiv=4, scale=1.0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (scale, scale, scale)
    return obj


def test_audit_numara_triunghiurile_si_respecta_bugetul():
    add_sphere(subdiv=3)  # 320 de triunghiuri
    r = audit(budget={"max_triangles": 1000})
    assert r["triangles"] == 320
    assert r["ok"] is True


def test_audit_semnaleaza_scale_neaplicat_si_buget_depasit():
    add_sphere(subdiv=5, scale=2.0)  # 5120 de triunghiuri
    r = audit(budget={"max_triangles": 1000})
    assert r["ok"] is False
    assert any("scale neaplicat" in p for p in r["problems"])
    assert any("peste bugetul" in p for p in r["problems"])


def test_audit_numara_triunghiurile_dupa_modificatori():
    obj = add_sphere(subdiv=2)  # 80
    obj.modifiers.new("Sub", "SUBSURF").levels = 1  # fiecare triunghi → 3 quaduri = 6 triunghiuri
    assert audit()["triangles"] == 480


def test_export_glb_scrie_fisierul(tmp_path):
    add_sphere(subdiv=3)
    out = tmp_path / "sfera.glb"
    assert export_glb(str(out)) is True
    assert out.exists() and out.read_bytes()[:4] == b"glTF"


def test_export_glb_respecta_limita_de_marime(tmp_path):
    add_sphere(subdiv=6)
    assert export_glb(str(tmp_path / "mare.glb"), max_kb=1) is False


def test_lod_uri_reduc_triunghiurile_si_pastreaza_originalul():
    src = add_sphere(subdiv=4)  # 1280
    report = make_lods([0.5, 0.2])
    assert [r["level"] for r in report] == [1, 2]
    assert report[0]["lod0"] == 1280
    assert report[0]["triangles"] < 1280 * 0.6
    assert report[1]["triangles"] < report[0]["triangles"]
    assert len(src.modifiers) == 0  # originalul neatins
    assert "Sfera_LOD1" in bpy.data.objects and "LOD2" in bpy.data.collections


def test_lod_uri_ruleaza_de_doua_ori_fara_duplicate():
    add_sphere(subdiv=3)
    make_lods([0.5])
    make_lods([0.5])
    assert len([o for o in bpy.data.objects if o.name.startswith("Sfera_LOD1")]) == 1


def test_randari_de_produs_pe_fundal_transparent(tmp_path):
    add_sphere(subdiv=3)
    files = render_shots(str(tmp_path), angles=[0, 90], size=(64, 64), samples=1)
    assert [os.path.basename(f) for f in files] == ["shot_000.png", "shot_090.png"]
    img = bpy.data.images.load(files[0])
    assert tuple(img.size) == (64, 64)
    alphas = list(img.pixels)[3::4]
    assert min(alphas) == 0.0 and max(alphas) > 0.5  # colțurile transparente, sfera opacă


def test_turntable_face_un_cerc_complet_cu_viteza_constanta(tmp_path):
    add_sphere(subdiv=3)
    start, end = build_turntable(seconds=1, fps=8, size=(48, 48), samples=1)
    assert (start, end) == (1, 8)
    pivot = bpy.data.objects["STUDIO_Pivot"]
    scene = bpy.context.scene
    angles = []
    for f in (1, 3, 5):
        scene.frame_set(f)
        angles.append(pivot.matrix_world.to_euler().z)
    import math
    steps = [(b - a) % (2 * math.pi) for a, b in zip(angles, angles[1:])]
    assert steps[0] == pytest.approx(steps[1], abs=1e-4)  # liniar: pași egali
    assert steps[0] == pytest.approx(2 * math.pi / 8 * 2, abs=1e-4)
    render(str(tmp_path / "frames"))
    assert len([f for f in os.listdir(tmp_path / "frames") if f.endswith(".png")]) == 8


def test_turntable_ca_mp4(tmp_path):
    add_sphere(subdiv=3)
    build_turntable(seconds=1, fps=6, size=(32, 32), samples=1)
    out = tmp_path / "tt.mp4"
    render(str(out))
    assert out.exists() and out.stat().st_size > 0
