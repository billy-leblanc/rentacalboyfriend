(function applyForm() {
  // Height options 5'0" to 6'8", stored in inches to match companions.js (heightIn).
  const height = document.getElementById('height');
  for (let inches = 60; inches <= 80; inches++) {
    const opt = document.createElement('option');
    opt.value = inches;
    opt.textContent = `${Math.floor(inches / 12)}'${inches % 12}"`;
    height.appendChild(opt);
  }

  const bio = document.getElementById('bio');
  const bioCount = document.getElementById('bio-count');
  bio.addEventListener('input', () => { bioCount.textContent = bio.value.length; });

  // "Check all" for hangouts. It has no name, so it's never submitted, only the real choices are.
  const checkAll = document.getElementById('activities-all');
  const hangoutBoxes = [...document.querySelectorAll('input[name="activities[]"]')];
  function syncCheckAll() {
    const count = hangoutBoxes.filter(b => b.checked).length;
    checkAll.checked = count === hangoutBoxes.length;
    checkAll.indeterminate = count > 0 && count < hangoutBoxes.length;
  }
  checkAll.addEventListener('change', () => {
    hangoutBoxes.forEach(b => { b.checked = checkAll.checked; });
    syncCheckAll();
  });
  hangoutBoxes.forEach(b => b.addEventListener('change', syncCheckAll));

  // Personality presets: tap one to fill in a ready-made bio (and suggested hangouts).
  const VIBES = [
    { id: 'chill', label: '☕ The Chill One', activities: ['Coffee & boba', 'Walks', 'Movies'], interests: ['Movies & TV', 'Music', 'Food spots'],
      bio: "Easygoing and low-key, I'm the friend who makes any plan feel relaxed. Coffee, a slow walk, people-watching on campus, or just good conversation. No pressure, no awkward silences, just good vibes." },
    { id: 'party', label: '🎉 The Life of the Party', activities: ['Events & parties', 'Concerts'], interests: ['Music', 'Dancing', 'Sports'],
      bio: "I'm outgoing, I'll talk to anyone, and I love a good event. If you need a fun plus-one for a party, a game, or a concert who'll keep the energy up and make sure you have a great time, I'm your guy." },
    { id: 'adventurer', label: '🥾 The Adventurer', activities: ['Outdoors', 'Exploring the city', 'Walks'], interests: ['Hiking', 'Travel', 'Photography'],
      bio: "Always down to explore. Hikes, sunset spots, new neighborhoods, or a spontaneous trip into the city. If you've been wanting to get off campus and see more of the Bay, let's go find something new." },
    { id: 'study', label: '📚 The Study Buddy', activities: ['Study buddy', 'Coffee & boba'], interests: ['Reading', 'Tech'],
      bio: "Focused but friendly. I'm great company for a study session, a library grind, or a coffee break before a big exam. I'll keep you on track and make studying a lot less lonely." },
    { id: 'plus-one', label: '🎩 The Plus-One Pro', activities: ['Formal events', 'Dinner', 'Events & parties'], interests: ['Fashion', 'Dancing', 'Food spots'],
      bio: "Polished, reliable, and great at small talk. I clean up well for formals, galas, weddings, and fancy dinners, and I'll make sure you're comfortable and having a good time the whole night." },
    { id: 'creative', label: '🎨 The Creative', activities: ['Museums', 'Concerts', 'Movies'], interests: ['Art', 'Photography', 'Music'],
      bio: "Into art, music, film, and anything a little offbeat. Let's hit a museum, a gallery, a bookstore, or a live show, then talk about it over coffee after." },
    { id: 'foodie', label: '🍜 The Foodie', activities: ['Dinner', 'Coffee & boba', 'Exploring the city'], interests: ['Food spots', 'Cooking', 'Travel'],
      bio: "Ask me for a food recommendation and I'll give you ten. Ramen, boba, dessert spots, farmers markets. I'm always hunting for the next great bite and I love company on the hunt." },
    { id: 'comedian', label: '😂 The Comedian', activities: ['Events & parties', 'Coffee & boba', 'Walks'], interests: ['Comedy', 'Movies & TV', 'Gaming'],
      bio: "I don't take myself too seriously, and I'll probably make you laugh within five minutes. Perfect for when you need to de-stress, try something new, or just have an easy, fun hangout." },
    { id: 'helper', label: '🛠️ The Helper', activities: ['Help with tasks'], interests: ['Fitness', 'Tech', 'Sports'],
      bio: "Handy and happy to help. Moving boxes, building furniture, running errands, or tackling a project together. Tasks go faster and are way more fun with someone to talk to." }
  ];
  const picker = document.getElementById('vibe-picker');
  const personality = document.getElementById('personality');
  const activityBoxes = [...document.querySelectorAll('input[name="activities[]"]')];
  let lastPreset = '';

  VIBES.forEach(vibe => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'vibe-chip';
    chip.textContent = vibe.label;
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => {
      const current = bio.value.trim();
      if (current && current !== lastPreset &&
          !confirm('Replace what you wrote with the "' + vibe.label.replace(/^\S+\s/, '') + '" bio?')) return;
      bio.value = vibe.bio;
      lastPreset = vibe.bio;
      bioCount.textContent = bio.value.length;
      personality.value = vibe.label.replace(/^\S+\s/, '');
      picker.querySelectorAll('.vibe-chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
      // Suggest hangouts only if they haven't picked any yet.
      if (!activityBoxes.some(b => b.checked)) {
        activityBoxes.forEach(b => { if (vibe.activities.includes(b.value)) b.checked = true; });
        syncCheckAll();
      }
      // Same for interests: only suggest if none are picked yet.
      const interestBoxes = [...document.querySelectorAll('input[name="interests[]"]')];
      if (!interestBoxes.some(b => b.checked)) {
        interestBoxes.forEach(b => { if (vibe.interests.includes(b.value)) b.checked = true; });
      }
    });
    picker.appendChild(chip);
  });

  const checkEmail = FormUtils.linkSchoolEmail(
    document.getElementById('school'), document.getElementById('school-email'));
  FormUtils.handleSubmit({
    form: document.getElementById('apply-form'),
    fileInputs: [document.getElementById('photo-1'), document.getElementById('photo-2')],
    submitButton: document.getElementById('apply-submit'),
    errorBox: document.getElementById('apply-error'),
    redirect: '/apply-thanks.html',
    beforeValidate: checkEmail
  });
})();
