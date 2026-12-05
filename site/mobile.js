/*
 * Phone app mode. Most visitors are on a phone, so on small screens the homepage becomes a
 * tabbed app: Home, Boys (swipe deck), Chat, Play, Book. Desktop keeps the full page.
 * Without JavaScript, phones simply get the full page too.
 */
(function () {
  const TABS = ['home', 'boys', 'chat', 'play', 'book'];
  // Old in-page links (#companions, #consultation, ...) open the matching tab.
  const ALIAS = {
    companions: 'boys', consultation: 'book', reviews: 'chat', 'idea-generator': 'play',
    'quiz-section': 'play', services: 'play', 'how-it-works': 'home', 'our-story': 'home',
    'friendship-stories': 'home'
  };
  const body = document.body;
  const mq = window.matchMedia('(max-width: 768px)');
  const buzz = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };
  const play = (name) => { if (window.Sounds) window.Sounds.play(name); };
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } }
  };

  // ---------- Toast ----------
  const toastEl = document.getElementById('app-toast');
  let toastTimer;
  function toast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastEl.classList.remove('show');
    void toastEl.offsetWidth; // restart the pop animation
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
  }

  // ---------- Tabs ----------
  let current = null;
  const isOn = () => body.classList.contains('app-mode');
  const tabFromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    return TABS.includes(h) ? h : (ALIAS[h] || 'home');
  };

  function show(tab, { push = false, quiet = false } = {}) {
    if (!TABS.includes(tab)) tab = 'home';
    if (tab === current) {
      // Tapping the tab you're on jumps back to the top, like Instagram.
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    current = tab;
    body.dataset.tab = tab;
    document.querySelectorAll('[data-tab-link]').forEach((a) => {
      const on = a.dataset.tabLink === tab;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (push) history.pushState(null, '', `#${tab}`);
    window.scrollTo(0, 0);
    if (!quiet) { play('tick'); buzz(8); }
    document.dispatchEvent(new CustomEvent('tab:shown', { detail: tab }));
  }

  function enable() {
    body.classList.add('app-mode');
    current = null;
    show(tabFromHash(), { quiet: true });
  }
  function disable() {
    body.classList.remove('app-mode');
    delete body.dataset.tab;
    current = null;
  }

  document.addEventListener('click', (e) => {
    if (!isOn()) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    const tab = TABS.includes(id) ? id : ALIAS[id];
    if (!tab) return;
    e.preventDefault();
    show(tab, { push: true });
  });
  window.addEventListener('popstate', () => { if (isOn()) show(tabFromHash(), { quiet: true }); });
  mq.addEventListener('change', (e) => (e.matches ? enable() : disable()));
  window.CBFApp = { show, isOn, toast };
  if (mq.matches) enable();

  // ---------- Chat: unread badge, and open at the newest message ----------
  const SEEN_KEY = 'cbf-chat-seen';
  const badge = document.getElementById('chat-badge');
  let latestMessages = [];

  function markChatSeen() {
    store.set(SEEN_KEY, new Date().toISOString());
    if (badge) badge.hidden = true;
  }
  function updateBadge() {
    if (!badge) return;
    if (isOn() && current === 'chat') { markChatSeen(); return; }
    const seen = Date.parse(store.get(SEEN_KEY) || 0) || 0;
    const unread = latestMessages.filter((m) => Date.parse(m._createdAt || 0) > seen).length;
    badge.textContent = unread > 9 ? '9+' : String(unread);
    badge.hidden = unread === 0;
  }
  document.addEventListener('chat:loaded', (e) => { latestMessages = e.detail || []; updateBadge(); });
  document.addEventListener('tab:shown', (e) => {
    if (e.detail !== 'chat') return;
    markChatSeen();
    const log = document.getElementById('reviews-container');
    if (log) requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  });

  // ---------- Daily streak (come back tomorrow to keep it) ----------
  (function streak() {
    const chip = document.getElementById('streak-chip');
    const countEl = document.getElementById('streak-count');
    if (!chip || !countEl) return;
    const KEY = 'cbf-streak';
    const day = (d) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
    const today = day(new Date());
    const yesterday = day(new Date(Date.now() - 86400000));
    let data = { last: null, days: 0 };
    try { data = JSON.parse(store.get(KEY)) || data; } catch { /* start fresh */ }
    let grew = false;
    if (data.last !== today) {
      data.days = data.last === yesterday ? data.days + 1 : 1;
      data.last = today;
      grew = data.days > 1;
      store.set(KEY, JSON.stringify(data));
    }
    countEl.textContent = data.days;
    chip.hidden = false;
    if (grew) {
      chip.classList.add('streak-up');
      setTimeout(() => toast(`🔥 ${data.days}-day streak! See you tomorrow.`), 900);
    }
  })();

  // ---------- Swipe deck (Boys tab) ----------
  (function swipeDeck() {
    const deck = document.getElementById('swipe-deck');
    const api = window.CBFCompanions;
    if (!deck || !api) return;
    const SWIPE_AT = 90; // px of drag that counts as a decision

    let queue = [];
    let index = 0;
    let busy = false;

    const el = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text != null) node.textContent = text;
      return node;
    };

    function cardFor(c) {
      const card = el('article', 'swipe-card');
      card.setAttribute('aria-label', `${c.name}, ${c.school}`);
      const photo = api.avatar(c, 'swipe-photo');
      photo.querySelectorAll('img').forEach((img) => { img.draggable = false; img.loading = 'eager'; });
      card.appendChild(photo);
      card.appendChild(el('span', 'stamp stamp-book', 'BOOK'));
      card.appendChild(el('span', 'stamp stamp-pass', 'PASS'));
      if (c.sample) card.appendChild(el('span', 'sample-badge swipe-sample', 'Sample'));

      const info = el('div', 'swipe-info-panel');
      const title = el('h3', null, c.name);
      const height = api.formatHeight(c.heightIn);
      if (height) title.appendChild(el('span', 'swipe-height', ` ${height}`));
      info.appendChild(title);
      info.appendChild(el('p', 'swipe-meta', [c.school, c.year, c.major].filter(Boolean).join(' · ')));
      const chips = el('ul', 'chip-list swipe-chips');
      (c.activities || []).slice(0, 3).forEach((a) => chips.appendChild(el('li', 'chip', a)));
      info.appendChild(chips);
      info.appendChild(el('p', 'swipe-rate', c.rate || 'Rate set by companion'));
      card.appendChild(info);
      return card;
    }

    function draw() {
      deck.replaceChildren();
      busy = false;
      if (!queue.length) {
        deck.appendChild(emptyState('No Boy Friends match those filters.', 'Clear filters', () => {
          document.getElementById('filter-clear')?.click();
        }));
        return;
      }
      if (index >= queue.length) {
        deck.appendChild(emptyState("That's everyone for now 👀", 'Run it back', () => {
          index = 0; play('twinkle'); draw();
        }));
        return;
      }
      const next = queue[index + 1];
      if (next) {
        const behind = cardFor(next);
        behind.classList.add('behind');
        behind.setAttribute('aria-hidden', 'true');
        deck.appendChild(behind);
      }
      const top = cardFor(queue[index]);
      top.classList.add('top');
      deck.appendChild(top);
      attachDrag(top, queue[index]);
    }

    function emptyState(text, buttonText, onClick) {
      const box = el('div', 'swipe-empty');
      box.appendChild(el('p', null, text));
      const again = el('button', 'btn btn-small btn-filled', buttonText);
      again.type = 'button';
      again.addEventListener('click', onClick);
      const join = el('a', 'btn btn-small', 'Become a Boy Friend');
      join.href = 'apply.html';
      box.append(again, join);
      return box;
    }

    function decide(dir) {
      const card = deck.querySelector('.swipe-card.top');
      const c = queue[index];
      if (!card || !c || busy) return;
      busy = true;
      card.style.transition = 'transform 0.32s ease-in, opacity 0.32s ease-in';
      card.style.transform = `translate(${dir === 'right' ? 150 : -150}%, -4%) rotate(${dir === 'right' ? 24 : -24}deg)`;
      card.style.opacity = '0';
      card.querySelector(dir === 'right' ? '.stamp-book' : '.stamp-pass').style.opacity = '1';
      buzz(dir === 'right' ? [10, 40, 18] : 10);
      play(dir === 'right' ? 'twinkle' : 'tick');
      setTimeout(() => {
        index += 1;
        draw();
        if (dir === 'right') {
          if (c.sample) toast(`${c.name} is a sample profile. Real Boy Friends drop soon 👀`);
          else api.book(c);
        }
      }, 300);
    }

    function attachDrag(card, c) {
      let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, moved = false;
      const bookStamp = card.querySelector('.stamp-book');
      const passStamp = card.querySelector('.stamp-pass');

      card.addEventListener('pointerdown', (e) => {
        if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
        dragging = true; moved = false;
        startX = e.clientX; startY = e.clientY; dx = dy = 0;
        card.setPointerCapture(e.pointerId);
        card.style.transition = 'none';
      });
      card.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        dx = e.clientX - startX;
        dy = e.clientY - startY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
        card.style.transform = `translate(${dx}px, ${dy * 0.15}px) rotate(${dx / 16}deg)`;
        bookStamp.style.opacity = Math.max(0, Math.min(1, dx / SWIPE_AT));
        passStamp.style.opacity = Math.max(0, Math.min(1, -dx / SWIPE_AT));
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        if (dx > SWIPE_AT) return decide('right');
        if (dx < -SWIPE_AT) return decide('left');
        card.style.transition = 'transform 0.35s cubic-bezier(.2, 1.4, .4, 1)';
        card.style.transform = '';
        bookStamp.style.opacity = passStamp.style.opacity = '0';
        if (!moved) api.openProfile(c); // a tap opens the full profile
      };
      card.addEventListener('pointerup', end);
      card.addEventListener('pointercancel', end);
    }

    document.getElementById('swipe-pass')?.addEventListener('click', () => decide('left'));
    document.getElementById('swipe-like')?.addEventListener('click', () => decide('right'));
    document.getElementById('swipe-info')?.addEventListener('click', () => {
      if (queue[index]) api.openProfile(queue[index]);
    });
    document.addEventListener('keydown', (e) => {
      if (!isOn() || current !== 'boys' || document.querySelector('dialog[open]')) return;
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') decide('right');
      if (e.key === 'ArrowLeft') decide('left');
    });
    document.addEventListener('companions:update', (e) => { queue = e.detail || []; index = 0; draw(); });

    queue = api.list();
    draw();
  })();
})();
