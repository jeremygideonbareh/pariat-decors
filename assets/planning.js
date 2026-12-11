(() => {
  'use strict';
  const savedKey = 'pariat.saved-projects.v1';
  const draftKey = 'pariat.inquiry-draft.v1';
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function shortlist() {
    const value = read(savedKey);
    return new Set(Array.isArray(value) ? value.filter(item => typeof item === 'string') : []);
  }
  const saves = [...document.querySelectorAll('[data-save-project]')];
  const tools = document.querySelector('.archive-tools');
  const cards = [...document.querySelectorAll('.gallery [data-project]')];
  const form = document.querySelector('.brief-form');
  const references = form ? [...form.querySelectorAll('[name=inspiration]')] : [];
  const search = tools?.querySelector('[data-project-search]');
  const type = tools?.querySelector('[data-project-type]');
  const onlySaved = tools?.querySelector('[data-saved-filter]');
  function filterCards(animate = false) {
    if (!tools) return;
    const saved = shortlist();
    const term = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
      const matches = (!type.value || card.dataset.category === type.value) &&
        (!onlySaved.checked || saved.has(card.dataset.project)) &&
        card.querySelector('a').textContent.toLowerCase().includes(term);
      const wasHidden = card.hidden;
      card.hidden = !matches;
      if (matches) {
        count++;
        if (animate && wasHidden && document.documentElement.dataset.motion === 'on') {
          card.animate([{opacity: .25, transform: 'translateY(24px) scale(.97)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: (count - 1) * 40, easing: 'ease-out'});
        }
      }
    }
    tools.querySelector('[data-result-count]').textContent = count ? count + (count === 1 ? ' project' : ' projects') : 'No matching projects. Try another search or reset the filters.';
    window.ScrollTrigger?.refresh();
  }
  function syncSaved() {
    const saved = shortlist();
    for (const button of saves) {
      const active = saved.has(button.dataset.saveProject);
      button.hidden = false;
      button.textContent = active ? 'Saved ✓' : 'Save project';
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', (active ? 'Remove from saved projects: ' : 'Save project: ') + button.dataset.name);
    }
    for (const input of references) {
      const included = saved.has(input.value);
      if (input.closest('label').hidden && included) input.checked = true;
      if (!included) input.checked = false;
      input.closest('label').hidden = !included;
    }
    if (form) {
      form.querySelector('.brief-projects').hidden = references.every(input => input.closest('label').hidden);
      form.dispatchEvent(new Event('input'));
    }
    filterCards();
  }
  for (const button of saves) button.addEventListener('click', () => {
    const saved = shortlist();
    const id = button.dataset.saveProject;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    try { localStorage.setItem(savedKey, JSON.stringify([...saved])); }
    catch { button.textContent = 'Saving unavailable on this device'; return; }
    syncSaved();
    if (button.closest('[hidden]')) onlySaved?.focus();
  });
  if (tools) {
    tools.hidden = false;
    tools.addEventListener('input', () => filterCards(true));
    tools.querySelector('[data-reset-search]').addEventListener('click', () => {
      search.value = ''; type.value = ''; onlySaved.checked = false;
      filterCards(true);
    });
  }
  const share = document.querySelector('[data-share-project]');
  if (share) {
    share.hidden = false;
    share.addEventListener('click', async () => {
      const status = share.parentElement.querySelector('[role=status]');
      try { await navigator.clipboard.writeText(share.dataset.shareProject); status.textContent = 'Project link copied.'; }
      catch {
        const field = document.createElement('input');
        field.readOnly = true;
        field.value = share.dataset.shareProject;
        field.setAttribute('aria-label', 'Project link to copy');
        status.replaceChildren(field); field.focus(); field.select();
      }
    });
  }
  syncSaved();
  window.addEventListener('storage', event => { if (!event.key || event.key === savedKey) syncSaved(); });
  window.addEventListener('pageshow', event => { if (event.persisted) syncSaved(); });
  if (!form) return;

  const fields = ['occasion','service','place','guests','eventDate','notes'];
  const status = form.querySelector('[role=status]');
  const forget = form.querySelector('[data-forget-draft]');
  const draft = read(draftKey);
  if (draft && typeof draft === 'object' && !Array.isArray(draft)) {
    const linkedService = new URLSearchParams(location.search).get('service');
    for (const name of fields) {
      if (name === 'service' && [...form.elements.service.options].some(option => linkedService && option.value === linkedService)) continue;
      if (typeof draft[name] === 'string') form.elements[name].value = draft[name];
    }
    if (Array.isArray(draft.excluded)) references.forEach(input => { if (draft.excluded.includes(input.value)) input.checked = false; });
    form.dispatchEvent(new Event('input'));
    forget.hidden = false;
    status.textContent = 'Draft restored from this device.';
  }
  form.querySelector('[data-save-draft]').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const value = Object.fromEntries(fields.map(name => [name, form.elements[name].value]));
    value.excluded = references.filter(input => !input.closest('label').hidden && !input.checked).map(input => input.value);
    try {
      localStorage.setItem(draftKey, JSON.stringify(value)); forget.hidden = false;
      status.textContent = 'Draft saved on this device.';
    } catch { status.textContent = 'Device storage is unavailable. You can download your draft.'; }
  });
  forget.addEventListener('click', () => {
    try { localStorage.removeItem(draftKey); forget.hidden = true; status.textContent = 'Saved draft deleted.'; }
    catch { status.textContent = 'Device storage is unavailable.'; }
  });
  form.querySelector('[data-download-brief]').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const file = new Blob([form.elements.message.value + '\n'], {type: 'text/plain;charset=utf-8'});
    const href = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = href; link.download = 'Pariat-Decors-event-inquiry.txt';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
})();
