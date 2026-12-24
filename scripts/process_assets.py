# -*- coding: utf-8 -*-
"""
资源处理脚本：
1. 将「小猫常态.png」的纯白背景抠成透明 -> pet.png
2. 由小猫图生成 Windows 安装包图标 -> build/icon.ico
   使用从边缘洪水填充的方式去除白底，保留猫身上的白色高光（眼睛反光等）。
"""
import os
from collections import deque
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(BASE, 'assets')
BUILD = os.path.join(BASE, 'build')
os.makedirs(BUILD, exist_ok=True)

SRC = os.path.join(ASSETS, '小猫常态.png')
OUT_PET = os.path.join(ASSETS, 'pet.png')
OUT_ICO = os.path.join(BUILD, 'icon.ico')


def is_white(px, thresh=245):
    r, g, b = px[0], px[1], px[2]
    return r >= thresh and g >= thresh and b >= thresh


def remove_white_bg(img):
    img = img.convert('RGBA')
    w, h = img.size
    pixels = img.load()
    visited = [[False] * h for _ in range(w)]
    q = deque()

    # 从四条边缘入队白色像素
    for x in range(w):
        for y in (0, h - 1):
            if is_white(pixels[x, y]):
                q.append((x, y)); visited[x][y] = True
    for y in range(h):
        for x in (0, w - 1):
            if is_white(pixels[x, y]):
                q.append((x, y)); visited[x][y] = True

    # 洪水填充：把与边缘连通的白色区域标记为透明
    while q:
        x, y = q.popleft()
        r, g, b, a = pixels[x, y]
        # 边缘做柔化：完全白的设 0，接近白的按比例，保留一点过渡
        if r >= 250 and g >= 250 and b >= 250:
            pixels[x, y] = (r, g, b, 0)
        else:
            alpha = int(max(0, min(255, (255 - min(r, g, b)) * 12)))
            pixels[x, y] = (r, g, b, alpha)
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny] and is_white(pixels[nx, ny]):
                visited[nx][ny] = True
                q.append((nx, ny))
    return img


def main():
    src = Image.open(SRC)
    print('source size:', src.size, src.mode)
    pet = remove_white_bg(src)
    # 裁掉全透明边框
    bbox = pet.getbbox()
    if bbox:
        pet = pet.crop(bbox)
    pet.save(OUT_PET)
    print('saved pet.png:', pet.size)

    # 生成 ico：用裁剪后的猫，居中放到方形画布
    size = max(pet.size)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canvas.paste(pet, ((size - pet.size[0]) // 2, (size - pet.size[1]) // 2))
    ico_sizes = [(256,256),(128,128),(64,64),(48,48),(32,32),(16,16)]
    canvas.save(OUT_ICO, sizes=ico_sizes)
    print('saved icon.ico')


if __name__ == '__main__':
    main()
