(function () {
  const catWrap = document.getElementById('catWrap');
  const catImg = document.getElementById('catImg');
  const bubble = document.getElementById('bubble');
  const bubbleText = document.getElementById('bubbleText');
  let bubbleTimer = null;

  const PET_IMAGES = {
    sit: '../assets/pet_sit.webp',
    lie: '../assets/pet_lie.webp',
    fish: '../assets/pet_fish.webp',
    book: '../assets/pet_book.webp'
  };

  // 加载保存的形象
  if (window.catAPI && window.catAPI.getPet) {
    window.catAPI.getPet().then(pet => {
      if (PET_IMAGES[pet]) catImg.src = PET_IMAGES[pet];
    });
  }
  // 形象切换通知
  if (window.catAPI && window.catAPI.onPetChanged) {
    window.catAPI.onPetChanged((pet) => {
      if (PET_IMAGES[pet]) {
        catImg.src = PET_IMAGES[pet];
        showBubble('换个造型啦～ 🐾', false, 2500);
      }
    });
  }

  function showBubble(text, isAlert, duration) {
    bubbleText.textContent = text;
    bubble.classList.toggle('alert', !!isAlert);
    bubble.classList.add('show');
    if (bubbleTimer) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), duration || 5000);
  }

  // 初次招呼
  setTimeout(() => showBubble('喵～点我添加行程 🐾', false, 4000), 800);

  // 普通提醒气泡
  if (window.catAPI) {
    window.catAPI.onReminder((payload) => {
      showBubble(payload.title + '\n' + payload.body, false, 8000);
    });
    window.catAPI.onTodosChanged((todos) => {
      const near = todos.find(t => !t.done && t.dueAt && (new Date(t.dueAt) - Date.now()) < 60 * 60 * 1000);
      if (near) showBubble('⏰ 有行程快到期：「' + near.title + '」', true, 6000);
    });
  }

  // 拖拽（按住移动）
  let dragging = false, lastX = 0, lastY = 0, moved = false;
  catWrap.addEventListener('mousedown', (e) => {
    dragging = true; moved = false;
    lastX = e.screenX; lastY = e.screenY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.screenX - lastX;
    const dy = e.screenY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    if (window.catAPI) window.catAPI.dragPet(dx, dy);
    lastX = e.screenX; lastY = e.screenY;
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    if (!moved && window.catAPI) window.catAPI.openManager();
  });
})();
