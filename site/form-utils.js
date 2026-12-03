/*
 * Shared helpers for Netlify forms with photo uploads (booking form + companion application).
 */
window.FormUtils = (function () {
  const SCHOOL_DOMAINS = { 'UC Berkeley': 'berkeley.edu', 'Stanford': 'stanford.edu' };
  const MAX_SUBMISSION_BYTES = 7.5 * 1024 * 1024; // Netlify Forms limit is 8 MB per submission

  // Keep the school email in sync with the chosen school.
  function linkSchoolEmail(schoolSelect, emailInput) {
    function check() {
      const domain = SCHOOL_DOMAINS[schoolSelect.value];
      const value = emailInput.value.trim().toLowerCase();
      const ok = !domain || !value || value.endsWith('@' + domain) || value.endsWith('.' + domain);
      emailInput.setCustomValidity(ok ? '' : `Please use your ${schoolSelect.value} email (ending in @${domain}).`);
    }
    schoolSelect.addEventListener('change', check);
    emailInput.addEventListener('input', check);
    return check;
  }

  // Shrink phone photos so uploads are fast and we keep less data. Falls back to the original file.
  async function shrinkImage(file, name) {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.8));
      return blob ? new File([blob], name + '.jpg', { type: 'image/jpeg' }) : file;
    } catch {
      return file;
    }
  }

  /*
   * Validates, shrinks every chosen photo, and submits the form to Netlify via fetch.
   * opts: { form, fileInputs: [input], submitButton, errorBox, redirect, beforeValidate }
   */
  function handleSubmit(opts) {
    const { form, fileInputs, submitButton, errorBox, redirect, beforeValidate } = opts;
    const label = submitButton.textContent;
    const fail = (msg) => {
      errorBox.textContent = msg;
      errorBox.hidden = false;
      submitButton.disabled = false;
      submitButton.textContent = label;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorBox.hidden = true;
      if (beforeValidate) beforeValidate();
      if (!form.reportValidity()) return;

      for (const input of fileInputs) {
        const f = input.files[0];
        if (f && !f.type.startsWith('image/')) return fail('Please upload photos only (JPG or PNG).');
      }

      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';
      try {
        const data = new FormData(form);
        let total = 0;
        for (const input of fileInputs) {
          const original = input.files[0];
          if (!original) { data.delete(input.name); continue; }
          const small = await shrinkImage(original, input.name);
          total += small.size;
          data.set(input.name, small, small.name);
        }
        if (total > MAX_SUBMISSION_BYTES) {
          throw new Error('Those photos are too large. Please try smaller ones or screenshots.');
        }
        const res = await fetch('/', { method: 'POST', body: data });
        if (!res.ok) throw new Error('Something went wrong sending this. Please try again.');
        window.location.href = redirect;
      } catch (err) {
        fail(err.message);
      }
    });
  }

  return { linkSchoolEmail, handleSubmit };
})();
