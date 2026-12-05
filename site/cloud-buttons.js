// Gives each button the doodle cloud that fits its shape: short, medium, or long.
// (A cloud stretched to the wrong width looks squished.)
(function () {
  const SELECTOR = '.btn:not(.icon-btn), .quiz-option';
  function fit(button) {
    const { width, height } = button.getBoundingClientRect();
    if (!width || !height) return; // hidden right now; refit when it shows
    const ratio = width / height;
    const size = ratio < 2.6 ? 's' : ratio < 3.9 ? 'm' : 'l';
    button.classList.remove('cloud-s', 'cloud-m', 'cloud-l');
    button.classList.add(`cloud-${size}`);
  }
  const fitAll = () => document.querySelectorAll(SELECTOR).forEach(fit);
  const resize = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
  const watch = (root) => {
    if (root.matches && root.matches(SELECTOR)) resize.observe(root);
    if (root.querySelectorAll) root.querySelectorAll(SELECTOR).forEach((b) => resize.observe(b));
  };
  watch(document);
  // Buttons added later (empty states, popups) get a cloud too.
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach(watch)))
    .observe(document.body, { childList: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  fitAll();
})();
