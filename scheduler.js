/**
 * 提醒调度器：每 30 秒扫描一次行程。
 * - 截止前一天（约 24h）弹出普通提醒
 * - 截止前一小时（约 1h）弹出普通提醒
 * - 临近截止（<=10 分钟）或已到期：大脸全屏提醒
 * 每个行程对每种提醒只触发一次，状态记录在 todo.fired 中。
 */
const { getTodos, setTodos } = require('./store');

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const NEAR = 10 * 60 * 1000; // 临近阈值：10 分钟

let emit = () => {}; // 由 main 注入：(type, payload) => void
let timer = null;

function ensureFired(todo) {
  if (!todo.fired || typeof todo.fired !== 'object') todo.fired = {};
  return todo.fired;
}

function scan() {
  const todos = getTodos();
  let dirty = false;
  const now = Date.now();

  for (const todo of todos) {
    if (todo.done) continue;
    if (!todo.dueAt) continue;
    const due = new Date(todo.dueAt).getTime();
    if (isNaN(due)) continue;
    const diff = due - now; // 剩余毫秒
    const fired = ensureFired(todo);

    // 稍后提醒：到点了重新弹大脸
    if (todo.snoozeUntil && now >= todo.snoozeUntil) {
      delete todo.snoozeUntil;
      dirty = true;
      emit('bigface', {
        todo,
        kind: 'snoozed',
        text: `「${todo.title}」稍后提醒时间到啦！`
      });
      continue;
    }
    // 还在稍后提醒等待期，跳过本条目的其它提醒
    if (todo.snoozeUntil) continue;

    // 截止前一天：剩余 <= 24h 且 > 1h
    if (diff <= DAY && diff > HOUR && !fired.day) {
      fired.day = true;
      dirty = true;
      emit('reminder', { todo, kind: 'day', title: '明天就截止啦！', body: `${todo.title} 将在一天后截止` });
    }

    // 截止前一小时：剩余 <= 1h 且 > 10min
    if (diff <= HOUR && diff > NEAR && !fired.hour) {
      fired.hour = true;
      dirty = true;
      emit('reminder', { todo, kind: 'hour', title: '还有一小时！', body: `${todo.title} 即将截止` });
    }

    // 临近截止（<=10min）或已到期：大脸全屏
    if (diff <= NEAR && !fired.bigface) {
      fired.bigface = true;
      dirty = true;
      const overdue = diff <= 0;
      emit('bigface', {
        todo,
        kind: overdue ? 'overdue' : 'near',
        text: overdue
          ? `「${todo.title}」已经超过截止时间了！`
          : `「${todo.title}」马上就要截止了！`
      });
    }

    // 若用户设置了自定义提前提醒（分钟）
    if (todo.customRemindMin && todo.customRemindMin > 0) {
      const customKey = `custom_${todo.customRemindMin}`;
      if (diff <= todo.customRemindMin * 60 * 1000 && diff > 0 && !fired[customKey]) {
        fired[customKey] = true;
        dirty = true;
        emit('reminder', {
          todo,
          kind: 'custom',
          title: '自定义提醒',
          body: `${todo.title} 还有 ${todo.customRemindMin} 分钟截止`
        });
      }
    }
  }

  if (dirty) setTodos(todos);
}

function start(emitFn) {
  emit = emitFn;
  scan();
  if (timer) clearInterval(timer);
  timer = setInterval(scan, 30 * 1000);
  return { stop: () => { if (timer) clearInterval(timer); timer = null; } };
}

module.exports = { start, scan };
