const dark = { command: 'Dark Mode' };
const hide = (...panels) => panels.map(panel => ({ ifHas: `^${panel}$`, then: [{ menu: `^${panel}$`, choose: 'smallest', item: `Hide ${panel} panel` }] }));
const fit = zoomIn => [{ command: 'Fit canvas' }, ...Array.from({ length: zoomIn }, () => ({ command: 'Zoom in' }))];
const zen = [{ key: 'Tab' }, { gone: '^Main Menu$' }, { still: true }];
const workspace = name => [{ command: name }, { still: true }];
const oilPaint = [{ command: 'Oil Paint' }, { color: '#8fb558' }];
const darkGallery = [{ open: 'Green Valley' }, dark, { command: 'Close' }, { gallery: true }, { folder: 'Artwork' }];
const recentColors = ['#f9c24b', '#7c4cc4', '#0f7f92', '#fa7860', '#171a55', '#4a1f78', '#1d2f9a', '#b8216f'];
const paintRecentColors = ([x, y]) => [
  { command: 'New layer' },
  ...recentColors.flatMap((hex, i) => [{ color: hex }, { stroke: [x, y + 12 * i, x + 40, y + 12 * i] }]),
  { command: 'Delete layer' },
];
const bubble = (target, to) => ({ drag: target, choose: 'top', to });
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

export const drawings = {
  tablet: ['Green Valley', 'Misty Island', 'Shuttle Launch', 'Driftwood Riparium', 'tablet/Watercolor', 'tablet/Graphite', 'tablet/Bristles'],
  phone: ['Green Valley', 'Misty Island', 'Shuttle Launch', 'Driftwood Riparium', 'phone/Watercolor', 'phone/Graphite', 'phone/Bristles'],
};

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
      ...fit(2),
    ],
    watercolor: [
      { open: 'Watercolor' },
      ...workspace('Sketch'),
      { command: 'Round Watercolor' },
      ...paintRecentColors([560, 300]),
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
      ...fit(1),
      bubble('^Brush color$', [1120, 590]),
      bubbleMenu('Small'),
      ...zen,
    ],
    editor: [
      { open: 'Bristles' },
      ...workspace('Sketch'),
      { command: 'Bristle Dab' },
      { command: 'Edit Brush…' },
    ],
    effects: [
      { open: 'Shuttle Launch' },
      dark,
      ...workspace('Paint'),
      { menu: '^Tool Set$', choose: 'smallest', item: 'Collapse column' },
      { tap: '^Filters$', choose: 'top' },
      ...fit(1),
      ...tryHalftone([[711, 444.5], [650, 799], [1272, 799], [1272, 90], [772, 90]], [{ tap: '^All filters$' }, { tap: '^Artistic$', choose: 'last' }]),
    ],
    photo: [
      { open: 'Driftwood Riparium' },
      dark,
      ...workspace('Photo'),
      { command: 'Curves' },
      { tap: '^Log counts$' },
      ...hide('Properties'),
      { command: 'Spot Healing Brush' },
      ...fit(0),
    ],
  },
  phone: {
    paint: [{ open: 'Green Valley' }, ...workspace('Paint'), ...oilPaint, ...fit(3)],
    watercolor: [{ open: 'Watercolor' }, { command: 'Round Watercolor' }, ...fit(0), ...zen],
    gallery: [...darkGallery, { reveal: '^Stone and Fern' }],
    graphite: [{ open: 'Graphite' }, { command: 'Darker Pencil' }, ...fit(1)],
    zen: [{ open: 'Misty Island' }, ...fit(4), ...zen],
    editor: [{ open: 'Bristles' }, { command: 'Bristle Dab' }, { command: 'Edit Brush…' }, { drag: '^Bristle Dab$', choose: 'largest', rim: true, to: [205, 470], hold: .05 }],
    effects: [
      { open: 'Shuttle Launch' },
      dark,
      ...workspace('Paint'),
      ...fit(3),
      ...tryHalftone([[224, 518.5], [176, 887], [407, 887], [407, 150], [272, 150]], [{ tap: '^Filters panel$' }, { tap: '^Artistic$' }]),
    ],
    photo: [{ open: 'Driftwood Riparium' }, dark, ...workspace('Photo'), ...fit(3)],
  },
};
