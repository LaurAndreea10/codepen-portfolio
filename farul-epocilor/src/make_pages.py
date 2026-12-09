"""Generează index.html (GitHub Pages) și index.pen.html (single-file pentru CodePen) din index.src.html."""
import base64, json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = open(os.path.join(ROOT, "src", "index.src.html"), encoding="utf-8").read()
stats = json.load(open(os.path.join(ROOT, "assets", "stats.json"), encoding="utf-8"))
stats_js = json.dumps(stats, ensure_ascii=False).replace("</", "<\\/")

page = src.replace("__STATS__", stats_js).replace("__RENDER__", "assets/render-cycles.webp").replace("__GLB_INLINE__", "")
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page)

glb = base64.b64encode(open(os.path.join(ROOT, "assets", "farul-epocilor.glb"), "rb").read()).decode()
jpg = base64.b64encode(open(os.path.join(ROOT, "assets", "render-cycles.jpg"), "rb").read()).decode()
pen = (src.replace("__STATS__", stats_js)
          .replace("__RENDER__", "data:image/jpeg;base64," + jpg)
          .replace("__GLB_INLINE__", '<script>window.FARUL_GLB_B64="' + glb + '";</script>')
          )
open(os.path.join(ROOT, "index.pen.html"), "w", encoding="utf-8").write(pen)
print("index.html", len(page), "| index.pen.html", len(pen))

# varianta pentru artifact claude.ai (fără .glb servit): GLB ca script base64
os.makedirs(os.path.join(ROOT, "artifact", "assets"), exist_ok=True)
art = src.replace("__STATS__", stats_js).replace("__RENDER__", "assets/render-cycles.webp").replace(
    "__GLB_INLINE__", '<script defer src="assets/farul-epocilor.glb.js"></script>')
import re
art = re.sub(r'<a class="pill" id="shotDl"[^>]*>[^<]*</a>', '<span id="shotDl" hidden></span>', art)
open(os.path.join(ROOT, "artifact", "index.html"), "w", encoding="utf-8").write(art)
open(os.path.join(ROOT, "artifact", "assets", "farul-epocilor.glb.js"), "w").write('window.FARUL_GLB_B64="' + glb + '";')
import shutil; shutil.copy(os.path.join(ROOT, "assets", "render-cycles.webp"), os.path.join(ROOT, "artifact", "assets"))
print("artifact ok")
