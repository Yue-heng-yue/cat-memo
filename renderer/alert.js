(function () {
  const api = window.catAPI;
  const $ = (id) => document.getElementById(id);

  let current = null;

  function formatDue(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  if (api && api.onAlertShow) {
    api.onAlertShow((payload) => {
      current = payload;
      const overdue = payload.kind === 'overdue';
      const snoozed = payload.kind === 'snoozed';
      const badge = $('badge');
      badge.textContent = overdue ? '🚨 已超时' : (snoozed ? '⏰ 提醒时间到' : '⏰ 临近截止');
      badge.classList.toggle('overdue', overdue);
      $('noticeTitle').textContent = overdue ? '已经超过截止时间为啦！' : (snoozed ? '小黑猫又来提醒你啦！' : '行程快截止了！');
      $('noticeText').textContent = payload.text || `「${payload.todo.title}」快截止了！`;
      $('noticeTime').textContent = '截止时间：' + formatDue(payload.todo.dueAt)
        + (payload.todo.note ? '　·　' + payload.todo.note : '');
      // 重置动画
      const notice = $('notice');
      notice.style.animation = 'none';
      notice.offsetHeight;
      notice.style.animation = '';
    });
  }

  $('okBtn').addEventListener('click', () => {
    if (api) api.dismissAlert();
  });
  $('snoozeBtn').addEventListener('click', () => {
    if (api) api.snoozeAlert(10);
  });

  // 按 Esc 也可关闭
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && api) api.dismissAlert();
  });
})();
