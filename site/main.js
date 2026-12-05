// ---------- The Group Chat (reviews) ----------
// Messages come from our own Netlify function (netlify/functions/reviews.js), so the browser
// never needs Sanity's CORS allowlist. New messages post through the Netlify review-form and
// are auto-approved; Billy moderates by deleting in Sanity Studio.
// Everything people type is rendered with textContent, never innerHTML.
const REVIEWS_URL = '/.netlify/functions/reviews';
const NAME_KEY = 'cbf-chat-name';
const reviewsContainer = document.getElementById('reviews-container');
const reviewsSummary = document.getElementById('reviews-summary');
const chatForm = document.getElementById('chat-form');
const chatError = document.getElementById('chat-error');
const chatSend = document.getElementById('chat-send');
const BUBBLE_TINTS = ['tint-pink', 'tint-blue', 'tint-green', 'tint-purple', 'tint-orange'];

function heartsFor(rating) {
  const wrap = document.createElement('span');
  wrap.className = 'review-hearts';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', `${rating} out of 5 hearts`);
  for (let i = 0; i < 5; i++) {
    const heart = document.createElement('i');
    heart.className = i < rating ? 'fas fa-heart' : 'far fa-heart';
    wrap.appendChild(heart);
  }
  return wrap;
}

// Same name, same bubble color, every time.
function tintFor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return BUBBLE_TINTS[h % BUBBLE_TINTS.length];
}

function timeAgo(iso) {
  if (!iso) return '';
  const then = new Date(iso);
  const mins = Math.round((Date.now() - then.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  const sameYear = then.getFullYear() === new Date().getFullYear();
  return then.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' });
}

function clampRating(value) {
  return Math.max(1, Math.min(5, Math.round(Number(value)) || 5));
}

function messageFor(review, mine) {
  const name = String(review.author || 'Anonymous').trim() || 'Anonymous';
  const row = document.createElement('div');
  row.className = 'chat-row' + (mine ? ' mine' : '');

  const avatar = document.createElement('span');
  avatar.className = `chat-avatar ${tintFor(name)}`;
  avatar.textContent = name.charAt(0).toUpperCase();
  avatar.setAttribute('aria-hidden', 'true');

  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${mine ? 'tint-mine' : tintFor(name)}`;
  const meta = document.createElement('div');
  meta.className = 'chat-meta';
  const who = document.createElement('strong');
  who.textContent = mine ? `${name} (you)` : name;
  meta.append(who, heartsFor(clampRating(review.rating)));
  const text = document.createElement('p');
  text.className = 'chat-text';
  text.textContent = review.comment || '';
  const time = document.createElement('time');
  time.className = 'chat-time';
  if (review._createdAt) time.dateTime = review._createdAt;
  time.textContent = timeAgo(review._createdAt);
  bubble.append(meta, text, time);

  row.append(avatar, bubble);
  return row;
}

function setStatus(message) {
  const p = document.createElement('p');
  p.className = 'chat-status';
  p.textContent = message;
  reviewsContainer.replaceChildren(p);
}

function renderSummary(messages) {
  if (!messages.length) { reviewsSummary.hidden = true; return; }
  const avg = messages.reduce((sum, r) => sum + clampRating(r.rating), 0) / messages.length;
  const big = document.createElement('span');
  big.className = 'reviews-avg';
  big.textContent = avg.toFixed(1);
  const label = document.createElement('span');
  label.textContent = `${messages.length} message${messages.length === 1 ? '' : 's'}`;
  reviewsSummary.replaceChildren(big, heartsFor(Math.round(avg)), label);
  reviewsSummary.hidden = false;
}

const scrollChatToBottom = () => { reviewsContainer.scrollTop = reviewsContainer.scrollHeight; };
let chatMessages = [];

async function fetchReviews() {
  try {
    const response = await fetch(REVIEWS_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { result } = await response.json();
    // The function sends newest first; a chat reads oldest at the top, newest at the bottom.
    chatMessages = (Array.isArray(result) ? result : []).slice().reverse();
    renderSummary(chatMessages);
    if (!chatMessages.length) {
      setStatus('No messages yet. Say hi and be the first!');
      return;
    }
    reviewsContainer.replaceChildren(...chatMessages.map(r => messageFor(r, false)));
    scrollChatToBottom();
    document.dispatchEvent(new CustomEvent('chat:loaded', { detail: chatMessages }));
  } catch (error) {
    console.error('Error loading the chat:', error);
    setStatus("Couldn't load the chat right now. Try refreshing in a minute.");
  }
}
fetchReviews();

// Obvious code-injection attempts (HTML tags, scripts, event handlers, SQL, template tricks).
// Purely for fun: the chat is already safe because messages are shown as plain text.
// Careful not to catch normal chat like "<3" or "a < b".
const INJECTION_PATTERNS = [
  /<\/?[a-z][a-z0-9-]*(\s[^<>]*)?>/i,                 // <b>, <img src=x>, </div>
  /<\s*(script|iframe|img|svg|object|embed|style)\b/i, // unclosed dangerous tags
  /javascript\s*:/i,
  /\bon(error|load|click|dblclick|mouse\w*|pointer\w*|focus\w*|blur|key\w*|submit|change|input|toggle|begin|end|animation\w*|transition\w*|scroll|wheel|drag\w*|copy|paste|touch\w*)\s*=/i, // onerror=, onclick=
  /\b(document\.cookie|alert\s*\(|eval\s*\(|fetch\s*\()/i,
  /\$\{[^}]*\}|\{\{[^}]*\}\}/,                       // ${...} or {{...}}
  /['"]\s*(or|and)\s+['"]?\w+['"]?\s*=\s*['"]?\w+/i,   // ' OR 1=1
  /;\s*(drop|delete|truncate|insert|update)\s+(table|from|into)\b/i,
  /\bunion\s+(all\s+)?select\b/i,
  /['"]\s*(--|#)\s*$|\/\*.*\*\//                    // admin'-- and /* */
];
const looksLikeInjection = (text) => INJECTION_PATTERNS.some(re => re.test(text));

function niceTryBozo() {
  if (window.Sounds) window.Sounds.play('bonk');
  document.querySelector('.bozo-popup')?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'bozo-popup';
  overlay.setAttribute('role', 'alertdialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'bozo-title');
  const card = document.createElement('div');
  card.className = 'bozo-card';
  const emoji = document.createElement('div');
  emoji.className = 'bozo-emoji';
  emoji.textContent = '\u{1F921}';
  emoji.setAttribute('aria-hidden', 'true');
  const title = document.createElement('h3');
  title.id = 'bozo-title';
  title.textContent = 'nice try bozo';
  const small = document.createElement('p');
  small.textContent = 'This chat only speaks plain text.';
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'btn btn-small';
  ok.textContent = 'ok fine';
  card.append(emoji, title, small, ok);
  overlay.appendChild(card);
  document.body.appendChild(overlay);

  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    document.getElementById('comment')?.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  ok.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey);
  ok.focus();
}

if (chatForm) {
  const nameInput = chatForm.querySelector('#author');
  const textInput = chatForm.querySelector('#comment');

  // Remember your name on this device so next time you just type and send.
  try { nameInput.value = localStorage.getItem(NAME_KEY) || ''; } catch { /* private mode */ }

  // The message box grows as you type, up to a few lines.
  const autoGrow = () => {
    textInput.style.height = 'auto';
    textInput.style.height = `${Math.min(textInput.scrollHeight, 140)}px`;
  };
  textInput.addEventListener('input', autoGrow);

  // Enter sends; Shift+Enter makes a new line.
  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    chatError.hidden = true;
    const name = nameInput.value.trim();
    const comment = textInput.value.trim();
    if (!name) { nameInput.focus(); chatError.textContent = 'Add your name first.'; chatError.hidden = false; return; }
    if (!comment) { textInput.focus(); return; }
    if (looksLikeInjection(name) || looksLikeInjection(comment)) { niceTryBozo(); return; }

    chatSend.disabled = true;
    try {
      const body = new URLSearchParams(new FormData(chatForm)).toString();
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      try { localStorage.setItem(NAME_KEY, name); } catch { /* private mode */ }
      const rating = clampRating(new FormData(chatForm).get('rating'));
      const posted = { author: name, rating, comment, _createdAt: new Date().toISOString() };
      if (!chatMessages.length) reviewsContainer.replaceChildren();
      chatMessages.push(posted);
      reviewsContainer.appendChild(messageFor(posted, true));
      renderSummary(chatMessages);
      scrollChatToBottom();
      if (window.Sounds) window.Sounds.play('twinkle');

      textInput.value = '';
      autoGrow();
      textInput.focus();
    } catch (error) {
      console.error('Chat send failed:', error);
      chatError.textContent = "That didn't send. Check your connection and try again.";
      chatError.hidden = false;
    } finally {
      chatSend.disabled = false;
    }
  });
}

const ideaButton = document.getElementById('idea-button');
const ideaOutput = document.getElementById('idea-output');
const dateIdeas = ["Climb to the top of the Campanile for a panoramic view.", "Have a classic picnic on Memorial Glade.", "Hike up to the Big C at sunset.", "Explore all the unique snacks at Berkeley Bowl.", "Catch a show at the Greek Theatre.", "Try bouldering at Mosaic Climbing.", "Go for a scenic walk through the Fire Trails.", "Find a new favorite book at Moe's Books.", "Grab a coffee at Caffe Strada and people-watch."];
// Renders text as letters that ripple like a traveling sine wave.
// Screen readers get the plain sentence; the animated letters are hidden from them.
const WAVE_STEP = 0.06; // seconds of phase offset between neighboring letters
function renderWave(container, text) {
    const p = document.createElement('p');
    p.className = 'wave-text';
    const readable = document.createElement('span');
    readable.className = 'sr-only';
    readable.textContent = text;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    const total = text.length;
    let i = 0;
    text.split(' ').forEach((word, w) => {
        if (w > 0) visual.appendChild(document.createTextNode(' '));
        const wordSpan = document.createElement('span');
        wordSpan.className = 'wave-word'; // keeps words from breaking mid-word
        [...word].forEach(ch => {
            const letter = document.createElement('span');
            letter.className = 'wave-letter';
            letter.textContent = ch;
            // Negative delays start every letter mid-wave, so the motion is smooth from the first frame
            letter.style.animationDelay = `${(i - total) * WAVE_STEP}s`;
            wordSpan.appendChild(letter);
            i++;
        });
        i++; // account for the space
        visual.appendChild(wordSpan);
    });
    p.append(readable, visual);
    container.replaceChildren(p);
}

renderWave(ideaOutput, 'Your next adventure awaits...');

// Easter egg: click fast and the button starts playing "Twinkle Twinkle Little Star",
// one note per click. Finish the whole song for a surprise.
const SONG_START_GAP = 450;  // ms between clicks that counts as spam-clicking
const SONG_KEEP_GAP = 1500;  // once playing, pauses shorter than this keep the song going
let lastIdea = -1;
let lastClickAt = 0;
let songMode = false;
ideaButton.addEventListener('click', () => {
    const now = performance.now();
    const gap = now - lastClickAt;
    lastClickAt = now;
    if (gap > SONG_KEEP_GAP) { songMode = false; Sounds.resetSong(); }
    if (gap < SONG_START_GAP) songMode = true;

    if (songMode) {
        const finished = Sounds.songStep();
        if (finished) {
            songMode = false;
            Sounds.play('finale');
            for (let i = 0; i < 40; i++) setTimeout(createHeart, i * 40);
            renderWave(ideaOutput, '🎵 You played Twinkle Twinkle Little Star! 🎵');
            return;
        }
    } else {
        Sounds.play('twinkle');
    }

    let next;
    do { next = Math.floor(Math.random() * dateIdeas.length); } while (next === lastIdea && dateIdeas.length > 1);
    lastIdea = next;
    renderWave(ideaOutput, dateIdeas[next]);
});

const quizContainer = document.getElementById('quiz-container');
const quizResults = document.getElementById('quiz-results');
const questions = document.querySelectorAll('.quiz-question');
let currentQuestion = 0;
let scores = { A: 0, B: 0, C: 0 };
quizContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('quiz-option')) {
        const score = e.target.dataset.score;
        scores[score]++;
        questions[currentQuestion].style.display = 'none';
        currentQuestion++;
        if (currentQuestion < questions.length) {
            questions[currentQuestion].style.display = 'block';
        } else {
            showResults();
        }
    }
});
function showResults() {
    let resultType = 'A'; 
    if (scores.B > scores.A && scores.B > scores.C) resultType = 'B';
    if (scores.C > scores.A && scores.C > scores.B) resultType = 'C';
    let resultHTML = '';
    if (resultType === 'A') {
        resultHTML = `<h3>Your Perfect Hangout: The Professional Chiller</h3><p>Your ideal hangout involves maximum comfort and zero stress. We're talking about finding the perfect pastry at a local cafe and then sitting on a bench for an hour, rating every dog that walks by. It's a tough job, but someone's gotta do it.</p>`;
    } else if (resultType === 'B') {
        resultHTML = `<h3>Your Perfect Hangout: The "Did You Bring Snacks?" Adventurer</h3><p>You need to be moving! Your perfect hangout is a hike up the Fire Trails where we can pretend we're training for a marathon, followed by a trip to Berkeley Bowl to undo all our hard work. It's called balance.</p>`;
    } else {
        resultHTML = `<h3>Your Perfect Hangout: The "Actually..." Intellectual</h3><p>Your brain is your favorite muscle. The perfect hangout for you is getting lost in Moe's Books, followed by a trip to the art museum where we can thoughtfully stare at a blank canvas and say things like, "fascinating."</p>`;
    }
    quizResults.innerHTML = resultHTML;
    quizResults.style.display = 'block';
}

const logo = document.querySelector('.logo');
logo.addEventListener('click', () => {
    for (let i = 0; i < 30; i++) { createHeart(); }
});
function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('easter-egg-heart');
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = Math.random() * 2 + 3 + 's';
    document.body.appendChild(heart);
    setTimeout(() => { heart.remove(); }, 5000);
}

// ---------- Nice messages: a little one now and then (slow, so it stays a surprise) ----------
(function niceMessages() {
    const popup = document.getElementById('social-proof-popup');
    const text = document.getElementById('popup-compliment');
    if (!popup || !text) return;
    const messages = ["You're doing great!", "Hope you're having a lovely day!", "You're awesome!", "Just a reminder that you're amazing."];
    let last = -1;
    function show() {
        if (document.hidden) return;
        let i;
        do { i = Math.floor(Math.random() * messages.length); } while (i === last && messages.length > 1);
        last = i;
        text.textContent = messages[i];
        popup.classList.add('show');
        setTimeout(() => popup.classList.remove('show'), 6000);
    }
    setTimeout(() => { show(); setInterval(show, 3 * 60 * 1000); }, 90 * 1000);
})();

// ---------- Bees: they float lazily around the whole screen ----------
// Each bee drifts on a few slow, overlapping waves (periods of 10 to 50 seconds), so the path is
// smooth and never repeats the same way. The quiet nudge: the middle of their drifting area sits a
// little toward the Boys button (the Companions link on a computer), so over time they pass near it
// a bit more often than anywhere else. They never stop on it.
// Tap a bee: it buzzes, the phone vibrates, and it floats away and drifts back.
(function bees() {
    const box = document.getElementById('bee-container');
    if (!box) return;
    const COUNT = 2;
    const LEAN = 0.42; // how far the drifting area leans toward the button (0 = none, 1 = on it)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const rand = (a, b) => a + Math.random() * (b - a);
    const TAU = Math.PI * 2;

    function lean() {
        if (document.body.dataset.tab === 'boys') return { x: 0, y: 0 }; // already there: no nudge
        const el = document.body.classList.contains('app-mode')
            ? document.querySelector('[data-tab-link="boys"]')
            : document.querySelector('.main-nav a[href="#companions"]');
        const r = el && el.getBoundingClientRect();
        if (!r || !r.width) return { x: 0, y: 0 };
        return { x: (r.left + r.width / 2 - W() / 2) * LEAN, y: (r.top + r.height / 2 - H() / 2) * LEAN };
    }

    // Three waves per axis: big and slow, medium, small and quicker. Weights add up to 1.
    // The wave lengths are Fibonacci seconds (13, 21, 34, 55), the golden ratio's own numbers.
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const waves = () => [[0.6, pick([34, 55])], [0.3, 21], [0.1, 13]]
        .map(([weight, seconds]) => ({ weight, speed: TAU / (seconds * 1000), phase: rand(0, TAU) }));
    const wave = (list, t) => list.reduce((sum, w) => sum + w.weight * Math.sin(w.phase + w.speed * t), 0);

    const swarm = [];
    for (let i = 0; i < COUNT; i++) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'bee';
        el.textContent = '🐝';
        el.setAttribute('aria-label', 'A bee');
        box.appendChild(el);
        const bee = {
            el, wx: waves(), wy: waves(), bob: rand(0, TAU),
            ox: 0, oy: 0, vx: 0, vy: 0, // a push from being tapped, which eases back to 0
            lastX: null, face: 1
        };
        el.addEventListener('click', () => tap(bee));
        swarm.push(bee);
    }

    function tap(bee) {
        if (window.Sounds) window.Sounds.play('buzz');
        if (window.Haptics) window.Haptics.buzz([18, 22, 18, 22, 18, 22, 30]); // a low wing flutter
        const a = rand(0, TAU);
        bee.vx += Math.cos(a) * 0.45;
        bee.vy += Math.sin(a) * 0.45 - 0.15; // bees startle up and away
    }

    let center = lean();
    // Height of the tab bar on phones, so bees float above it rather than over it.
    function floor() {
        const bar = document.body.classList.contains('app-mode') && document.querySelector('.tabbar');
        return bar ? bar.getBoundingClientRect().height : 0;
    }
    function place(bee, t, dt) {
        // The tap push: a soft spring, so the bee floats off and drifts back without snapping.
        bee.vx += (-bee.ox * 0.000012 - bee.vx * 0.0028) * dt;
        bee.vy += (-bee.oy * 0.000012 - bee.vy * 0.0028) * dt;
        bee.ox += bee.vx * dt;
        bee.oy += bee.vy * dt;

        // The whole screen above the tab bar, with the middle nudged toward the button. Each side
        // keeps its own reach, so bees still visit every edge; they just spend a bit more time on
        // the button's side, and never get pushed against an edge to sit there.
        const left = 6, right = W() - 34, top = 8, bottom = H() - floor() - 34;
        const midX = (left + right) / 2 + center.x, midY = (top + bottom) / 2 + center.y;
        const sx = wave(bee.wx, t), sy = wave(bee.wy, t);
        const x = midX + sx * (sx < 0 ? midX - left : right - midX) + bee.ox;
        const y = midY + sy * (sy < 0 ? midY - top : bottom - midY) + bee.oy
            + Math.sin(bee.bob + t / 260) * 2.5; // the little up-and-down of hovering wings
        const cx = Math.max(4, Math.min(W() - 30, x));
        const cy = Math.max(4, Math.min(H() - 30, y));
        if (bee.lastX != null) {
            const dx = cx - bee.lastX;
            if (Math.abs(dx) > 0.05) bee.face = dx > 0 ? -1 : 1; // the emoji faces left; flip when going right
        }
        bee.lastX = cx;
        bee.el.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scaleX(${bee.face})`;
    }

    if (still) {
        // Reduced motion: the bees rest in place.
        swarm.forEach((b, i) => { b.el.style.transform = `translate(${W() * (0.25 + i * 0.5)}px, ${H() * 0.3}px)`; });
        return;
    }

    let last = performance.now();
    function frame(now) {
        const dt = Math.min(50, now - last);
        last = now;
        // Ease the lean toward its target, so switching tabs never makes the bees jump.
        const target = lean();
        center.x += (target.x - center.x) * 0.0003 * dt;
        center.y += (target.y - center.y) * 0.0003 * dt;
        swarm.forEach((b) => place(b, now, dt));
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();

// ---------- Companion browser: grid, filters, profile popup ----------
(function companionBrowser() {
    const all = (window.COMPANIONS || []).filter(c => window.SHOW_SAMPLE_PROFILES || !c.sample);
    const grid = document.getElementById('companion-grid');
    const empty = document.getElementById('companion-empty');
    const count = document.getElementById('filter-count');
    const hairSelect = document.getElementById('filter-hair');
    const eyesSelect = document.getElementById('filter-eyes');
    const heightSelect = document.getElementById('filter-height');
    const dialog = document.getElementById('profile-dialog');
    const companionSelect = document.getElementById('companion');

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }
    function formatHeight(inches) {
        return inches ? `${Math.floor(inches / 12)}'${inches % 12}"` : null;
    }
    function heightBucket(inches) {
        if (!inches) return null;
        if (inches < 68) return 'short';
        if (inches < 72) return 'mid';
        return 'tall';
    }
    function initials(name) {
        return name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    }
    // Photo if we have one, otherwise (or if it fails to load) a colored initials avatar.
    function avatar(c, className) {
        const wrap = el('div', className);
        const fallback = () => {
            wrap.replaceChildren(el('span', 'avatar-initials', initials(c.name)));
            wrap.classList.add('avatar-fallback');
        };
        if (c.photo) {
            const img = el('img');
            img.src = c.photo;
            img.alt = `Photo of ${c.name}`;
            img.loading = 'lazy';
            img.onerror = fallback;
            wrap.appendChild(img);
        } else {
            fallback();
        }
        return wrap;
    }
    function chips(list, items) {
        list.replaceChildren(...items.filter(Boolean).map(t => el('li', 'chip', t)));
    }
    function traits(c) {
        return [
            formatHeight(c.heightIn) && `📏 ${formatHeight(c.heightIn)}`,
            c.hair && `💇 ${c.hair} hair`,
            c.eyes && `👀 ${c.eyes} eyes`
        ];
    }

    // Build filter options from the values companions actually have.
    function fillOptions(select, values) {
        [...new Set(values.filter(Boolean))].sort().forEach(v => {
            const opt = el('option', null, v);
            opt.value = v;
            select.appendChild(opt);
        });
    }
    fillOptions(hairSelect, all.map(c => c.hair));
    fillOptions(eyesSelect, all.map(c => c.eyes));

    // Booking form: only real companions can be chosen.
    all.filter(c => !c.sample).forEach(c => {
        const opt = el('option', null, `${c.name} (${c.school})`);
        opt.value = c.name;
        opt.dataset.id = c.id;
        companionSelect.appendChild(opt);
    });

    function bookCompanion(c) {
        const opt = [...companionSelect.options].find(o => o.dataset.id === c.id);
        if (opt) companionSelect.value = opt.value;
        if (dialog.open) dialog.close();
        // On phones the site is a tabbed app (mobile.js): jump to the Book tab instead of scrolling.
        if (window.CBFApp && window.CBFApp.isOn()) window.CBFApp.show('book', { push: true });
        else document.getElementById('consultation').scrollIntoView({ behavior: 'smooth' });
    }

    function openProfile(c) {
        document.getElementById('dialog-photo').replaceChildren(avatar(c, 'dialog-avatar'));
        document.getElementById('dialog-sample').hidden = !c.sample;
        document.getElementById('dialog-name').textContent = c.name;
        document.getElementById('dialog-meta').textContent =
            [c.school, c.year, c.major, c.from && `from ${c.from}`].filter(Boolean).join(' · ');
        chips(document.getElementById('dialog-traits'), traits(c));
        document.getElementById('dialog-bio').textContent = c.bio;
        chips(document.getElementById('dialog-interests'), c.interests || []);
        chips(document.getElementById('dialog-activities'), c.activities || []);
        document.getElementById('dialog-rate').textContent = c.rate || 'Rate set by companion';
        const book = document.getElementById('dialog-book');
        book.disabled = !!c.sample;
        book.textContent = c.sample ? 'Sample profile, not bookable' : `Book ${c.name}`;
        book.onclick = c.sample ? null : () => bookCompanion(c);
        dialog.showModal();
    }

    function card(c) {
        const article = el('article', 'companion-card');
        article.appendChild(avatar(c, 'card-photo'));
        if (c.sample) article.appendChild(el('span', 'sample-badge card-badge', 'Sample'));
        const body = el('div', 'card-body');
        const head = el('div', 'card-head');
        head.append(el('h3', null, c.name), el('span', 'card-school', c.school));
        body.appendChild(head);
        const traitList = el('ul', 'chip-list');
        chips(traitList, traits(c));
        body.appendChild(traitList);
        body.appendChild(el('p', 'card-bio', c.bio));
        body.appendChild(el('p', 'card-rate', c.rate || 'Rate set by companion'));
        const actions = el('div', 'card-actions');
        const view = el('button', 'btn btn-small', 'View Profile');
        view.type = 'button';
        view.addEventListener('click', () => openProfile(c));
        actions.appendChild(view);
        if (!c.sample) {
            const book = el('button', 'btn btn-small btn-filled', 'Book');
            book.type = 'button';
            book.addEventListener('click', () => bookCompanion(c));
            actions.appendChild(book);
        }
        body.appendChild(actions);
        article.appendChild(body);
        return article;
    }

    function render() {
        const h = heightSelect.value, hair = hairSelect.value, eyes = eyesSelect.value;
        const shown = all.filter(c =>
            (!h || heightBucket(c.heightIn) === h) &&
            (!hair || c.hair === hair) &&
            (!eyes || c.eyes === eyes));
        grid.replaceChildren(...shown.map(card));
        empty.hidden = shown.length > 0;
        current = shown;
        document.dispatchEvent(new CustomEvent('companions:update', { detail: shown }));
        count.textContent = (h || hair || eyes)
            ? `Showing ${shown.length} of ${all.length} companions`
            : `${all.length} companions`;
    }
    function clearFilters() {
        heightSelect.value = hairSelect.value = eyesSelect.value = '';
        render();
    }

    let current = all;
    // Used by the mobile swipe deck (mobile.js).
    window.CBFCompanions = { list: () => current, openProfile, book: bookCompanion, avatar, traits, formatHeight };

    [heightSelect, hairSelect, eyesSelect].forEach(s => s.addEventListener('change', render));
    document.getElementById('filter-clear').addEventListener('click', clearFilters);
    document.querySelector('[data-clear-filters]').addEventListener('click', clearFilters);
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    render();
})();

// ---------- Booking form: student verification + upload ----------
(function bookingForm() {
    const checkEmail = FormUtils.linkSchoolEmail(
        document.getElementById('school'), document.getElementById('school-email'));
    FormUtils.handleSubmit({
        form: document.getElementById('booking-form'),
        fileInputs: [document.getElementById('student-id')],
        submitButton: document.getElementById('booking-submit'),
        errorBox: document.getElementById('booking-error'),
        redirect: '/thank-you.html',
        beforeValidate: checkEmail
    });
})();
