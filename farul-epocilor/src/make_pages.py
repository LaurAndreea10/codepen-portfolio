"""Generează din index.src.html:
  index.html            GitHub Pages (GLB-uri servite din assets/)
  index.pen.html        CodePen, un singur fișier (farul inclus; celelalte exponate vin de pe GitHub Pages)
  artifact/             varianta pentru claude.ai (GLB-uri ca scripturi base64, încărcate la cerere)
"""
import base64, json, os, re, shutil
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = lambda *p: os.path.join(ROOT, "assets", *p)
PAGES = "https://laurandreea10.github.io/codepen-portfolio/farul-epocilor/assets/"
EX = {"farul": ("farul-epocilor", "render-cycles"), "cabana": ("cabana", "render-cabana"),
      "ceainaria": ("ceainaria", "render-ceainaria"), "neon": ("neon", "render-neon")}

for _, (glb, rnd) in EX.items():  # imagini web din randările Cycles
    if os.path.exists(A(rnd + ".png")):
        im = Image.open(A(rnd + ".png")).convert("RGB")
        im.save(A(rnd + ".webp"), quality=82); im.save(A(rnd + ".jpg"), quality=80)

src = open(os.path.join(ROOT, "src", "index.src.html"), encoding="utf-8").read()
js = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
_st = json.load(open(A("stats.json"), encoding="utf-8")); _st["glb_bytes"] = os.path.getsize(A("farul-epocilor.glb"))
_ms = json.load(open(A("museum-stats.json"), encoding="utf-8"))
for _k in _ms: _ms[_k]["glb_bytes"] = os.path.getsize(A(_k + ".glb"))
stats = js(_st); mstats = js(_ms)
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()

def page(imgs, render, inline):
    s = src.replace("__STATS__", stats).replace("__MSTATS__", mstats).replace("__RENDER__", render).replace("__GLB_INLINE__", inline)
    for k, v in imgs.items():
        s = s.replace(f"__IMG_{k}__", v)
    return s

local = {k: f"assets/{r}.webp" for k, (g, r) in EX.items()}
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page(local, "assets/render-cycles.webp", ""))

farul_jpg = "data:image/jpeg;base64," + b64(A("render-cycles.jpg"))
pen_imgs = {k: (farul_jpg if k == "farul" else PAGES + r + ".jpg") for k, (g, r) in EX.items()}
pen_inline = ('<script>window.MUZEU_B64={"farul-epocilor":"' + b64(A("farul-epocilor.glb")) + '"};'
              'window.MUZEU_BASE="' + PAGES + '";window.MUZEU_TEX="' + PAGES + 'tex/";</script>')
open(os.path.join(ROOT, "index.pen.html"), "w", encoding="utf-8").write(page(pen_imgs, farul_jpg, pen_inline))

art = os.path.join(ROOT, "artifact")
shutil.rmtree(art, ignore_errors=True); os.makedirs(os.path.join(art, "assets"))
art_html = page(local, "assets/render-cycles.webp",
                '<script>window.MUZEU_MODE="artifact";</script><script defer src="assets/farul-epocilor.glb.js"></script>')
art_html = re.sub(r'<a class="pill" id="shotDl"[^>]*>[^<]*</a>', '<span id="shotDl" hidden></span>', art_html)
open(os.path.join(art, "index.html"), "w", encoding="utf-8").write(art_html)
for _, (g, r) in EX.items():
    open(os.path.join(art, "assets", g + ".glb.js"), "w").write(
        '(window.MUZEU_B64=window.MUZEU_B64||{})["' + g + '"]="' + b64(A(g + ".glb")) + '";')
    shutil.copy(A(r + ".webp"), os.path.join(art, "assets"))
shutil.copytree(A("tex"), os.path.join(art, "assets", "tex"))
print("ok", {f: os.path.getsize(os.path.join(ROOT, f)) for f in ("index.html", "index.pen.html")})
