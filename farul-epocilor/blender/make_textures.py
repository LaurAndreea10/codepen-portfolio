"""
Texturi realiste care se repetă fără cusături (texture-workflow), pentru Farul Epocilor v1.2.
Autor: Laura Andreea

Pentru fiecare material: <nume>_d.webp (detaliu în tonuri de gri, înmulțit cu culoarea materialului)
și <nume>_n.webp (hartă normală din înălțime). Zgomotul e generat în domeniul frecvenței (FFT),
deci e periodic prin construcție: marginile se potrivesc perfect.
Rulează:  python3 make_textures.py   (numpy + Pillow)
"""
import os
import numpy as np
from PIL import Image

N = 512
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "tex")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
fy, fx = np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N), indexing="ij")

def fbm(beta=2.0, aniso=(1.0, 1.0), lo=0.0, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rng
    f = np.sqrt((fx * aniso[0]) ** 2 + (fy * aniso[1]) ** 2); f[0, 0] = 1
    spec = (r.normal(size=(N, N)) + 1j * r.normal(size=(N, N))) / f ** (beta / 2)
    spec[f < lo] = 0; spec[0, 0] = 0
    x = np.real(np.fft.ifft2(spec)); x -= x.min(); return x / x.max()

def cells(n, seed=1, jitter=0.9):
    """Voronoi periodic: distanța la cel mai apropiat punct (F1) și F2-F1 pentru crăpături."""
    r = np.random.default_rng(seed)
    pts = (np.stack(np.meshgrid(np.arange(n), np.arange(n), indexing="ij"), -1) + 0.5 + (r.random((n, n, 2)) - 0.5) * jitter) / n
    yy, xx = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing="ij")
    d1 = np.full((N, N), 9.0); d2 = np.full((N, N), 9.0)
    for p in pts.reshape(-1, 2):
        for oy in (-1, 0, 1):
            for ox in (-1, 0, 1):
                d = np.hypot(yy - p[0] - oy, xx - p[1] - ox)
                m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
    return d1 * n, (d2 - d1) * n

def norm01(x): x = x - x.min(); return x / max(1e-9, x.max())

def save(name, detail, height, strength=6.0, mean=0.82):
    d = norm01(detail); d = d - d.mean() + mean
    Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8)).convert("RGB").save(os.path.join(OUT, f"{name}_d.webp"), quality=82)
    h = norm01(height)
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(OUT, f"{name}_n.webp"), quality=85)
    print(name)

yy, xx = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing="ij")

# iarbă: fire alungite pe două direcții + pete mai mari
g1 = fbm(1.2, (1.0, 6.0), seed=11); g2 = fbm(1.2, (6.0, 1.0), seed=12); patch = fbm(3.0, seed=13)
grass = 0.55 * np.maximum(g1, g2) + 0.45 * patch
save("grass", grass, np.maximum(g1, g2) * 0.7 + fbm(1.0, seed=14) * 0.3, 5)

# piatră: celule (bolovani) cu crăpături + granulație
f1, f2f1 = cells(7, seed=21)
crack = np.clip(f2f1 * 4, 0, 1)
grain = fbm(1.0, seed=22); macro = fbm(2.6, seed=23)
save("stone", 0.45 * crack + 0.3 * macro + 0.25 * grain, crack * 0.7 + macro * 0.2 + grain * 0.1, 9)

# nisip: granule fine + riduri lungi de vânt
rip = 0.5 + 0.5 * np.sin((yy * 9 + fbm(3, seed=31) * 1.2) * 2 * np.pi)
sg = fbm(0.6, seed=32)
save("sand", 0.65 * sg + 0.35 * rip * 0.6, rip * 0.6 + sg * 0.4, 4, mean=0.9)

# pământ / noroi
save("soil", fbm(1.6, seed=41) * 0.6 + fbm(0.8, seed=42) * 0.4, fbm(1.6, seed=41), 6, mean=0.78)

# lemn: 4 scânduri pe tile, fibră alungită, rosturi întunecate
fib = fbm(1.5, (12.0, 0.6), seed=51)
planks = (yy * 4) % 1.0
seam = np.clip(np.minimum(planks, 1 - planks) * 40, 0, 1)
knots = fbm(3.2, seed=52)
off = np.floor(yy * 4) * 0.37
wood = (0.7 * np.roll(fib, 0, 1) + 0.3 * knots) * (0.55 + 0.45 * seam)
save("wood", wood, seam * 0.8 + fib * 0.2, 8)

# scoarță: crestături verticale
bk = fbm(1.3, (0.4, 9.0), seed=61)
save("bark", bk ** 1.4, bk, 10, mean=0.75)

# acoperiș: rânduri de șindrilă decalate
rows = 8
ry = (yy * rows) % 1.0
shift = (np.floor(yy * rows) % 2) * 0.5
cols = ((xx * 6 + shift) % 1.0)
edge = np.clip(np.minimum(cols, 1 - cols) * 30, 0, 1)
lip = np.clip(ry * 1.2, 0, 1)
shg = fbm(1.0, seed=71)
roof = (0.35 + 0.65 * lip) * (0.6 + 0.4 * edge) * (0.8 + 0.2 * shg)
save("roof", roof, lip * 0.8 + edge * 0.15 + shg * 0.05, 9)

# tencuială: granulație fină + pete
save("plaster", fbm(0.9, seed=81) * 0.5 + fbm(2.8, seed=82) * 0.5, fbm(0.9, seed=81), 3, mean=0.9)

# asfalt: agregat punctiform + uzură
ag = fbm(0.3, seed=91); wear = fbm(2.5, seed=92)
save("asphalt", ag * 0.6 + wear * 0.4, ag, 5, mean=0.8)

# dale: grilă 4×4 cu rosturi
tl = np.minimum((xx * 4) % 1.0, (yy * 4) % 1.0); tl = np.minimum(tl, 1 - np.maximum((xx * 4) % 1.0, (yy * 4) % 1.0))
grout = np.clip(tl * 50, 0, 1)
save("tile", grout * (0.85 + 0.15 * fbm(1.5, seed=95)), grout, 7, mean=0.85)

# metal: periat orizontal + zgârieturi
br = fbm(1.0, (0.15, 14.0), seed=101)
save("metal", br * 0.7 + fbm(2.0, seed=102) * 0.3, br, 2, mean=0.88)
