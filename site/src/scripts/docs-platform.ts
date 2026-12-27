import { initMenuField, setMenuValue } from './menu-field.js';

import { currentPlatform } from './platform.mjs';

interface AgentData { getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }> }

async function armProcessor() {
  try {
    return (await (navigator as Navigator & { userAgentData?: AgentData }).userAgentData?.getHighEntropyValues?.(['architecture']))?.architecture === 'arm';
  } catch {
    return false;
  }
}

export async function showArchitecture() {
  const arm = currentPlatform() === 'windows' && await armProcessor();
  for (const variant of document.querySelectorAll<HTMLElement>('[data-architecture]')) variant.hidden = (variant.dataset.architecture === 'arm') !== arm;
  return arm;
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
