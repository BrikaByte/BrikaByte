"""Cuts assets/logo/logo.jpg into the mascot's puppet layers.

Run:  uv run --with opencv-python-headless --with numpy --with pillow brand/rig/build.py
Needs rsvg-convert. Coordinates are the original artwork at 2x (2508 px square).
"""
import json, subprocess, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
OUT = ROOT / "website/src/assets/mascot"
PRE = Path(sys.argv[1]) if len(sys.argv) > 1 else None   # optional preview folder
N = 2508
OUT.mkdir(parents=True, exist_ok=True)
(ROOT / "website/src/data").mkdir(exist_ok=True)

def source():
    im = cv2.bilateralFilter(cv2.imread(str(ROOT / "assets/logo/logo.jpg")), 7, 22, 3)
    im = cv2.resize(im, (N, N), interpolation=cv2.INTER_LANCZOS4)
    im = cv2.bilateralFilter(im, 7, 18, 4)
    return cv2.addWeighted(im, 1.5, cv2.GaussianBlur(im, (0, 0), 1.6), -0.5, 0)

def silhouette(im):
    """Everything inside the white die-cut border, as 0..1."""
    white = (im.min(2) > 150).astype(np.uint8)
    _, lab = cv2.connectedComponents(1 - white, connectivity=4)
    out = np.isin(lab, [lab[5, 5], lab[640, 790]]).astype(np.uint8)   # background, tassel gap
    _, lw = cv2.connectedComponents(white, connectivity=8)
    touch = np.unique(lw[(cv2.dilate(out, np.ones((5, 5))) > 0) & (white > 0)])
    ins = ((out == 0) & ~np.isin(lw, touch[touch > 0])).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(ins)
    return (l == 1 + st[1:, 4].argmax()).astype(np.uint8)

def poly(*pts):
    m = np.zeros((N, N), np.uint8)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1)
    return m

def soft(m, s=1.3):
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)

def svg(name):
    """Rasterises a file in this folder, or inline SVG markup."""
    src = name.encode() if name.startswith("<svg") else (HERE / name).read_bytes()
    png = subprocess.run(["rsvg-convert", "-w", str(N)], input=src, check=True, capture_output=True).stdout
    a = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32)
    return a[..., :3], a[..., 3] / 255

def over(base, name):
    c, a = svg(name)
    return np.clip(base * (1 - a[..., None]) + c * a[..., None], 0, 255), a

def ring(alpha, r=17):
    """The white sticker border: the shape, grown."""
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    return soft(cv2.dilate((alpha > .5).astype(np.uint8), k), 1.2)

boxes = {}
def save(name, bgr, a, scale=1.0, q=88):
    ys, xs = np.where(a > .01)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    rgba = np.dstack([bgr[..., ::-1], a * 255]).clip(0, 255).astype(np.uint8)[y0:y1, x0:x1]
    im = Image.fromarray(rgba, "RGBA")
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=q, alpha_quality=90, method=6)
    boxes[name] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]

im = source().astype(np.float32)
ins = silhouette(im.astype(np.uint8))
WHITE = np.full_like(im, 255)

# --- masks -----------------------------------------------------------------
tassel = ins * poly((520, 420), (822, 440), (822, 516), (792, 600), (776, 650), (794, 880), (520, 920))
JAW = [(1015, 963), (1042, 950), (1058, 938), (1100, 970), (1150, 1006), (1200, 1036), (1245, 1056), (1290, 1058), (1335, 1042), (1376, 1008)]
head = ins * poly((830, 250), (1560, 250), (1560, 760), (1420, 980), *JAW[::-1], (985, 968), (930, 958), (860, 945), (790, 860), (796, 640), (806, 430))
head = head * (1 - tassel) | (ins * poly((800, 424), (840, 430), (840, 540), (812, 524)))
hand = poly((944, 1232), (960, 1216), (1000, 1197), (1075, 1165), (1120, 1177), (1163, 1196), (1172, 1218), (1160, 1244), (1186, 1266), (1190, 1288), (1172, 1306), (1184, 1326), (1178, 1346), (1156, 1356), (1157, 1382), (1140, 1400), (1112, 1396), (1092, 1384), (1062, 1398), (1052, 1470), (1010, 1514), (962, 1556), (930, 1590), (890, 1592), (846, 1500), (838, 1462), (890, 1418), (936, 1250))
cuff = poly((846, 1432), (850, 1480), (880, 1550), (926, 1582), (950, 1580), (956, 1602), (940, 1634), (908, 1660), (866, 1674), (822, 1662), (780, 1622), (754, 1572), (748, 1520), (756, 1490), (790, 1470))
brik = poly((1092, 1034), (1116, 1042), (1346, 1212), (1356, 1240), (1330, 1264), (1200, 1322), (1150, 1330), (1000, 1212), (990, 1200))
TILT = -2.3   # the plate leans a little
def dish(img, inset, colour, thick=-1, arc=(0, 360)):
    return cv2.ellipse(img, (1790, 1551), (378 - inset, 151 - inset), TILT, *arc, colour, thick, cv2.LINE_AA)
plate = dish(np.zeros((N, N), np.uint8), 0, 1)
stacked = ins * poly((1796, 1208), (1768, 1222), (1684, 1320), (1590, 1434), (1540, 1500), (1540, 1560), (2000, 1560), (2000, 1430), (1980, 1396), (1826, 1214))
plate_zone = np.maximum(stacked, plate)
near = im.copy()   # redraw the near rim, which the wordmark overlapped
dish(near, 26, (226, 238, 246), 24, (0, 180)); dish(near, 17, (170, 190, 226), 7, (0, 180)); dish(near, 6, (7, 3, 3), 16, (0, 180))
plate_px = im + (near - im) * np.clip((np.arange(N) - 1622) / 14, 0, 1)[:, None, None]
edge = np.zeros((N, N), np.uint8); dish(edge, 6, 1, 14); edge = edge * (1 - stacked)
plate_px[edge > 0] = (7, 3, 3)

# --- layers ----------------------------------------------------------------
INK = np.float32([7, 3, 3])
smooth = lambda m, r=6: (cv2.GaussianBlur(m.astype(np.float32), (0, 0), r) > .5).astype(np.uint8)
disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
mix = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]

# the hand: his skin, with an ink line of its own grown around it
skin = hand * ((im[..., 2] > 150) & (im[..., 2] - im[..., 0] > 30) & ((im[..., 0] > 86) | (cv2.dilate(brik, disc(16)) == 0))).astype(np.uint8)
skin = smooth(cv2.morphologyEx(cv2.morphologyEx(skin, cv2.MORPH_OPEN, disc(5)), cv2.MORPH_CLOSE, disc(4)), 2)
_, lab = cv2.connectedComponents(skin); skin = (lab == lab[1480, 930]).astype(np.uint8) | (skin * poly((1040, 1160), (1200, 1160), (1200, 1400), (1040, 1400)))
hand = cv2.morphologyEx(cv2.dilate(skin, disc(12)), cv2.MORPH_CLOSE, disc(7))
own = np.maximum(cv2.dilate(skin, disc(3)), (im.max(2) < 70).astype(np.uint8))   # never the brik behind it
hand_px = mix(np.full_like(im, INK), im, soft(own, 1))
cuff = smooth(cuff, 5)
brik = smooth(brik, 4)
puff = poly((620, 1650), (640, 1596), (656, 1556), (686, 1518), (730, 1492), (775, 1488), (850, 1470), (880, 1700), (640, 1700))
fore = np.maximum(smooth(puff, 4), cuff)

# everything behind the hand, briks and plate is repainted
hidden = cv2.dilate(np.maximum.reduce([hand, cuff, brik, puff]), disc(13)) | cv2.dilate(plate_zone, disc(34))
hidden |= cv2.dilate(brik, disc(28)) * poly((1060, 960), (1300, 1120), (1212, 1296), (1090, 1150))   # its outline on his neck
hidden |= poly((1350, 1230), (1352, 1300), (1180, 1400), (1120, 1470), (1050, 1540), (1010, 1660), (900, 1660), (1000, 1200))   # their shadow
hidden[1618:] = 1
SEAM_R = [(1510, 1196), (1544, 1240), (1564, 1310), (1580, 1400), (1594, 1500), (1612, 1820)]
right_of = poly((1720, 1150), *SEAM_R, (1800, 1820))
figure = poly((300, 900), (1660, 900), (1720, 1330), (1660, 1700), (300, 1700))
shape = cv2.dilate(ins * figure, disc(1)) * (1 - plate_zone); shape[1622:] = 0
# below the wordmark line the sides run straight down
left = int(np.argmax(shape[1614]))
floor = poly((left, 1600), (left + 30, 1560), (1400, 1240), (1544, 1240), *SEAM_R[2:], (left - 6, 1820))
paint, _ = svg("body-patch.svg")
body_px = mix(im, paint, np.maximum(soft(hidden, 5), np.clip((np.arange(N) - 1540) / 76, 0, 1)[:, None].astype(np.float32) * poly((470, 1500), (1500, 1500), (1500, 1820), (470, 1820))))
body_px[(poly((400, 1618), (left + 20, 1618), (left + 14, 1820), (400, 1820))) > 0] = INK
body = np.maximum(shape, np.maximum(floor, hidden * poly((700, 1000), (1540, 1000), (1600, 1660), (600, 1660)))) * (1 - right_of) * (1 - cv2.dilate(head, disc(7))) * (1 - tassel)
# bleed under the jaw so a tilting head never opens a hole
bleed = poly((985, 900), (1060, 890), (1300, 1000), (1374, 1004), (1376, 1060), (1290, 1090), (1150, 1044), (1060, 990), (985, 990))
body_px[(bleed > 0) & (head > 0)] = (10, 3, 1)
neck = poly((1062, 900), (1290, 1000), (1286, 1090), (1240, 1082), (1190, 1064), (1130, 1030), (1066, 984))
body_px = mix(body_px, np.full_like(im, (97, 150, 250)), soft(neck * cv2.dilate(head, disc(15)), 2))
# the gap between his nape and the hood is hair, not sticker border
nape = poly((974, 950), (1050, 930), (1050, 985), (1000, 990), (966, 982)) * cv2.dilate(head, disc(16))
body_px[(nape > 0) & (bleed == 0)] = INK
scratch = cv2.dilate(((im.min(2) > 60) & (poly((976, 940), (1040, 930), (1040, 975), (976, 975)) > 0)).astype(np.uint8), disc(3))
body = np.maximum(body, nape)
body = soft(np.maximum(body, bleed))
sr_px, sr_a = svg("sleeve-right.svg")
top_r = poly((1490, 1150), (1690, 1230), (1686, 1330), (1490, 1330)) * (1 - cv2.dilate(plate_zone, disc(6)))
seen = soft(ins * right_of * (1 - cv2.dilate(plate_zone, disc(12))) * poly((1500, 1150), (1720, 1200), (1720, 1440), (1500, 1440)), 3)


f_px, f_a = svg("forearm.svg")
fore_top = np.maximum(soft(cuff, 2), soft(fore, 2) * np.clip((1628 - np.arange(N)) / 40, 0, 1)[:, None].astype(np.float32))
rim = soft(cuff - cv2.erode(cuff, disc(9)), 1.5) * (np.arange(N) > 1560)[:, None]
crumb = cv2.dilate(((im.min(2) > 60) & (cuff > 0)).astype(np.uint8), disc(9)); crumb[:1625] = 0   # the wordmark's border on the cuff
rim = np.maximum(rim, soft(crumb, 2))
fore_px = mix(mix(f_px, im, fore_top), np.full_like(im, INK), rim)

# the waving arm: the same cuff, mirrored and turned upright at the end of a new sleeve, with an open hand
t = np.deg2rad(52)
turn = np.float32([[-np.cos(t), -np.sin(t)], [-np.sin(t), np.cos(t)]])
move = np.float32([1945, 1330]) - turn @ np.float32([872, 1545])
M = np.hstack([turn, move[:, None]]).astype(np.float32)
warp = lambda v: cv2.warpAffine(v.astype(np.float32), M, (N, N), flags=cv2.INTER_LINEAR)
def stack(*ls):
    px, a = ls[0]
    for p, b in ls[1:]: px, a = mix(px, p, b), np.maximum(a, b)
    return px, a
cuff_px = mix(im, np.full_like(im, INK), rim)
head_px, _ = over(im, "head-patch.svg")
head_px[scratch > 0] = body_px[scratch > 0] = INK
layers = {
    "plate": (plate_px, soft(plate_zone)), "tassel": (im, soft(tassel)), "head": (head_px, soft(head)), "body": (body_px, body),
    "sleeve-r": (mix(sr_px, im, seen), np.where(top_r > 0, soft(ins), sr_a)),
    "fore-l": (fore_px, np.maximum(f_a, soft(fore))), "hand": (hand_px, soft(hand)), "brik": (im, soft(brik)),
    "fore-r": stack(svg("arm-right.svg"), (warp(cuff_px), warp(soft(cuff)).clip(0, 1))),
    "hand-r": svg("palm.svg"),
}
# two bites out of the corner nearest his mouth, with an ink edge
bite, edge = np.zeros((N, N), np.uint8), np.zeros((N, N), np.uint8)
for x, y, r in ((1086, 1046, 44), (1140, 1036, 50), (1192, 1070, 38), (1062, 1096, 36)):
    cv2.circle(bite, (x, y), r, 1, -1); cv2.circle(edge, (x, y), r + 15, 1, -1)
layers["brik-bitten"] = (mix(im, np.full_like(im, INK), soft(edge)), soft(brik * (1 - bite)))

# plate with the opened brik
plate_a = soft(plate_zone)

# Face parts lifted from the original so every expression keeps his real brows, eye and moustache.
lum = im.mean(2); dark = np.clip((150 - lum) / 60, 0, 1)
diff = np.clip((np.abs(im - head_px).max(2) - 14) / 40, 0, 1)
tache = poly((1130, 838), (1160, 822), (1215, 818), (1262, 806), (1300, 830), (1345, 808), (1385, 816), (1400, 836), (1392, 846), (1370, 850), (1345, 856), (1300, 850), (1262, 859), (1215, 861), (1180, 855), (1148, 846), (1128, 850))
def keep(m):   # the largest piece only, no specks
    _, l, st, _ = cv2.connectedComponentsWithStats((diff * m > .25).astype(np.uint8))
    return soft(m) * soft(cv2.dilate((l == 1 + st[1:, 4].argmax()).astype(np.uint8), disc(3)), 1)
face = {
    "brow-l": dark * soft(poly((1056, 720), (1066, 660), (1100, 618), (1170, 612), (1236, 640), (1240, 690), (1180, 684), (1130, 684), (1090, 704))),
    "brow-r": dark * soft(poly((1304, 690), (1302, 640), (1322, 596), (1360, 582), (1386, 610), (1384, 640), (1346, 634), (1322, 652))),
    "wink": dark * soft(poly((1080, 770), (1086, 716), (1130, 690), (1190, 692), (1236, 712), (1236, 772))),
    "eye": diff * soft(poly((1296, 720), (1302, 668), (1330, 646), (1384, 646), (1388, 756), (1340, 768), (1312, 748))),
    "moustache": dark * soft(tache),
    "smile": diff * keep(poly((1140, 866), (1240, 860), (1300, 852), (1396, 860), (1400, 900), (1366, 962), (1240, 972), (1160, 930))),
}

# wordmark: its own silhouette component, once the plate and sleeve crumbs behind the "t" are cut away
crumbs = np.int32([(1090, 60), (1090, 157), (1207, 157), (1216, 132), (1235, 124), (1290, 124), (1306, 150), (1312, 163), (1345, 163), (1360, 60)] * np.array(1.4375) + (100, 1500))
wm = ins * (1 - poly(*crumbs)); wm[:1580] = 0
wm = cv2.morphologyEx(wm, cv2.MORPH_OPEN, np.ones((7, 7)))
_, lab = cv2.connectedComponents(wm)
word_a = soft((lab == lab[1900, 600]).astype(np.uint8))
sticker_a = soft(cv2.morphologyEx(np.maximum(ins, plate), cv2.MORPH_CLOSE, np.ones((25, 25))))

def art(path, a, width, im=im):
    """Transparent PNG with the white sticker border put back."""
    r = ring(a); full = np.maximum(a, r); c = WHITE * (1 - a[..., None]) + im * a[..., None]
    ys, xs = np.where(full > .01); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    i = Image.fromarray(np.dstack([c[..., ::-1], full * 255]).clip(0, 255).astype(np.uint8)[s], "RGBA")
    path.parent.mkdir(parents=True, exist_ok=True)
    i = i.resize((width, round(i.height * width / i.width)), Image.LANCZOS)
    i.quantize(256, Image.Quantize.FASTOCTREE).save(path, optimize=True)

if __name__ == "__main__":
    art(ROOT / "assets/branding/wordmark.png", word_a, 1200)
    art(ROOT / "assets/branding/logo-sticker.png", sticker_a, 800)
    art(ROOT / "assets/mascot/plate.png", plate_a, 800, plate_px)
    for n, (px, a) in layers.items():
        save(n, px, a)
        save(n + "-ring", WHITE, ring(a), .5, 70)
    for n, a in face.items(): save("f-" + n, im, a, q=92)
    (HERE.parent.parent / "website/src/data/rig-boxes.json").write_text(json.dumps(boxes))
    if PRE:
        def comp(order, bg=(184, 120, 74)):
            c = np.full_like(im, bg)
            for px, a in order: c = c * (1 - a[..., None]) + px * a[..., None]
            return c[200:1620, 390:2250]
        def pose(*order):
            order = [layers[o] if isinstance(o, str) else o for o in order]
            return comp([(WHITE, ring(a)) for _, a in order] + order)
        cv2.imwrite(str(PRE / "p0.png"), pose("sleeve-r", "tassel", "body", "head", "fore-l", "brik", "hand", "plate").astype(np.uint8))
        cv2.imwrite(str(PRE / "p1.png"), pose("sleeve-r", "tassel", "body", "head").astype(np.uint8))
        cv2.imwrite(str(PRE / "p2.png"), pose("fore-r", "hand-r", "sleeve-r", "body", "tassel", "head", "fore-l", "brik", "hand", "plate").astype(np.uint8))
        cv2.imwrite(str(PRE / "p4.png"), comp([layers["fore-r"], layers["hand-r"], layers["fore-l"], layers["hand"]]).astype(np.uint8))
        for i, sel in enumerate((face, ["brow-l", "brow-r", "eye", "moustache"])):
            cv2.imwrite(str(PRE / f"f{i}.png"), comp([(WHITE, ring(layers["head"][1])), layers["head"], *((im, face[k]) for k in sel)])[380:820, 700:1300].astype(np.uint8))
        cv2.imwrite(str(PRE / "orig.png"), im[580:1020, 940:1540].astype(np.uint8))
        cv2.imwrite(str(PRE / "p3.png"), comp([layers["plate"]]).astype(np.uint8))
