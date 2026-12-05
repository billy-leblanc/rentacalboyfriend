/*
 * Phone app mode. Most visitors are on a phone, so on small screens the homepage becomes a
 * tabbed app: Home, Boys (vision board), Chat, Play, Book. Desktop keeps the full page.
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
  const buzz = (ms) => { if (window.Haptics) window.Haptics.buzz(ms); };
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

  // ---------- Filter clouds: each shows what's picked; Poof clears them with a puff ----------
  (function filterClouds() {
    const fields = document.querySelectorAll('.filter-field');
    const poof = document.getElementById('filter-clear');
    function sync() {
      fields.forEach((field) => {
        const select = field.querySelector('select');
        const label = field.querySelector('.cloud-label');
        if (!select || !label) return;
        const picked = select.selectedOptions[0];
        const on = Boolean(select.value);
        label.textContent = on ? (picked.dataset.short || picked.textContent) : label.dataset.default;
        field.classList.toggle('on', on);
      });
    }
    fields.forEach((field) => field.querySelector('select')?.addEventListener('change', () => {
      sync(); play('tick'); buzz(8);
    }));
    poof?.addEventListener('click', () => {
      poof.classList.remove('poofing'); void poof.offsetWidth; poof.classList.add('poofing');
      play('tick'); buzz([6, 30, 6]);
    });
    document.addEventListener('companions:update', sync);
    sync();
  })();

  // ---------- Vision board (Boys tab): a Pinterest-style board of pins ----------
  (function visionBoard() {
    const board = document.getElementById('pin-board');
    const empty = document.getElementById('pin-empty');
    const savedBtn = document.getElementById('filter-saved');
    const savedCount = document.getElementById('saved-count');
    const api = window.CBFCompanions;
    if (!board || !api) return;

    const SAVED_KEY = 'cbf-saved-boys';
    // Staggered heights give the board its Pinterest look: golden rectangles (1 : φ) and squares.
    // Pins are dealt left, right, left, right, so this order staggers both columns.
    const SHAPES = ['1 / 1.618', '1 / 1', '1 / 1', '1 / 1.618'];
    let saved = new Set();
    try { saved = new Set(JSON.parse(store.get(SAVED_KEY)) || []); } catch { /* start fresh */ }
    let onlySaved = false;
    let list = api.list();

    const el = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text != null) node.textContent = text;
      return node;
    };

    function persist() {
      store.set(SAVED_KEY, JSON.stringify([...saved]));
      savedCount.textContent = saved.size;
      savedCount.hidden = saved.size === 0;
    }

    function pinFor(c, i) {
      const pin = el('article', 'pin');
      pin.style.setProperty('--tilt', `${[-0.8, 0.6, -0.4, 0.9, -0.6, 0.4][i % 6]}deg`);

      const open = el('button', 'pin-open');
      open.type = 'button';
      open.setAttribute('aria-label', `See ${c.name}'s profile`);
      const photo = api.avatar(c, 'pin-photo');
      photo.style.aspectRatio = SHAPES[i % SHAPES.length];
      open.appendChild(photo);
      if (c.sample) open.appendChild(el('span', 'sample-badge pin-sample', 'Sample'));

      const caption = el('span', 'pin-caption');
      const name = el('strong', null, c.name);
      const height = api.formatHeight(c.heightIn);
      caption.appendChild(name);
      caption.appendChild(el('span', 'pin-meta', [height, c.school].filter(Boolean).join(' · ')));
      const vibe = (c.activities || [])[0];
      if (vibe) caption.appendChild(el('span', 'pin-tag', vibe));
      open.appendChild(caption);
      open.addEventListener('click', () => { play('tick'); api.openProfile(c); });

      const heart = el('button', 'pin-save');
      heart.type = 'button';
      const setHeart = () => {
        const on = saved.has(c.id);
        heart.classList.toggle('on', on);
        heart.setAttribute('aria-pressed', String(on));
        heart.setAttribute('aria-label', on ? `Unsave ${c.name}` : `Save ${c.name}`);
        heart.textContent = on ? '♥' : '♡';
      };
      setHeart();
      heart.addEventListener('click', () => {
        const on = !saved.has(c.id);
        if (on) saved.add(c.id); else saved.delete(c.id);
        persist();
        setHeart();
        heart.classList.remove('pop'); void heart.offsetWidth; heart.classList.add('pop');
        buzz(on ? [8, 30, 12] : 8);
        play(on ? 'twinkle' : 'tick');
        if (on && saved.size === 1) toast(`Saved ${c.name} ♥ Tap "Saved" to see your board.`);
        if (onlySaved && !on) render();
      });

      pin.append(open, heart);
      return pin;
    }

    function render() {
      const shown = onlySaved ? list.filter((c) => saved.has(c.id)) : list;
      const cols = [el('div', 'pin-col'), el('div', 'pin-col')];
      shown.forEach((c, i) => cols[i % 2].appendChild(pinFor(c, i)));
      board.replaceChildren(...cols);
      empty.hidden = shown.length > 0;
      if (!shown.length) {
        empty.replaceChildren(el('p', null, onlySaved
          ? 'Nothing saved yet. Tap ♡ on a pin to save it here.'
          : 'No Boy Friends match those filters.'));
        const back = el('button', 'btn btn-small', onlySaved ? 'See everyone' : 'Clear filters');
        back.type = 'button';
        back.addEventListener('click', () => {
          if (onlySaved) { onlySaved = false; savedBtn.setAttribute('aria-pressed', 'false'); render(); }
          else document.getElementById('filter-clear')?.click();
        });
        empty.appendChild(back);
      }
    }

    savedBtn?.addEventListener('click', () => {
      onlySaved = !onlySaved;
      savedBtn.setAttribute('aria-pressed', String(onlySaved));
      play('tick');
      render();
    });
    document.addEventListener('companions:update', (e) => { list = e.detail || []; render(); });

    persist();
    render();
  })();
})();
