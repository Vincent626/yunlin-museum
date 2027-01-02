import json
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BOLD, REGULAR = 'C:/Windows/Fonts/msjhbd.ttc', 'C:/Windows/Fonts/msjh.ttc'


def font(size, bold=True):
    return ImageFont.truetype(BOLD if bold else REGULAR, size)


def fit(d, text, size, width, bold=True):
    while d.textlength(text, font=font(size, bold)) > width:
        size -= 2
    return font(size, bold)


for t in json.loads(sys.stdin.buffer.read().decode('utf-8')):
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=tuple(round(a + (b - a) * k) for a, b in zip((8, 90, 83), (4, 52, 49))))
    d.ellipse([50, 80, 490, 520], fill='#F5F7F6')
    d.ellipse([62, 92, 478, 508], fill=t['color'])
    d.ellipse([92, 122, 448, 478], fill='#F5F7F6')
    nut = Image.open(f"public/nuts/{t['nut']}.png").convert('RGBA').resize((400, 400), Image.LANCZOS)
    im.paste(nut, (70, 100), nut)
    x, right = 550, W - 60
    f = font(30)
    w = d.textlength(t['realm'], font=f)
    d.rounded_rectangle([x, 96, x + w + 40, 150], 12, fill='#F5F7F6')
    d.rectangle([x, 108, x + 8, 138], fill=t['color'])
    d.text((x + 22, 123), t['realm'], font=f, fill='#16201F', anchor='lm')
    d.text((x - 4, 236), t['name'], font=font(120), fill='white', anchor='lm')
    d.text((x, 342), t['trail'], font=fit(d, t['trail'], 52, right - x), fill='#FFD98A', anchor='lm')
    d.text((x, 412), t['route'], font=fit(d, t['route'], 32, right - x, False), fill='#E3F0EC', anchor='lm')
    d.text((x, 492), '六境雲林・免下載打開就能逛', font=font(32), fill='white', anchor='lm')
    d.text((x, 542), 'yunlin-museum.pages.dev', font=font(26, False), fill='#BFD9D2', anchor='lm')
    d.rectangle([0, H - 16, W, H], fill=t['color'])
    im.save(f"public/og/{t['id']}.jpg", quality=86, optimize=True, progressive=True)
