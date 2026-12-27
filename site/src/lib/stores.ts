import type { Platform } from './site';

interface Store { name: string; url: string; badge: string; extension: 'svg' | 'png' }
export const stores: Partial<Record<Platform, Store>> = {
  ipad: { name: 'App Store', url: 'https://apps.apple.com/app/id6819141246', badge: 'app-store', extension: 'svg' },
  android: { name: 'Google Play', url: 'https://play.google.com/store/apps/details?id=art.capycanvas.editor', badge: 'google-play', extension: 'png' },
  windows: { name: 'Microsoft Store', url: 'https://apps.microsoft.com/detail/9N1DDPKRFXHK', badge: 'microsoft-store', extension: 'svg' },
  mac: { name: 'Mac App Store', url: 'https://apps.apple.com/app/id6819141246?platform=mac', badge: 'mac-app-store', extension: 'svg' },
};
