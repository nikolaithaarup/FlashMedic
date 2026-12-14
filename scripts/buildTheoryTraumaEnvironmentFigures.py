#!/usr/bin/env python3
"""Original FlashMedic teaching schematics, CC BY 4.0, 2026-12-14.

Run with Python 3 and Pillow 13.0.0. DejaVu Sans is required locally; no network,
patient data, publisher artwork or generated anatomical image is used. Geometry
and labels are original. Rebuilds print dimensions, bytes and SHA-256 for review.
See docs/THEORY_TRAUMA_ENVIRONMENT_ILLUSTRATIONS.md for clinical limitations.
"""

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "theory"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
SIZE = (1000, 600)
BG = "#F5F8FC"
INK = "#172A43"
TEAL = "#147C83"
PALE = "#DDF1F0"
BLUE = "#DDEAF9"
RED = "#AB3F51"
AMBER = "#FFE8BA"
LINE = "#5C718B"
integrity = {}


def font(size=54, bold=False):
    filename = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(str(FONTS / filename), size)


def canvas():
    image = Image.new("RGB", SIZE, BG)
    return image, ImageDraw.Draw(image)


def label(draw, xy, text, size=54, bold=False, fill=INK):
    draw.text(xy, text, font=font(size, bold), fill=fill, anchor="mm", align="center")


def box(draw, bounds, fill=PALE):
    draw.rounded_rectangle(bounds, radius=26, fill=fill, outline=INK, width=4)


def arrow(draw, start, end):
    """Directional line and solid arrowhead, independent of colour."""
    from math import atan2, cos, sin
    angle = atan2(end[1] - start[1], end[0] - start[0])
    draw.line([start, end], fill=LINE, width=10)
    points = [end]
    for offset in (-0.55, 0.55):
        points.append((end[0] - 25 * cos(angle + offset), end[1] - 25 * sin(angle + offset)))
    draw.polygon(points, fill=LINE)


def save(image, identifier):
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / (identifier + ".png")
    image.save(path, format="PNG", optimize=True)
    data = path.read_bytes()
    integrity[identifier] = {"sha256": hashlib.sha256(data).hexdigest(), "width": SIZE[0], "height": SIZE[1], "bytes": len(data)}


# The heights are exactly 1:4:9. This is energy at fixed mass, not injury risk.
im, d = canvas()
label(d, (500, 48), "Bevægelsesenergi · samme masse", 48, True)
d.line([(100, 490), (910, 490)], fill=LINE, width=5)
for x, height, speed, energy in [(200, 38, "v", "1 ×"), (500, 152, "2v", "4 ×"), (800, 342, "3v", "9 ×")]:
    d.rectangle((x - 75, 490 - height, x + 75, 490), fill=TEAL)
    label(d, (x, 490 - height - 38), energy, 58, True)
    label(d, (x, 540), speed, 58, True)
save(im, "trauma-energy-graph")


def sequence(identifier, entries):
    im, d = canvas()
    for index, (text, colour) in enumerate(entries):
        y = 30 + index * 190
        box(d, (95, y, 905, y + 145), colour)
        label(d, (500, y + 73), text, 62, True)
        if index < len(entries) - 1:
            arrow(d, (500, y + 152), (500, y + 180))
    save(im, identifier)


sequence("trauma-bleeding-flow", [("Blodvolumen ↓", AMBER), ("Fyldning ↓", BLUE), ("Slagvolumen ↓", PALE)])

# Two separate enlarged schematic compartments, not a bilateral chest slice.
# Normal pleural apposition is taught using the existing licensed normal figure.
im, d = canvas()
label(d, (270, 56), "Luft", 64, True)
label(d, (730, 56), "Blod", 64, True)
for left in (75, 535):
    d.ellipse((left, 110, left + 390, 510), fill=BLUE if left == 75 else BG, outline=INK, width=6)
# The fluid fill is clipped to the right compartment; the level is illustrative.
mask = Image.new("L", SIZE, 0)
md = ImageDraw.Draw(mask)
md.ellipse((535, 110, 925, 510), fill=255)
md.rectangle((0, 0, 1000, 355), fill=0)
im.paste(RED, (0, 0, 1000, 600), mask)
d = ImageDraw.Draw(im)
d.ellipse((535, 110, 925, 510), outline=INK, width=6)
d.ellipse((235, 155, 425, 460), fill=PALE, outline=TEAL, width=6)
d.ellipse((600, 145, 865, 370), fill=PALE, outline=TEAL, width=6)
label(d, (330, 300), "Lunge", 46, True)
label(d, (732, 265), "Lunge", 50, True)
label(d, (500, 557), "I pleurarummet · to principskitser", 46)
save(im, "trauma-pleural-comparison")

# A balance analogy, not a calorimetry model. No quantitative patient prediction.
im, d = canvas()
box(d, (35, 70, 465, 280), AMBER)
label(d, (250, 140), "Produktion", 57, True)
label(d, (250, 215), "+ optag", 57, True)
box(d, (535, 70, 965, 280), BLUE)
label(d, (750, 175), "Afgivelse", 57, True)
d.line([(250, 285), (250, 335), (750, 335), (750, 285)], fill=LINE, width=9)
d.polygon([(500, 342), (440, 430), (560, 430)], fill=TEAL)
label(d, (500, 480), "Overskud → varmere", 54, True)
label(d, (500, 555), "Underskud → koldere", 54, True)
save(im, "environment-heat-balance")

sequence("environment-drowning-flow", [("Respiration ↓", BLUE), ("Blodets iltning ↓", PALE), ("Organers ilt ↓", AMBER)])

# Qualitative branches; kidney injury also involves perfusion and other factors.
im, d = canvas()
box(d, (90, 30, 910, 160), AMBER)
label(d, (500, 95), "Muskelcelleskade", 62, True)
arrow(d, (440, 170), (260, 265))
arrow(d, (560, 170), (740, 265))
box(d, (35, 280, 475, 540), BLUE)
box(d, (525, 280, 965, 540), PALE)
label(d, (255, 340), "Kalium", 64, True)
label(d, (745, 340), "Myoglobin", 60, True)
arrow(d, (255, 385), (255, 435))
arrow(d, (745, 385), (745, 435))
label(d, (255, 485), "Rytmerisiko", 52, True)
label(d, (745, 485), "Nyreskade", 52, True)
save(im, "environment-crush-flow")

print(json.dumps(integrity, ensure_ascii=False, indent=2))
