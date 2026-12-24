/**
 * 本地数据存储：使用 userData 目录下的 JSON 文件保存行程。
 * 纯 Node 实现，无第三方依赖。
 */
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

let dataPath = null;
let cache = null;

function getPath() {
  if (!dataPath) {
    const dir = app.getPath('userData');
    dataPath = path.join(dir, 'todos.json');
  }
  return dataPath;
}

function ensureExists() {
  const p = getPath();
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify({ todos: [] }, null, 2), 'utf-8');
  }
}

function read() {
  if (cache) return cache;
  try {
    ensureExists();
    const raw = fs.readFileSync(getPath(), 'utf-8');
    cache = JSON.parse(raw);
    if (!Array.isArray(cache.todos)) cache.todos = [];
  } catch (e) {
    cache = { todos: [] };
  }
  return cache;
}

function write(data) {
  cache = data;
  try {
    ensureExists();
    fs.writeFileSync(getPath(), JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('[store] write failed', e);
  }
}

function getTodos() {
  return read().todos.slice();
}

function setTodos(todos) {
  const data = read();
  data.todos = todos;
  write(data);
}

function getPet() {
  const data = read();
  return data.pet || 'sit';
}

function setPet(pet) {
  const data = read();
  data.pet = pet;
  write(data);
}

module.exports = { getTodos, setTodos, getPet, setPet };
