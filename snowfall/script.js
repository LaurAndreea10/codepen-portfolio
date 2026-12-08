var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(() => {
  "use strict";
  var _a, _b, _c, _d;
  const $ = (id) => document.getElementById(id);
  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const words = {
    ro: { title: "Cabana dintre fulgi", intro: "Dezgheață geamul, încălzește cabana și pregătește artificiile.", theme: "Schimbă tema", contrast: "Contrast ridicat", motion: "Mișcare redusă", sound: "Sunet", snow: "Zăpadă și gheață", snowHelp: "Trasează cu degetul sau cu mouse-ul direct pe geam.", clear: "Dezgheață geamul", cozy: "La căldură", cozyHelp: "Aprinde focul și pune o cană caldă pe masă.", fire: "Șemineu", cocoa: "Ciocolată caldă", party: "Petrecere de iarnă", partyHelp: "Aprinde bradul și pornește numărătoarea de 10 secunde.", lights: "Lumini în brad", launch: "Pornește", cancel: "Oprește numărătoarea", reset: "Ia-o de la capăt", ready: "Afară ninge. Geamul este înghețat.", clearDone: "Geamul este curat.", celebrate: "La mulți ani! Artificiile se văd deasupra lacului.", running: "Artificiile pornesc în 10 secunde.", cancelled: "Numărătoare oprită.", soundFail: "Sunetul nu este disponibil în acest browser.", scene: "Cabană ilustrată cu o fereastră spre lacul înghețat, un șemineu, un brad și o masă.", progress: "Progresul dezghețării", language: "Switch to English" },
    en: { title: "Snowbound Cabin", intro: "Clear the window, warm the cabin and get the fireworks ready.", theme: "Change theme", contrast: "High contrast", motion: "Reduced motion", sound: "Sound", snow: "Snow & Ice", snowHelp: "Drag your finger or pointer directly across the window.", clear: "Defrost window", cozy: "Cozy Winter", cozyHelp: "Light the fireplace and set a warm mug on the table.", fire: "Fireplace", cocoa: "Hot cocoa", party: "Winter Party", partyHelp: "Light the tree and start the 10-second countdown.", lights: "Tree lights", launch: "Start countdown", cancel: "Cancel countdown", reset: "Start over", ready: "Snow is falling. The window is frosted.", clearDone: "The window is clear.", celebrate: "Happy New Year! Fireworks are lighting up the lake.", running: "Fireworks launch in 10 seconds.", cancelled: "Countdown cancelled.", soundFail: "Sound is unavailable in this browser.", scene: "An illustrated cabin with a window overlooking a frozen lake, a fireplace, a tree and a table.", progress: "Window defrost progress", language: "Schimbă limba în română" }
  };
  const defaults = { lang: "ro", theme: "dark", contrast: false, motion: null };
  let settings = __spreadValues({}, defaults);
  try {
    Object.assign(settings, JSON.parse(localStorage.getItem("snowbound-cabin-settings")));
  } catch (e) {
  }
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let fire = false, cocoa = false, lights = false, sound = false, cleared = false;
  let start = null, partyAt = null, status = "ready", viewX = 0, viewY = 0, audio;
  const reduce = () => {
    var _a2;
    return (_a2 = settings.motion) != null ? _a2 : media.matches;
  };
  const pressed = (id, value) => $(id).setAttribute("aria-pressed", String(value));
  function sync() {
    const copy = words[settings.lang];
    document.documentElement.lang = settings.lang;
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.contrast = settings.contrast;
    document.title = "Snowfall · " + copy.title;
    document.querySelectorAll("[data-i]").forEach((el) => {
      el.textContent = copy[el.dataset.i];
    });
    $("lang").textContent = settings.lang === "ro" ? "EN" : "RO";
    $("lang").setAttribute("aria-label", copy.language);
    $("scene").setAttribute("aria-label", copy.scene);
    $("progress").setAttribute("aria-label", copy.progress);
    $("launch").textContent = copy[start === null ? "launch" : "cancel"];
    $("status").textContent = copy[status];
    $("clear").disabled = cleared;
    $("scratch").hidden = cleared || !val("curtains");
    $("counter").hidden = start === null;
    Object.entries({ fire, cocoa, lights, sound, contrast: settings.contrast, motion: reduce() }).forEach(([id, value]) => pressed(id, value));
    wordsExtra();
    updateAudio();
    if (game) updateGame();
  }
  function save() {
    try {
      localStorage.setItem("snowbound-cabin-settings", JSON.stringify(settings));
    } catch (e) {
    }
    sync();
  }
  $("lang").onclick = () => {
    settings.lang = settings.lang === "ro" ? "en" : "ro";
    save();
  };
  $("theme").onclick = () => {
    settings.theme = settings.theme === "dark" ? "light" : "dark";
    save();
  };
  $("contrast").onclick = () => {
    settings.contrast = !settings.contrast;
    save();
  };
  $("motion").onclick = () => {
    const next = !reduce();
    settings.motion = next === media.matches ? null : next;
    save();
  };
  if (media.addEventListener) media.addEventListener("change", sync);
  else if (media.addListener) media.addListener(sync);
  function chime(notes) {
    if (!sound || !audio) return;
    notes.forEach((frequency, i) => {
      const tone = audio.createOscillator(), gain = audio.createGain(), time = audio.currentTime + i * 0.12;
      tone.type = "sine";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(1e-3, time);
      gain.gain.exponentialRampToValueAtTime(1e-3 + 0.089 * Number(val("fx")), time + 0.035);
      gain.gain.exponentialRampToValueAtTime(1e-3, time + 0.42);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start(time);
      tone.stop(time + 0.43);
    });
  }
  $("sound").onclick = async () => {
    if (sound) {
      sound = false;
      sync();
      return;
    }
    try {
      audio != null ? audio : audio = new AudioContext();
      await audio.resume();
      sound = true;
      chime([392, 523]);
    } catch (e) {
      status = "soundFail";
    }
    sync();
  };
  const W = 1200, H = 800, glass = { x: 306, y: 78, w: 527, h: 352 };
  const canvas = $("scene"), ctx = canvas.getContext("2d");
  const frost = document.createElement("canvas");
  frost.width = glass.w;
  frost.height = glass.h;
  const ice = frost.getContext("2d");
  const freshFrost = document.createElement("canvas");
  freshFrost.width = glass.w;
  freshFrost.height = glass.h;
  let seed = 193;
  function rand() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const scatter = (count, fn) => Array.from({ length: count }, fn);
  function gradient(g, x1, y1, x2, y2, stops) {
    const fill = g.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }
  function glow(g, x, y, r, color) {
    const fill = g.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color);
    fill.addColorStop(1, "transparent");
    g.fillStyle = fill;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function rect(g, x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function ellipse(g, x, y, rx, ry, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  function polygon(g, points, fill) {
    g.fillStyle = fill;
    g.beginPath();
    points.forEach(([x, y]) => g.lineTo(x, y));
    g.closePath();
    g.fill();
  }
  function line(g, points, stroke, width = 1) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.beginPath();
    points.forEach(([x, y]) => g.lineTo(x, y));
    g.stroke();
  }
  function pine(g, x, y, size, color, snow) {
    rect(g, x - size * 0.035, y - size * 0.17, size * 0.07, size * 0.17, "#443634");
    for (let i = 3; i >= 0; i--) {
      const reach = size * (0.18 + i * 0.052), top = y - size + i * size * 0.193;
      polygon(g, [[x, top], [x - reach, top + size * 0.38], [x - reach * 0.36, top + size * 0.323], [x, top + size * 0.4], [x + reach, top + size * 0.37]], color);
      if (snow) polygon(g, [[x, top + size * 0.016], [x - reach * 0.81, top + size * 0.32], [x - reach * 0.35, top + size * 0.26], [x + reach * 0.52, top + size * 0.27]], snow);
    }
  }
  function frostReset() {
    ice.clearRect(0, 0, glass.w, glass.h);
    rect(ice, 0, 0, glass.w, glass.h, gradient(ice, 0, 0, glass.w, glass.h, [[0, "#a9c7d9ed"], [0.46, "#8aacc9cc"], [1, "#c7e2eeef"]]));
    for (let i = 0; i < 235; i++) {
      const x = rand() * glass.w, y = rand() * glass.h, r = 2 + rand() * 19;
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI / 3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
        line(ice, [[x, y], [ex, ey]], "#eefbff60", 0.8);
        for (const wing of [-0.6, 0.6]) line(ice, [[x + (ex - x) * 0.65, y + (ey - y) * 0.65], [ex + Math.cos(a + wing) * r * 0.23, ey + Math.sin(a + wing) * r * 0.23]], "#eefbff37", 0.6);
      }
    }
    const fresh = freshFrost.getContext("2d");
    fresh.clearRect(0, 0, glass.w, glass.h);
    fresh.drawImage(frost, 0, 0);
  }
  const cells = scatter(18 * 12, (_, i) => ({ x: (i % 18 + 0.5) * glass.w / 18, y: (Math.floor(i / 18) + 0.5) * glass.h / 12, seen: false }));
  let seen = 0, pointer = null, previous = null, pointerType = "mouse";
  function erase(point) {
    scratchedAt = performance.now();
    const radius = pointerType === "touch" ? 39 : 32;
    ice.globalCompositeOperation = "destination-out";
    if (previous) {
      ice.lineCap = "round";
      line(ice, [[previous.x, previous.y], [point.x, point.y]], "#000", radius * 2);
    }
    ellipse(ice, point.x, point.y, radius, radius, "#000");
    ice.globalCompositeOperation = "source-over";
    const from = previous || point, dx = point.x - from.x, dy = point.y - from.y;
    for (const cell of cells) {
      if (cell.seen) continue;
      const t = Math.max(0, Math.min(1, ((cell.x - from.x) * dx + (cell.y - from.y) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(cell.x - from.x - dx * t, cell.y - from.y - dy * t) < radius) {
        cell.seen = true;
        seen++;
      }
    }
    $("progress").value = Math.floor(seen / cells.length * 100);
    if (seen / cells.length >= 0.8) clearWindow();
  }
  function clearWindow() {
    if (cleared) return;
    cleared = true;
    scratchedAt = performance.now();
    customStatus = "";
    earn("ice");
    $("progress").value = 100;
    status = "clearDone";
    chime([523, 659]);
    if (document.activeElement === $("clear")) $("fire").focus();
    sync();
  }
  function scratch(e) {
    const bounds = $("scratch").getBoundingClientRect();
    const point = { x: (e.clientX - bounds.left) / bounds.width * glass.w, y: (e.clientY - bounds.top) / bounds.height * glass.h };
    erase(point);
    previous = point;
  }
  $("scratch").onpointerdown = (e) => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId;
    pointerType = e.pointerType;
    previous = null;
    e.currentTarget.setPointerCapture(pointer);
    scratch(e);
  };
  $("scratch").onpointermove = (e) => {
    if (!cleared && pointer === e.pointerId) scratch(e);
  };
  $("scratch").onlostpointercapture = (e) => {
    if (pointer === e.pointerId) {
      pointer = null;
      previous = null;
    }
  };
  $("clear").onclick = clearWindow;
  $("fire").onclick = () => {
    fire = !fire;
    if (fire) chime([262, 330]);
    if (fire && cocoa) earn("warm");
    sync();
  };
  $("cocoa").onclick = () => {
    cocoa = !cocoa;
    if (cocoa) chime([330, 440]);
    if (fire && cocoa) earn("warm");
    sync();
  };
  $("lights").onclick = () => {
    lights = !lights;
    if (lights) chime([440, 554, 659]);
    sync();
  };
  $("launch").onclick = () => {
    if (start !== null) {
      start = null;
      customStatus = "";
      status = "cancelled";
      sync();
      return;
    }
    lights = true;
    $("curtains").checked = true;
    clearWindow();
    partyAt = null;
    start = countdownTarget();
    $("counter").textContent = clockLabel(Math.max(0, Math.ceil((start - performance.now()) / 1e3)));
    status = "running";
    customStatus = "";
    chime([440]);
    sync();
    if (val("midnight")) announce("Artificiile pornesc la miezul nopții local.|Fireworks launch at local midnight.");
  };
  $("reset").onclick = () => {
    fire = cocoa = lights = cleared = false;
    added = logs = treasure = story = fallOrnaments = 0;
    topper = true;
    pressed("star", true);
    customStatus = "";
    iceHealing = scratchedAt = relaxUntil = 0;
    pressed("relax", false);
    $("relaxTime").textContent = "";
    clearInterval(gameTimer);
    game = null;
    $("gameGrid").replaceChildren();
    $("gameStatus").textContent = "";
    start = partyAt = pointer = previous = null;
    seen = 0;
    cells.forEach((cell) => {
      cell.seen = false;
    });
    $("progress").value = 0;
    status = "ready";
    frostReset();
    sync();
  };
  canvas.parentElement.onpointermove = (e) => {
    if (e.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    viewX = ((e.clientX - bounds.left) / bounds.width - 0.5) * 8;
    viewY = ((e.clientY - bounds.top) / bounds.height - 0.5) * 5;
  };
  canvas.parentElement.onpointerleave = () => {
    viewX = viewY = 0;
  };
  const stars = scatter(65, () => [rand() * 560, rand() * 195, 0.4 + rand() * 1.25]);
  const flakes = scatter(104, () => [rand() * glass.w, rand() * glass.h, 9 + rand() * 29, 0.7 + rand() * 2.2, rand() * 7]);
  const forest = scatter(41, (_, i) => [i * 14, 223 + rand() * 38, 24 + rand() * 65]);
  const grains = scatter(270, () => [rand() * W, rand() * H, 4 + rand() * 67, rand()]);
  const ornaments = scatter(33, (_, i) => {
    const y = 245 + i * 9.5, width = (y - 208) * 0.41;
    return [100 + (rand() - 0.5) * width * 2, y, 3 + rand() * 4, i % 4];
  });
  const bursts = [
    [115, 111, 58, "#ffd284", 0],
    [390, 106, 65, "#ef9ebb", 0.65],
    [264, 167, 55, "#9de2ff", 1.45],
    [206, 86, 42, "#e7c9ff", 2.2],
    [459, 158, 51, "#ffd284", 2.7],
    [336, 75, 49, "#ffb598", 3.3]
  ];
  const palette = ["#ffd48a", "#f7a7a5", "#c1eff6", "#fff0ba"];
  function fireworks(elapsed, still) {
    for (const [index, [x, y, r, defaultColor, delay]] of bursts.entries()) {
      const color = index % 2 === 0 ? val("burstColor") : defaultColor;
      const age = still ? 0.78 : elapsed - delay * Number(val("tempo"));
      if (age < 0 || age > 2.6) continue;
      const spread = (1 - Math.exp(-age * 2.15)) * r;
      ctx.globalAlpha = still ? 0.88 : Math.max(0, 1 - age / 2.65);
      glow(ctx, x, y, r * 1.35, color + "40");
      for (let i = 0; i < 25; i++) {
        const a = i / 25 * Math.PI * 2, length = spread * (0.64 + i % 7 * 0.055);
        const pattern = val("pattern"), radius = pattern === "star" && i % 5 > 1 ? length * 0.56 : length;
        const dx = pattern === "heart" ? Math.sin(a) ** 3 * length : Math.cos(a) * radius;
        const dy = (pattern === "heart" ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * length / 18 : Math.sin(a) * radius) + age * age * 6;
        line(ctx, [[x + dx * 0.79, y + dy * 0.79], [x + dx, y + dy]], color, 1.3);
        ellipse(ctx, x + dx, y + dy, 1.55, 1.55, color);
        line(ctx, [[x + dx * 0.48, 303 + dy * 0.24], [x + dx * 0.76, 303 + dy * 0.24]], color + "77", 1.3);
      }
    }
    ctx.globalAlpha = 1;
  }
  function landscape(t, still, elapsed) {
    ctx.save();
    ctx.translate(glass.x, glass.y);
    ctx.beginPath();
    ctx.rect(0, 0, glass.w, glass.h);
    ctx.clip();
    const skyMode = val("sky") === "auto" ? ["night", "dusk", "dawn"][Math.floor(t / 18) % 3] : val("sky");
    const [skyColor, horizon] = { night: ["#13243c", "#575d83"], dusk: ["#462f59", "#c07978"], dawn: ["#465b86", "#d69e85"] }[skyMode];
    rect(ctx, 0, 0, glass.w, glass.h, gradient(ctx, 0, 0, 0, 352, [[0, skyColor], [0.61, horizon], [1, "#afbbcd"]]));
    ctx.save();
    if (!still) ctx.translate(viewX, viewY);
    stars.forEach(([x, y, r]) => ellipse(ctx, x, y, r, r, "#e6ecfaab"));
    drawWeather(t, skyColor);
    polygon(ctx, [[-15, 248], [91, 117], [157, 186], [251, 103], [332, 184], [408, 122], [550, 215], [550, 280], [-15, 280]], "#424d68");
    polygon(ctx, [[49, 170], [91, 117], [157, 186], [101, 157], [88, 167], [78, 151]], "#aebbd0");
    polygon(ctx, [[209, 148], [251, 103], [303, 159], [259, 137], [246, 152], [232, 136]], "#c5d0e0");
    polygon(ctx, [[374, 164], [408, 122], [462, 158], [421, 147], [408, 157], [398, 143]], "#aebbd0");
    forest.forEach(([x, y, s]) => pine(ctx, x, y, s, "#233e51", "#637f94"));
    ctx.restore();
    polygon(ctx, [[0, 258], [160, 244], [315, 249], [527, 235], [527, 352], [0, 352]], gradient(ctx, 0, 250, 0, 350, [[0, "#91a7be"], [1, "#c2d5e0"]]));
    polygon(ctx, [[65, 288], [212, 260], [376, 262], [527, 250], [527, 352], [160, 352], [195, 325]], gradient(ctx, 0, 250, 50, 350, [[0, "#66859c"], [1, "#9ebacc"]]));
    for (let i = 0; i < 37; i++) {
      const x = i * 67 % 532, y = 267 + i * 29 % 86;
      line(ctx, [[x, y], [x + 7 + i % 29, y]], i % 2 ? "#e4f2f47d" : "#5f7c946b", 0.85);
    }
    if (val("snowFog")) {
      for (let i = 0; i < 5; i++) ellipse(ctx, 60 + i * 107, 293 + Math.sin(i + t * 0.16) * 10, 132, 9 + i * 2, "#d7e9f33a");
    }
    drawTracks();
    drawSnowShowcase(ctx);
    if (elapsed !== null) fireworks(elapsed, still || val("steady"));
    const gust = val("weather") === "storm" ? Math.max(1, 3.8 - (performance.now() - stormAt) / 3400) : 1;
    const snowfallMode = val("weather");
    const cover = snowfallData.zones.yard / 100;
    ellipse(ctx, 82, 349, 94, 5 + cover * 21, "#e1f1fb");
    ellipse(ctx, 477, 345, 118, 4 + cover * 17, "#e1f1fb");
    if (snowfallMode !== "clear") flakes.forEach(([x, y, v, r, phase], index) => {
      if (snowfallMode === "flurry" && index % 3) return;
      const yy = (y + t * v * gust) % glass.h;
      const xx = ((x + Math.sin(t * 0.75 + phase) * 12 + t * (gust - 1) * 32 + t * snowfallData.wind * 0.28) % glass.w + glass.w) % glass.w;
      ellipse(ctx, xx, yy, r, r, "#f0f8ffcf");
    });
    if (!cleared) {
      if (fire) {
        ctx.drawImage(frost, 0, 0, glass.w, glass.h - 28, 0, 0, glass.w, glass.h - 28);
        for (let i = 0; i < 7; i++) {
          ctx.globalAlpha = 1 - (i + 1) / 7;
          const y = glass.h - 28 + i * 4;
          ctx.drawImage(frost, 0, y, glass.w, 4, 0, y, glass.w, 4);
        }
        ctx.globalAlpha = 1;
      } else ctx.drawImage(frost, 0, 0);
    }
    if (iceHealing) {
      ctx.globalAlpha = iceHealing;
      ctx.drawImage(freshFrost, 0, 0);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function room(t, still, elapsed) {
    rect(ctx, 0, 0, W, H, gradient(ctx, 0, 0, 1200, 730, [[0, "#242334"], [0.52, "#42303a"], [1, "#261e29"]]));
    for (let y = 21; y < 647; y += 52) {
      line(ctx, [[0, y], [1200, y]], "#0c142750", 4);
      line(ctx, [[0, y + 4], [1200, y + 4]], "#b989661e", 1);
    }
    grains.forEach(([x, y, r, k]) => {
      if (y < 650) line(ctx, [[x, y], [x + r, y + k * 2]], "#d5ac8415", 1);
    });
    polygon(ctx, [[0, 647], [1200, 647], [1200, 800], [0, 800]], gradient(ctx, 0, 640, 0, 800, [[0, "#3b292d"], [1, "#181a24"]]));
    for (let i = -5; i < 13; i++) line(ctx, [[i * 126, 647], [600 + (i * 126 - 600) * 1.6, 800]], "#141522aa", 2);
    rect(ctx, 0, 638, W, 13, "#523c3e");
    glow(ctx, 560, 270, 375, "#a8c9ff27");
    if (fire) glow(ctx, 1023, 503, 420, "#ff8b334a");
    rect(ctx, 275, 50, 591, 418, "#160f1bbb");
    rect(ctx, 284, 58, 572, 400, gradient(ctx, 284, 58, 856, 458, [[0, "#846153"], [0.48, "#493338"], [1, "#251b25"]]));
    rect(ctx, 299, 71, 541, 366, "#322634");
    landscape(t, still, elapsed);
    rect(ctx, 562, 75, 13, 359, "#4e3b43");
    rect(ctx, 563, 75, 3, 359, "#a4826c");
    rect(ctx, 303, 245, 535, 9, "#4a373e");
    rect(ctx, 303, 245, 535, 2, "#94735f");
    polygon(ctx, [[284, 430], [856, 430], [875, 452], [267, 452]], "#8b6451");
    rect(ctx, 267, 452, 608, 11, "#3b282e");
    ellipse(ctx, 100, 648, 129, 24, "#17152080");
    polygon(ctx, [[62, 545], [139, 545], [131, 647], [72, 647]], "#926653");
    pine(ctx, 100, 615, 410, "#254943", "#4a7065");
    for (const [x, y, r, index] of ornaments) {
      if (Math.abs(x - 100) > (y - 199) * 0.37) continue;
      if (lights) glow(ctx, x, y, r * 4, treeColor(index) + "88");
      ellipse(ctx, x, y, r, r, lights ? treeColor(index) : ["#aa7253", "#8e534f", "#67878b", "#a38959"][index]);
      ellipse(ctx, x - 1, y - 1, r * 0.27, r * 0.27, "#ffeecc91");
    }
    if (fallOrnaments) {
      ctx.save();
      ctx.translate(100, 300);
      ctx.strokeStyle = "#c9f1ff";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < fallOrnaments; i++) {
        const x = Math.sin(i * 2.39) * (12 + i * 8), y = i * 30;
        for (let arm = 0; arm < 6; arm++) {
          const a = arm * Math.PI / 3;
          line(ctx, [[x, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], "#d9f6ff", 1.45);
        }
      }
      ctx.restore();
    }
    if (lights && topper) glow(ctx, 100, 196, 66, "#ffd47d7a");
    if (topper) polygon(ctx, scatter(10, (_, i) => {
      const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 9 : 22;
      return [100 + Math.cos(a) * r, 196 + Math.sin(a) * r];
    }), lights ? "#ffe5a0" : "#b88d52");
    const shade = gradient(ctx, 880, 380, 1180, 624, [[0, fire ? "#a56b53" : "#77606a"], [1, "#433039"]]);
    rect(ctx, 872, 411, 306, 235, shade);
    for (let y = 426; y < 637; y += 27) {
      line(ctx, [[874, y], [1176, y]], "#291d278f", 2);
      for (let x = 899 + y % 2 * 18; x < 1170; x += 65) line(ctx, [[x, y], [x, y + 27]], "#291d2766", 1.3);
    }
    rect(ctx, 860, 392, 328, 18, "#8f695c");
    rect(ctx, 861, 407, 328, 9, "#3a2830");
    ctx.beginPath();
    ctx.moveTo(917, 627);
    ctx.lineTo(917, 542);
    ctx.quadraticCurveTo(1025, 412, 1133, 542);
    ctx.lineTo(1133, 627);
    ctx.closePath();
    ctx.fillStyle = fire ? "#3b2528" : "#161923";
    ctx.fill();
    rect(ctx, 861, 637, 329, 15, "#866056");
    ellipse(ctx, 1026, 616, 82, 10, "#1d1720");
    line(ctx, [[958, 612], [1092, 597]], "#6d473d", 13);
    line(ctx, [[968, 596], [1078, 615]], "#795046", 11);
    if (fire) {
      glow(ctx, 1028, 579, 104, "#ff8e366d");
      for (let i = 0; i < 7; i++) {
        const x = 978 + i * 15, wave = Math.sin(t * 5 + i * 1.7), h = 30 + Math.sin(i * 0.48) * 43 + wave * 11 + logs * 4;
        ctx.beginPath();
        ctx.moveTo(x - 16, 604);
        ctx.quadraticCurveTo(x - 17, 581, x + wave * 13, 604 - h);
        ctx.quadraticCurveTo(x + 2, 565, x + 17, 583);
        ctx.quadraticCurveTo(x + 27, 603, x - 16, 604);
        ctx.fillStyle = gradient(ctx, 0, 607, 0, 604 - h, [[0, "#fff0ad"], [0.4, "#ffbb58"], [1, "#df5f43"]]);
        ctx.fill();
      }
    }
    ellipse(ctx, 570, 781, 309, 39, "#0e111979");
    polygon(ctx, [[353, 696], [379, 696], [368, 800], [343, 800]], "#523437");
    polygon(ctx, [[780, 695], [806, 695], [820, 800], [794, 800]], "#432c31");
    ellipse(ctx, 574, 681, 275, 46, "#3f272c");
    ellipse(ctx, 574, 668, 275, 47, gradient(ctx, 340, 635, 800, 705, [[0, "#b88369"], [1, "#664449"]]));
    for (let i = 0; i < 4; i++) line(ctx, [[346 + i * 11, 649 + i * 14], [799 - i * 10, 648 + i * 14]], "#e3aa7e36", 1.4);
    ellipse(ctx, 568, 673, 93, 15, "#533a43");
    ellipse(ctx, 568, 668, 92, 13, "#bd8b76");
    if (cocoa) {
      ctx.strokeStyle = "#e49d81";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(608, 635, 20, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      polygon(ctx, [[523, 613], [607, 613], [598, 657], [588, 665], [544, 665], [532, 655]], "#d98874");
      ellipse(ctx, 565, 614, 41, 12, "#ffc4a0");
      ellipse(ctx, 565, 615, 36, 8, { cocoa: "#623c39", tea: "#a67937", mulled: "#782940" }[val("drink")]);
      if (val("drink") === "cocoa") {
        ellipse(ctx, 555, 614, 8, 3, "#f3d9bd");
        ellipse(ctx, 573, 615, 7, 3, "#f3d9bd");
      }
      for (let i = 0; i < 3; i++) {
        const x = 550 + i * 15, d = Math.sin(t * 1.6 + i) * 8;
        ctx.beginPath();
        ctx.moveTo(x, 605);
        ctx.bezierCurveTo(x - 19, 586, x + 21 + d, 581, x + d, 550 - i * 6);
        ctx.strokeStyle = gradient(ctx, 0, 550, 0, 605, [[0, "#fff4d900"], [1, "#fff4d998"]]);
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
    } else {
      ellipse(ctx, 568, 665, 53, 6, "#ddae97");
    }
    if (fire) glow(ctx, 912, 657, 192, "#fe926822");
    drawDecor();
    writeOnGlass();
  }
  let lastFrame = 0, sceneVisible = true;
  if (globalThis.IntersectionObserver) new IntersectionObserver(([entry]) => {
    sceneVisible = entry.isIntersecting;
  }).observe(canvas);
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - lastFrame < 31) return;
    lastFrame = now;
    tickExtras(now);
    rideFrame(now);
    snowfallFrame(now);
    const still = reduce() || val("steady");
    if (start !== null) {
      const count = Math.ceil((start - now) / 1e3);
      if (count <= 0) {
        start = null;
        partyAt = now;
        status = "celebrate";
        chime([440, 554, 659, 880]);
        awardParty();
        sync();
      } else if ($("counter").textContent !== clockLabel(count)) {
        $("counter").textContent = clockLabel(count);
        if (count <= 3) chime([392]);
      }
    }
    if (!sceneVisible && !document.fullscreenElement) return;
    const elapsed = partyAt === null ? null : (now - partyAt) / 1e3;
    const finaleLength = still ? 6 : 3.3 * Number(val("tempo")) + 2.6;
    if (elapsed !== null && elapsed > finaleLength) partyAt = null;
    room(still ? 0 : now / 1e3, still, partyAt === null ? null : elapsed);
  }
  const tr = (pair) => pair.split("|")[settings.lang === "ro" ? 0 : 1];
  const optionIds = ["weather", "sky", "moon", "aurora", "tracks", "snowFog", "refrost", "drink", "candles", "curtains", "decor", "palette", "pattern", "burstColor", "tempo", "greeting", "midnight", "steady", "describe", "fx", "fireVolume", "windVolume"];
  const val = (id) => $(id).type === "checkbox" ? $(id).checked : $(id).value;
  let personal = readSaved("snowbound-personal", {}), awards = readSaved("snowbound-awards", {}), gifts = readSaved("snowbound-gifts", {});
  let logs = 0, added = 0, topper = true, treasure = 0, story = 0, chapter = 0, relaxUntil = 0, stormAt = 0, scratchedAt = 0, iceHealing = 0;
  let customStatus = "", lastSecond = -1, ambience = [], game = null, gameTimer = 0;
  const chapterLabels = ["Zăpadă și gheață|Snow & Ice", "La căldură|Cozy Winter", "Petrecere|Winter Party"];
  const games = { snow: "Prinde fulgii|Catch snowflakes", balls: "Găsește globurile|Find ornaments", man: "Om de zăpadă|Build a snowman", daily: "Provocarea zilei|Daily challenge" };
  const achievements = { ice: "Geam curat|Clear window", warm: "Cabană caldă|Warm cabin", party: "Petrecere în zăpadă|Snow party", snow: games.snow, balls: games.balls, man: games.man, daily: games.daily, treasure: "Comoara cabanei|Cabin treasure" };
  function readSaved(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  }
  function persist(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
    }
  }
  const pendingSaves = /* @__PURE__ */ new Map();
  function persistSoon(key, read) {
    if (!pendingSaves.has(key)) pendingSaves.set(key, { read, timer: 0 });
    const job = pendingSaves.get(key);
    job.read = read;
    clearTimeout(job.timer);
    job.timer = setTimeout(() => {
      pendingSaves.delete(key);
      persist(key, read());
    }, 500);
  }
  function flushSaves() {
    pendingSaves.forEach((job, key) => {
      clearTimeout(job.timer);
      persist(key, job.read());
    });
    pendingSaves.clear();
  }
  addEventListener("pagehide", flushSaves);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushSaves();
  });
  function button(label, fn) {
    const el = document.createElement("button");
    el.type = "button";
    el.dataset.p = label;
    el.onclick = fn;
    return el;
  }
  function wordsExtra() {
    chapterGoal();
    document.querySelectorAll("[data-p]").forEach((el) => {
      el.textContent = tr(el.dataset.p);
    });
    $("achievements").textContent = tr("Realizări|Achievements") + " · " + (Object.keys(awards).filter((k) => achievements[k]).map((k) => tr(achievements[k])).join(" · ") || "0");
    if (customStatus && val("describe")) $("status").textContent = tr(customStatus);
    if (!val("describe")) $("status").textContent = "";
    refreshSnowStudio();
    yardOptions();
    drawYardUI();
    refreshRide();
    snowRefresh();
  }
  function announce(pair) {
    customStatus = pair;
    if (val("describe")) $("status").textContent = tr(pair);
  }
  function earn(key) {
    if (!awards[key]) {
      awards[key] = true;
      persist("snowbound-awards", awards);
      wordsExtra();
    }
  }
  function chapterGoal() {
    const done = [cleared, fire && cocoa, Boolean(awards.party)][chapter];
    const goals = ["Deschide priveliștea prin geamul înghețat.|Reveal the view through the frosted window.", "Aprinde focul și pregătește o băutură caldă.|Light the fire and prepare a warm drink.", "Pornește numărătoarea și vezi artificiile.|Start the countdown and watch the fireworks."];
    $("chapterGoal").textContent = tr(done ? "Obiectiv îndeplinit.|Goal complete." : goals[chapter]);
  }
  function setChapter(index, focus = false) {
    chapter = index;
    chapterGoal();
    document.querySelectorAll("#chapters button").forEach((el, i) => el.setAttribute("aria-pressed", String(i === index)));
    const panel = $(["outdoors", "interior", "celebration"][index]);
    panel.open = true;
    $("chapters").querySelectorAll("button")[index].setAttribute("aria-current", "step");
    document.querySelectorAll("#chapters button").forEach((el, i) => {
      if (i !== index) el.removeAttribute("aria-current");
    });
    if (focus) panel.querySelector("summary").focus();
  }
  function applyOption(id, value) {
    const element = $(id);
    if (element.type === "checkbox") {
      if (typeof value === "boolean") element.checked = value;
    } else if (element.tagName === "SELECT") {
      if ([...element.options].some((o) => o.value === value)) element.value = value;
    } else if (element.type === "color") {
      if (/^#[0-9a-f]{6}$/i.test(value)) element.value = value;
    } else if (element.type === "range") {
      if (value !== "" && Number.isFinite(Number(value))) element.value = String(Math.max(0, Math.min(1, Number(value))));
    } else if (typeof value === "string") element.value = value.slice(0, 70);
  }
  const allowedShare = optionIds.slice(0, 16);
  try {
    const shared = JSON.parse(new URL(location.href).searchParams.get("decor"));
    if (shared == null ? void 0 : shared.options) allowedShare.forEach((id) => applyOption(id, shared.options[id]));
    else optionIds.forEach((id) => applyOption(id, personal[id]));
    if (shared == null ? void 0 : shared.decorations) {
      added = Math.max(0, Math.min(15, Number(shared.decorations.added) || 0));
      topper = shared.decorations.topper !== false;
      lights = shared.decorations.lights === true;
    }
  } catch (e) {
    optionIds.forEach((id) => applyOption(id, personal[id]));
  }
  function saveOptions() {
    personal = Object.fromEntries(optionIds.map((id) => [id, val(id)]));
    persist("snowbound-personal", personal);
  }
  optionIds.forEach((id) => $(id).addEventListener("change", () => {
    saveOptions();
    if (id === "weather") stormAt = performance.now();
    if (id === "drink") {
      cocoa = true;
      if (fire) earn("warm");
      sync();
    }
    if (id === "curtains") $("scratch").hidden = cleared || !val("curtains");
    if (id === "describe" || id === "steady") sync();
    updateAudio();
  }));
  chapterLabels.forEach((label, i) => $("chapters").append(button(label, () => setChapter(i, true))));
  setChapter(Math.max(0, Math.min(2, Number($("chapters").dataset.chapter) || 0)));
  $("wood").onclick = () => {
    logs = Math.min(logs + 1, 5);
    fire = true;
    sync();
    announce("Ai pus lemne pe foc.|You added a log to the fire.");
  };
  $("ornament").onclick = () => {
    added = Math.min(added + 1, 15);
    announce("Globuri puse în brad " + added + "/15|Ornaments hung " + added + "/15");
  };
  $("star").onclick = () => {
    topper = !topper;
    pressed("star", topper);
  };
  pressed("star", topper);
  $("hiddenObject").onclick = () => {
    const hiding = ["Sub masă ai găsit o cheie.|You found a key under the table.", "În dulap ai găsit o cutie.|You found a box in the cupboard.", "Cheia a deschis cutia. Ai găsit un glob de aur!|The key opened the box. You found a golden bauble!"];
    announce(hiding[Math.min(treasure++, 2)]);
    if (treasure === 3) {
      earn("treasure");
      added = Math.min(added + 3, 15);
    }
  };
  function restoreFrost() {
    cleared = false;
    seen = 0;
    cells.forEach((cell) => {
      cell.seen = false;
    });
    $("progress").value = 0;
    status = "ready";
    customStatus = "";
    iceHealing = 0;
    scratchedAt = performance.now();
    frostReset();
    sync();
  }
  $("newFrost").onclick = restoreFrost;
  $("single").onclick = () => {
    if (story === 3) {
      if (start !== null) {
        announce("Numărătoarea este în desfășurare.|The countdown is running.");
        return;
      }
      $("reset").click();
      setChapter(0);
      return;
    }
    if (story === 0) {
      setChapter(0);
      clearWindow();
    }
    if (story === 1) {
      setChapter(1);
      fire = cocoa = true;
      sync();
      earn("warm");
      announce("Focul arde și băutura e gata.|The fire is lit and the drink is ready.");
    }
    if (story === 2) {
      setChapter(2);
      if (start === null) $("launch").click();
    }
    story++;
  };
  $("fullscreen").onclick = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await $("scene").parentElement.requestFullscreen();
    } catch (e) {
      announce("Ecranul complet nu este disponibil aici.|Fullscreen is unavailable here.");
    }
  };
  $("relax").onclick = () => {
    if (relaxUntil) {
      relaxUntil = 0;
      $("relaxTime").textContent = "";
      pressed("relax", false);
      return;
    }
    relaxUntil = performance.now() + 3e5;
    applyOption("sky", "auto");
    fire = true;
    cocoa = true;
    sync();
    pressed("relax", true);
  };
  function countdownTarget() {
    if (!val("midnight")) return performance.now() + 1e4;
    const midnight = /* @__PURE__ */ new Date();
    midnight.setHours(24, 0, 0, 0);
    return performance.now() + midnight.getTime() - Date.now();
  }
  function clockLabel(seconds) {
    if (seconds < 60) return String(seconds);
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
  }
  $("card").onclick = () => {
    const image = document.createElement("canvas");
    image.width = W;
    image.height = H + 125;
    const pen = image.getContext("2d");
    pen.drawImage(canvas, 0, 0);
    pen.fillStyle = "#182331";
    pen.fillRect(0, H, W, 125);
    pen.fillStyle = "#ffdc9b";
    pen.font = "42px Georgia";
    pen.textAlign = "center";
    pen.fillText(val("greeting") || tr("Sărbători fericite!|Happy holidays!"), W / 2, H + 75, W - 84);
    image.toBlob((blob) => {
      if (!blob) {
        announce("Felicitarea nu a putut fi creată.|Could not create the card.");
        return;
      }
      const link = document.createElement("a");
      link.download = "snowbound-card.png";
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3e3);
    }, "image/png");
  };
  $("share").onclick = async () => {
    const url = new URL(location.href);
    url.searchParams.set("decor", JSON.stringify({ options: Object.fromEntries(allowedShare.map((id) => [id, val(id)])), decorations: { added, topper, lights } }));
    const field = $("shareLink");
    field.hidden = false;
    field.value = url.href;
    field.focus();
    field.select();
    if (url.protocol === "file:") {
      announce("Linkul funcționează pe alte dispozitive după publicarea paginii.|The link works across devices once the page is hosted.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url.href);
      announce("Link copiat.|Link copied.");
    } catch (e) {
      announce("Link pregătit pentru copiere.|Link ready to copy.");
    }
  };
  function updateAudio() {
    if (!sound || !audio) {
      ambience.forEach((node) => node.gain.gain.value = 0);
      return;
    }
    if (!ambience.length) {
      const length = audio.sampleRate * 3, buffer = audio.createBuffer(1, length, audio.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      ambience = [340, 120].map((freq) => {
        const source = audio.createBufferSource(), gain = audio.createGain(), filter = audio.createBiquadFilter();
        source.buffer = buffer;
        source.loop = true;
        filter.type = "lowpass";
        filter.frequency.value = freq;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);
        gain.gain.value = 0;
        source.start();
        return { gain };
      });
    }
    ambience[0].gain.gain.value = fire ? Number(val("fireVolume")) * 0.45 : 0;
    ambience[1].gain.gain.value = val("weather") === "clear" ? 0 : Number(val("windVolume")) * (val("weather") === "storm" ? 0.43 : 0.23);
  }
  function tickExtras(now) {
    if (relaxUntil && Math.floor(now / 1e3) !== lastSecond) {
      lastSecond = Math.floor(now / 1e3);
      const left = Math.max(0, Math.ceil((relaxUntil - now) / 1e3));
      $("relaxTime").textContent = clockLabel(left);
      if (!left) {
        relaxUntil = 0;
        pressed("relax", false);
        announce("Sesiunea de relaxare s-a încheiat.|Relaxation session complete.");
      }
    }
    if (val("refrost") && scratchedAt && now - scratchedAt > 16e3 && start === null && partyAt === null && !fire && (cleared || seen)) {
      iceHealing = Math.min(1, (now - scratchedAt - 16e3) / 8e3);
      if (iceHealing >= 1) restoreFrost();
    } else iceHealing = 0;
  }
  function drawWeather(t, skyColor) {
    if (val("aurora")) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-50, 95 + i * 7);
        ctx.bezierCurveTo(120, 14 + i * 9, 250, 151 + Math.sin(t * 0.4) * 22, 560, 39 + i * 8);
        ctx.strokeStyle = i % 2 ? "#93ffda36" : "#91c7fa34";
        ctx.lineWidth = 7 + i * 2;
        ctx.stroke();
      }
    }
    const phase = val("moon");
    if (phase !== "new") {
      glow(ctx, 390, 69, 90, "#dbe7fd42");
      ellipse(ctx, 390, 69, 29, 29, "#f8e9c7");
      if (phase === "crescent") ellipse(ctx, 400, 58, 27, 27, skyColor);
      if (phase === "half") {
        ctx.fillStyle = skyColor;
        ctx.beginPath();
        ctx.arc(390, 69, 29, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
      }
    }
  }
  function drawTracks() {
    if (!val("tracks")) return;
    for (let i = 0; i < 11; i++) {
      ellipse(ctx, 35 + i * 12, 334 - i * 4 + i % 2 * 6, 4 - i * 0.19, 2, "#53627ea0");
    }
  }
  function drawDecor() {
    if (val("decor") === "festive") {
      for (let i = 0; i < 25; i++) {
        const x = 281 + i * 24, y = 54 + Math.sin(i / 24 * Math.PI) * 29;
        ellipse(ctx, x, y, 15, 5, "#527c66");
        if (i % 3 === 0) ellipse(ctx, x, y + 5, 4, 4, "#de8077");
      }
    }
    for (let i = 0; i < added; i++) {
      const y = 281 + i * 18, x = 100 + Math.sin(i * 2.39) * (y - 220) * 0.28;
      ellipse(ctx, x, y, 8, 8, treeColor(i % 4));
      ellipse(ctx, x - 2, y - 2, 2, 2, "#fff8c8");
    }
    if (val("candles")) for (const x of [889, 1147]) {
      glow(ctx, x, 367, 50, "#ffc47155");
      rect(ctx, x - 5, 370, 10, 22, "#fff0c1");
      ellipse(ctx, x, 366, 3, 7, "#ffd08d");
    }
    if (!val("curtains")) {
      for (let i = 0; i < 12; i++) {
        const x = 301 + i * 45;
        rect(ctx, x, 70, 46, 367, gradient(ctx, x, 0, x + 46, 0, [[0, "#492637"], [0.47, "#8e5365"], [1, "#482534"]]));
      }
    }
  }
  function treeColor(i) {
    return { warm: ["#ffd17f", "#ffc672", "#fff1b7", "#e8a96a"], ice: ["#c9eeff", "#8ebdfa", "#a7dafa", "#e3ffff"], mix: palette }[val("palette")][i];
  }
  function writeOnGlass() {
    const message = val("greeting").trim();
    if (!message || !val("curtains")) return;
    ctx.font = "italic 30px Georgia";
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#21334c";
    ctx.fillStyle = "#fff0c8";
    ctx.strokeText(message, 570, 398, 474);
    ctx.fillText(message, 570, 398, 474);
  }
  function awardParty() {
    earn("party");
    status = "celebrate";
    if (fire && cocoa) announce("La mulți ani din cabana încălzită!|Happy New Year from the warm cabin!");
    else announce("La mulți ani sub cerul de iarnă!|Happy New Year under the winter sky!");
  }
  function dayKey() {
    const d = /* @__PURE__ */ new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  }
  function updateGame() {
    if (!game) return;
    const grid = $("gameGrid"), content = { snow: "❄", balls: "✦", man: "☃" }[game.kind];
    const hint = game.finished ? "Ai câștigat!|You won!" : game.expired ? "Timp expirat. Alege jocul pentru a reîncerca.|Time expired. Select the game to retry." : {
      snow: "Prinde fulgul marcat înainte să se mute.|Catch the marked snowflake before it moves.",
      balls: "Deschide cutiile și găsește cele patru globuri.|Open the boxes and find four ornaments.",
      man: ["Pune bulgărele mare la bază.|Place the large snowball first.", "Pune bulgărele mijlociu.|Place the medium snowball.", "Adaugă capul.|Add the head.", "Pune pălăria.|Add the hat."][game.score]
    }[game.kind];
    $("gameStatus").textContent = tr(hint) + " " + game.score + "/" + game.goal + (game.kind === "snow" && !game.finished && !game.expired ? " · " + Math.max(0, Math.ceil((game.deadline - performance.now()) / 1e3)) + " s" : "");
    if (grid.children.length !== game.size) {
      grid.replaceChildren();
      for (let i = 0; i < game.size; i++) grid.append(button("—|—", () => play(i)));
    }
    [...grid.children].forEach((el, i) => {
      const marked = i === game.target, found = game.found.includes(i);
      const order = game.order.indexOf(i);
      const labels = ["Mare|Large", "Mijlociu|Medium", "Cap|Head", "Pălărie|Hat"];
      const label = game.kind === "man" ? tr(labels[order]) : found ? game.order.includes(i) ? content : "×" : game.kind === "snow" && marked ? content : "·";
      el.textContent = label;
      el.setAttribute("aria-label", game.kind === "snow" && marked ? tr("Fulg activ|Active snowflake") : label === "·" ? tr("Casetă|Tile") + " " + (i + 1) : label);
      el.setAttribute("aria-disabled", String(Boolean(game.finished || game.expired || found)));
      el.classList.toggle("marked", game.kind === "snow" && marked && !game.finished && !game.expired);
    });
  }
  function play(i) {
    if (game.finished || game.expired || game.found.includes(i)) return;
    if (game.kind === "snow") {
      if (i !== game.target) return;
      game.score++;
      chime([660]);
      game.target = (i + 1 + Math.floor(Math.random() * 8)) % 9;
    } else if (game.kind === "balls") {
      game.found.push(i);
      if (game.order.includes(i)) game.score++;
    } else if (i === game.order[game.score]) {
      game.score++;
      game.found.push(i);
      chime([520 + game.score * 70]);
    } else {
      announce("Alege următoarea piesă a omului de zăpadă.|Choose the next snowman piece.");
    }
    if (game.score === game.goal) {
      game.finished = true;
      clearInterval(gameTimer);
      earn(game.kind);
      if (game.daily) {
        earn("daily");
        persist("snowbound-daily", dayKey());
      }
    }
    updateGame();
  }
  function beginGame(kind) {
    clearInterval(gameTimer);
    const daily = kind === "daily";
    if (daily && readSaved("snowbound-daily", "") === dayKey()) {
      game = null;
      $("gameGrid").replaceChildren();
      $("gameStatus").textContent = tr("Provocarea de azi este rezolvată.|Today’s challenge is complete.");
      return;
    }
    if (daily) kind = ["snow", "balls", "man"][(/* @__PURE__ */ new Date()).getDate() % 3];
    const size = kind === "man" ? 4 : kind === "balls" ? 12 : 9, goal = kind === "snow" ? 6 : 4, order = Array.from({ length: size }, (_, i) => i);
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    game = { kind, size, goal, order: kind === "balls" ? order.slice(0, 4) : order, found: [], score: 0, target: order[0], daily, deadline: performance.now() + 2e4 };
    $("gameGrid").replaceChildren();
    updateGame();
    if (kind === "snow") gameTimer = setInterval(() => {
      if (performance.now() >= game.deadline) {
        game.expired = true;
        clearInterval(gameTimer);
      } else if (!reduce() && !val("steady")) game.target = (game.target + 1 + Math.floor(Math.random() * 8)) % 9;
      updateGame();
    }, 1550);
  }
  Object.entries(games).forEach(([key, label]) => $("gameButtons").append(button(label, () => beginGame(key))));
  const treats = ["Un glob auriu|A golden ornament", "Un cristal de gheață|An ice crystal", "O stea de brad|A tree star", "O cană cu cacao|A mug of cocoa", "Un fulg argintiu|A silver snowflake", "O lumânare|A candle"];
  for (let i = 1; i <= 24; i++) {
    const el = button(String(i) + "|" + i, () => {
      const now = /* @__PURE__ */ new Date();
      if (now.getMonth() === 11 && i > now.getDate()) {
        $("gift").textContent = tr("Se deschide pe " + i + " decembrie.|Opens on December " + i + ".");
        return;
      }
      if (!gifts[i]) {
        gifts[i] = true;
        persist("snowbound-gifts", gifts);
        added = Math.min(15, added + 1);
      }
      el.setAttribute("aria-pressed", "true");
      $("gift").textContent = tr(treats[(i - 1) % treats.length]);
      chime([440, 660]);
    });
    el.setAttribute("aria-pressed", String(Boolean(gifts[i])));
    $("advent").append(el);
  }
  const yard = $("snowYard"), yardInk = yard.getContext("2d");
  const workshop = {
    ball: { label: "Bulgări|Snowballs", hint: "Rulează bulgărele stânga–dreapta sau folosește butonul. La șase mișcări, bulgărele intră în rezervă.|Roll left and right or use the button. Six movements add a snowball to your stash.", action: "Rulează bulgărele|Roll the snowball" },
    person: { label: "Oameni de zăpadă|Snow people", hint: "Folosește trei bulgări pentru corp. Apoi adaugă fularul și pălăria.|Use three snowballs for the body, then add a scarf and hat.", action: "Adaugă următoarea piesă|Add next piece" },
    angel: { label: "Îngerași|Snow angels", hint: "Trasează arcuri cu mouse-ul sau cu degetul. Poți folosi și butonul pentru fiecare mișcare.|Sweep across the snow with your pointer or use the button for each sweep.", action: "Mișcă brațele și picioarele|Sweep arms and legs" }
  };
  let snowMode = "ball", stock = 0, rolled = 0, built = 0, sweeps = 0, angelCount = 0, people = [], snowDrag = null, snowNotice = "";
  function snowPerson(g, x, y, scale, parts, scarf) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    if (parts >= 1) ellipse(g, 0, -29, 42, 33, "#f4fcff");
    if (parts >= 2) {
      ellipse(g, 0, -76, 32, 28, "#edf8fc");
      line(g, [[-29, -78], [-66, -104], [-73, -117]], "#6b4744", 5);
      line(g, [[29, -78], [65, -105], [74, -112]], "#6b4744", 5);
      [-84, -69, -38, -22].slice(0, parts === 2 ? 2 : 4).forEach((n) => ellipse(g, 0, n, 3, 3, "#37405c"));
    }
    if (parts >= 3) {
      ellipse(g, 0, -118, 23, 23, "#f5fcff");
      for (const eye of [-7, 6]) ellipse(g, eye, -122, 2.7, 2.7, "#242b3d");
      polygon(g, [[-2, -116], [20, -110], [-2, -109]], "#ee8741");
    }
    if (parts >= 4) {
      rect(g, -24, -101, 48, 9, scarf);
      rect(g, 12, -96, 9, 31, scarf);
    }
    if (parts >= 5) {
      rect(g, -27, -134, 54, 6, "#382d44");
      rect(g, -18, -154, 36, 22, "#382d44");
    }
    g.restore();
  }
  function snowAngel(g, x, y, scale, parts) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    if (parts > 0) {
      ellipse(g, 0, -50, 13, 12, "#9bb2cb");
      ellipse(g, 0, -15, 14, 30, "#a5bcd3");
      for (const direction of [-1, 1]) {
        g.save();
        g.scale(direction, 1);
        g.beginPath();
        g.moveTo(7, -34);
        g.quadraticCurveTo(35, -55 - parts * 4, 25 + parts * 7, -51);
        g.quadraticCurveTo(66 + parts * 3, 2, 7, 9);
        g.closePath();
        g.fillStyle = "#a5bcd3";
        g.fill();
        polygon(g, [[0, 0], [12, 0], [20 + parts * 5, 50], [8, 55]], "#a5bcd3");
        g.restore();
      }
    }
    g.restore();
  }
  function drawSnowYard() {
    const g = yardInk;
    rect(g, 0, 0, 600, 330, gradient(g, 0, 0, 0, 330, [[0, "#262d50"], [0.48, "#798dad"], [0.49, "#b1c8dc"], [1, "#e7f2fa"]]));
    ellipse(g, 478, 54, 25, 25, "#f6dfb1");
    for (let i = 0; i < 31; i++) ellipse(g, i * 113 % 593, 8 + i * 61 % 130, 1.3, 1.3, "#f1f8fe");
    for (let i = 0; i < 8; i++) pine(g, 25 + i * 80, 168, 45 + i * 27 % 60, "#3b5f70", "#c2d5e4");
    if (snowMode === "ball") {
      const r = 16 + rolled * 8, x = 258 + rolled * 13;
      ellipse(g, x, 253, Math.max(31, r), 11, "#8eabc5");
      ellipse(g, x, 248 - r, r, r, "#f6fcff");
      ellipse(g, x - r * 0.23, 248 - r * 1.25, r * 0.4, r * 0.26, "#fff");
    }
    if (snowMode === "person") {
      people.slice(-2).forEach((scarf, i) => snowPerson(g, 92 + i * 410, 253, 0.67, 5, scarf));
      snowPerson(g, 300, 292, 1.14, built, val("scarf"));
    }
    if (snowMode === "angel") {
      if (angelCount) snowAngel(g, 120, 240, 0.62, 5);
      snowAngel(g, 304, 231, 1.55, sweeps || (angelCount ? 5 : 0));
    }
  }
  function drawSnowShowcase(g) {
    people.slice(-3).forEach((scarf, i) => snowPerson(g, 38 + i * 31, 319, 0.29, 5, scarf));
    if (angelCount) snowAngel(g, 142, 323, 0.25, 5);
    drawYardPieces(g, 186, 278, 27);
  }
  function refreshSnowStudio() {
    const mode = workshop[snowMode], name = tr(mode.label);
    $("snowHint").textContent = tr(mode.hint);
    yard.setAttribute("aria-label", name + " · " + tr("Curtea cabanei|Cabin yard"));
    $("snowStock").textContent = snowNotice ? tr(snowNotice) + " · " + tr("Bulgări|Snowballs") + " " + stock : tr("Bulgări|Snowballs") + " " + stock + " · " + tr("Oameni|People") + " " + people.length + " · " + tr("Îngerași|Angels") + " " + angelCount;
    $("snowAction").textContent = tr(mode.action);
    $("scarf").hidden = $("scarfLabel").hidden = snowMode !== "person";
    [...$("snowModes").children].forEach((el, i) => el.setAttribute("aria-pressed", String(Object.keys(workshop)[i] === snowMode)));
    drawSnowYard();
  }
  function snowStep() {
    snowNotice = "";
    if (snowMode === "ball" && ++rolled === 6) {
      rolled = 0;
      stock++;
      snowNotice = "Ai modelat un bulgăre.|You rolled a snowball.";
      chime([440, 587]);
    }
    if (snowMode === "person") {
      if (built === 5) built = 0;
      if (built < 3 && stock === 0) {
        snowNotice = "Mai întâi rulează bulgări în primul joc.|Roll snowballs in the first game first.";
      } else {
        if (built < 3) stock--;
        if (++built === 5) {
          people.push(val("scarf"));
          snowNotice = "Omul de zăpadă a apărut și pe lac, la geam.|The snow person is now also visible through the window.";
          chime([440, 587, 740]);
        }
      }
    }
    if (snowMode === "angel" && ++sweeps === 5) {
      sweeps = 0;
      angelCount++;
      snowNotice = "Îngerașul tău se vede acum și pe lac.|Your snow angel is now also visible through the window.";
      chime([523, 659]);
    }
    refreshSnowStudio();
  }
  Object.entries(workshop).forEach(([id, { label }]) => {
    const control = button(label, () => {
      snowMode = id;
      snowNotice = "";
      control.textContent = tr(label);
      refreshSnowStudio();
    });
    $("snowModes").append(control);
  });
  $("snowAction").onclick = snowStep;
  $("snowReset").onclick = () => {
    stock = rolled = built = sweeps = angelCount = 0;
    people = [];
    snowNotice = "";
    refreshSnowStudio();
  };
  $("scarf").oninput = drawSnowYard;
  yard.onkeydown = (e) => {
    if (!["Enter", " ", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    snowStep();
  };
  yard.onpointerdown = (e) => {
    if (e.button !== 0 || snowDrag !== null) return;
    yard.setPointerCapture(e.pointerId);
    snowDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  };
  yard.onpointermove = (e) => {
    if ((snowDrag == null ? void 0 : snowDrag.id) !== e.pointerId || snowMode === "person") return;
    const dx = e.clientX - snowDrag.x, dy = e.clientY - snowDrag.y;
    if ((snowMode === "ball" ? Math.abs(dx) : Math.hypot(dx, dy)) < 26) return;
    Object.assign(snowDrag, { x: e.clientX, y: e.clientY, moved: true });
    snowStep();
  };
  yard.onpointerup = (e) => {
    if ((snowDrag == null ? void 0 : snowDrag.id) !== e.pointerId) return;
    if (!snowDrag.moved) snowStep();
    snowDrag = null;
  };
  yard.onlostpointercapture = () => {
    snowDrag = null;
  };
  const yardItems = {
    wall: ["▰", "Zid|Wall", 1],
    tower: ["♜", "Turn|Tower", 2],
    igloo: ["◠", "Iglu|Igloo", 3],
    maze: ["▥", "Labirint|Maze", 2],
    bridge: ["⌒", "Pod de gheață|Ice bridge", 2],
    lantern: ["✦", "Felinar|Lantern", 1],
    sculpture: ["◇", "Sculptură|Sculpture", 2],
    person: ["☃", "Om de zăpadă|Snow person", 3],
    angel: ["❄", "Îngeraș|Snow angel", 0],
    flag: ["⚑", "Steag|Flag", 1],
    gift: ["🎁", "Cadou|Gift", 0]
  };
  const yardModes = { free: "Liber|Free build", story: "Poveste|Story", challenge: "Provocare|Challenge", duo: "În doi|Two players", relax: "Relaxare|Relax" };
  const yardActivities = __spreadProps(__spreadValues({}, Object.fromEntries(Object.entries(yardItems).map(([id, item]) => [id, item[1]]))), { roll: "Bulgări|Roll snowballs", target: "Ținte|Targets", sled: "Sanie|Sled", skate: "Patinaj|Skating", treasure: "Comoară|Treasure", cookies: "Biscuiți|Cookies" });
  let yards = readSaved("snowbound-yards", {}), yardRound = 0, yardStep = 0, yardScore = [0, 0], yardTurn = 0, yardTarget = 5, yardFocus = 0, yardMessage = "", yardActivity = "wall";
  const currentYard = () => {
    var _a2, _b2;
    return (_b2 = yards[_a2 = val("yardSlot")]) != null ? _b2 : yards[_a2] = { tiles: {}, album: 0 };
  };
  function loadYardLink() {
    try {
      const packed = JSON.parse(new URL(location.href).searchParams.get("yard"));
      if (!packed || typeof packed !== "object") return;
      const safe = {};
      Object.entries(packed).forEach(([key, value]) => {
        var _a2;
        if (/^([0-9]|1[0-9]|2[0-3])$/.test(key) && Array.isArray(value) && hasOwn(yardItems, value[0])) safe[key] = [value[0], String((_a2 = value[1]) != null ? _a2 : "").slice(0, 24)];
      });
      yards[2] = { tiles: safe, album: 0 };
      $("yardSlot").value = "2";
    } catch (e) {
    }
  }
  function yardOptions() {
    for (const [id, items] of [["yardMode", yardModes], ["yardTool", yardActivities]]) {
      const element = $(id), selected = element.value;
      element.replaceChildren();
      Object.entries(items).forEach(([key, label]) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = tr(label);
        element.append(option);
      });
      element.value = selected && hasOwn(items, selected) ? selected : Object.keys(items)[0];
    }
  }
  function saveYard() {
    persist("snowbound-yards", yards);
  }
  function yardGoal() {
    const titles = ["Construiește un turn|Build a tower", "Lovește două ținte|Hit two targets", "Găsește comoara|Find the treasure"];
    return yardStep < 3 ? tr(titles[yardStep]) : tr("Poveste încheiată|Story complete");
  }
  const pathTiles = { sled: [0, 7, 8, 15, 22, 23], skate: [20, 15, 10, 9, 14, 19], treasure: [4, 9, 13, 18] };
  const yardButtons = Array.from({ length: 24 }, (_, i) => {
    const el = button("—|—", () => yardPlay(i));
    $("yardCells").append(el);
    el.onkeydown = (e) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 }[e.key];
      if (delta === void 0) return;
      e.preventDefault();
      yardFocus = (i + delta + 24) % 24;
      yardButtons[yardFocus].focus();
    };
    return el;
  });
  function drawYardUI() {
    var _a2;
    const active = val("yardTool"), field = currentYard();
    const next = (_a2 = pathTiles[active]) == null ? void 0 : _a2[yardRound];
    yardButtons.forEach((el, i) => {
      const piece = field.tiles[i], marked = active === "target" ? i === yardTarget : i === next;
      const visible = marked && active !== "treasure";
      el.textContent = visible ? active === "target" ? "◎" : "❄" : piece ? yardItems[piece[0]][0] : "·";
      el.setAttribute("aria-label", tr("Loc|Spot") + " " + (i + 1) + (piece ? ", " + (piece[1] || tr(yardItems[piece[0]][1])) : "") + (visible ? ", " + tr("țintă|target") : ""));
      el.classList.toggle("marked", visible);
    });
    const stats = tr("Bulgări|Snowballs") + " " + stock + " · " + tr("Scor|Score") + " " + yardScore.join("–") + (val("yardMode") === "duo" ? " · " + tr("Jucător|Player") + " " + (yardTurn + 1) : "") + (val("yardMode") === "story" ? " · " + yardGoal() : "");
    $("yardFeedback").textContent = yardMessage ? tr(yardMessage) + " · " + stats : stats;
    $("yardAct").textContent = active === "roll" ? tr("Rulează un bulgăre|Roll a snowball") : tr("Activează locul următor|Activate next spot");
    $("yardAlbum").textContent = tr("Fotografii făcute în această curte|Photos taken in this yard") + " " + field.album;
  }
  function yardPlay(i) {
    var _a2;
    const active = val("yardTool"), field = currentYard(), mode = val("yardMode");
    yardMessage = "";
    yardFocus = i;
    if (active === "roll") {
      stock++;
      yardMessage = "Bulgăre pregătit|Snowball ready";
    } else if (active === "cookies") {
      yardRound = (yardRound + 1) % 3;
      yardMessage = ["Biscuiții sunt gata. Ai primit un cadou!|Cookies are ready. You earned a gift!", "Ai pregătit aluatul|Dough prepared", "Ai decupat biscuiții|Cookies cut out"][yardRound];
      if (!yardRound) {
        const empty = yardButtons.findIndex((_, spot) => !field.tiles[spot]);
        if (empty >= 0) field.tiles[empty] = ["gift", ""];
      }
    } else if (active === "target") {
      if (!stock) {
        yardMessage = "Modelează un bulgăre întâi|Roll a snowball first";
      } else {
        stock--;
        if (i === yardTarget) {
          yardScore[yardTurn]++;
          yardRound++;
          if (yardStep === 1 && yardRound >= 2) yardStep++;
          yardMessage = "Țintă lovită|Target hit";
          if (!val("yardSteady")) yardTarget = (yardTarget + 7 + yardRound) % 24;
        } else yardMessage = "Ai ratat ținta|Missed target";
        if (mode === "duo") yardTurn = 1 - yardTurn;
      }
    } else if (pathTiles[active]) {
      const route = pathTiles[active];
      if (i === route[yardRound]) {
        yardRound++;
        yardMessage = "Ai trecut de reper|Checkpoint reached";
        if (yardRound === route.length) {
          yardRound = 0;
          yardScore[yardTurn] += 3;
          yardMessage = active === "treasure" ? "Comoară găsită!|Treasure found!" : "Traseu terminat!|Course finished!";
          if (active === "treasure") {
            field.tiles[i] = ["gift", ""];
            if (yardStep === 2) yardStep++;
          }
          if (mode === "duo") yardTurn = 1 - yardTurn;
        }
      } else if (active === "treasure") {
        yardMessage = Math.abs(i - route[yardRound]) < 4 ? "Ești aproape|You are close" : "Caută în altă parte|Search elsewhere";
      } else yardMessage = "Urmează reperul marcat|Follow the marked checkpoint";
    } else if (((_a2 = field.tiles[i]) == null ? void 0 : _a2[0]) === active) {
      stock += yardItems[active][2];
      delete field.tiles[i];
      yardMessage = "Piesa a fost ridicată|Piece removed";
    } else if (stock >= yardItems[active][2] || mode === "relax") {
      if (mode !== "relax") stock -= yardItems[active][2];
      field.tiles[i] = [active, val("yardName").trim()];
      yardMessage = "Piesă așezată|Piece placed";
      if (active === "tower" && yardStep === 0) yardStep++;
    } else yardMessage = "Mai ai nevoie de bulgări|You need more snowballs";
    saveYard();
    drawYardUI();
    refreshSnowStudio();
  }
  function drawYardPieces(g, x, y, spacing) {
    const field = currentYard();
    Object.entries(field.tiles).forEach(([key, [type]]) => {
      const col = Number(key) % 6, row = Math.floor(Number(key) / 6), dx = x + col * spacing, dy = y + row * spacing * 0.61;
      if (type === "person") {
        snowPerson(g, dx, dy + 5, spacing / 125, 5, val("scarf"));
        return;
      }
      if (type === "angel") {
        snowAngel(g, dx, dy, spacing / 140, 5);
        return;
      }
      g.fillStyle = type === "flag" ? "#d38592" : "#eefaff";
      g.font = Math.max(11, spacing * 0.7) + "px system-ui";
      g.textAlign = "center";
      g.fillText(yardItems[type][0], dx, dy);
    });
  }
  $("yardAct").onclick = () => {
    var _a2;
    const active = val("yardTool");
    yardPlay(active === "target" ? yardTarget : ((_a2 = pathTiles[active]) == null ? void 0 : _a2[yardRound]) !== void 0 && active !== "treasure" ? pathTiles[active][yardRound] : yardFocus);
  };
  for (const id of ["yardMode", "yardTool", "yardSlot", "yardSteady"]) $(id).onchange = () => {
    yardRound = 0;
    yardMessage = "";
    drawYardUI();
  };
  $("yardPhoto").onclick = () => {
    const photo = document.createElement("canvas");
    photo.width = 750;
    photo.height = 460;
    const g = photo.getContext("2d");
    rect(g, 0, 0, 750, 460, gradient(g, 0, 0, 0, 460, [[0, "#2c4965"], [1, "#789ab7"]]));
    drawYardPieces(g, 100, 150, 108);
    g.font = "34px Georgia";
    g.fillStyle = "#ffddb0";
    g.textAlign = "center";
    g.fillText(tr("Curtea cabanei|The cabin yard"), 375, 66);
    photo.toBlob((blob) => {
      if (!blob) return;
      currentYard().album++;
      saveYard();
      drawYardUI();
      const link = document.createElement("a");
      link.download = "snowbound-yard.png";
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3e3);
    }, "image/png");
  };
  $("yardShare").onclick = () => {
    const url = new URL(location.href);
    url.searchParams.set("yard", JSON.stringify(currentYard().tiles));
    const input = $("yardLink");
    input.hidden = false;
    input.value = url.href;
    input.focus();
    input.select();
  };
  loadYardLink();
  yardOptions();
  drawYardUI();
  const rideCanvas = $("rideCanvas"), rideInk = rideCanvas.getContext("2d");
  const skiGates = [[-0.12, 0.24], [0.24, 0.5], [-0.26, 0.74], [0.18, 0.98], [-0.1, 1.21], [0.23, 1.45]].map(([x, y]) => [x, y * 1250]);
  const iceGates = [[320, 96], [465, 154], [445, 302], [290, 338], [136, 265], [135, 133]];
  const rideKeys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
  const rideHold = /* @__PURE__ */ new Set();
  const rideKey = (e) => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  let rideStick = [0, 0], ridePointer = null, rideClock = null, lastRideText = "", brakeHeld = false;
  const cupSettings = { easy: { width: 63, radius: 39, curve: 0.76, pace: 0.85, penalty: 0 }, normal: { width: 45, radius: 31, curve: 1, pace: 1, penalty: 2 }, hard: { width: 31, radius: 23, curve: 1.23, pace: 1.13, penalty: 5 } };
  let rideBest = readSaved("snowbound-sport-best", {});
  function freshRide() {
    return { type: val("rideType"), timed: val("rideMode") !== "free", cup: val("rideMode") === "cup", difficulty: val("cupDifficulty") || "easy", penalties: 0, countdown: 3, checkpoint: null, wrongGate: -1, x: 300, y: 247, vx: 0, vy: 0, travel: 0, gates: 0, next: 0, time: 0, speed: 0, state: "ready", note: "", touched: false };
  }
  let ride = freshRide();
  const cupRules = () => ride.cup ? cupSettings[ride.difficulty] : { width: 42, radius: 30, curve: 1, pace: 1, penalty: 0 };
  const recordKey = () => ride.cup ? ride.type + "-" + ride.difficulty : ride.type;
  const rideBound = (n, min, max) => Math.max(min, Math.min(max, n));
  function rideLabels() {
    const sled = ride.type === "sled";
    $("rideCanvas").setAttribute("aria-label", tr(sled ? "Pârtie cu porți|Slalom slope" : "Lac înghețat cu repere|Frozen lake with checkpoints"));
    $("rideStick").setAttribute("aria-label", tr("Joystick. Trage sau folosește săgețile.|Joystick. Drag or use arrow keys."));
    $("rideHelp").textContent = tr(sled ? "Virează prin porți. Împinge înainte pentru viteză și înapoi pentru frână. Poți folosi și săgețile.|Steer through the gates. Push forward to gain speed and back to brake. Arrow keys also work." : "Împinge joystickul sau folosește săgețile. Pe gheață aluneci și după ce ridici degetul.|Push the joystick or use the arrow keys. You keep sliding after releasing it.");
    $("rideStart").textContent = tr({ ready: "Pornește|Start", countdown: "Anulează|Cancel", running: "Pauză|Pause", paused: "Continuă|Resume", done: "Reîncepe|Restart" }[ride.state]);
    $("rideStick").disabled = ride.state !== "running";
    $("rideBrake").disabled = ride.state !== "running";
    $("cupDifficulty").disabled = !ride.cup;
    $("cupRetry").hidden = !(ride.cup && ride.difficulty === "easy" && ["running", "paused", "done"].includes(ride.state));
    $("cupResult").hidden = !(ride.cup && ride.state === "done");
    if (!$("cupResult").hidden) {
      const best = rideBest[recordKey()];
      $("cupResult").textContent = tr("Rezultat Cupă|Cup result") + " · " + ride.gates + "/6 · " + ride.time.toFixed(1) + " s + " + ride.penalties + " s = " + (ride.time + ride.penalties).toFixed(1) + " s" + (best ? " · " + tr("Record|Best") + " " + best.toFixed(1) + " s" : "");
    }
    const message = tr(ride.note || { ready: "Pregătit|Ready", countdown: "Pregătește-te|Get ready", running: "În cursă|Underway", paused: "Pauză|Paused", done: "Probă încheiată|Event complete" }[ride.state]);
    if ($("rideStatus").textContent !== message) $("rideStatus").textContent = message;
  }
  function rideStats() {
    const best = rideBest[recordKey()];
    const style = ride.state === "countdown" ? String(Math.ceil(ride.countdown)) : ride.timed ? ride.time.toFixed(1) + " s" + (ride.penalties ? " + " + ride.penalties + " s" : "") : tr("Liber|Free");
    const text = tr("Porți|Gates") + " " + ride.gates + "/6 · " + style + (best ? " · " + tr("Record|Best") + " " + best.toFixed(1) + " s" : "");
    if (lastRideText !== text) {
      lastRideText = text;
      $("rideStats").textContent = text;
    }
  }
  function releaseRide() {
    var _a2;
    rideHold.clear();
    ridePointer = null;
    rideStick = [0, 0];
    brakeHeld = false;
    (_a2 = $("rideStick").firstElementChild) == null ? void 0 : _a2.style.removeProperty("transform");
  }
  function changeRideState(state, note = "") {
    ride.state = state;
    ride.note = note;
    rideClock = null;
    releaseRide();
    rideLabels();
    rideStats();
  }
  function concludeRide() {
    const all = ride.gates === 6, key = recordKey(), score = ride.time + ride.penalties;
    if (ride.timed && (all || ride.cup && ride.difficulty !== "easy") && (!rideBest[key] || score < rideBest[key])) {
      rideBest[key] = score;
      persist("snowbound-sport-best", rideBest);
    }
    changeRideState("done", all ? "Toate porțile!|All gates cleared!" : "Sosire. Încearcă toate porțile!|Finish. Try clearing every gate!");
  }
  function rideInput() {
    let [x, y] = rideStick;
    for (const key of rideHold) {
      const axes = rideKeys[key];
      if (axes) {
        x += axes[0];
        y += axes[1];
      }
    }
    const length = Math.max(1, Math.hypot(x, y));
    return [x / length, y / length];
  }
  function slopeCenter(distance) {
    return 300 + (Math.sin(distance / 170) * 76 + Math.sin(distance / 83) * 26) * cupRules().curve;
  }
  function updateRide(now) {
    if (!["running", "countdown"].includes(ride.state)) {
      rideClock = null;
      return;
    }
    const dt = rideClock === null ? 0 : rideBound((now - rideClock) / 1e3, 0, 0.045);
    rideClock = now;
    if (!dt) return;
    if (ride.state === "countdown") {
      ride.countdown -= dt;
      if (ride.countdown <= 0) {
        changeRideState("running");
        rideCanvas.focus();
      } else rideStats();
      return;
    }
    const rules = cupRules();
    ride.time += dt;
    const [x, y] = rideInput(), braking = brakeHeld || rideHold.has(" ");
    if (ride.type === "sled") {
      const speed = braking || y > 0.3 ? 75 : y < -0.3 ? 255 : 174;
      ride.speed += (speed * rules.pace - ride.speed) * Math.min(1, dt * 2.7);
      ride.vx = (ride.vx + x * 540 * dt) * Math.exp(-dt * 2.45);
      const old = ride.travel;
      ride.travel += ride.speed * dt;
      const center = slopeCenter(ride.travel);
      const next = ride.x + ride.vx * dt;
      ride.x = rideBound(next, center - 118, center + 118);
      if (ride.x !== next) {
        ride.speed *= 0.965;
        ride.vx *= 0.55;
      }
      const gate = skiGates[ride.next];
      if (gate && old < gate[1] && ride.travel >= gate[1]) {
        const pass = Math.abs(ride.x - (slopeCenter(gate[1]) + gate[0] * 220)) <= rules.width;
        ride.next++;
        if (pass) {
          ride.gates++;
          rememberCheckpoint();
          chime([440 + ride.gates * 40]);
        } else ride.penalties += rules.penalty;
        ride.note = pass ? "Poartă trecută|Gate cleared" : "Poartă ratată|Missed gate";
        rideLabels();
      }
      if (ride.travel >= 2e3) concludeRide();
    } else {
      const friction = Math.exp(-dt * (braking ? 5.8 : 1.04));
      ride.vx = (ride.vx + x * 310 * dt) * friction;
      ride.vy = (ride.vy + y * 310 * dt) * friction;
      const nx = ride.x + ride.vx * dt, ny = ride.y + ride.vy * dt;
      ride.x = rideBound(nx, 55, 545);
      ride.y = rideBound(ny, 65, 363);
      if (nx !== ride.x) ride.vx *= -0.23;
      if (ny !== ride.y) ride.vy *= -0.23;
      const gate = iceGates[ride.next];
      if (gate && Math.hypot(ride.x - gate[0], ride.y - gate[1]) < rules.radius) {
        ride.next++;
        ride.gates++;
        rememberCheckpoint();
        chime([440 + ride.gates * 40]);
        ride.note = "Reper atins|Checkpoint reached";
        rideLabels();
        if (ride.gates === 6) concludeRide();
      } else if (ride.cup && rules.penalty) {
        const wrong = iceGates.findIndex(([gx, gy], i) => i > ride.next && Math.hypot(ride.x - gx, ride.y - gy) < rules.radius);
        if (wrong !== -1 && ride.wrongGate !== wrong) {
          ride.penalties += rules.penalty;
          ride.note = "Reper în ordine greșită|Checkpoint out of order";
          rideLabels();
        }
        ride.wrongGate = wrong;
      }
    }
    rideStats();
  }
  function rememberCheckpoint() {
    if (ride.cup && ride.difficulty === "easy") ride.checkpoint = { x: ride.x, y: ride.y, travel: ride.travel, gates: ride.gates, next: ride.next };
  }
  function drawRide() {
    const g = rideInk, rules = cupRules();
    rect(g, 0, 0, 600, 420, gradient(g, 0, 0, 0, 420, [[0, "#1d3859"], [1, "#5586a5"]]));
    if (ride.type === "sled") {
      const edges = [];
      for (let y = -15; y <= 435; y += 15) {
        const c = slopeCenter(ride.travel + (297 - y) * 2);
        edges.push([c, y]);
      }
      polygon(g, [...edges.map(([x, y]) => [x - 130, y]), ...edges.slice().reverse().map(([x, y]) => [x + 130, y])], "#d2e7f6");
      for (const side of [-1, 1]) line(g, edges.map(([x, y]) => [x + side * 119, y]), "#91b3cd", 3);
      for (let i = 0; i < 24; i++) {
        const y = (i * 43 + ride.travel * 0.47) % 480 - 35;
        const c = slopeCenter(ride.travel + (297 - y) * 2), side = i % 2 ? 1 : -1;
        pine(g, c + side * (149 + i % 4 * 24), y, 31 + i % 4 * 14, "#244a60", "#82a6bc");
      }
      skiGates.forEach(([offset, dist], i) => {
        const y = 297 - (dist - ride.travel) / 2;
        if (y < -10 || y > 440) return;
        const x = slopeCenter(dist) + offset * 220, color = i === ride.next ? "#923955" : "#42688b";
        line(g, [[x - rules.width, y], [x + rules.width, y]], color, 3);
        for (const side of [-1, 1]) {
          rect(g, x + side * rules.width - 2, y - 13, 4, 22, color);
          polygon(g, [[x + side * rules.width, y - 13], [x + side * rules.width + side * 12, y - 8], [x + side * rules.width, y - 3]], color);
        }
      });
      const finish = 297 - (2e3 - ride.travel) / 2;
      if (finish >= -8 && finish < 424) {
        const c = slopeCenter(2e3);
        for (let i = 0; i < 16; i++) rect(g, c - 120 + i * 15, finish, 15, 7, i % 2 ? "#203c55" : "#f8f6e8");
      }
      ellipse(g, ride.x, 302, 18, 8, "#31527188");
      polygon(g, [[ride.x - 15, 303], [ride.x - 12, 283], [ride.x + 11, 283], [ride.x + 15, 303]], "#b14053");
      ellipse(g, ride.x, 282, 7, 9, "#fed190");
    } else {
      ellipse(g, 300, 215, 282, 182, "#d7eaf1");
      ellipse(g, 300, 215, 265, 165, "#a8cde0");
      for (let i = 0; i < 27; i++) {
        const x = 75 + i * 79 % 447, y = 80 + i * 29 % 277;
        line(g, [[x, y], [x + 12 + i % 5 * 3, y + 3]], "#ebf8fb94", 1.8);
      }
      iceGates.forEach(([x, y], i) => {
        const color = i === ride.next ? "#8a3451" : i < ride.next ? "#4c7275" : "#406b85";
        ellipse(g, x, y, rules.radius - 5, rules.radius - 5, color);
        ellipse(g, x, y, rules.radius - 10, rules.radius - 10, "#c9e6ef");
        g.fillStyle = color;
        g.textAlign = "center";
        g.font = "600 15px system-ui";
        g.fillText(String(i + 1), x, y + 5);
      });
      ellipse(g, ride.x, ride.y + 8, 12, 5, "#243f5880");
      ellipse(g, ride.x, ride.y, 8, 12, "#943850");
      ellipse(g, ride.x, ride.y - 8, 6, 6, "#ffd392");
    }
    if (ride.state === "countdown") {
      ellipse(g, 300, 200, 55, 55, "#1d334f");
      g.fillStyle = "#ffdc9b";
      g.textAlign = "center";
      g.font = "600 55px system-ui";
      g.fillText(String(Math.max(1, Math.ceil(ride.countdown))), 300, 219);
    }
  }
  function refreshRide() {
    rideLabels();
    rideStats();
    drawRide();
  }
  function rideFrame(now) {
    if (!$("winterRide").open) return;
    updateRide(now);
    drawRide();
  }
  $("winterRide").ontoggle = () => {
    if (!$("winterRide").open && ["running", "countdown"].includes(ride.state)) changeRideState(ride.state === "countdown" ? "ready" : "paused");
    else if ($("winterRide").open) refreshRide();
  };
  ["rideType", "rideMode", "cupDifficulty"].forEach((id) => $(id).onchange = () => {
    ride = freshRide();
    changeRideState("ready");
    drawRide();
  });
  $("rideStart").onclick = () => {
    if (ride.state === "running") {
      changeRideState("paused");
      return;
    }
    if (ride.state === "countdown") {
      ride.countdown = 3;
      changeRideState("ready");
      return;
    }
    const start2 = ride.state !== "paused";
    if (ride.state === "done") ride = freshRide();
    if (ride.cup && start2) {
      ride.countdown = 3;
      changeRideState("countdown");
    } else {
      changeRideState("running");
      rideCanvas.focus();
    }
  };
  $("cupRetry").onclick = () => {
    var _a2;
    if (!ride.cup || ride.difficulty !== "easy" || !["running", "paused", "done"].includes(ride.state)) return;
    const initial = freshRide();
    Object.assign(ride, (_a2 = ride.checkpoint) != null ? _a2 : { x: initial.x, y: initial.y, travel: 0, gates: 0, next: 0 }, { vx: 0, vy: 0, speed: 0, wrongGate: -1 });
    changeRideState("running", "Reiei de la reper|Retrying from checkpoint");
    rideCanvas.focus();
  };
  function setRideStick(e) {
    const b = $("rideStick").getBoundingClientRect();
    const x = (e.clientX - b.left - b.width / 2) / (b.width * 0.36), y = (e.clientY - b.top - b.height / 2) / (b.height * 0.36);
    const length = Math.max(1, Math.hypot(x, y));
    rideStick = [x / length, y / length];
    const knob = $("rideStick").firstElementChild;
    if (knob) knob.style.transform = "translate(" + rideStick[0] * 13 + "px," + rideStick[1] * 13 + "px)";
  }
  $("rideStick").onpointerdown = (e) => {
    if (e.button !== 0 || ride.state !== "running" || ridePointer !== null) return;
    ridePointer = e.pointerId;
    $("rideStick").setPointerCapture(e.pointerId);
    setRideStick(e);
  };
  $("rideStick").onpointermove = (e) => {
    if (ridePointer === e.pointerId) setRideStick(e);
  };
  $("rideStick").onlostpointercapture = releaseRide;
  $("rideStick").onpointerup = releaseRide;
  $("rideStick").onpointercancel = releaseRide;
  $("rideBrake").onpointerdown = (e) => {
    brakeHeld = true;
    $("rideBrake").setPointerCapture(e.pointerId);
  };
  $("rideBrake").onlostpointercapture = $("rideBrake").onpointerup = $("rideBrake").onpointercancel = () => {
    brakeHeld = false;
  };
  $("rideBrake").onclick = (e) => {
    if (e.detail === 0) {
      ride.speed *= 0.35;
      ride.vx *= 0.35;
      ride.vy *= 0.35;
    }
  };
  for (const el of [rideCanvas, $("rideStick")]) {
    el.onkeydown = (e) => {
      const key = rideKey(e);
      if (!hasOwn(rideKeys, key) && key !== " ") return;
      e.preventDefault();
      rideHold.add(key);
    };
    el.onkeyup = (e) => rideHold.delete(rideKey(e));
    el.onblur = () => rideHold.clear();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ["running", "countdown"].includes(ride.state)) changeRideState(ride.state === "countdown" ? "ready" : "paused");
  });
  const snowfallData = readSaved("snowfall-play-v1", { flakes: 0, depth: 12, bests: {}, wind: 15 });
  (_a = snowfallData.zones) != null ? _a : snowfallData.zones = { path: snowfallData.depth, gate: 12, yard: 12 };
  const snowZones = Object.keys(snowfallData.zones);
  const activeSnowDepth = () => {
    var _a2;
    return (_a2 = snowfallData.zones[val("snowZone")]) != null ? _a2 : 0;
  };
  const catchPlan = { easy: { count: 5, speed: 9 }, normal: { count: 5, speed: 6 }, hard: { count: 4, speed: 4 } };
  let fallRound = null, fallTeam = [0, 0], fallMessage = "", fallActive = true, fallLast = performance.now(), fallCombo = 0, fallSerial = 0, fallSecond = -1, fallOrnaments = 0;
  $("snowWind").value = snowfallData.wind;
  function hashSeed(value) {
    return [...value].reduce((number, letter) => Math.imul(number ^ letter.charCodeAt(0), 16777619) >>> 0, 2166136261);
  }
  function snowRandom(seed2) {
    return () => {
      seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0;
      return seed2 / 4294967296;
    };
  }
  function fallNotice(pair) {
    fallMessage = pair;
    $("snowAnnounce").textContent = tr(pair);
  }
  function updateSnowHUD(now = performance.now()) {
    var _a2;
    const left = fallRound ? Math.max(0, Math.ceil((fallRound.end - now) / 1e3)) : 0;
    const best = (_a2 = snowfallData.bests[val("catchLevel")]) != null ? _a2 : 0;
    const goal = stock < 3 ? "Pregătește trei bulgări|Prepare three snowballs" : "Construiește în curte|Build in the yard";
    $("snowHUD").textContent = tr("Fulgi|Flakes") + " " + snowfallData.flakes + " · " + tr("Bulgări|Snowballs") + " " + stock + " · " + tr("Strat|Depth") + " " + activeSnowDepth() + "% · " + tr("Record|Best") + " " + best + (fallRound ? " · " + left + " s · " + tr("Scor|Score") + " " + fallRound.score + (val("catchMode") === "duo" ? " · " + tr("Jucător|Player") + " " + (fallRound.player + 1) : "") : " · " + tr(goal));
    $("tradeFlakes").disabled = snowfallData.flakes < 3;
    $("pathSnow").disabled = activeSnowDepth() === 0;
    $("fixedFlake").disabled = !fallActive || !fallRound && val("catchMode") !== "relax";
    $("snowField").dataset.still = String(reduce() || val("steady"));
    $("snowField").dataset.stop = String(!fallActive);
  }
  function saveFall() {
    persistSoon("snowfall-play-v1", () => snowfallData);
  }
  function seedFlakes() {
    const mode = val("catchMode"), level = catchPlan[val("catchLevel")], random = mode === "daily" ? snowRandom(hashSeed(dayKey())) : Math.random;
    const area = $("snowDecor");
    const count = globalThis.innerWidth < 520 ? 27 : 49;
    const decor = Array.from({ length: count }, (_, index) => {
      const flake = document.createElement("i");
      flake.style.setProperty("--left", random() * 97 + "%");
      flake.style.setProperty("--size", index % 3 + 2 + "px");
      flake.style.setProperty("--speed", 5 + index % 3 * 3 + "s");
      flake.style.setProperty("--delay", -random() * 11 + "s");
      flake.style.setProperty("--rest", random() * 74 + "%");
      return flake;
    });
    area.replaceChildren(...decor);
    $("snowTargets").replaceChildren();
    for (let i = 0; i < level.count; i++) addSnowTarget(i, random);
  }
  function addSnowTarget(i, random) {
    const rare = random() < 0.19;
    const target = button(rare ? "Fulg auriu|Golden flake" : "Fulg de zăpadă|Snowflake", () => {
      if (!catchSnow(target.dataset.rare === "true")) return;
      const next = val("catchMode") === "daily" ? snowRandom(hashSeed(dayKey() + "-" + ++fallSerial)) : Math.random;
      const left = 13 + i * 16 + next() * 4;
      target.style.setProperty("--left", left + "%");
      target.dataset.rare = String(next() < 0.19);
      target.textContent = target.dataset.rare === "true" ? "✦" : "❄";
      target.setAttribute("aria-label", tr(target.dataset.rare === "true" ? "Fulg auriu|Golden flake" : "Fulg de zăpadă|Snowflake"));
    });
    delete target.dataset.p;
    target.className = "snow-target";
    target.dataset.rare = String(rare);
    target.textContent = rare ? "✦" : "❄";
    target.setAttribute("aria-label", tr(rare ? "Fulg auriu|Golden flake" : "Fulg de zăpadă|Snowflake"));
    target.style.setProperty("--left", 12 + i * 16 + random() * 5 + "%");
    target.style.setProperty("--speed", catchPlan[val("catchLevel")].speed + random() + "s");
    target.style.setProperty("--delay", -random() * 5 + "s");
    target.style.setProperty("--rest", 12 + i % 2 * 37 + "%");
    $("snowTargets").append(target);
  }
  function catchSnow(rare = false) {
    if (!fallActive || !fallRound && val("catchMode") !== "relax") return false;
    const now = performance.now();
    if (fallRound && now >= fallRound.end) {
      finishFall();
      return false;
    }
    fallCombo = now - fallLast < 1600 ? fallCombo + 1 : 1;
    fallLast = now;
    const value = (rare ? 3 : 1) + (fallCombo % 5 === 0 ? 2 : 0);
    snowfallData.flakes += value;
    if (fallRound) fallRound.score += value;
    if (rare || fallCombo % 5 === 0) fallNotice(rare ? "Fulg auriu · +3|Golden flake · +3" : "Serie · bonus +2|Streak · bonus +2");
    saveFall();
    updateSnowHUD(now);
    return true;
  }
  function finishFall() {
    const result = fallRound;
    if (!result) return;
    fallRound = null;
    const level = val("catchLevel");
    snowfallData.bests[level] = Math.max(snowfallData.bests[level] || 0, result.score);
    saveFall();
    if (val("catchMode") === "duo") {
      fallTeam[result.player] = result.score;
      if (result.player === 0) {
        fallNotice("Rândul jucătorului doi. Pornește runda.|Player two’s turn. Start the round.");
      } else fallNotice("Rezultat în doi · " + fallTeam.join("–") + "|Two-player result · " + fallTeam.join("–"));
    } else fallNotice("Rundă terminată · " + result.score + "|Round complete · " + result.score);
    updateSnowHUD();
  }
  $("roundStart").onclick = () => {
    if (val("catchMode") === "relax") $("catchMode").value = "timed";
    const player = val("catchMode") === "duo" && fallTeam[0] !== null && fallTeam[1] === null ? 1 : 0;
    if (player === 0) fallTeam = [null, null];
    fallRound = { end: performance.now() + 3e4, score: 0, player };
    fallCombo = fallSerial = 0;
    fallActive = true;
    pressed("roundPause", false);
    seedFlakes();
    fallNotice("Runda a început.|The round has started.");
    updateSnowHUD();
  };
  fallTeam = [null, null];
  let fallPausedAt = 0;
  $("roundPause").onclick = () => {
    const now = performance.now();
    if (fallActive) fallPausedAt = now;
    else if (fallRound) fallRound.end += now - fallPausedAt;
    fallActive = !fallActive;
    pressed("roundPause", !fallActive);
    updateSnowHUD();
  };
  for (const id of ["catchMode", "catchLevel"]) $(id).onchange = () => {
    fallRound = null;
    fallTeam = [null, null];
    seedFlakes();
    updateSnowHUD();
  };
  $("fixedFlake").onclick = () => catchSnow();
  $("tradeFlakes").onclick = () => {
    if (snowfallData.flakes < 3) return;
    snowfallData.flakes -= 3;
    stock++;
    saveFall();
    refreshSnowStudio();
    drawYardUI();
    updateSnowHUD();
    if ($("tradeFlakes").disabled) $("fixedFlake").focus();
  };
  $("pathSnow").onclick = () => {
    const zone = val("snowZone"), depth = activeSnowDepth();
    if (!depth) return;
    const removed = Math.min(depth, depth >= 70 ? 11 : 22);
    snowfallData.zones[zone] -= removed;
    if (removed >= 10) stock++;
    saveFall();
    refreshSnowStudio();
    drawYardUI();
    updateSnowHUD();
    fallNotice(activeSnowDepth() ? "Ai curățat o parte din zonă.|You cleared part of the area." : "Zona este curată.|The area is clear.");
  };
  $("snowZone").onchange = () => updateSnowHUD();
  $("snowWind").oninput = () => {
    snowfallData.wind = Number(val("snowWind"));
    $("snowField").style.setProperty("--wind", snowfallData.wind + "px");
    saveFall();
  };
  $("snowField").style.setProperty("--wind", snowfallData.wind + "px");
  $("snowFull").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $("snowfallPlay").requestFullscreen();
    } catch (e) {
      fallNotice("Ecranul complet nu este disponibil în această previzualizare.|Fullscreen is unavailable in this preview.");
    }
  };
  for (const [id, dest] of [["goCatch", "snowfallPlay"], ["goBuild", "winterPark"], ["goCrystal", "crystalLab"]]) $(id).onclick = () => {
    const section = $(dest);
    if (section.tagName === "DETAILS") section.open = true;
    section.scrollIntoView({ block: "start" });
    section.querySelector("button").focus({ preventScroll: true });
  };
  function snowRefresh() {
    if (fallMessage) $("snowAnnounce").textContent = tr(fallMessage);
    for (const target of $("snowTargets").children) target.setAttribute("aria-label", tr(target.dataset.rare === "true" ? "Fulg auriu|Golden flake" : "Fulg de zăpadă|Snowflake"));
    updateSnowHUD();
    refreshCrystal();
  }
  if (globalThis.IntersectionObserver) {
    const visibility = new IntersectionObserver(([entry]) => {
      $("snowField").dataset.offscreen = String(!entry.isIntersecting);
    });
    visibility.observe($("snowField"));
  }
  function snowfallFrame(now) {
    var _a2;
    if (Math.floor(now / 1e3) === fallSecond) return;
    fallSecond = Math.floor(now / 1e3);
    if (fallActive && fallRound && now >= fallRound.end) finishFall();
    if (fallActive && fallSecond % 3 === 0 && !document.hidden && val("weather") !== "clear") {
      const gain = (_a2 = { storm: 8, snow: 4, flurry: 1 }[val("weather")]) != null ? _a2 : 0;
      snowZones.forEach((zone, index) => {
        snowfallData.zones[zone] = Math.min(100, snowfallData.zones[zone] + gain + index);
      });
      saveFall();
    }
    if (fallRound || fallSecond % 3 === 0) updateSnowHUD(fallActive ? now : fallPausedAt);
  }
  const crystalControls = ["crystalShape", "crystalCount", "crystalAngle", "crystalLength", "crystalWidth", "crystalZoom", "crystalName"];
  const crystalShapes = ["tree", "star", "plate"];
  let crystalFavorites = readSaved("snowfall-favorite-crystals", []);
  let compareCrystal = null, crystalMissing = false, crystalStatus = "";
  function crystalDescription() {
    const [shape, count, angle, length, width, zoom, name] = crystalControls.map(val);
    return { shape, count: +count, angle: +angle, length: +length, width: +width, zoom: +zoom, name: name.trim() };
  }
  const crystalLimits = { count: [2, 7, 4], angle: [15, 75, 40], length: [8, 27, 16], width: [1, 5, 2], zoom: [70, 125, 100] };
  function cleanCrystal(value) {
    var _a2;
    if (!value || typeof value !== "object" || !crystalShapes.includes(value.shape)) return null;
    const clean = { shape: value.shape, name: String((_a2 = value.name) != null ? _a2 : "").slice(0, 28) };
    for (const [key, [min, max, fallback]] of Object.entries(crystalLimits)) {
      const n = Number(value[key]);
      clean[key] = Number.isFinite(n) ? Math.round(Math.max(min, Math.min(max, n))) : fallback;
    }
    return clean;
  }
  function setCrystal(value) {
    const clean = cleanCrystal(value);
    if (!clean) return false;
    $("crystalShape").value = clean.shape;
    Object.keys(crystalLimits).forEach((key, i) => {
      $(crystalControls[i + 1]).value = String(clean[key]);
    });
    $("crystalName").value = clean.name;
    return true;
  }
  crystalFavorites = Array.isArray(crystalFavorites) ? crystalFavorites.map(cleanCrystal).filter(Boolean).slice(-12) : [];
  function crystalTwigs(c) {
    const angle = c.angle * Math.PI / 180;
    const density = c.shape === "star" ? Math.max(2, c.count - 2) : c.count;
    return Array.from({ length: density }, (_, i) => {
      const y = 14 + i * 36 / (density - 1), len = c.length * (0.59 + i * 0.41 / (density - 1));
      return { y, len, x: Math.cos(angle) * len, end: y - Math.sin(angle) * len };
    });
  }
  function crystalDrawing(c, missing = false) {
    const plate = c.shape === "plate" ? '<path d="M0 -47 L40.7 -23.5 L40.7 23.5 L0 47 L-40.7 23.5 L-40.7 -23.5Z"/>' : "";
    const branches = crystalTwigs(c).map(({ y, x, end }, i) => missing && i === 1 ? "" : `<path d="M0 ${y} L${x} ${end} M0 ${y} L${-x} ${end}"/>`).join("");
    const arms = Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})"><path d="M0 0 V60"/>${branches}</g>`).join("");
    return `<g fill="none" stroke="currentColor" stroke-width="${c.width}" stroke-linecap="round" stroke-linejoin="round">${plate}${arms}</g>`;
  }
  function crystalSVG(c, color = "#246688") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-74 -74 148 148" color="${color}">${crystalDrawing(c)}</svg>`;
  }
  function crystalNote(pair) {
    crystalStatus = pair;
    $("crystalNotice").textContent = tr(pair);
  }
  function refreshCrystal() {
    var _a2, _b2;
    const c = crystalDescription(), css = $("crystalCSS");
    css.classList.toggle("use-native", val("nativeGeometry"));
    css.classList.toggle("crystal-plate", c.shape === "plate");
    css.style.setProperty("--zoom", c.zoom / 100);
    const core = document.createElement("div");
    core.className = "css-snow-core";
    core.style.setProperty("--thickness", c.width + "px");
    core.style.setProperty("--radius", "60px");
    core.style.setProperty("--slope", -c.angle + "deg");
    for (let i = 0; i < 6; i++) {
      const arm = document.createElement("i");
      arm.className = "css-snow-arm";
      arm.style.setProperty("--angle", i * 60 + "deg");
      for (const [index, { y, len }] of crystalTwigs(c).entries()) {
        if (crystalMissing && index === 1) continue;
        for (let side = 0; side < 2; side++) {
          const twig = document.createElement("i");
          twig.className = "css-snow-twig";
          twig.style.top = y + "px";
          twig.style.setProperty("--twig", len + "px");
          arm.append(twig);
        }
      }
      core.append(arm);
    }
    css.replaceChildren(core);
    const svg = $("crystalSVG");
    svg.style.setProperty("--zoom", c.zoom / 100);
    svg.innerHTML = crystalSVG(compareCrystal != null ? compareCrystal : c, "currentColor");
    svg.setAttribute("aria-label", tr(compareCrystal ? "Fulg favorit de comparație|Favorite comparison crystal" : "Fulg SVG de referință|Reference SVG crystal"));
    const nativeRandom = (_a2 = globalThis.CSS) == null ? void 0 : _a2.supports("left", "random(0%,100%)");
    const nativeSiblings = (_b2 = globalThis.CSS) == null ? void 0 : _b2.supports("transform", "rotate(calc(1turn * sibling-index() / sibling-count()))");
    $("crystalSupport").textContent = "random() " + (nativeRandom ? tr("nativ|native") : tr("rezervă|fallback")) + " · sibling-index() + sibling-count() " + (nativeSiblings && val("nativeGeometry") ? tr("nativ|native") : tr("rezervă|fallback"));
    if (crystalStatus) $("crystalNotice").textContent = tr(crystalStatus);
  }
  function crystalList() {
    const list = $("crystalFavorites");
    const current = list.value;
    list.replaceChildren();
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = tr("Același fulg|Same crystal");
    list.append(empty);
    crystalFavorites.forEach((c, i) => {
      const option = document.createElement("option");
      option.value = String(i);
      option.textContent = c.name || tr("Fulg|Crystal") + " " + (i + 1);
      list.append(option);
    });
    list.value = current || "";
  }
  function newCrystal(random, name = "") {
    setCrystal({ shape: crystalShapes[Math.floor(random() * 3)], count: 2 + Math.floor(random() * 6), angle: 15 + Math.floor(random() * 61), length: 8 + Math.floor(random() * 20), width: 1 + Math.floor(random() * 5), zoom: 100, name });
    crystalMissing = false;
    refreshCrystal();
  }
  function saveDownload(blob, filename) {
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2e3);
  }
  function exportBlob(data) {
    return new Blob([data], { type: "image/svg+xml;charset=utf-8" });
  }
  $("crystalNew").onclick = () => newCrystal(Math.random);
  $("crystalDaily").onclick = () => newCrystal(snowRandom(hashSeed(dayKey())), dayKey());
  $("crystalSave").onclick = () => {
    crystalFavorites = [...crystalFavorites, crystalDescription()].slice(-12);
    persist("snowfall-favorite-crystals", crystalFavorites);
    crystalList();
    crystalNote("Fulg salvat în favorite.|Crystal saved to favorites.");
  };
  $("crystalFavorites").onchange = () => {
    var _a2;
    compareCrystal = val("crystalFavorites") === "" ? null : (_a2 = crystalFavorites[Number(val("crystalFavorites"))]) != null ? _a2 : null;
    refreshCrystal();
  };
  $("crystalSVGOut").onclick = () => saveDownload(exportBlob(crystalSVG(crystalDescription())), "snowfall-crystal.svg");
  $("crystalPNG").onclick = () => {
    const url = URL.createObjectURL(exportBlob(crystalSVG(crystalDescription()))), image = new Image();
    image.onload = () => {
      const canvas2 = document.createElement("canvas");
      canvas2.width = canvas2.height = 360;
      canvas2.getContext("2d").drawImage(image, 0, 0);
      URL.revokeObjectURL(url);
      canvas2.toBlob((blob) => {
        if (blob) saveDownload(blob, "snowfall-crystal.png");
      }, "image/png");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      crystalNote("Exportul PNG a eșuat.|PNG export failed.");
    };
    image.src = url;
  };
  $("crystalSheet").onclick = () => {
    const c = crystalDescription(), models = [c, ...crystalFavorites.slice(-5)];
    while (models.length < 6) models.push(__spreadProps(__spreadValues({}, c), { shape: crystalShapes[models.length % 3], angle: 20 + models.length * 8 }));
    const groups = models.map((model, i) => `<g transform="translate(${96 + i % 3 * 156} ${100 + Math.floor(i / 3) * 162})">${crystalDrawing(model)}</g>`);
    saveDownload(exportBlob(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 504 360" width="504" height="360" color="#246688"><rect width="504" height="360" fill="white"/>${groups.join("")}</svg>`), "snowfall-sheet.svg");
  };
  $("crystalLink").onclick = () => {
    const url = new URL(location.href);
    url.searchParams.set("crystal", JSON.stringify(crystalDescription()));
    const field = $("crystalShare");
    field.hidden = false;
    field.value = url.href;
    field.focus();
    field.select();
    crystalNote("Link pregătit. Pentru distribuire folosește adresa Pen-ului publicat.|Link ready. Use the published Pen address to share it.");
  };
  $("crystalTree").onclick = () => {
    fallOrnaments = Math.min(fallOrnaments + 1, 8);
    added = Math.min(added + 1, 15);
    lights = true;
    sync();
    crystalNote("Fulgul a fost pus în brad.|The crystal was hung on the tree.");
  };
  $("crystalPuzzle").onclick = () => {
    crystalMissing = !crystalMissing;
    refreshCrystal();
    crystalNote(crystalMissing ? "Compară cu referința SVG. Apasă din nou pentru a reface ramurile.|Compare with the SVG reference. Press again to restore the missing branches." : "Ramuri refăcute.|Branches restored.");
  };
  for (const id of [...crystalControls, "nativeGeometry"]) $(id).oninput = refreshCrystal;
  try {
    setCrystal(JSON.parse(new URL(location.href).searchParams.get("crystal")));
  } catch (e) {
  }
  crystalList();
  seedFlakes();
  const cabinStore = "snowfall-cabin-v2";
  const cabinProgress = readSaved(cabinStore, {});
  const cabinLimit = (value, max) => Number.isInteger(value) ? Math.min(max, Math.max(0, value)) : 0;
  stock = cabinLimit((_b = cabinProgress.balls) != null ? _b : cabinProgress.stock, 999);
  rolled = cabinLimit(cabinProgress.rolled, 5);
  built = cabinLimit((_c = cabinProgress.stage) != null ? _c : cabinProgress.built, 5);
  if (Array.isArray(cabinProgress.people)) {
    people = cabinProgress.people.filter((color) => /^#[0-9a-f]{6}$/i.test(color)).slice(-30);
  }
  angelCount = cabinLimit((_d = cabinProgress.angelCount) != null ? _d : Number(cabinProgress.angel === true), 99);
  if (/^#[0-9a-f]{6}$/i.test(cabinProgress.scarf)) $("scarf").value = cabinProgress.scarf;
  if (!settings.lang || !localStorageAvailableSettings()) {
    if (cabinProgress.language === 1) settings.lang = "en";
    if (["light", "dark"].includes(cabinProgress.theme)) settings.theme = cabinProgress.theme;
    if (typeof cabinProgress.still === "boolean") settings.motion = cabinProgress.still;
  }
  if (Number.isInteger(cabinProgress.flakes) && !readSaved("snowfall-play-v1", null)) {
    snowfallData.flakes = cabinLimit(cabinProgress.flakes, 999);
    if (Number.isInteger(cabinProgress.depth)) snowfallData.zones.path = cabinLimit(cabinProgress.depth, 100);
    applyOption("weather", cabinProgress.weather === "blizzard" ? "storm" : cabinProgress.weather);
    saveFall();
  }
  function localStorageAvailableSettings() {
    try {
      return Boolean(localStorage.getItem("snowbound-cabin-settings"));
    } catch (e) {
      return false;
    }
  }
  const saveCabinProgress = () => persistSoon(cabinStore, () => ({
    balls: stock,
    rolled,
    stage: built,
    people: people.slice(-30),
    angelCount,
    scarf: val("scarf")
  }));
  const refreshStudioWithStorage = refreshSnowStudio;
  refreshSnowStudio = function() {
    refreshStudioWithStorage();
    saveCabinProgress();
    pressed("coverAngel", angelCount > 0);
  };
  const scarfRender = $("scarf").oninput;
  $("scarf").oninput = () => {
    scarfRender();
    saveCabinProgress();
  };
  const drawYardWithStorage = drawYardUI;
  drawYardUI = function() {
    drawYardWithStorage();
    saveCabinProgress();
  };
  const angelToggle = button("Îngeraș în zăpadă|Snow angel", () => {
    const placing = angelCount === 0;
    angelCount = placing ? 1 : 0;
    sweeps = 0;
    refreshSnowStudio();
    fallNotice(placing ? "Îngerașul tău se vede în zăpadă.|Your snow angel is visible in the snow." : "Zăpada a acoperit îngerașii.|Fresh snow covered the angels.");
  });
  angelToggle.id = "coverAngel";
  $("snowAction").parentElement.append(angelToggle);
  const winterHouse = document.createElement("div");
  winterHouse.className = "snow-house";
  winterHouse.setAttribute("aria-hidden", "true");
  winterHouse.innerHTML = '<div class="snow-roof"></div><div class="snow-chimney"><i></i><i></i><i></i></div><div class="snow-window"></div>';
  $("snowField").prepend(winterHouse);
  let goldUntil = 0;
  let nextGoldCheck = performance.now() + 6e3;
  const originalHUD = updateSnowHUD;
  updateSnowHUD = function(now) {
    originalHUD(now);
    $("snowField").dataset.warm = String(fire);
    $("fixedFlake").classList.toggle("golden", Boolean(goldUntil));
    $("fixedFlake").textContent = tr(goldUntil ? "✦ Fulg auriu · +3|✦ Golden flake · +3" : "Prinde un fulg|Catch a flake");
  };
  $("fixedFlake").onclick = () => {
    const golden = goldUntil > performance.now();
    if (catchSnow(golden) && golden) {
      goldUntil = 0;
      updateSnowHUD();
    }
  };
  const snowfallClock = snowfallFrame;
  snowfallFrame = function(now) {
    if (goldUntil && now >= goldUntil) {
      goldUntil = 0;
      updateSnowHUD();
    }
    if (now >= nextGoldCheck) {
      nextGoldCheck = now + 6e3;
      if (fallActive && !document.hidden && !goldUntil && (fallRound || val("catchMode") === "relax") && val("catchMode") !== "daily" && Math.random() < 0.35) {
        goldUntil = now + 4e3;
        fallNotice("Un fulg auriu! Ai patru secunde.|A golden flake! You have four seconds.");
        updateSnowHUD();
      }
    }
    snowfallClock(now);
  };
  try {
    frostReset();
    sync();
    requestAnimationFrame(frame);
    document.documentElement.dataset.snowfallReady = "true";
  } catch (error) {
    const box = document.getElementById("status");
    box.textContent = "Snowfall: " + error.message;
    throw error;
  }
})();
