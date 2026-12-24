# 黑猫备忘录 · Cat Memo

**Cat Memo is a free, open-source desktop pet and task reminder app for Windows 10 and 11 (64-bit). A fluffy black cat with red eyes lives on your desktop, tracks your to-dos, and covers your screen with its big face when a deadline is near.**

**黑猫备忘录**是一款开源免费的 Windows 桌面宠物备忘录。一只黑毛红瞳的萌系小猫悬浮在桌面，帮你管理行程待办：截止前一天、前一小时自动提醒，临近截止时用大脸覆盖屏幕盯着你。支持 4 种造型自由切换、稍后提醒、数据本地保存。

[⬇️ 下载 Windows 免安装版](https://github.com/Yue-heng-yue/cat-memo/releases) · [▶ 在线交互演示](https://yue-heng-yue.github.io/cat-memo/demo.html) · [📖 使用指南](#如何使用) · [🐛 反馈问题](https://github.com/Yue-heng-yue/cat-memo/issues)

![黑猫备忘录桌宠形象，黑毛红瞳的萌系小猫](docs/pet.png)

## 如何让桌面小猫帮我记住行程？

1. 从 [Releases 页面](https://github.com/Yue-heng-yue/cat-memo/releases) 下载 [`CatMemo-1.0.0-win-x64-portable.zip`](https://github.com/Yue-heng-yue/cat-memo/releases/download/v1.0.0/CatMemo-1.0.0-win-x64-portable.zip)（约 108 MB），解压后双击 `黑猫备忘录.exe`。无需安装、无需管理员权限。也可打开[官方下载页](https://yue-heng-yue.github.io/cat-memo/)。
2. 单击桌面的小猫（或点击系统托盘图标）打开行程管理，点「新建行程」，填写标题、截止时间后保存。
3. 小猫会在截止前一天、前一小时弹气泡提醒；临近截止（10 分钟内）或已到期时，大脸会覆盖屏幕并显示行程和截止状态。点「我知道了」关闭，或「10 分钟后再提醒」延后。

![黑猫备忘录行程管理界面](docs/manager.png)

## 这只桌宠小猫能做什么？

### 四种萌系造型，自己挑

小猫有 4 种造型：**卖萌坐、趴睡、抱鱼、看书**。在行程管理窗口的「换个小猫造型」里点一下就能切换，选择会保存在本地，下次打开还是你选的样子。平时它小小一只悬浮在桌面，可以用鼠标拖拽移动，单击打开管理窗口。

| 卖萌坐 | 趴睡 | 抱鱼 | 看书 |
| --- | --- | --- | --- |
| ![卖萌坐](docs/pet_sit.webp) | ![趴睡](docs/pet_lie.webp) | ![抱鱼](docs/pet_fish.webp) | ![看书](docs/pet_book.webp) |

### 到点就用大脸提醒你

设置截止时间后，提醒分三级：截止 **前一天** 弹气泡、**前一小时** 再提醒一次、**临近截止（≤10 分钟）或已到期** 时，黑猫的大脸覆盖全屏，红瞳直视你，明确显示是哪条行程、截止状态和时间。可以「我知道了」关闭，也可以「10 分钟后再提醒」延后（不改原始截止时间）。

![黑猫备忘录大脸提醒](docs/alert.png)

### 行程管理：增删改查 + 本地保存

支持添加、编辑、删除、标记完成行程，可填写标题、备注、截止时间和自定义提前提醒分钟数（例如提前 30 分钟）。列表按紧急程度排序，实时显示剩余时间。「全部 / 进行中 / 已完成」筛选。所有数据保存在本地 `%APPDATA%\cat-memo\todos.json`，不联网、不上传。

## 快捷键与交互

| 操作 | 效果 |
| --- | --- |
| 单击桌宠小猫 | 打开行程管理窗口 |
| 按住拖拽小猫 | 移动桌宠位置 |
| 点击系统托盘图标 | 打开行程管理窗口 |
| 托盘右键菜单 | 管理行程 / 显示隐藏桌宠 / 退出 |
| 大脸提醒时按 `Esc` | 关闭提醒 |

## 常见问题（FAQ）

**黑猫备忘录需要联网吗？数据存在哪里？**
不需要联网。所有行程数据保存在 `%APPDATA%\cat-memo\todos.json`，完全本地。造型选择也保存在本地。

**提醒是怎么触发的？会不会错过？**
程序后台每 30 秒扫描一次行程。每种提醒（前一天、前一小时、临近/到期）对每条行程只触发一次。若程序未运行时已过提醒点，启动后会立即补上临近/到期提醒。

**可以自定义提醒时间吗？**
可以。新建/编辑行程时可填「自定义提前提醒（分钟）」，例如 30 表示提前 30 分钟再弹一次气泡提醒。

**大脸提醒会一直挡着屏幕吗？**
不会。点「我知道了」或按 `Esc` 即可关闭；点「10 分钟后再提醒」会在 10 分钟后重新弹出。原始截止时间不会被修改。

**支持 macOS 或 Linux 吗？**
目前只提供 Windows 10/11 x64 版本。macOS / Linux 可下载源码自行用 Electron 打包（需调整平台配置）。

**杀毒软件报毒怎么办？**
本项目使用 Electron 打包，未做代码签名，部分杀毒软件会误报。请选择「允许」或从源码自行构建。可对照 Release 的 SHA-256 校验值验证下载文件。

## 下载与校验

- 所有人可直接从 [Releases](https://github.com/Yue-heng-yue/cat-memo/releases) 或[官方下载页](https://yue-heng-yue.github.io/cat-memo/) 下载 Windows 免安装版 zip（`CatMemo-1.0.0-win-x64-portable.zip`，108.1 MB）。
- 解压后运行 `黑猫备忘录.exe` 即可，无需安装、无需管理员权限。
- 校验下载文件（PowerShell）：

```powershell
Get-FileHash .\CatMemo-1.0.0-win-x64-portable.zip -Algorithm SHA256
```

本地用 `build_portable.py` 构建时产物名为 `黑猫备忘录-免安装版-win-x64.zip`，内容与 Release 上的英文命名文件相同。

## 从源码构建

需要 Windows x64、Node.js 22+ 和 npm。首次构建需联网下载依赖。

```sh
git clone https://github.com/Yue-heng-yue/cat-memo.git
cd cat-memo
python assets/embed_assets.py   # 仓库为纯文本源码，先还原图片素材（需 Python + Pillow）
npm install                     # 国内可用 npm install --registry=https://registry.npmmirror.com
npm start
```

源码结构：
- `main.js` 主进程：窗口、托盘、IPC、提醒队列。
- `scheduler.js` 提醒调度：前一天 / 前一小时 / 临近到期三级提醒。
- `store.js` 本地 JSON 存储。
- `renderer/` 三个渲染窗口：桌宠、行程管理、大脸提醒。
- `scripts/build_portable.py` 手动构建免安装绿色版（生成 zip）。
- `assets/embed_assets.py` 内嵌所有图片 base64，克隆后还原素材用。

打包免安装版：

```sh
python scripts/build_portable.py   # 生成 dist/黑猫备忘录-免安装版-win-x64.zip
```

## 技术栈

Electron 32 · Node.js · HTML/CSS/JS · electron-builder（可选） · Pillow（素材处理）。无后端、无数据库、无账号系统，开箱即用。

## 许可证与致谢

本项目代码采用 [MIT License](LICENSE) 开源。小猫形象由 AI 生成（黑毛红瞳、日系简笔画萌系画风）。灵感来自各类桌面宠物与提醒工具。

[报告问题](https://github.com/Yue-heng-yue/cat-memo/issues) 时请附上 Windows 版本和复现步骤。
