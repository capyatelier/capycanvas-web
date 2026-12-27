import { initMenuField, setMenuValue } from './menu-field.js';

import { detectPlatform } from './platform.mjs';

interface AgentData { platform?: string; getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }> }
const agentData = () => (navigator as Navigator & { userAgentData?: AgentData }).userAgentData;

export function currentPlatform() {
  const agent = agentData();
  return detectPlatform(navigator.platform, navigator.userAgent, navigator.maxTouchPoints, {
    clientPlatform: agent?.platform, coarse: matchMedia('(pointer: coarse)').matches, noHover: matchMedia('(hover: none)').matches,
  });
}

async function armProcessor() {
  try {
    return (await agentData()?.getHighEntropyValues?.(['architecture']))?.architecture === 'arm';
  } catch {
    return false;
  }
}

export async function showArchitecture(platform: string) {
  const arm = platform === 'windows' && await armProcessor();
  for (const variant of document.querySelectorAll<HTMLElement>('[data-architecture]')) variant.hidden = (variant.dataset.architecture === 'arm') !== arm;
  return arm;
}

export function showPlatformPick(platform: string = currentPlatform()) {
  const pick = document.querySelector<HTMLElement>('[data-pick]');
  if (!pick) return;
  const options = [...pick.querySelectorAll<HTMLElement>('[data-platform]')];
  const choice = options.find(option => option.dataset.platform === platform) ?? options.find(option => option.dataset.platform === 'other');
  if (!choice) return;
  for (const option of options) option.hidden = option !== choice;
  pick.hidden = false;
  return choice;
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
