/**
 * 黑猫桌宠备忘录 - Electron 主进程
 * 负责：桌宠窗口、管理窗口、大脸全屏提醒、系统托盘、IPC、提醒调度
 */
const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const store = require('./store');
const scheduler = require('./scheduler');

const ROOT = __dirname;
const ASSETS = path.join(ROOT, 'assets');

let petWin = null;
let managerWin = null;
let alertWin = null;
let tray = null;
let snoozeTimers = {};
let alertQueue = [];
let currentAlert = null;

const isDev = !app.isPackaged;

function asset(name) {
  return path.join(ASSETS, name).replace(/\\/g, '/');
}

/* ---------------- 桌宠窗口 ---------------- */
function createPetWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  petWin = new BrowserWindow({
    width: 210,
    height: 230,
    x: width - 250,
    y: height - 260,
    frame: false,
    resizable: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  petWin.setAlwaysOnTop(true, 'screen-saver');
  petWin.loadFile(path.join(ROOT, 'renderer', 'pet.html'));

  petWin.on('closed', () => { petWin = null; });
}

/* ---------------- 管理窗口 ---------------- */
function createManagerWindow() {
  if (managerWin && !managerWin.isDestroyed()) {
    managerWin.focus();
    return;
  }
  managerWin = new BrowserWindow({
    width: 920,
    height: 680,
    minWidth: 760,
    minHeight: 560,
    title: '黑猫备忘录 · 行程管理',
    frame: false,
    backgroundColor: '#1a1520',
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  managerWin.loadFile(path.join(ROOT, 'renderer', 'manager.html'));
  managerWin.on('closed', () => { managerWin = null; });
}

/* ---------------- 大脸全屏提醒 ---------------- */
function createAlertWindow() {
  if (alertWin && !alertWin.isDestroyed()) return alertWin;
  const display = screen.getPrimaryDisplay();
  const { x, y, width, height } = display.bounds;
  alertWin = new BrowserWindow({
    x, y, width, height,
    frame: false,
    fullscreen: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    backgroundColor: '#000000',
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  alertWin.setAlwaysOnTop(true, 'screen-saver');
  alertWin.loadFile(path.join(ROOT, 'renderer', 'alert.html'));
  alertWin.on('closed', () => { alertWin = null; currentAlert = null; });
  return alertWin;
}

function showBigFace(payload) {
  alertQueue.push(payload);
  if (!currentAlert) nextAlert();
}

function nextAlert() {
  if (alertQueue.length === 0) {
    currentAlert = null;
    if (alertWin && !alertWin.isDestroyed()) alertWin.close();
    return;
  }
  currentAlert = alertQueue.shift();
  const win = createAlertWindow();
  const send = () => win.webContents.send('alert:show', currentAlert);
  if (win.webContents.isLoading()) win.webContents.once('did-finish-load', send);
  else send();
}

/* ---------------- 托盘 ---------------- */
function createTray() {
  let iconPath = path.join(ASSETS, 'tray.png');
  let img = nativeImage.createFromPath(iconPath);
  // 托盘图标尺寸处理
  if (!img.isEmpty()) img = img.resize({ width: 16, height: 16 });
  const trayIcon = img.isEmpty() ? nativeImage.createEmpty() : img;
  tray = new Tray(trayIcon);
  tray.setToolTip('黑猫备忘录 · 点击管理行程');
  const menu = Menu.buildFromTemplate([
    { label: '📋 管理行程', click: () => createManagerWindow() },
    { label: '🐱 显示/隐藏桌宠', click: () => {
        if (!petWin) createPetWindow();
        else if (petWin.isVisible()) petWin.hide(); else petWin.show();
      } },
    { type: 'separator' },
    { label: '❌ 退出', click: () => { app.isQuitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => createManagerWindow());
}

/* ---------------- 普通系统提醒 ---------------- */
function sendReminder(payload) {
  // 通知所有窗口，桌宠会显示气泡
  if (petWin && !petWin.isDestroyed()) {
    petWin.webContents.send('pet:reminder', payload);
  }
  if (managerWin && !managerWin.isDestroyed()) {
    managerWin.webContents.send('reminder', payload);
  }
}

/* ---------------- IPC ---------------- */
function registerIPC() {
  ipcMain.handle('store:getTodos', () => store.getTodos());
  ipcMain.handle('store:setTodos', (_, todos) => {
    const result = store.setTodos(todos);
    broadcastTodos();
    return result;
  });

  // 桌宠形象切换
  ipcMain.handle('store:getPet', () => store.getPet());
  ipcMain.handle('store:setPet', (_, pet) => {
    store.setPet(pet);
    if (petWin && !petWin.isDestroyed()) petWin.webContents.send('pet:changed', pet);
    return pet;
  });

  ipcMain.on('window:openManager', () => createManagerWindow());
  ipcMain.on('window:closeManager', () => {
    if (managerWin && !managerWin.isDestroyed()) managerWin.close();
  });
  ipcMain.on('window:minimizeManager', () => {
    if (managerWin && !managerWin.isDestroyed()) managerWin.minimize();
  });
  ipcMain.on('app:quit', () => { app.isQuitting = true; app.quit(); });

  // 桌宠拖动
  ipcMain.on('pet:drag', (event, { dx, dy }) => {
    if (!petWin) return;
    const [x, y] = petWin.getPosition();
    petWin.setPosition(x + dx, y + dy);
  });

  // 大脸提醒操作
  ipcMain.on('alert:dismiss', () => {
    if (currentAlert) {
      // 将当前行程标记为已完成不再提醒？仅关闭提示
      currentAlert = null;
    }
    nextAlert();
  });
  ipcMain.on('alert:snooze', (_, minutes) => {
    const alert = currentAlert;
    if (alert && alert.todo && alert.todo.id) {
      // 记录延后提醒：重置 fired 状态并稍后重新扫描
      const todos = store.getTodos();
      const t = todos.find(x => x.id === alert.todo.id);
      if (t) {
        // 设置稍后提醒时间戳，调度器到点会重新触发大脸提醒。
        // 不修改 dueAt，保证真实截止时间不变。
        t.snoozeUntil = Date.now() + minutes * 60 * 1000;
        if (t.fired) delete t.fired.bigface;
        store.setTodos(todos);
        broadcastTodos();
      }
    }
    currentAlert = null;
    nextAlert();
  });
}

function broadcastTodos() {
  if (managerWin && !managerWin.isDestroyed()) {
    managerWin.webContents.send('todos:changed', store.getTodos());
  }
  if (petWin && !petWin.isDestroyed()) {
    petWin.webContents.send('todos:changed', store.getTodos());
  }
}

/* ---------------- 生命周期 ---------------- */
app.whenReady().then(() => {
  registerIPC();
  createPetWindow();
  createTray();

  scheduler.start((type, payload) => {
    if (type === 'reminder') sendReminder(payload);
    else if (type === 'bigface') showBigFace(payload);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createPetWindow();
  });
});

app.on('window-all-closed', (e) => {
  // 桌宠应用：关闭窗口不退出，保持托盘运行
  if (process.platform !== 'darwin') {
    // 不退出，保留后台
  }
});

app.on('before-quit', () => { app.isQuitting = true; });
