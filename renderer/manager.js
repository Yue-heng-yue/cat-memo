(function () {
  const api = window.catAPI;
  const $ = (id) => document.getElementById(id);

  let todos = [];
  let filter = 'all';

  // 表单元素
  const form = $('todoForm');
  const editId = $('editId');
  const titleInput = $('title');
  const noteInput = $('note');
  const dueInput = $('dueAt');
  const customInput = $('customRemindMin');
  const formTitle = $('formTitle');

  /* ---------- 时间格式化 ---------- */
  function toLocalInputValue(date) {
    const d = new Date(date);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function formatDue(iso) {
    const d = new Date(iso);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const sameYear = d.getFullYear() === now.getFullYear();
    const dateStr = `${sameYear ? '' : d.getFullYear()+'/'} ${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`.replace(/^ /, '');
    return dateStr;
  }
  function statusOf(todo) {
    if (todo.done) return { cls: 'finished', text: '已完成', rank: 3 };
    const diff = new Date(todo.dueAt).getTime() - Date.now();
    if (diff <= 0) return { cls: 'danger', text: '已到期', rank: 0 };
    if (diff <= 10 * 60 * 1000) return { cls: 'danger', text: '即将截止', rank: 1 };
    if (diff <= 60 * 60 * 1000) return { cls: 'warn', text: '1小时内', rank: 1 };
    if (diff <= 24 * 60 * 60 * 1000) return { cls: 'warn', text: '1天内', rank: 2 };
    return { cls: 'safe', text: '进行中', rank: 2 };
  }
  function timeLeft(iso) {
    const diff = new Date(iso).getTime() - Date.now();
    if (diff <= 0) {
      const over = -diff;
      const h = Math.floor(over / 3600000);
      const m = Math.floor((over % 3600000) / 60000);
      return `超时 ${h > 0 ? h+'小时' : ''}${m}分钟`;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (d > 0) return `剩 ${d}天${h}小时`;
    if (h > 0) return `剩 ${h}小时${m}分钟`;
    return `剩 ${m}分钟`;
  }

  /* ---------- 渲染列表 ---------- */
  function render() {
    let list = todos.slice();
    if (filter === 'pending') list = list.filter(t => !t.done);
    if (filter === 'done') list = list.filter(t => t.done);
    list.sort((a, b) => {
      const sa = statusOf(a), sb = statusOf(b);
      if (sa.rank !== sb.rank) return sa.rank - sb.rank;
      return new Date(a.dueAt) - new Date(b.dueAt);
    });

    $('count').textContent = todos.length;
    const container = $('todoList');

    if (list.length === 0) {
      container.innerHTML = `<div class="empty"><div class="empty-cat">🐈‍⬛</div><div class="empty-text">还没有行程，左边添加一个吧～</div></div>`;
      return;
    }

    container.innerHTML = list.map(t => {
      const st = statusOf(t);
      const itemCls = t.done ? 'done' : (st.cls === 'danger' ? 'overdue' : (st.cls === 'warn' ? 'near' : ''));
      return `
        <div class="todo-item ${itemCls}" data-id="${t.id}">
          <div class="check ${t.done ? 'checked' : ''}" data-act="toggle" title="标记完成">${t.done ? '✓' : ''}</div>
          <div class="todo-info">
            <div class="todo-title">${escapeHtml(t.title)}</div>
            ${t.note ? `<div class="todo-note">${escapeHtml(t.note)}</div>` : ''}
            <div class="todo-meta">
              <span class="status-pill ${st.cls}">${st.text}</span>
              <span>🕐 ${formatDue(t.dueAt)}</span>
              <span>${t.done ? '' : timeLeft(t.dueAt)}</span>
              ${t.customRemindMin ? `<span>🔔 提前${t.customRemindMin}分</span>` : ''}
            </div>
          </div>
          <div class="todo-actions">
            <button class="icon-btn" data-act="edit" title="编辑">✎</button>
            <button class="icon-btn del" data-act="delete" title="删除">🗑</button>
          </div>
        </div>`;
    }).join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  /* ---------- 数据操作 ---------- */
  async function load() {
    todos = await api.getTodos();
    render();
  }
  async function save() {
    await api.setTodos(todos);
    render();
  }

  function resetForm() {
    form.reset();
    editId.value = '';
    formTitle.textContent = '➕ 新建行程';
    $('saveBtn').textContent = '保存行程';
  }

  function editTodo(id) {
    const t = todos.find(x => x.id === id);
    if (!t) return;
    editId.value = t.id;
    titleInput.value = t.title;
    noteInput.value = t.note || '';
    dueInput.value = toLocalInputValue(t.dueAt);
    customInput.value = t.customRemindMin || '';
    formTitle.textContent = '✎ 编辑行程';
    $('saveBtn').textContent = '更新行程';
    window.scrollTo(0, 0);
    titleInput.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const dueAt = dueInput.value;
    if (!title || !dueAt) return;

    const data = {
      title,
      note: noteInput.value.trim(),
      dueAt: new Date(dueAt).toISOString(),
      customRemindMin: customInput.value ? parseInt(customInput.value) : 0
    };

    if (editId.value) {
      const t = todos.find(x => x.id === editId.value);
      if (t) {
        const dueChanged = t.dueAt !== data.dueAt;
        Object.assign(t, data);
        if (dueChanged) t.fired = {}; // 截止日期改动，重置提醒
      }
    } else {
      todos.push({
        id: 'todo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        ...data,
        done: false,
        fired: {},
        createdAt: new Date().toISOString()
      });
    }
    save();
    resetForm();
  });

  $('cancelBtn').addEventListener('click', resetForm);

  // 快捷提醒按钮：改为在截止时间上减对应分钟并填入自定义提醒
  document.querySelectorAll('.quick').forEach(btn => {
    btn.addEventListener('click', () => {
      const min = parseInt(btn.dataset.min);
      customInput.value = min;
    });
  });

  // 列表事件代理
  $('todoList').addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    const id = item.dataset.id;
    const actEl = e.target.closest('[data-act]');
    if (!actEl) return;
    const act = actEl.dataset.act;
    if (act === 'toggle') {
      const t = todos.find(x => x.id === id);
      if (t) { t.done = !t.done; save(); }
    } else if (act === 'edit') {
      editTodo(id);
    } else if (act === 'delete') {
      showModal('确定删除这条行程吗？', '删除后无法恢复哦', () => {
        todos = todos.filter(x => x.id !== id);
        save();
      });
    }
  });

  // 筛选
  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  /* ---------- 弹窗 ---------- */
  let modalCallback = null;
  function showModal(title, desc, cb) {
    $('modalTitle').textContent = title;
    $('modalDesc').textContent = desc || '';
    modalCallback = cb;
    $('modalMask').classList.add('show');
  }
  function hideModal() {
    $('modalMask').classList.remove('show');
    modalCallback = null;
  }
  $('modalCancel').addEventListener('click', hideModal);
  $('modalOk').addEventListener('click', () => {
    if (modalCallback) modalCallback();
    hideModal();
  });
  $('modalMask').addEventListener('click', (e) => { if (e.target === $('modalMask')) hideModal(); });

  // 形象切换
  function markActivePet(pet) {
    document.querySelectorAll('.pet-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.pet === pet);
    });
  }
  document.querySelectorAll('.pet-opt').forEach(btn => {
    btn.addEventListener('click', async () => {
      const pet = btn.dataset.pet;
      await api.setPet(pet);
      markActivePet(pet);
    });
  });
  if (api.getPet) api.getPet().then(markActivePet);

  // 窗口控制
  $('closeBtn').addEventListener('click', () => api.closeManager());
  $('minBtn').addEventListener('click', () => api.minimizeManager());

  // 实时时钟刷新列表状态
  setInterval(render, 60 * 1000);

  // 外部数据变更
  if (api.onTodosChanged) api.onTodosChanged((list) => { todos = list; render(); });

  load();
})();
