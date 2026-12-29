export const engineCards = [
  ['watercolor', 'watercolor', 'brushes/wet-media'], ['paint', 'paint-gouache', 'brushes/wet-media'], ['ink', 'ink-sumi-brush', 'illustration/ink'],
  ['graphite', 'graphite-tissue', 'brushes/dry-media'], ['blending', 'blending-marbling', 'drawing/blend-liquify'], ['comic', 'comic-layer-mask', 'layers/masks'],
  ['vector', 'vector-flood-fill', 'layers/vector'], ['liquify', 'liquify-push', 'drawing/blend-liquify'], ['effects', 'effects-live-halftone', 'filters/artistic-texture'],
  ['photo', 'photo-dodge-and-burn', 'retouch/dodge-burn'], ['hdr', 'hdr-paint', 'color-management/hdr'],
];
export const controllerCard = ['devices', 'input/pen'];
export const workspaceCards = [
  ['zen', 'tool-bubbles', 'customize/zen'], ['devices', 'devices', 'start/device-support'], ['toolbars', 'paint-dark', 'customize/toolbars'],
  ['workspaces', 'photo-dark', 'customize/workspaces'],
  ['hotkeys', 'paint-light', 'input/keyboard'], ['gallery', 'speed', 'files/open-save'],
];
export const tourImages = [...new Set([...engineCards.map(card => card[1]), controllerCard[0], ...workspaceCards.map(card => card[1])])];
