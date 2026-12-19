#!/usr/bin/env python3
"""Make the textured boards' images (public/assets/boards/): Marble, Wood and Linen.

The images are drawn from noise, not photographs, so they belong to the
project. Run again to change them:

    python3 scripts/make-board-textures.py

The board cuts each image into several squares (see "texture" in
src/composables/boardColors.js), so neighbouring squares of one color don't
look the same. Each run prints the image's average color: use it as the
scheme's "light" or "dark", which colors the frame and the previews.
"""

import os
import numpy as np
from PIL import Image

SIZE = 768
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "boards")


def noise(rng, cells_x, cells_y=None):
    """Smooth noise: a small random grid, scaled up with bicubic filtering.
    Fewer cells across than down gives streaks running down (wood grain)."""
    cells_y = cells_y or cells_x
    grid = rng.random((cells_y, cells_x)).astype(np.float32)
    img = Image.fromarray(grid, mode="F").resize((SIZE, SIZE), Image.BICUBIC)
    return np.asarray(img, dtype=np.float32)


def fractal(rng, start=4, octaves=6, stretch=1):
    """Several layers of noise, each finer and fainter."""
    total = np.zeros((SIZE, SIZE), np.float32)
    amp, weight, cells = 1.0, 0.0, start
    for _ in range(octaves):
        total += amp * noise(rng, cells, max(2, cells // stretch))
        weight += amp
        amp *= 0.5
        cells *= 2
    return total / weight


def lines(rng, angle, freq, wobble, sharpness, start=3):
    """Thin wandering lines: a sine pattern pushed about by noise.
    1 on a line, falling off fast either side."""
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) / SIZE
    along = x * np.cos(angle) + y * np.sin(angle)
    turb = fractal(rng, start=start, octaves=5)
    v = np.abs(np.sin((along * freq + turb * wobble) * np.pi))
    return (1.0 - v) ** sharpness


def mix(base, color, amount):
    amount = np.clip(amount, 0, 1)[..., None]
    return base * (1 - amount) + np.array(color, np.float32) * amount


def base(color):
    img = np.empty((SIZE, SIZE, 3), np.float32)
    img[:] = color
    return img


# ---- marble ---------------------------------------------------------------

def light_marble(rng):
    clouds = fractal(rng)
    grain = fractal(rng, start=48, octaves=3)
    img = base((236, 231, 220))                                     # cream
    img = mix(img, (212, 205, 192), (clouds - 0.45) * 2.2 * 0.8)
    img = mix(img, (247, 245, 239), (0.5 - clouds) * 2.0 * 0.7)
    img = mix(img, (200, 194, 182), (grain - 0.55) * 3.0 * 0.5)     # fine mottling
    img = mix(img, (168, 164, 158), lines(rng, 0.8, 2.0, 1.6, 14) * 0.40)
    img = mix(img, (190, 186, 180), lines(rng, 2.2, 3.0, 2.0, 26) * 0.25)
    return img


def dark_marble(rng):
    clouds = fractal(rng)
    patches = fractal(rng, start=8, octaves=6)
    grain = fractal(rng, start=48, octaves=3)
    img = base((142, 153, 172))                                     # blue-grey
    img = mix(img, (108, 119, 140), (clouds - 0.47) * 2.5 * 0.9)
    img = mix(img, (174, 183, 199), (0.45 - clouds) * 2.5 * 0.7)
    img = mix(img, (78, 84, 100), (patches - 0.58) * 3.5 * 0.8)     # dark grey clouds
    img = mix(img, (96, 104, 124), (grain - 0.55) * 3.0 * 0.6)      # fine mottling
    img = mix(img, (228, 233, 240), lines(rng, 0.9, 1.8, 1.5, 22) * 0.65)   # white veins
    img = mix(img, (198, 206, 220), lines(rng, 2.4, 2.6, 1.8, 34) * 0.40)
    return img


# ---- wood (grain runs down the square) ------------------------------------

def wood(rng, color, late, light_streak, figure_color, rings, figure):
    streaks = fractal(rng, start=24, octaves=5, stretch=12)        # long fibres
    broad = fractal(rng, start=4, octaves=4, stretch=4)
    img = base(color)
    img = mix(img, late, (streaks - 0.5) * 2.4 * 0.6)
    img = mix(img, light_streak, (0.5 - streaks) * 2.4 * 0.45)
    img = mix(img, late, (broad - 0.5) * 2.0 * 0.4)
    img = mix(img, late, lines(rng, 0.04, rings, 2.6, 4, start=2) * 0.22)   # growth rings
    img = mix(img, figure_color, figure * 0.14)
    return img


def figure_waves(rng, freq):
    """The wavy cross-ripple of curly maple: faint bands across the grain."""
    return lines(rng, np.pi / 2 + 0.05, freq, 1.4, 2, start=5) * fractal(rng, start=3, octaves=3)


def light_wood(rng):          # maple
    return wood(rng, (226, 204, 160), (204, 176, 128), (240, 224, 188),
                (214, 190, 146), 9, figure_waves(rng, 22))


def dark_wood(rng):           # cherry
    return wood(rng, (158, 108, 92), (126, 84, 70), (180, 130, 112),
                (144, 96, 82), 7, figure_waves(rng, 6) * 0.3)


# ---- linen (Henry's father's old board: cream printed on navy book cloth) ----

def weave(rng, pitch):
    """The threads of a plain weave: rows across and columns down, each thread
    a little thicker or thinner than the next (slubs). -0.5..0.5 around 0."""
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    rows = np.sin(y / pitch * np.pi) ** 2                          # weft
    cols = np.sin(x / (pitch * 0.85) * np.pi) ** 2                 # warp, finer
    thick_rows = noise(rng, 6, SIZE // int(pitch))                 # each row its own
    thick_cols = noise(rng, SIZE // int(pitch * 0.85), 6)
    return (rows * (0.6 + thick_rows) * 0.6 + cols * (0.6 + thick_cols) * 0.4) - 0.55


def dashes(rng, pitch, density):
    """Tiny dots where the weave's threads cross and the ink missed, so the
    cloth shows through, in dotted lines along the weft: some threads carry
    many, others few, as on a real print. 0..1."""
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    in_gap = np.cos(y / pitch * np.pi) ** 10                       # between weft threads
    crossing = np.cos(x / (pitch * 0.85) * np.pi) ** 2             # where a warp thread dips
    rows = SIZE // int(pitch)
    row_strength = noise(rng, 4, rows)                             # this thread's share
    bits = noise(rng, SIZE // 2, rows)
    level = 1 - density - (row_strength - 0.5) * 0.7
    return np.clip(in_gap * crossing * np.clip((bits - level) * 8, 0, 1) * 1.6, 0, 1)


def light_linen(rng):
    img = base((242, 231, 210))                                     # cream
    img = mix(img, (228, 218, 196), (fractal(rng, start=4, octaves=4) - 0.4) * 1.2)   # uneven print
    img = mix(img, (218, 208, 186), weave(rng, 4.0) * 0.7)
    img = mix(img, (248, 243, 229), -weave(rng, 4.0) * 0.5)
    img = mix(img, (52, 66, 92), dashes(rng, 4.0, 0.32) * 0.95)    # navy showing through
    return img


def dark_linen(rng):
    # a lighter navy than the old board's, so black pieces stand out on it
    img = base((84, 108, 146))                                      # navy
    img = mix(img, (70, 92, 128), (fractal(rng, start=4, octaves=4) - 0.4) * 1.0)
    img = mix(img, (102, 126, 164), weave(rng, 3.6) * 0.9)          # lit threads
    img = mix(img, (62, 82, 116), -weave(rng, 3.6) * 0.8)           # shadowed threads
    img = mix(img, (120, 142, 176), dashes(rng, 3.6, 0.04) * 0.3)   # a few loose fibres
    return img


def save(img, name):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    img = np.clip(img, 0, 255).astype(np.uint8)
    Image.fromarray(img).save(path, quality=82)
    average = img.reshape(-1, 3).mean(axis=0)
    print(f"{name}: {os.path.getsize(path) // 1024} KB, average #{''.join(f'{int(c):02x}' for c in average)}")


if __name__ == "__main__":
    rng = np.random.default_rng(1797)
    save(light_marble(rng), "marble-light.jpg")
    save(dark_marble(rng), "marble-dark.jpg")
    save(light_wood(rng), "wood-light.jpg")
    save(dark_wood(rng), "wood-dark.jpg")
    save(light_linen(rng), "linen-light.jpg")
    save(dark_linen(rng), "linen-dark.jpg")
