# -*- coding: utf-8 -*-
"""把候选2目录下的白底萌猫抠成透明底，统一缩放到合适尺寸。"""
import os
from collections import deque
from PIL import Image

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


def is_white(px, t=244):
    return px[0] >= t and px[1] >= t and px[2] >= t


def remove_white_bg(img):
    img = img.convert('RGBA')
    w, h = img.size
    px = img.load()
    seen = [[False] * h for _ in range(w)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_white(px[x, y]):
                q.append((x, y)); seen[x][y] = True
    for y in range(h):
        for x in (0, w - 1):
            if is_white(px[x, y]):
                q.append((x, y)); seen[x][y] = True
    while q:
        x, y = q.popleft()
        r, g, b, a = px[x, y]
        # 边缘羽化：纯白全透明，近白按比例
        alpha = 0 if (r >= 250 and g >= 250 and b >= 250) else int(max(0, min(255, (255 - min(r, g, b)) * 14)))
        px[x, y] = (r, g, b, alpha)
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[nx][ny] and is_white(px[nx, ny]):
                seen[nx][ny] = True
                q.append((nx, ny))
    return img


for src, dst in FILES.items():
    im = Image.open(os.path.join(SRC, src))
    im = remove_white_bg(im)
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    im.thumbnail((520, 520), Image.LANCZOS)
    outp = os.path.join(OUT, dst)
    im.save(outp)
    print(f'{src} -> {dst}: {im.size}')
