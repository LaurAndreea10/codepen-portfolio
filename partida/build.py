# Generează index.pen.html, versiunea completă într-un singur fișier (CodePen).
import re
h=open('index.html',encoding='utf-8').read()
G='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap">'
assert '../assets/fonts/fonts.css' in h
h=h.replace('<link rel="stylesheet" href="../assets/fonts/fonts.css">',G)
r=lambda p:open(p,encoding='utf-8').read()
h=h.replace('<link rel="stylesheet" href="styles.css">','<style>\n'+r('styles.css')+'</style>')
for f in('js/engine.js','js/app.js'):
    h=h.replace(f'<script src="{f}"></script>','<script>\n'+r(f).replace('</script','<\\/script')+'</script>')
open('index.pen.html','w',encoding='utf-8').write(h)
print(len(h))
