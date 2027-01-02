"""Site icons from the official peanut captain: python scripts/icons.py
Small sizes crop to the face so the glasses stay readable; large sizes show the whole figure.
"""
from PIL import Image, ImageDraw

GREEN, CREAM, ORANGE = (8, 90, 83, 255), (255, 244, 228, 255), (231, 154, 46, 255)
NUT = Image.open('public/nuts/peanut.png').convert('RGBA')
BIG = 1536


def circle(d, r, fill):
    c = BIG / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=fill)


def paste_nut(im, box, size, centre, clip_r):
    nut = NUT.crop(box)
    nut = nut.resize((size, round(size * nut.height / nut.width)), Image.LANCZOS)
    layer = Image.new('RGBA', im.size)
    layer.paste(nut, (round(centre[0] - nut.width / 2), round(centre[1] - nut.height / 2)))
    mask = Image.new('L', im.size)
    circle(ImageDraw.Draw(mask), clip_r, 255)
    im.paste(layer, (0, 0), Image.composite(layer.getchannel('A'), Image.new('L', im.size), mask))


def head():
    im = Image.new('RGBA', (BIG, BIG))
    d = ImageDraw.Draw(im)
    circle(d, 768, GREEN)
    circle(d, 690, CREAM)
    paste_nut(im, (96, 20, 400, 360), 1400, (790, 898), 690)
    return im


def full(scale, rounded):
    im = Image.new('RGBA', (BIG, BIG), (0, 0, 0, 0) if rounded else GREEN)
    d = ImageDraw.Draw(im)
    if rounded:
        d.rounded_rectangle([0, 0, BIG - 1, BIG - 1], 330, fill=GREEN)
    r = 645 * scale
    circle(d, r, ORANGE)
    circle(d, r - 22, CREAM)
    paste_nut(im, (40, 14, 472, 498), round(1030 * scale), (768 + 6, 768), BIG)
    return im


def save(im, size, name, opaque=False):
    out = im.resize((size, size), Image.LANCZOS)
    (out.convert('RGB') if opaque else out).save(f'public/{name}', optimize=True)


if __name__ == '__main__':
    small = head()
    for s in (16, 32, 48, 96):
        save(small, s, f'favicon-{s}x{s}.png')
    frames = [small.resize((s, s), Image.LANCZOS) for s in (48, 32, 16)]
    frames[0].save('public/favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=frames[1:])
    for s in (192, 512):
        save(full(1, True), s, f'icon-{s}.png')
    save(full(1, False), 180, 'apple-touch-icon.png', True)
    # Launchers may crop a maskable icon to its central 80%.
    save(full(.88, False), 512, 'icon-512-maskable.png', True)
