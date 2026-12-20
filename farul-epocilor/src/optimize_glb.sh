#!/bin/sh
# Cuantizează GLB-urile (KHR_mesh_quantization, citit nativ de three.js, fără decodor).
# Păstrează numele nodurilor și materialelor, de care depinde viewer-ul. Necesită: npm i -g gltfpack
cd "$(dirname "$0")/../assets" || exit 1
for f in farul-epocilor cabana ceainaria neon; do
  gltfpack -i "$f.glb" -o "$f.q.glb" -kn -km -ke -vp 14 -vt 12 && mv "$f.q.glb" "$f.glb"
done
