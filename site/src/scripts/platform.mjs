/** @param {string} platform @param {string} userAgent @param {number} touchPoints @param {{ clientPlatform?: string, coarse?: boolean, noHover?: boolean }} hints */
export function detectPlatform(platform, userAgent, touchPoints, hints = {}) {
  if (/iPad|iPhone|iPod/.test(userAgent) || (/Mac/.test(platform) && touchPoints > 1)) return 'ipad';
  if (/Android/.test(userAgent) || hints.clientPlatform === 'Android') return 'android';
  if (/CrOS/.test(userAgent) || hints.clientPlatform === 'Chrome OS') return 'all';
  if (/Win/.test(platform)) return 'windows';
  if (/Mac/.test(platform)) return 'mac';
  if (/Linux/i.test(platform)) {
    if (/arm|aarch64/i.test(platform) && touchPoints > 1 && hints.coarse && hints.noHover) return 'android';
    return 'linux';
  }
  return 'all';
}

export function currentPlatform() {
  return detectPlatform(navigator.platform, navigator.userAgent, navigator.maxTouchPoints, {
    clientPlatform: navigator.userAgentData?.platform, coarse: matchMedia('(pointer: coarse)').matches, noHover: matchMedia('(hover: none)').matches,
  });
}

/** @param {string} platform */
export function showPlatformPick(platform) {
  const pick = document.querySelector('[data-pick]');
  const options = [...pick.querySelectorAll('[data-platform]')];
  const choice = options.find(option => option.dataset.platform === platform) ?? options.find(option => option.dataset.platform === 'other');
  for (const option of options) option.hidden = option !== choice;
  pick.hidden = false;
  const join = document.querySelector('[data-join]');
  if (!join) return;
  join.href = `#${choice.dataset.panel}`;
  join.textContent = choice.dataset.link;
  join.parentElement.hidden = false;
}
