import { initMenuField, setMenuValue } from './menu-field.js';

import { detectPlatform } from './platform.mjs';

export function currentPlatform() {
  const agent = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  return detectPlatform(navigator.platform, navigator.userAgent, navigator.maxTouchPoints, {
    clientPlatform: agent?.platform, coarse: matchMedia('(pointer: coarse)').matches, noHover: matchMedia('(hover: none)').matches,
  });
}

export function initPlatformNotes() {
  const picker = document.querySelector<HTMLDetailsElement>('.docs-platform');
  if (!picker) return;
  let saved: string | null = null;
  try { saved = localStorage.getItem('capycanvas.docs.platform'); } catch { /* Detection works without storage. */ }
  const valid = Array.from(picker.querySelectorAll<HTMLElement>('[role=option]'), option => option.dataset.value);
  const update = (value: string) => {
    setMenuValue(picker, value);
    document.querySelectorAll<HTMLElement>('[data-doc-platform]').forEach(section => {
      section.hidden = value !== 'all' && value !== section.dataset.docPlatform;
    });
  };
  update(saved && valid.includes(saved) ? saved : currentPlatform());
  picker.hidden = false;
  initMenuField(picker, (value: string) => {
    update(value);
    try { localStorage.setItem('capycanvas.docs.platform', value); } catch { /* The picker works without storage. */ }
  });
}
