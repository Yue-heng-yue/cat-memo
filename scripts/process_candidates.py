# -*- coding: utf-8 -*-
"""把候选2目录下的白底萌猫抠成透明底，裁到猫的边界并居中放进正方形画布。

生成的原图有两类背景：纯白（萌猫坐）和带浅灰纸纹/渐变的近白（其余三张）。
因此用「暗度主体」定位猫，再用温和的白度映射去底，避免纸纹把裁剪边界撑满整图。
"""
import os
from PIL import Image, ImageChops

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, 'assets', '候选2')
OUT = os.path.join(BASE, 'assets')
os.makedirs(OUT, exist_ok=True)

FILES = {
    '萌猫坐.png': 'pet_sit.png',
    '萌猫趴.png': 'pet_lie.png',
    '萌猫抱鱼.png': 'pet_fish.png',
    '萌猫看书.png': 'pet_book.png',
}


def min_channel(img):
    r, g, b = img.convert('RGB').split()
    return ImageChops.darker(ImageChops.darker(r, g), b)


def remove_white_bg(img):
    """背景 >=245 全透明；深色猫与腮红、书页保留。"""
    img = img.convert('RGBA')
    mn = min_channel(img).load()
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            v = mn[x, y]
            alpha = 0 if v >= 245 else int(max(0, min(255, (245 - v) * 4)))
            px[x, y] = (r, g, b, 0 if alpha < 48 else alpha)
    return img


def crop_to_cat(img, size=520, padding=0.06):
    """按深色主体定位猫，裁边后居中放进正方形画布，四张造型显示尺寸一致。"""
    dark = min_channel(img).point(lambda v: 255 if v < 150 else 0)
    bbox = dark.getbbox()
    if bbox:
        w, h = img.size
        mx, my = int(w * 0.04), int(h * 0.04)
        bbox = (max(0, bbox[0] - mx), max(0, bbox[1] - my),
                min(w, bbox[2] + mx), min(h, bbox[3] + my))
        img = img.crop(bbox)
    img.thumbnail((size, size), Image.LANCZOS)
    inner = int(size * (1 - padding * 2))
    img.thumbnail((inner, inner), Image.LANCZOS)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canvas.paste(img, ((size - img.width) // 2, (size - img.height) // 2))
    return canvas


for src, dst in FILES.items():
    im = Image.open(os.path.join(SRC, src))
    im = crop_to_cat(remove_white_bg(im))
    outp = os.path.join(OUT, dst)
    im.save(outp)
    print(f'{src} -> {dst}: {im.size}')
