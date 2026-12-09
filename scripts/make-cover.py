"""Render the original Last Train film still, social cover, and favicon using Pillow."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

PUBLIC = Path(__file__).resolve().parents[1] / "public"
PUBLIC.mkdir(exist_ok=True)
rng = Random(24)
w, h = 1200, 630
scene = Image.new("RGB", (w, h), (12, 16, 20))
draw = ImageDraw.Draw(scene)
draw.polygon([(0, 570), (640, 332), (1200, 422), (1200, 630), (0, 630)], fill=(35, 40, 41))
draw.polygon([(0, 630), (658, 362), (709, 359), (360, 630)], fill=(20, 22, 23))
draw.polygon([(775, 362), (1200, 491), (1200, 630), (603, 630)], fill=(28, 30, 32))
draw.polygon([(622, 362), (1200, 165), (1200, 491), (619, 382)], fill=(36, 39, 39))
draw.polygon([(628, 357), (1200, 178), (1200, 194), (634, 359)], fill=(70, 74, 73))
draw.polygon([(670, 372), (1200, 408), (1200, 423), (663, 377)], fill=(83, 63, 48))
draw.polygon([(0, 47), (646, 319), (1200, 58), (1200, 0), (0, 0)], fill=(21, 24, 25))
for y in range(0, 310, 35):
    draw.line([(0, y), (645, 329), (1200, y // 2)], fill=(44, 49, 48), width=max(2, (315 - y) // 54))

lights = Image.new("RGBA", (w, h))
light_draw = ImageDraw.Draw(lights)
for right, left in [(1199, 1094), (1072, 984), (963, 891), (872, 812), (797, 749), (738, 700), (692, 663)]:
    window = [(left, 352 - (left - 620) * .23), (right, 352 - (right - 620) * .23),
              (right, 379 + (right - 620) * .027), (left, 379 + (left - 620) * .027)]
    light_draw.polygon(window, fill=(248, 136, 61, 143))
    light_draw.polygon([(left-13, 380), (right, 410), (min(1200, right+100), 610), (left+19, 570)], fill=(236, 128, 59, 34))
    draw.polygon(window, fill=(160, 93, 53))
    draw.line(window + [window[0]], fill=(34, 31, 28), width=5)
    mid = (left + right) // 2
    draw.line((mid, window[0][1], mid, window[2][1]), fill=(60, 45, 33), width=4)
    draw.rectangle((left + 6, window[3][1] - 14, right - 7, window[2][1] - 7), fill=(92, 60, 44))
    for _ in range(14):
        x = rng.randint(left, right)
        y = rng.randint(439, 608)
        draw.line((x, y, min(1199, x + rng.randint(3, 33)), y), fill=(rng.randint(65, 99), 56, 46), width=1)

for x, top, bottom, width in [(152, 96, 565, 18), (366, 190, 477, 13), (497, 244, 426, 9), (569, 278, 394, 5)]:
    draw.rectangle((x, top, x + width, bottom), fill=(24, 28, 29))
    draw.line((x, top, x, bottom), fill=(59, 66, 65), width=2)
    draw.ellipse((x - 18, top, x + 45, top + 5), fill=(134, 147, 140))
    light_draw.ellipse((x - 36, top - 15, x + 66, top + 25), fill=(163, 197, 178, 72))

scene = Image.alpha_composite(scene.convert("RGBA"), lights.filter(ImageFilter.GaussianBlur(42))).convert("RGB")
draw = ImageDraw.Draw(scene)
draw.ellipse((766, 472, 924, 501), fill=(28, 29, 28))
draw.polygon([(818, 417), (835, 417), (837, 474), (825, 484), (813, 481)], fill=(25, 25, 26))
draw.polygon([(846, 415), (861, 412), (876, 471), (870, 479), (854, 476)], fill=(32, 28, 27))
draw.polygon([(829, 343), (854, 344), (870, 375), (877, 425), (807, 430), (812, 369)], fill=(99, 45, 36))
draw.polygon([(845, 348), (858, 347), (866, 376), (873, 423), (854, 419)], fill=(131, 63, 46))
draw.polygon([(818, 357), (828, 365), (815, 408), (805, 406)], fill=(74, 39, 33))
draw.ellipse((827, 313, 852, 347), fill=(69, 49, 39))
draw.ellipse((826, 310, 853, 333), fill=(29, 26, 25))
draw.line((852, 331, 851, 343), fill=(154, 96, 64), width=2)
draw.rounded_rectangle((779, 412, 809, 454), radius=3, fill=(71, 47, 38), outline=(117, 76, 52), width=2)
draw.arc((787, 406, 802, 419), start=180, end=360, fill=(143, 99, 67), width=2)

grain = ImageDraw.Draw(scene, "RGB")
for _ in range(2100):
    x, y = rng.randrange(w), rng.randrange(h)
    r, g, b = scene.getpixel((x, y))
    value = rng.randrange(6, 28)
    length = rng.randrange(2, 9)
    grain.line((x, y, x-2, y+length), fill=tuple(min(255, channel + value) for channel in (r, g, b)), width=1)
scene.save(PUBLIC / "last-train.webp", quality=87)
cover = scene.copy()
for x in range(w):
    opacity = max(.1, .89 - x / 1000)
    strip = cover.crop((x, 0, x+1, h))
    strip = Image.blend(strip, Image.new("RGB", (1, h), (9, 9, 10)), opacity)
    cover.paste(strip, (x, 0))
art = ImageDraw.Draw(cover)
def font(size):
    return ImageFont.truetype("Arial.ttf", size) if Path("Arial.ttf").exists() else ImageFont.load_default(size=size)

art.rectangle((70, 64, 1130, 566), outline=(131, 132, 128), width=1)
art.ellipse((100, 103, 112, 115), fill=(217, 56, 30))
art.text((126, 96), "VIDEOPROMPTMAKER  /  DIRECTOR STUDIO", font=font(21), fill=(233, 231, 227))
art.text((100, 186), "One idea.", font=font(91), fill=(252, 251, 246))
art.text((100, 286), "Shot by shot.", font=font(91), fill=(252, 251, 246))
art.text((104, 456), "Storyboard, video prompts, and first frames", font=font(25), fill=(236, 232, 224))
art.text((104, 505), "videopromptmaker.com", font=font(20), fill=(201, 197, 188))
cover.save(PUBLIC / "og-cover.png", optimize=True)
favicon = Image.new("RGB", (64, 64), (12, 12, 12))
mark = ImageDraw.Draw(favicon)
mark.rounded_rectangle((8, 8, 55, 55), radius=8, fill=(217, 56, 30))
mark.line([(19, 31), (45, 31), (45, 46), (19, 46), (19, 28), (44, 19)], fill="white", width=3)
mark.line((26, 24, 29, 31), fill="white", width=3)
mark.line((37, 21, 40, 31), fill="white", width=3)
favicon.save(PUBLIC / "favicon.png")
