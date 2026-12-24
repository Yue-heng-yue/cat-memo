# -*- coding: utf-8 -*-
"""
手动构建 Windows 免安装绿色版（绕开 electron-builder 的 GitHub 下载）。
做法：复制 Electron 运行时 -> 在 resources/app 放入源码 -> 重命名 exe -> 压缩 zip。
"""
import os
import shutil
import zipfile

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ELECTRON_DIST = os.path.join(BASE, 'node_modules', 'electron', 'dist')
OUT = os.path.join(BASE, 'dist')
APPDIR_NAME = '黑猫备忘录-win-x64'
STAGE = os.path.join(OUT, APPDIR_NAME)
ZIP_PATH = os.path.join(OUT, '黑猫备忘录-免安装版-win-x64.zip')

# 需要放进 app 的源码文件/目录
COPY_FILES = [
    'main.js', 'preload.js', 'store.js', 'scheduler.js', 'package.json'
]
COPY_DIRS = ['renderer']

# 素材（webp + tray）
ASSET_FILES = [
    'pet_sit.webp', 'pet_lie.webp', 'pet_fish.webp', 'pet_book.webp',
    'alert_face.webp', 'tray.png'
]

# 给 app 用的精简 package.json（去掉 build 配置和 devDependencies）
APP_PKG = '''{
  "name": "cat-memo",
  "version": "1.0.0",
  "description": "黑猫备忘录",
  "main": "main.js",
  "author": "w",
  "license": "MIT"
}
'''


def main():
    if os.path.exists(STAGE):
        shutil.rmtree(STAGE)
    os.makedirs(STAGE, exist_ok=True)

    # 1. 复制 Electron 运行时
    for item in os.listdir(ELECTRON_DIST):
        src = os.path.join(ELECTRON_DIST, item)
        dst = os.path.join(STAGE, item)
        if os.path.isdir(src):
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)

    # 2. 重命名主 exe
    old_exe = os.path.join(STAGE, 'electron.exe')
    new_exe = os.path.join(STAGE, '黑猫备忘录.exe')
    if os.path.exists(old_exe):
        os.rename(old_exe, new_exe)

    # 3. 建立 app 目录
    app_dir = os.path.join(STAGE, 'resources', 'app')
    os.makedirs(app_dir, exist_ok=True)
    for f in COPY_FILES:
        shutil.copy2(os.path.join(BASE, f), os.path.join(app_dir, f))
    for d in COPY_DIRS:
        shutil.copytree(os.path.join(BASE, d), os.path.join(app_dir, d), dirs_exist_ok=True)

    # 写精简 package.json
    with open(os.path.join(app_dir, 'package.json'), 'w', encoding='utf-8') as fp:
        fp.write(APP_PKG)

    # 4. 复制素材
    assets_dst = os.path.join(app_dir, 'assets')
    os.makedirs(assets_dst, exist_ok=True)
    for a in ASSET_FILES:
        shutil.copy2(os.path.join(BASE, 'assets', a), os.path.join(assets_dst, a))

    # 5. 压缩 zip
    if os.path.exists(ZIP_PATH):
        os.remove(ZIP_PATH)
    with zipfile.ZipFile(ZIP_PATH, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        root_len = len(os.path.dirname(STAGE)) + 1
        for root, dirs, files in os.walk(STAGE):
            for f in files:
                full = os.path.join(root, f)
                arc = full[root_len:]
                zf.write(full, arc)

    print('exe:', new_exe)
    print('zip:', ZIP_PATH, os.path.getsize(ZIP_PATH), 'bytes')


if __name__ == '__main__':
    main()
