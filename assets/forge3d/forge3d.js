/*!
 * Forge3D 1.3 — kit 3D comun pentru jocurile lui Laura Andreea
 * Principiile din pachetul „blender-skills” (modelare, lookdev, iluminare, optimizare,
 * stil unitar), adaptate pentru browser: totul e generat procedural în Three.js,
 * fără fișiere externe, fără backend. Merge cu Three r128 … r170.
 *
 * Utilizare:
 *   Forge3D.enhance({ THREE, renderer, mood: 'day' | 'dusk' | 'night' | 'neon' | 'studio' });
 *   const pine = Forge3D.models.pine(THREE, { snow: true });
 *   const geo  = Forge3D.geo.rock(THREE, { seed: 7 });
 *
 * Autor: Laura Andreea · MIT
 */
(function (root) {
  'use strict';
  if (root.Forge3D) return;
  // Folderul scriptului: de aici se încarcă kygo-blender.json (Kygo modelat în Blender).
  var BASE = (function () {
    try { var cs = document.currentScript && document.currentScript.src; if (cs) return cs.replace(/[^\/]*$/, ''); } catch (e) {}
    return 'https://laurandreea10.github.io/codepen-portfolio/assets/forge3d/';
  })();
  var CONFIG = { blenderKygo: true, shellFur: true };

  /* ------------------------------------------------------------------ *
   * Stil unitar: aceeași paletă și același limbaj de lumină în toate jocurile
   * ------------------------------------------------------------------ */
  var PALETTE = {
    navy: 0x0b1630, deep: 0x060d1f, cyan: 0x5ad1ff, amber: 0xffb347,
    cream: 0xfff1d8, mint: 0x7be0b0, rose: 0xff7a9a, bark: 0x5a3b22,
    leaf: 0x2f6b3c, leafLight: 0x5c9a45, stone: 0x8d8478, snow: 0xf4f8fc
  };
  // Fiecare „mood” = un mediu de lumină (HDRI procedural) + lumina de contur (rim).
  var MOODS = {
    day:    { sky: '#9fd8ff', horizon: '#f3e6cf', ground: '#3a4a3a', key: '#fff3dc', rim: '#7fdcff', env: 0.42, rimK: 0.30, exposure: 1.08 },
    dusk:   { sky: '#3b4a8a', horizon: '#ffb37a', ground: '#2a1f2a', key: '#ffcf96', rim: '#6fb8ff', env: 0.38, rimK: 0.38, exposure: 1.12 },
    night:  { sky: '#0b1630', horizon: '#24406e', ground: '#060d1f', key: '#cfe0ff', rim: '#5ad1ff', env: 0.30, rimK: 0.45, exposure: 1.18 },
    neon:   { sky: '#120a2e', horizon: '#3a1d6e', ground: '#050b1f', key: '#ffd6f4', rim: '#5ad1ff', env: 0.22, rimK: 0.35, exposure: 1.05 },
    studio: { sky: '#d9e6f5', horizon: '#ffffff', ground: '#22314f', key: '#fff1d8', rim: '#8fe3ff', env: 0.55, rimK: 0.30, exposure: 1.10 }
  };

  /* ------------------------------------------------------------------ *
   * Utilitare
   * ------------------------------------------------------------------ */
  function rng(seed) { // mulberry32 — modele identice la fiecare încărcare
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash3(x, y, z, s) {
    var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + (s || 0) * 13.13) * 43758.5453;
    return h - Math.floor(h);
  }
  function rev(THREE) { return parseInt(THREE.REVISION, 10) || 0; }
  function reducedMotion() {
    try { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ *
   * Geometrie: fațetare „sculptată”, gradient de culoare, merge
   * ------------------------------------------------------------------ */
  // Deplasează fiecare vârf după poziția lui (vârfurile comune se mișcă la fel → fără crăpături),
  // apoi calculează normale plate: aspect low-poly modelat de mână.
  function facet(THREE, geo, amount, seed) {
    var g = geo.index ? geo.toNonIndexed() : geo.clone();
    var p = g.attributes.position, a = amount == null ? 0.12 : amount;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var kx = Math.round(x * 1000) / 1000, ky = Math.round(y * 1000) / 1000, kz = Math.round(z * 1000) / 1000;
      p.setXYZ(i,
        x + (hash3(kx, ky, kz, seed) - 0.5) * a,
        y + (hash3(ky, kz, kx, seed + 1) - 0.5) * a,
        z + (hash3(kz, kx, ky, seed + 2) - 0.5) * a);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }
  // Culoare pe vârf: gradient vertical între două culori + variație per triunghi.
  function tint(THREE, geo, bottom, top, variation, seed) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    g.computeBoundingBox();
    var bb = g.boundingBox, h = Math.max(1e-6, bb.max.y - bb.min.y);
    var c0 = new THREE.Color(bottom), c1 = new THREE.Color(top == null ? bottom : top), c = new THREE.Color();
    var p = g.attributes.position, col = new Float32Array(p.count * 3), v = variation == null ? 0.06 : variation;
    for (var i = 0; i < p.count; i += 3) {
      var j = Math.min(i + 2, p.count - 1);
      var cy = (p.getY(i) + p.getY(Math.min(i + 1, j)) + p.getY(j)) / 3;
      var k = (cy - bb.min.y) / h;
      var n = (hash3(p.getX(i), cy, p.getZ(i), seed || 3) - 0.5) * 2 * v;
      c.copy(c0).lerp(c1, k).offsetHSL(0, 0, n);
      for (var q = i; q <= j; q++) { col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }
  // Unește mai multe geometrii într-una singură (un singur draw call).
  // Atribute păstrate: position, normal, color (opțional uv lipsă → ignorat).
  function merge(THREE, list) {
    var total = 0, parts = [];
    list.forEach(function (it) {
      var g = it.geo || it;
      g = g.index ? g.toNonIndexed() : g.clone();
      if (it.matrix) g.applyMatrix4(it.matrix);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.color) {
        var cc = new THREE.Color(it.color == null ? 0xffffff : it.color), n = g.attributes.position.count, arr = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) { arr[i * 3] = cc.r; arr[i * 3 + 1] = cc.g; arr[i * 3 + 2] = cc.b; }
        g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      }
      parts.push(g); total += g.attributes.position.count;
    });
    var pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), o = 0;
    parts.forEach(function (g) {
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      col.set(g.attributes.color.array, o * 3);
      o += g.attributes.position.count; g.dispose();
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  }
  function M4(THREE, x, y, z, rx, ry, rz, sx, sy, sz) {
    var m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0));
    return m.compose(new THREE.Vector3(x || 0, y || 0, z || 0), q, new THREE.Vector3(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz));
  }

  /* ---------- geometrii de bază ---------- */
  var GEO = {};
  // Cutie cu muchii rotunjite (zaruri, lăzi, plăci) — normale netede, fără cusături.
  GEO.roundedBox = function (THREE, w, h, d, r, seg) {
    w = w || 1; h = h == null ? w : h; d = d == null ? w : d; seg = seg || 4;
    r = Math.min(r == null ? 0.12 : r, w / 2, h / 2, d / 2);
    var g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
    var p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), inner = new THREE.Vector3(), dir = new THREE.Vector3();
    var hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    for (var i = 0; i < p.count; i++) {
      v.set(p.getX(i), p.getY(i), p.getZ(i));
      inner.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
      dir.subVectors(v, inner);
      if (dir.lengthSq() > 1e-10) {
        dir.normalize(); v.copy(inner).addScaledVector(dir, r);
        p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, dir.x, dir.y, dir.z);
      }
    }
    p.needsUpdate = true; n.needsUpdate = true;
    g.computeBoundingSphere();
    return g;
  };
  // Stâncă: icosaedru sculptat, turtit, cu variație de culoare pe fațete.
  GEO.rock = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 1, r = rng(seed);
    var g = new THREE.IcosahedronGeometry(1, o.detail == null ? 1 : o.detail);
    g = facet(THREE, g, o.rough == null ? 0.38 : o.rough, seed);
    g.scale(1 + r() * 0.25, o.squash == null ? 0.62 + r() * 0.2 : o.squash, 1 + r() * 0.2);
    g.computeVertexNormals();
    return tint(THREE, g, o.dark || '#6f675d', o.light || '#a39a8c', 0.07, seed);
  };
  // Brad: trunchi + etaje de conuri sculptate, gradient de verde, opțional zăpadă.
  GEO.pine = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 2, h = o.height || 3.4, layers = o.layers || 4, list = [];
    list.push({ geo: new THREE.CylinderGeometry(0.1, 0.16, h * 0.28, 6), matrix: M4(THREE, 0, h * 0.14, 0), color: o.trunk || PALETTE.bark });
    for (var i = 0; i < layers; i++) {
      var t = i / Math.max(1, layers - 1);
      var rad = (o.radius || 1.25) * (1 - t * 0.62), lh = h * (0.42 - t * 0.12), y = h * 0.22 + i * h * (0.62 / layers) + lh / 2;
      var cone = facet(THREE, new THREE.ConeGeometry(rad, lh, 7, 2), rad * 0.16, seed + i * 7);
      cone = tint(THREE, cone, o.dark || '#1f4a30', o.light || '#3f7f45', 0.05, seed + i);
      list.push({ geo: cone, matrix: M4(THREE, 0, y, 0, 0, i * 0.7, 0) });
      if (o.snow) {
        var cap = facet(THREE, new THREE.ConeGeometry(rad * 0.62, lh * 0.42, 7, 1), rad * 0.08, seed + i * 3);
        list.push({ geo: cap, matrix: M4(THREE, 0, y + lh * 0.3, 0, 0, i * 0.7, 0), color: PALETTE.snow });
      }
    }
    return merge(THREE, list);
  };
  // Copac cu coroană rotundă (foioase) — 3-5 bulgări de frunziș.
  GEO.broadleaf = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 3, r = rng(seed), h = o.height || 2.6, list = [];
    list.push({ geo: facet(THREE, new THREE.CylinderGeometry(0.12, 0.2, h * 0.55, 6), 0.03, seed), matrix: M4(THREE, 0, h * 0.27, 0), color: o.trunk || PALETTE.bark });
    var blobs = 3 + Math.floor(r() * 3);
    for (var i = 0; i < blobs; i++) {
      var a = i / blobs * Math.PI * 2 + r(), d = i === 0 ? 0 : 0.45 + r() * 0.2, s = (i === 0 ? 0.95 : 0.6 + r() * 0.25) * (o.size || 1);
      var b = facet(THREE, new THREE.IcosahedronGeometry(s, 1), s * 0.22, seed + i * 11);
      b = tint(THREE, b, o.dark || '#2e6a35', o.light || '#6aa84f', 0.06, seed + i);
      list.push({ geo: b, matrix: M4(THREE, Math.cos(a) * d, h * 0.62 + (i === 0 ? 0.35 : r() * 0.3), Math.sin(a) * d) });
    }
    return merge(THREE, list);
  };
  GEO.bush = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 4, r = rng(seed), list = [];
    for (var i = 0; i < 4; i++) {
      var s = 0.35 + r() * 0.25;
      var b = tint(THREE, facet(THREE, new THREE.IcosahedronGeometry(s, 0), s * 0.2, seed + i), o.dark || '#2c5e33', o.light || '#5d9a4a', 0.07, seed + i);
      list.push({ geo: b, matrix: M4(THREE, (r() - 0.5) * 0.7, s * 0.8, (r() - 0.5) * 0.7) });
    }
    return merge(THREE, list);
  };
  GEO.cloud = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 5, r = rng(seed), list = [], n = o.puffs || 6;
    for (var i = 0; i < n; i++) {
      var s = 0.6 + r() * 0.6, x = (i - n / 2) * 0.55 + (r() - 0.5) * 0.3;
      var b = tint(THREE, facet(THREE, new THREE.IcosahedronGeometry(s, 1), s * 0.12, seed + i), o.bottom || '#cfdcef', o.top || '#ffffff', 0.02, seed + i);
      list.push({ geo: b, matrix: M4(THREE, x, (r() - 0.3) * 0.4 + (1 - Math.abs(x) / n) * 0.4, (r() - 0.5) * 0.6, 0, 0, 0, 1, 0.75, 1) });
    }
    return merge(THREE, list);
  };
  // Cristal: prismă hexagonală cu vârf, în grupuri de 3–5.
  GEO.crystal = function (THREE, o) {
    o = o || {};
    var seed = o.seed || 6, r = rng(seed), list = [], n = o.count || 4;
    for (var i = 0; i < n; i++) {
      var h = (i === 0 ? 1.6 : 0.7 + r() * 0.6) * (o.size || 1), w = h * 0.22;
      var prism = new THREE.CylinderGeometry(w, w * 1.1, h, 6, 1);
      var tip = new THREE.ConeGeometry(w, h * 0.35, 6, 1); tip.translate(0, h / 2 + h * 0.175, 0);
      var a = i === 0 ? 0 : (i / n) * Math.PI * 2, tilt = i === 0 ? 0 : 0.35 + r() * 0.3;
      var m = M4(THREE, Math.cos(a) * w * 1.4 * (i ? 1 : 0), h / 2 - 0.2, Math.sin(a) * w * 1.4 * (i ? 1 : 0), Math.sin(a) * tilt, r(), -Math.cos(a) * tilt);
      list.push({ geo: prism, matrix: m, color: o.color || '#ffffff' }, { geo: tip, matrix: m, color: o.color || '#ffffff' });
    }
    var g = merge(THREE, list);
    g.computeBoundingBox();
    var c = new THREE.Vector3(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z);
    return g;
  };
  // Minge de fotbal low-poly (icosaedru trunchiat aproximat cu pete).
  GEO.footballColors = function (THREE, radius) {
    var g = new THREE.IcosahedronGeometry(radius || 1, 2); if (g.index) g = g.toNonIndexed();
    var p = g.attributes.position, col = new Float32Array(p.count * 3);
    var centers = new THREE.IcosahedronGeometry(1, 0).attributes.position, dirs = [];
    for (var k = 0; k < centers.count; k++) { var dv = new THREE.Vector3(centers.getX(k), centers.getY(k), centers.getZ(k)).normalize(); if (!dirs.some(function (q) { return q.distanceTo(dv) < 0.01; })) dirs.push(dv); }
    var v = new THREE.Vector3();
    for (var i = 0; i < p.count; i += 3) {
      v.set((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3).normalize();
      var dark = dirs.some(function (q) { return q.dot(v) > 0.93; });
      for (var j = 0; j < 3; j++) { var c = dark ? 0.06 : 0.92; col[(i + j) * 3] = c; col[(i + j) * 3 + 1] = c; col[(i + j) * 3 + 2] = dark ? 0.08 : 0.9; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  };

  /* ---------- Kygo: toy poodle roșu, tuns „teddy” ---------- */
  // Blana creață = bucle mici sculptate pe un elipsoid. Fiecare parte e o singură geometrie.
  function fluff(THREE, list, cx, cy, cz, rx, ry, rz, count, puff, seed, color, vary) {
    var r = rng(seed), c = new THREE.Color(color), golden = Math.PI * (3 - Math.sqrt(5));
    list.push({ geo: new THREE.SphereGeometry(1, 10, 8), matrix: M4(THREE, cx, cy, cz, 0, 0, 0, rx * 0.9, ry * 0.9, rz * 0.9), color: c.getHex() });
    for (var i = 0; i < count; i++) {
      var y = 1 - (i / Math.max(1, count - 1)) * 2, rad = Math.sqrt(1 - y * y), th = golden * i;
      var s = puff * (0.8 + r() * 0.45);
      var cc = c.clone().offsetHSL((r() - 0.5) * 0.015, 0, (r() - 0.5) * (vary || 0.06));
      list.push({
        geo: new THREE.IcosahedronGeometry(s, 1), // buclă netedă (normale sferice)
        matrix: M4(THREE, cx + Math.cos(th) * rad * rx, cy + y * ry, cz + Math.sin(th) * rad * rz, r() * 3, r() * 3, 0, 1, 0.8 + r() * 0.3, 0.9 + r() * 0.2),
        color: cc.getHex()
      });
    }
  }
  // Capul lui Kygo, folosit și singur (icoane, premii, portrete).
  var polkaTex = null;
  function polkaTexture(THREE) {
    if (polkaTex !== null) return polkaTex || null;
    polkaTex = false;
    try {
      var c = root.document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
      x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#5a3020';
      for (var j = 0; j < 6; j++) for (var i = 0; i < 6; i++) { x.beginPath(); x.arc(i * 21.3 + (j % 2) * 10.6 + 5, j * 21.3 + 5, 4.2, 0, 6.2832); x.fill(); }
      polkaTex = new THREE.CanvasTexture(c); polkaTex.wrapS = polkaTex.wrapT = THREE.RepeatWrapping; polkaTex.repeat.set(1.4, 1.4);
    } catch (e) { polkaTex = false; }
    return polkaTex || null;
  }
  // fața, v2 după poză (spațiul local al capului) — aceleași valori ca FACE din build_kygo_anim.py
  var FACE = { eye: [0.12, 0.055, 0.325], nose: [0, -0.065, 0.445], mouth: [0, -0.185, 0.385], tongue: [0, -0.245, 0.415] };
  function poodleHead(THREE, o, furMat) {
    o = o || {};
    var coat = o.coat || '#d8762e', deep = o.dark || '#b85e22', muzzle = o.muzzle || '#e48d4a', s = o.seed || 42, L;
    furMat = furMat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.25, metalness: 0.1 });
    var shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var tongue = new THREE.MeshStandardMaterial({ color: 0xf06f86, roughness: 0.5 });
    var head = new THREE.Group();
    L = []; fluff(THREE, L, 0, 0, 0, 0.3, 0.29, 0.29, 60, 0.08, s + 2, coat);
    fluff(THREE, L, 0, 0.26, -0.04, 0.22, 0.14, 0.2, 30, 0.075, s + 3, coat); // moț
    fluff(THREE, L, 0, -0.1, 0.27, 0.15, 0.12, 0.15, 24, 0.05, s + 4, muzzle, 0.04); // bot
    var headMesh = new THREE.Mesh(merge(THREE, L), furMat); headMesh.castShadow = true; head.add(headMesh);
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), dark); nose.scale.set(1.3, 0.95, 0.95); nose.position.fromArray(FACE.nose); head.add(nose);
    var mouthM = new THREE.MeshStandardMaterial({ color: 0x3a0c0c, roughness: 0.45 });
    var mouth = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), mouthM); mouth.scale.set(1.5, 0.55, 0.8); mouth.position.fromArray(FACE.mouth); head.add(mouth);
    var tg = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), tongue); tg.scale.set(1, 0.45, 1.3); tg.rotation.x = 0.5; tg.position.fromArray(FACE.tongue); head.add(tg);
    var eyes = [];
    [-1, 1].forEach(function (sd) {
      var x = sd * FACE.eye[0];
      var e = new THREE.Mesh(new THREE.SphereGeometry(0.053, 14, 10), dark); e.position.set(x, FACE.eye[1], FACE.eye[2]); head.add(e); eyes.push(e);
      var h = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), shine); h.position.set(x + 0.015, FACE.eye[1] + 0.02, FACE.eye[2] + 0.045); head.add(h);
    });
    // urechi lungi, pufoase
    var ears = [-1, 1].map(function (sd, i) {
      var e = new THREE.Group(); e.position.set(sd * 0.3, 0.06, 0.02); head.add(e);
      var EL = []; fluff(THREE, EL, sd * 0.04, -0.17, 0, 0.1, 0.2, 0.09, 26, 0.06, s + 10 + i, deep, 0.06);
      var em = new THREE.Mesh(merge(THREE, EL), furMat); em.castShadow = true; e.add(em); e.rotation.z = sd * 0.12; return e;
    });
    head.userData = { ears: ears, eyes: eyes, tongue: tg, forgeModel: 'kygo-head', fur: { head: headMesh, earL: ears[0].children[0], earR: ears[1].children[0] }, coats: [coat, deep, muzzle] };
    if (!o._inBody) blenderize(THREE, head.userData.fur, head.userData.coats, o);
    return head;
  }
  function poodle(THREE, o) {
    o = o || {};
    var coat = o.coat || '#d8762e', deep = o.dark || '#b85e22', muzzle = o.muzzle || '#e48d4a', s = o.seed || 42;
    var furMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.25, metalness: 0.1 });
    var shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var tongue = new THREE.MeshStandardMaterial({ color: 0xf06f86, roughness: 0.5 });
    var g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    var L;
    // corp + piept
    L = []; fluff(THREE, L, 0, 0.7, -0.02, 0.36, 0.32, 0.46, 90, 0.095, s, coat);
    fluff(THREE, L, 0, 0.8, 0.3, 0.26, 0.28, 0.2, 34, 0.085, s + 1, muzzle, 0.05);
    var body = new THREE.Mesh(merge(THREE, L), furMat); body.castShadow = true; b.add(body);
    // cap
    var head = poodleHead(THREE, Object.assign({}, o, { _inBody: true }), furMat); head.position.set(0, 1.15, 0.42); b.add(head);
    var ears = head.userData.ears, eyes = head.userData.eyes;
    head.scale.setScalar(o.headScale || 1.14); // cap mare, de ursuleț — proporțiile lui Kygo
    if (o.bow !== false) { // papion alb cu buline maro, ca în modelul din Kygo World
      // v2, după poza lui Kygo: sub bărbie, în fața blănii de pe piept, crem cu buline maro (textură desenată)
      var bowM = new THREE.MeshStandardMaterial({ color: o.bowColor || 0xfbf6ee, roughness: 0.6, map: polkaTexture(THREE) });
      var bow = new THREE.Group(); bow.position.set(0, 0.76, 0.6); bow.rotation.x = -0.3; b.add(bow);
      [-1, 1].forEach(function (sd) {
        var w = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 4), bowM); w.rotation.z = sd * Math.PI / 2; w.scale.set(1, 1, 0.45); w.position.x = sd * 0.12; bow.add(w);
      });
      var kn = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bowM); kn.scale.set(1, 1, 0.7); kn.position.z = 0.01; bow.add(kn);
    }
    // picioare cu pompon
    var legs = [[-0.19, 0.27], [0.19, 0.27], [-0.19, -0.27], [0.19, -0.27]].map(function (pz, i) {
      var l = new THREE.Group(); l.position.set(pz[0], 0.5, pz[1]); b.add(l);
      var LL = []; fluff(THREE, LL, 0, -0.17, 0, 0.09, 0.19, 0.09, 20, 0.055, s + 20 + i, coat);
      fluff(THREE, LL, 0, -0.39, 0.01, 0.12, 0.1, 0.13, 20, 0.06, s + 30 + i, deep, 0.05);
      var lm = new THREE.Mesh(merge(THREE, LL), furMat); lm.castShadow = true; l.add(lm); return l;
    });
    // coadă scurtă cu pompon
    var tail = new THREE.Group(); tail.position.set(0, 0.92, -0.46); b.add(tail);
    var TL = []; fluff(THREE, TL, 0, 0.1, -0.03, 0.05, 0.1, 0.05, 6, 0.05, s + 40, coat); fluff(THREE, TL, 0, 0.27, -0.07, 0.13, 0.13, 0.13, 24, 0.06, s + 41, coat);
    var tm = new THREE.Mesh(merge(THREE, TL), furMat); tm.castShadow = true; tail.add(tm);
    g.userData = { b: b, head: head, legs: legs, tail: tail, ears: ears, eyes: eyes, tongue: head.userData.tongue, forgeModel: 'kygo' };
    var fur = head.userData.fur; fur.body = body; fur.tail = tm;
    legs.forEach(function (l, i) { fur['leg' + i] = l.children[0]; });
    blenderize(THREE, fur, [coat, deep, muzzle], o);
    return g;
  }

  /* ---------- Kygo modelat în Blender (blana pe părți, aceleași pivoturi) ---------- */
  // assets/forge3d/kygo-blender.json vine din farul-epocilor/blender/build_kygo.py: metaball + bucle
  // sculptate, decimat la buget, AO copt în Blender. Modelul procedural rămâne până se încarcă
  // fișierul și rămâne de tot dacă fișierul lipsește. Dezactivare: { blender: false } sau
  // Forge3D.config.blenderKygo = false.
  var kygoData = null;
  function loadKygo() {
    if (kygoData) return kygoData;
    kygoData = (typeof fetch === 'function' ? fetch(BASE + 'kygo-blender.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }) : Promise.reject(new Error('no fetch')))
      .catch(function () { return null; });
    return kygoData;
  }
  function b64(str, Type) {
    var bin = atob(str), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Type(u8.buffer);
  }
  function blenderGeo(THREE, part, cols) {
    var pos = b64(part.p, Float32Array), k = b64(part.k, Uint8Array), sh = b64(part.s, Uint8Array), idx = b64(part.i, Uint16Array);
    var n = part.count, col = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { var c = cols[k[i]] || cols[0], f = sh[i] / 255; col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f; }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
    g.userData.kind = k;
    return g;
  }

  /* ---------- Blană în straturi (shell fur) pentru Kygo din Blender ---------- */
  // Același principiu ca firele de păr din clipul randat, dar în timp real: 6–10 copii ale blănii,
  // umflate pe normală; fiecare strat păstrează doar bucle (celule Worley) care se subțiază spre vârf.
  // Rădăcinile sunt mai închise, vârfurile mai deschise, ca la blana creață de toy poodle.
  // Dezactivare: { fur: false } sau Forge3D.config.shellFur = false.
  var FUR_LEN = { body: 0.05, head: 0.045, earL: 0.055, earR: 0.055, tail: 0.05 };
  function furLayers(o) {
    if (o && o.furLayers) return o.furLayers;
    var coarse = false; try { coarse = root.matchMedia('(pointer: coarse)').matches; } catch (e) {}
    return coarse ? 6 : 10;
  }
  function shellMaterial(THREE, len) {
    var m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uFurLen = { value: len };
      sh.vertexShader = 'attribute float aShell;\nattribute float aLen;\nuniform float uFurLen;\nvarying float vShell;\nvarying vec3 vRoot;\n' +
        sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n vShell = aShell; vRoot = position * 24.0;\n' +
          ' transformed += normalize(objectNormal) * uFurLen * aShell * aLen; transformed.y -= uFurLen * 0.35 * aShell * aShell * aLen; if (aLen < 0.02) vShell = 2.0;');
      sh.fragmentShader = 'varying float vShell;\nvarying vec3 vRoot;\n' +
        'vec3 fHash(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }\n' +
        'vec2 fCell(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 8.0, id = 0.0;\n' +
        ' for (int z=-1; z<=1; z++) for (int y=-1; y<=1; y++) for (int x=-1; x<=1; x++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 h = fHash(i+g); vec3 r = g + h - f; float q = dot(r,r); if (q < d){ d = q; id = h.x; } }\n' +
        ' return vec2(sqrt(d), id); }\n' +
        sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\n' +
          ' vec2 cc = fCell(vRoot); vec2 c2 = fCell(vRoot * 2.7 + 7.0);\n' +
          ' float tuft = mix(cc.x, c2.x, 0.35);\n' +
          ' if (tuft > 0.78 * (1.0 - vShell * 0.92)) discard;\n' +
          ' diffuseColor.rgb *= mix(0.62, 1.06, vShell) * (0.94 + 0.12 * cc.y);');
    };
    return m;
  }
  function addShells(THREE, mesh, name, o) {
    if (mesh.userData.furShells) { mesh.remove(mesh.userData.furShells); mesh.userData.furShells.geometry.dispose(); }
    var g = mesh.geometry, L = furLayers(o), n = g.attributes.position.count, idx = g.index.array, m = idx.length;
    var pos = new Float32Array(n * 3 * L), nor = new Float32Array(n * 3 * L), col = new Float32Array(n * 3 * L), sh = new Float32Array(n * L);
    var I = new (n * L > 65535 ? Uint32Array : Uint16Array)(m * L);
    var P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, K = g.userData.kind;
    // lungimea pe vârf: bot scurt, fără blană peste ochi și nas (capul e în spațiul lui local, nescalat)
    var len = new Float32Array(n), avoid = name === 'head' ? [[-FACE.eye[0], FACE.eye[1], FACE.eye[2], 0.12], [FACE.eye[0], FACE.eye[1], FACE.eye[2], 0.12], FACE.nose.concat(0.11), FACE.mouth.concat(0.12), FACE.tongue.concat(0.1)] : [];
    for (var v = 0; v < n; v++) {
      var w = K && K[v] === 2 ? 0.4 : 1;
      for (var a = 0; a < avoid.length; a++) {
        var A = avoid[a], dx = P[v * 3] - A[0], dy = P[v * 3 + 1] - A[1], dz = P[v * 3 + 2] - A[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) / A[3];
        if (d < 1.6) w = Math.min(w, Math.max(0, (d - 0.9) / 0.7));
      }
      len[v] = w;
    }
    var ln = new Float32Array(n * L);
    for (var l = 0; l < L; l++) {
      pos.set(P, l * n * 3); nor.set(N, l * n * 3); col.set(C, l * n * 3);
      for (var i = 0; i < n; i++) sh[l * n + i] = (l + 1) / L;
      ln.set(len, l * n);
      for (var k = 0; k < m; k++) I[l * m + k] = idx[k] + l * n;
    }
    var sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    sg.setAttribute('color', new THREE.BufferAttribute(col, 3)); sg.setAttribute('aShell', new THREE.BufferAttribute(sh, 1)); sg.setAttribute('aLen', new THREE.BufferAttribute(ln, 1));
    sg.setIndex(new THREE.BufferAttribute(I, 1)); sg.boundingSphere = g.boundingSphere.clone(); sg.boundingSphere.radius += 0.08;
    var shells = new THREE.Mesh(sg, shellMaterial(THREE, (FUR_LEN[name] || 0.035) * (o.furLength || 1)));
    shells.castShadow = false; shells.receiveShadow = true; shells.userData.forgeFur = true;
    mesh.add(shells); mesh.userData.furShells = shells;
  }
  function blenderize(THREE, fur, coats, o) {
    if ((o && o.blender === false) || !CONFIG.blenderKygo) return;
    loadKygo().then(function (data) {
      if (!data || !data.parts) return;
      var cols = coats.map(function (h) { return new THREE.Color(h); });
      Object.keys(fur).forEach(function (name) {
        var mesh = fur[name], part = data.parts[name];
        if (!mesh || !mesh.isMesh || !part) return;
        var old = mesh.geometry; mesh.geometry = blenderGeo(THREE, part, cols); old.dispose();
        mesh.userData.forgeSource = 'blender';
        if (o && o.fur !== false && CONFIG.shellFur) addShells(THREE, mesh, name, o);
      });
    });
  }


  /* ---------- Kygo animat în Blender: schelet + clipuri ---------- */
  // assets/forge3d/kygo-anim.json vine din farul-epocilor/blender/build_kygo_anim.py: 7 acțiuni Blender
  // (idle, walk, run, jump, sniff, sit, happy) pe un schelet cu aceleași articulații ca grupurile
  // modelului. Exportul le duce în rotații relative la repaus, deci merg pe orice model cu aceste grupuri.
  //   var anim = Forge3D.animate(THREE, kygo);   // kygo = Forge3D.models.kygo(...)
  //   anim.play('walk', { fade: 0.2, speed: 1 }); // în bucla jocului: anim.update(dt)
  // Până se încarcă fișierul (sau dacă lipsește) anim.ready e false și jocul își păstrează animația din cod.
  var animData = null;
  function loadKygoAnim() {
    if (animData) return animData;
    animData = (typeof fetch === 'function' ? fetch(BASE + 'kygo-anim.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }) : Promise.reject(new Error('no fetch')))
      .then(function (d) {
        Object.keys(d.clips).forEach(function (n) {
          var c = d.clips[n], q = {};
          d.bones.forEach(function (b) { q[b] = b64(c.q[b], Int16Array); });
          c.q = q; c.p = b64(c.p, Int16Array);
        });
        return d;
      })
      .catch(function () { return null; });
    return animData;
  }
  function animate(THREE, model, o) {
    o = o || {};
    var u = model.userData || {}, ears = u.ears || [], legs = u.legs || [];
    var map = o.map || { body: u.b, head: u.head, earL: ears[0], earR: ears[1], tail: u.tail, leg0: legs[0], leg1: legs[1], leg2: legs[2], leg3: legs[3] };
    var rest = {}, restPos = map.body ? map.body.position.clone() : null;
    Object.keys(map).forEach(function (k) { if (map[k]) rest[k] = map[k].quaternion.clone(); });
    var qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3();
    var api = { ready: false, data: null, clip: null, time: 0, speed: 1, done: false, prev: null, fade: 0, fadeT: 0, enabled: true };
    var pending = o.clip || 'idle';
    function sampleInto(c, t, b, q, p) {
      var n = c.frames, f = t * api.data.fps, i0, i1, a;
      if (c.loop) { f = ((f % n) + n) % n; i0 = Math.floor(f); i1 = (i0 + 1) % n; }
      else { f = Math.min(Math.max(f, 0), n - 1); i0 = Math.floor(f); i1 = Math.min(i0 + 1, n - 1); }
      a = f - i0;
      var arr = c.q[b], s = 1 / 32767;
      q.set(arr[i0 * 4] * s, arr[i0 * 4 + 1] * s, arr[i0 * 4 + 2] * s, arr[i0 * 4 + 3] * s);
      qc.set(arr[i1 * 4] * s, arr[i1 * 4 + 1] * s, arr[i1 * 4 + 2] * s, arr[i1 * 4 + 3] * s);
      q.slerp(qc, a).normalize();
      if (p) {
        var P = c.p, k = 1e-4;
        p.set(P[i0 * 3] * k, P[i0 * 3 + 1] * k, P[i0 * 3 + 2] * k);
        pc.set(P[i1 * 3] * k, P[i1 * 3 + 1] * k, P[i1 * 3 + 2] * k);
        p.lerp(pc, a);
      }
    }
    api.has = function (name) { return !!(api.data && api.data.clips[name]); };
    api.play = function (name, opt) {
      opt = opt || {};
      if (opt.speed != null) api.speed = opt.speed;
      if (!api.ready) { pending = name; return api; }
      var c = api.data.clips[name]; if (!c) return api;
      if (api.clip === c && !opt.restart && !(api.done && !c.loop)) return api;
      var fade = opt.fade == null ? 0.2 : opt.fade;
      if (api.clip && fade > 0) { api.prev = { clip: api.clip, time: api.time }; api.fade = fade; api.fadeT = 0; } else api.prev = null;
      api.clip = c; api.name = name; api.time = 0; api.done = false;
      return api;
    };
    api.update = function (dt) {
      if (!api.ready || !api.clip || !api.enabled) return api;
      dt = Math.min(dt || 0, 0.1) * api.speed;
      var c = api.clip;
      api.time += dt;
      if (!c.loop && api.time >= c.duration) { api.time = c.duration; api.done = true; }
      var w = 1;
      if (api.prev) {
        api.fadeT += dt; api.prev.time += dt;
        w = Math.min(1, api.fadeT / api.fade); w = w * w * (3 - 2 * w);
        if (w >= 1) api.prev = null;
      }
      for (var b in map) {
        var obj = map[b]; if (!obj || !rest[b]) continue;
        var isBody = b === 'body' && restPos;
        sampleInto(c, api.time, b, qa, isBody ? pa : null);
        if (api.prev) { sampleInto(api.prev.clip, api.prev.time, b, qb, isBody ? pb : null); qb.slerp(qa, w); qa.copy(qb); if (isBody) pa.lerp(pb, 1 - w); }
        obj.quaternion.copy(qa).multiply(rest[b]);
        if (isBody) obj.position.copy(restPos).add(pa);
      }
      return api;
    };
    api.reset = function () {
      for (var b in map) if (map[b] && rest[b]) map[b].quaternion.copy(rest[b]);
      if (restPos) map.body.position.copy(restPos);
      return api;
    };
    api.whenReady = loadKygoAnim().then(function (d) {
      if (!d || o.blender === false || !CONFIG.blenderKygo) return api;
      api.data = d; api.ready = true; api.clips = Object.keys(d.clips);
      api.play(pending, { fade: 0 }); api.update(0);
      return api;
    });
    return api;
  }

  /* ---------- modele gata de pus în scenă ---------- */
  var MODELS = {};
  function lowpolyMat(THREE, extra) {
    var m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0 });
    if (extra) for (var k in extra) m[k] = extra[k];
    return m;
  }
  ['pine', 'broadleaf', 'bush', 'rock', 'cloud'].forEach(function (k) {
    MODELS[k] = function (THREE, o) {
      var mesh = new THREE.Mesh(GEO[k](THREE, o), lowpolyMat(THREE, k === 'cloud' ? { roughness: 1 } : null));
      mesh.castShadow = k !== 'cloud'; mesh.receiveShadow = true; return mesh;
    };
  });
  MODELS.crystal = function (THREE, o) {
    o = o || {};
    return new THREE.Mesh(GEO.crystal(THREE, o), new THREE.MeshStandardMaterial({
      color: o.color || 0x7fe8ff, emissive: o.emissive || o.color || 0x3fb8ff, emissiveIntensity: o.glow == null ? 0.6 : o.glow,
      roughness: 0.15, metalness: 0.1, flatShading: true, transparent: !!o.opacity, opacity: o.opacity || 1
    }));
  };
  MODELS.dice = function (THREE, o) {
    o = o || {};
    var size = o.size || 1, grp = new THREE.Group();
    var body = new THREE.Mesh(GEO.roundedBox(THREE, size, size, size, size * 0.16, 4),
      new THREE.MeshStandardMaterial({ color: o.color || 0xf6f2e7, roughness: 0.35, metalness: 0.05, emissive: o.emissive || 0x000000, emissiveIntensity: o.glow || 0 }));
    body.castShadow = true; grp.add(body);
    var layout = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    // fața: normală, axă u, axă v
    var faces = [[1, [0, 0, 1]], [6, [0, 0, -1]], [2, [1, 0, 0]], [5, [-1, 0, 0]], [3, [0, 1, 0]], [4, [0, -1, 0]]], total = 21;
    var pipGeo = new THREE.SphereGeometry(size * 0.085, 10, 6), pipMat = new THREE.MeshStandardMaterial({ color: o.pip || 0x1a1f2e, roughness: 0.4, emissive: o.pipGlow || 0x000000, emissiveIntensity: o.pipGlow ? 0.9 : 0 });
    var im = new THREE.InstancedMesh(pipGeo, pipMat, total), m = new THREE.Matrix4(), idx = 0, h = size / 2, st = size * 0.26;
    faces.forEach(function (f) {
      var n = new THREE.Vector3().fromArray(f[1]), u = Math.abs(n.y) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), v = new THREE.Vector3().crossVectors(n, u);
      layout[f[0]].forEach(function (pp) {
        var pos = n.clone().multiplyScalar(h - size * 0.02).addScaledVector(u, pp[0] * st).addScaledVector(v, pp[1] * st);
        var sc = new THREE.Vector3(1, 1, 1).addScaledVector(new THREE.Vector3(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)), -0.6);
        m.compose(pos, new THREE.Quaternion(), sc); im.setMatrixAt(idx++, m);
      });
    });
    im.instanceMatrix.needsUpdate = true; grp.add(im);
    grp.userData.forgeModel = 'dice';
    return grp;
  };
  MODELS.football = function (THREE, radius) {
    var mesh = new THREE.Mesh(GEO.footballColors(THREE, radius), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, flatShading: true }));
    mesh.castShadow = true; return mesh;
  };
  MODELS.kygo = poodle;
  MODELS.kygoHead = poodleHead;
  MODELS.poodle = poodle;

  /* ---------- optimizare: instancing + LOD ---------- */
  // Împrăștie o geometrie în multe locuri cu un singur draw call.
  function scatter(THREE, geo, mat, points, opts) {
    opts = opts || {};
    var im = new THREE.InstancedMesh(geo, mat, Math.max(1, points.length)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    points.forEach(function (p, i) {
      e.set(0, p.ry || 0, 0); q.setFromEuler(e);
      var sc = p.s == null ? 1 : p.s;
      m.compose(v.set(p.x, p.y || 0, p.z), q, s.set(p.sx || sc, p.sy || sc, p.sz || sc)); im.setMatrixAt(i, m);
    });
    im.count = points.length; im.instanceMatrix.needsUpdate = true;
    im.castShadow = opts.shadow !== false; im.receiveShadow = true;
    return im;
  }
  function lod(THREE, levels) { // levels: [[obj, distance], ...]
    var l = new THREE.LOD();
    levels.forEach(function (lv) { l.addLevel(lv[0], lv[1]); });
    return l;
  }

  /* ------------------------------------------------------------------ *
   * Lookdev: mediu HDRI procedural (cer + horizont + sol + două softbox-uri)
   * ------------------------------------------------------------------ */
  var envBusy = 0; // PMREM randează scene interne: nu le „îmbunătățim” pe ele
  var envCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function envTexture(THREE, renderer, mood) {
    var per = envCache && envCache.get(renderer);
    if (!per) { per = {}; if (envCache) envCache.set(renderer, per); }
    var key = mood.sky + mood.horizon + mood.ground;
    if (per[key]) return per[key];
    var es = new THREE.Scene();
    var sg = new THREE.SphereGeometry(50, 32, 16), p = sg.attributes.position, col = new Float32Array(p.count * 3);
    var cs = new THREE.Color(mood.sky), ch = new THREE.Color(mood.horizon), cg = new THREE.Color(mood.ground), c = new THREE.Color();
    for (var i = 0; i < p.count; i++) {
      var y = p.getY(i) / 50;
      if (y > 0) c.copy(ch).lerp(cs, Math.pow(y, 0.6)); else c.copy(ch).lerp(cg, Math.min(1, -y * 3));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    es.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    var box = function (color, k, x, y, z, w, h) {
      var mm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      mm.position.set(x, y, z); mm.lookAt(0, 0, 0); es.add(mm);
    };
    box(mood.key, 6, 22, 30, 18, 14, 10);   // lumina cheie caldă
    box(mood.rim, 3, -26, 14, -22, 10, 16); // contur rece
    es.userData.forgeSkip = true;
    var pm = new THREE.PMREMGenerator(renderer), tex;
    envBusy++;
    try { tex = pm.fromScene(es, 0.04).texture; } finally { envBusy--; pm.dispose(); } es.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    per[key] = tex;
    return tex;
  }

  /* ------------------------------------------------------------------ *
   * enhance(): se atașează unui renderer existent, fără să-i schimbe logica.
   * La fiecare scenă randată: mediu PBR, lumină de contur, umbre mai fine,
   * materiale unificate; plus rezoluție adaptivă după FPS.
   * ------------------------------------------------------------------ */
  var active = [];
  function enhance(o) {
    var THREE = o.THREE || root.THREE, renderer = o.renderer;
    if (!THREE || !renderer || renderer.__forge3d) return renderer && renderer.__forge3d;
    var R = rev(THREE), mood = Object.assign({}, MOODS[o.mood] || MOODS.day, o.style || {});
    if (R < 152 && o.envIntensity == null) mood.env *= 0.55; // r128 nu are management de culoare: mediul ar arde imaginea
    var cfg = {
      env: o.env !== false, rim: o.rim !== false, adaptive: o.adaptive !== false, grade: o.grade !== false,
      shadows: o.shadows !== false, minScale: o.minScale || 0.6, envIntensity: o.envIntensity == null ? mood.env : o.envIntensity
    };
    var api = { mood: mood, cfg: cfg, scale: 1, fps: 60, revision: R, scenes: [] };
    renderer.__forge3d = api;

    if (o.toneMapping !== false && R >= 152 && renderer.toneMapping === THREE.NoToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = o.exposure || mood.exposure;
    }
    // Nivel de calitate după dispozitiv
    var cores = (root.navigator && navigator.hardwareConcurrency) || 4;
    var mobile = /Mobi|Android|iPhone|iPad/i.test((root.navigator && navigator.userAgent) || '');
    api.tier = o.tier || (mobile || cores <= 4 ? 'mid' : 'high');

    var seen = typeof WeakSet !== 'undefined' ? new WeakSet() : { has: function () { return false; }, add: function () {} };
    var matSeen = typeof WeakSet !== 'undefined' ? new WeakSet() : seen;

    function processMaterial(m) {
      if (!m || matSeen.has(m)) return;
      matSeen.add(m);
      if (m.userData && m.userData.forgeSkip) return;
      if (m.isMeshStandardMaterial) {
        if (!m.envMap) m.envMapIntensity = cfg.envIntensity * (m.metalness > 0.5 ? 1.7 : 1);
        m.dithering = true; // gradienți fără benzi pe cer și pe lumini
        m.needsUpdate = true;
      }
    }
    function sweep(scene) {
      scene.traverse(function (obj) {
        if (!obj.isMesh || seen.has(obj)) return;
        seen.add(obj);
        if (Array.isArray(obj.material)) obj.material.forEach(processMaterial); else processMaterial(obj.material);
      });
    }
    function findKey(scene) {
      var best = null;
      scene.traverse(function (l) { if (l.isDirectionalLight && !l.userData.forgeRim && (!best || (l.castShadow && !best.castShadow) || l.intensity > best.intensity)) best = l; });
      return best;
    }
    function setupScene(scene) {
      var st = { scene: scene, key: findKey(scene), rim: null, frames: 0 };
      if (cfg.env && !scene.environment) {
        try { scene.environment = envTexture(THREE, renderer, mood); if (R >= 163) scene.environmentIntensity = cfg.envIntensity; } catch (e) { /* PMREM indisponibil: fără mediu */ }
      }
      if (cfg.shadows && st.key && st.key.castShadow) {
        var k = st.key.shadow, want = api.tier === 'high' ? 2048 : 1024;
        if (k.mapSize.x < want) { k.mapSize.set(want, want); if (k.map) { k.map.dispose(); k.map = null; } }
        if (k.normalBias === 0) k.normalBias = 0.02;
        if ('radius' in k && k.radius <= 1) k.radius = 2;
      }
      if (cfg.rim && st.key) {
        var rim = new THREE.DirectionalLight(mood.rim, st.key.intensity * mood.rimK);
        rim.userData.forgeRim = true; rim.castShadow = false;
        scene.add(rim); scene.add(rim.target); st.rim = rim;
      }
      sweep(scene);
      api.scenes.push(st);
      return st;
    }
    var states = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
    var tmp = new THREE.Vector3();
    var origRender = renderer.render.bind(renderer);
    renderer.render = function (scene, camera) {
      if (scene && scene.isScene && states && !envBusy && !(scene.userData && scene.userData.forgeSkip)) {
        var st = states.get(scene);
        if (!st) { st = setupScene(scene); states.set(scene, st); }
        if (++st.frames % 45 === 0) {
          sweep(scene);
          if (!st.key || !st.key.parent) { st.key = findKey(scene); }
        }
        if (st.rim && st.key) { // conturul stă opus luminii cheie, puțin mai jos
          var t = st.key.target ? st.key.target.position : tmp.set(0, 0, 0);
          st.rim.target.position.copy(t);
          st.rim.position.set(2 * t.x - st.key.position.x, t.y + Math.abs(st.key.position.y - t.y) * 0.5, 2 * t.z - st.key.position.z);
          st.rim.intensity = st.key.intensity * mood.rimK;
          st.rim.visible = st.key.visible;
        }
      }
      return origRender(scene, camera);
    };

    /* --- rezoluție adaptivă --- */
    var requested = renderer.getPixelRatio();
    var origSPR = renderer.setPixelRatio.bind(renderer);
    renderer.setPixelRatio = function (v) { requested = v; origSPR(Math.max(0.5, v * api.scale)); };
    api.setScale = function (s) { api.scale = Math.max(cfg.minScale, Math.min(1, s)); origSPR(Math.max(0.5, requested * api.scale)); };
    if (cfg.adaptive && root.requestAnimationFrame) {
      var last = 0, acc = 0, n = 0, good = 0, lastRender = 0, origR2 = renderer.render;
      renderer.render = function (a, b) { lastRender = performance.now(); return origR2.call(renderer, a, b); };
      var loop = function (t) {
        if (!renderer.__forge3d) return;
        if (last && t - lastRender < 400 && !document.hidden) {
          var dt = t - last;
          if (dt > 0 && dt < 250) { acc += dt; n++; }
          if (acc > 2000) {
            api.fps = 1000 / (acc / n);
            if (api.fps < 44 && api.scale > cfg.minScale) { api.setScale(api.scale - 0.15); good = 0; }
            else if (api.fps > 57 && api.scale < 1) { if (++good >= 2) { api.setScale(api.scale + 0.1); good = 0; } }
            acc = 0; n = 0;
          }
        } else { acc = 0; n = 0; }
        last = t; root.requestAnimationFrame(loop);
      };
      root.requestAnimationFrame(loop);
    }

    /* --- stil unitar: vinietă discretă peste canvas --- */
    if (cfg.grade) grade(renderer.domElement, o.vignette == null ? 0.26 : o.vignette);

    active.push(api);
    return api;
  }

  function grade(canvas, strength) {
    if (!canvas || !root.document || canvas.__forgeGrade) return;
    try { if (root.matchMedia('(prefers-contrast: more)').matches || root.matchMedia('(forced-colors: active)').matches) return; } catch (e) {}
    var ov = document.createElement('div');
    ov.className = 'forge3d-grade'; ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:absolute;pointer-events:none;left:0;top:0;width:0;height:0;' +
      'background:radial-gradient(120% 95% at 50% 45%,rgba(0,0,0,0) 58%,rgba(6,13,31,' + strength + ') 100%);';
    canvas.__forgeGrade = ov;
    var place = function () {
      if (!canvas.isConnected) { ov.remove(); return; }
      if (ov.parentNode !== canvas.parentNode || ov.previousSibling !== canvas) canvas.insertAdjacentElement('afterend', ov);
      var cs = getComputedStyle(canvas), hidden = cs.display === 'none' || cs.visibility === 'hidden' || !canvas.offsetWidth ||
        (document.body && document.body.classList.contains('contrast'));
      ov.style.display = hidden ? 'none' : 'block';
      if (hidden) return;
      ov.style.position = cs.position === 'fixed' ? 'fixed' : 'absolute';
      if (ov.style.position === 'fixed') { var r = canvas.getBoundingClientRect(); ov.style.left = r.left + 'px'; ov.style.top = r.top + 'px'; }
      else { ov.style.left = canvas.offsetLeft + 'px'; ov.style.top = canvas.offsetTop + 'px'; }
      ov.style.width = canvas.offsetWidth + 'px'; ov.style.height = canvas.offsetHeight + 'px';
      ov.style.zIndex = cs.zIndex === 'auto' ? '' : cs.zIndex;
      ov.style.borderRadius = cs.borderRadius;
    };
    place();
    root.addEventListener('resize', place, { passive: true });
    setInterval(place, 700);
  }

  root.Forge3D = {
    version: '1.3.0', config: CONFIG, loadKygo: loadKygo, loadKygoAnim: loadKygoAnim, animate: animate,
    PALETTE: PALETTE, MOODS: MOODS,
    rng: rng, facet: facet, tint: tint, merge: merge, matrix: M4,
    geo: GEO, models: MODELS, scatter: scatter, lod: lod,
    envTexture: envTexture, enhance: enhance, grade: grade,
    reducedMotion: reducedMotion, active: active
  };
})(typeof window !== 'undefined' ? window : globalThis);
