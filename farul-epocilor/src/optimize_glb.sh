#!/bin/sh
# Cuantizează GLB-urile (KHR_mesh_quantization) și le comprimă cu meshopt (-cc, EXT_meshopt_compression).
# Viewer-ul decomprimă cu MeshoptDecoder (setat pe GLTFLoader). Nu folosi `gltf-transform meshopt` aici:
# recuantizează altfel geometria, iar dioramele devin invizibile în viewer (verificat în decembrie 2026).
# Păstrează numele nodurilor și materialelor, de care depinde viewer-ul. Necesită: npm i -g gltfpack
cd "$(dirname "$0")/../assets" || exit 1
for f in farul-epocilor cabana ceainaria neon; do
  gltfpack -i "$f.glb" -o "$f.q.glb" -kn -km -ke -vp 14 -vt 12 -cc && mv "$f.q.glb" "$f.glb"
done
