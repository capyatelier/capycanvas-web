const dark = { command: 'Dark Mode' };
const hide = (...panels) => panels.map(panel => ({ ifHas: `^${panel}$`, then: [{ menu: `^${panel}$`, choose: 'smallest', item: `Hide ${panel} panel` }] }));
const fit = zoomIn => [{ command: 'Fit canvas' }, ...Array.from({ length: zoomIn }, () => ({ command: 'Zoom in' }))];
const zen = [{ key: 'Tab' }, { gone: '^Main Menu$' }, { still: true }];
const workspace = name => [{ command: name }, { still: true }];
const oilPaint = [{ command: 'Oil Paint' }, { color: '#8fb558' }];
const darkGallery = [{ open: 'Green Valley' }, dark, { command: 'Close' }, { gallery: true }, { wait: '^Artwork$' }, { still: true }];
const recentColors = ['#f9c24b', '#7c4cc4', '#0f7f92', '#fa7860', '#171a55', '#4a1f78', '#1d2f9a', '#b8216f'];
const paintRecentColors = ([x, y]) => [
  { command: 'New layer' },
  ...recentColors.flatMap((hex, i) => [{ color: hex }, { stroke: [x, y + 12 * i, x + 40, y + 12 * i] }]),
  { command: 'Delete layer' },
];
const bubble = (target, to) => ({ drag: target, choose: 'largest', to });
const bubbleMenu = item => ({ menu: '^Brush color$', choose: 'largest', rim: true, item });
const artisticFilters = '^Dither Spread$|^Scatter$|^Crystallize$';
const tryHalftone = (corners, showArtistic) => [
  { command: 'Lasso selection' },
  { polygon: corners },
  ...showArtistic,
  { reveal: '^Halftone$', near: artisticFilters },
  { tap: '^Halftone$' },
];

export const screens = { tablet: [1280, 800], phone: [411, 891] };

export const devices = { android: { tablet: 'tablet', phone: 'pixel' }, ios: { tablet: 'ipad', phone: 'iphone' }, linux: { tablet: 'tablet' }, mac: { tablet: 'tablet' }, windows: { tablet: 'windows' } };

export const drawings = ['Green Valley', 'Misty Island', 'Shuttle Launch', 'Driftwood Riparium', 'Watercolor', 'Graphite', 'Bristles'];

export const onlyWhenOpened = ['Graphite', 'Bristles'];

export const scenes = {
  tablet: {
    paint: [
      { open: 'Green Valley' },
      dark,
      ...workspace('Paint'),
      ...hide('Diagnostics', 'Tool', 'Brush size'),
      ...oilPaint,
      { command: 'Brush size…', value: 70 },
      { touch: fit(2) },
      { desktop: [{ command: 'Fill view' }] },
    ],
    watercolor: [
      { open: 'Watercolor' },
      ...workspace('Sketch'),
      ...paintRecentColors([560, 300]),
      { command: 'Round Watercolor' },
      ...fit(0),
      bubble('^Brush color$', [215, 400]),
      bubbleMenu('Large'),
      bubbleMenu('Recent colors'),
      bubble('^Layers panel', [1130, 190]),
      bubble(' · Sculpt$', [965, 600]),
      bubble('^Watercolor · Brush$', [1110, 530]),
      ...zen,
    ],
    gallery: darkGallery,
    graphite: [
      { open: 'Graphite' },
      ...workspace('Sketch'),
      { command: 'Darker Pencil' },
      ...fit(0),
      { command: 'Actual Pixels' },
    ],
    zen: [
      { open: 'Misty Island' },
      ...workspace('Sketch'),
      { color: '#2f7fd6' },
      bubble('^Brush color$', [1120, 590]),
      bubbleMenu('Small'),
      ...fit(1),
      ...zen,
    ],
    editor: [
      { open: 'Bristles' },
      ...workspace('Sketch'),
      { desktop: fit(1) },
      { command: 'Bristle Dab' },
      { command: 'Edit Brush…' },
    ],
    effects: [
      { open: 'Shuttle Launch' },
      dark,
      ...workspace('Paint'),
      { menu: '^Tool Set$', choose: 'smallest', item: 'Collapse column' },
      { tap: '^Filters$', choose: 'top' },
      { touch: fit(1) },
      { desktop: [{ command: 'Fill view' }] },
      ...tryHalftone([[711, 444.5], [650, 799], [1272, 799], [1272, 90], [772, 90]], [{ tap: '^All filters$' }, { tap: '^Artistic$', choose: 'last' }]),
      { reveal: '^Crosshatch$', near: '^Brightness to Opacity$' },
    ],
    photo: [
      { open: 'Driftwood Riparium' },
      dark,
      ...workspace('Photo'),
      { command: 'Curves' },
      { tap: '^Log counts$' },
      ...hide('Properties'),
      { desktop: [{ command: 'Fill view' }] },
      { android: [{ command: 'Fill view' }, { command: 'Hand' }, { stroke: [640, 600, 640, 430] }] },
      { ios: [...fit(1), { command: 'Hand' }, { stroke: [640, 520, 640, 481] }] },
      { command: 'Spot Healing Brush' },
      { command: 'Save' },
      { gone: '^• Driftwood Riparium' },
      { still: true },
    ],
  },
  phone: {
    paint: [{ open: 'Green Valley' }, ...workspace('Paint'), ...oilPaint, ...fit(4)],
    watercolor: [{ open: 'Watercolor' }, { command: 'Round Watercolor' }, ...fit(0), ...zen],
    gallery: darkGallery,
    graphite: [{ open: 'Graphite' }, ...fit(1), { command: 'Hand' }, { stroke: [205, 400, 205, 500] }, { command: 'Darker Pencil' }],
    zen: [{ open: 'Misty Island' }, ...fit(4), ...zen],
    editor: [{ open: 'Bristles' }, { command: 'Bristle Dab' }, { command: 'Edit Brush…' }, { drag: '^Bristle Dab$', choose: 'largest', rim: true, to: [205, 470], hold: .05 }, { ios: [{ swipe: [205, 600, 205, 675] }] }],
    effects: [
      { open: 'Shuttle Launch' },
      dark,
      ...workspace('Photo'),
      ...fit(3),
      { command: 'Hand' },
      { stroke: [205, 520, 205, 460] },
      ...tryHalftone([[224, 518.5], [176, 887], [407, 887], [407, 150], [272, 150]], [{ tap: '^Filters panel$' }, { tap: '^Artistic$' }]),
      { reveal: '^Crosshatch$', near: '^Brightness to Opacity$' },
    ],
    photo: [
      { open: 'Driftwood Riparium' }, dark, ...workspace('Photo'), { command: 'Spot Healing Brush' }, ...fit(4), { command: 'Histogram' }, { tap: '^Log counts$' }, { command: 'Curves' },
      { android: [{ drag: [294.1, 747.8], to: [294.1, 736.9] }, { drag: [117.2, 805.8], to: [117.2, 816.7] }] },
      { ios: [{ drag: [297.9, 746.9], to: [297.9, 736.2] }, { drag: [112.9, 803.9], to: [112.9, 814.5] }] },
    ],
  },
};
