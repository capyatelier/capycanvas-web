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
