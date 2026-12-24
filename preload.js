/**
 * 安全桥接层：向渲染进程暴露受控 API
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('catAPI', {
  // 数据存储
  getTodos: () => ipcRenderer.invoke('store:getTodos'),
  setTodos: (todos) => ipcRenderer.invoke('store:setTodos', todos),
  getPet: () => ipcRenderer.invoke('store:getPet'),
  setPet: (pet) => ipcRenderer.invoke('store:setPet', pet),

  // 窗口操作
  openManager: () => ipcRenderer.send('window:openManager'),
  closeManager: () => ipcRenderer.send('window:closeManager'),
  minimizeManager: () => ipcRenderer.send('window:minimizeManager'),
  quit: () => ipcRenderer.send('app:quit'),

  // 桌宠拖动
  dragPet: (dx, dy) => ipcRenderer.send('pet:drag', { dx, dy }),

  // 大脸提醒操作
  dismissAlert: () => ipcRenderer.send('alert:dismiss'),
  snoozeAlert: (minutes) => ipcRenderer.send('alert:snooze', minutes),

  // 监听事件
  onReminder: (cb) => ipcRenderer.on('pet:reminder', (_, payload) => cb(payload)),
  onAlertShow: (cb) => ipcRenderer.on('alert:show', (_, payload) => cb(payload)),
  onTodosChanged: (cb) => ipcRenderer.on('todos:changed', (_, todos) => cb(todos)),
  onPetChanged: (cb) => ipcRenderer.on('pet:changed', (_, pet) => cb(pet))
});
