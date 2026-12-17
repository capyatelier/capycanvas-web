import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const local = path => fileURLToPath(new URL(path, import.meta.url));
const bristles = JSON.parse(await readFile(local('painting/bristles.json'), 'utf8')).strokes;
const bristleBrushes = { BristlePaintbrush: 'Bristle Paintbrush' };
const around = (x, y, scaleX, scaleY = scaleX) => (px, py) => [x + (px - 960) * scaleX, y + (py - 430) * scaleY];

export const graphiteDrawing = local('painting/graphite.capy');

export const devices = {
  tablet: { width: 1280, height: 800, scale: 2 },
  phone: { width: 408, height: 888, scale: 2.625 },
};

const workspace = (e, name) => e.tap(`button:${name}$`);
const hidePanel = async (e, name) => { if (await e.has(`tab:${name}$`)) await e.menu(`tab:${name}$`, `Hide ${name} panel`); };
const blankPaper = async (e, width, height, name) => {
  await e.newDrawing({ name, width, height, paper: 'Cold press' });
  if (!e.phone) await workspace(e, 'Sketch');
  await e.command('Fit canvas');
  await e.command('Actual pixels');
};
const fit = async (e, zoomIn) => { await e.command('Fit canvas'); for (let i = 0; i < zoomIn; i++) await e.command('Zoom in'); };
const loadedOil = async e => { await e.brush('Loaded Oil'); await e.color('#8fb558'); };
const halftoneBeside = async (e, corners) => {
  await e.command('Lasso selection');
  await e.polygon(corners);
  await e.command('Halftone');
};
const recentColors = ['#f9c24b', '#7c4cc4', '#0f7f92', '#fa7860', '#171a55', '#4a1f78', '#1d2f9a', '#b8216f'];
const largest = found => found.sort((a, b) => b.w - a.w)[0];

export const scenes = {
  tablet: {
    async paint(e) {
      await e.openPicture('Green Valley');
      await workspace(e, 'Paint');
      for (const name of ['Diagnostics', 'Tool', 'Brush size']) await hidePanel(e, name);
      await loadedOil(e);
      await e.command('Brush size…', 70);
      if (!await e.has('tab:Layers$')) await e.tap('button:Layers$');
      await e.drag('tab:Color$', 190, 56);
      await e.drag('tab:Tool Set$', 206, 523);
      await fit(e, 2);
      await e.wheel(0, -64, { zoom: true, at: [656, 400] });
    },
    async watercolor(e) {
      await blankPaper(e, 2560, 1600, 'Watercolor');
      await e.brush('Round Wash');
      for (const hex of recentColors) {
        await e.color(hex);
        await e.stroke([[0, 600, 300, .3], [.2, 640, 320, .3]]);
      }
      await e.command('Clear Entire Layer');
      await e.dropPicture(local('painting/watercolor-tablet.webp'));
      await e.brush('Round Wash');
      await e.drag('button:Brush color$', 215, 400);
      await e.menu('button:Brush color$', 'Large', largest);
      await e.menu('button:Brush color$', 'Recent colors', largest);
      await e.drag('button:Layers panel', 1130, 190);
      await e.drag('button:Blend · Sculpt', 965, 600);
      await e.drag('button:Watercolor · Brush$', 1110, 530);
      await e.key('Tab');
    },
    async gallery(e) { await e.openFolder('Artwork'); },
    async graphite(e) {
      await e.openDrawing('Graphite');
      await workspace(e, 'Sketch');
      await e.brush('Shading Pencil');
      await e.command('Fit canvas');
    },
    async zen(e) {
      await e.resize(1280, 720);
      await e.openPicture('Misty Island');
      await workspace(e, 'Sketch');
      await e.color('#2f7fd6');
      await fit(e, 1);
      await e.drag('button:Brush color$', 1120, 590);
      await e.menu('button:Brush color$', 'Small', largest);
      await e.key('Tab');
    },
    async editor(e) {
      await blankPaper(e, 2560, 1600, 'Bristles');
      await e.replay(bristles, { brushes: bristleBrushes, size: 1.2, place: around(400, 365, .6) });
      await e.tap('button:.* · Brush$');
      if (await e.has('button:Edit Brush')) await e.tap('button:Edit Brush');
    },
    async effects(e) {
      await e.openPicture('Shuttle Launch');
      await workspace(e, 'Paint');
      await e.menu('tab:Tool Set$', 'Collapse column');
      await e.tap('tab:Filters');
      await fit(e, 1);
      await e.wheel(0, -84, { zoom: true, at: [556, 400] });
      await e.wheel(-66, -132, { at: [556, 400] });
      await halftoneBeside(e, [[772, 90], [650, 799], [1272, 799], [1272, 90]]);
      await e.tap('button:All filters');
      await e.tap('menuitemradio:Artistic');
    },
    async photo(e) {
      await e.resize(1440, 900);
      await e.openPicture('Driftwood Riparium');
      await workspace(e, 'Photo');
      await e.command('Curves');
      await e.tap('checkbox:Log counts');
      await hidePanel(e, 'Properties');
      await e.tap('button:Spot Healing');
      await e.command('Fit canvas');
      await e.wheel(0, 106, { zoom: true, at: [598, 390] });
      await e.wheel(0, 87, { at: [598, 390] });
    },
  },
  phone: {
    async paint(e) {
      await e.openPicture('Green Valley');
      await loadedOil(e);
      await fit(e, 3);
      await e.wheel(0, -62, { zoom: true });
      await e.wheel(105, 0);
    },
    async watercolor(e) {
      await blankPaper(e, 1082, 2345, 'Watercolor');
      await e.brush('Round Wash');
      await e.dropPicture(local('painting/watercolor-phone.webp'));
      await e.brush('Round Wash');
      await e.key('Tab');
    },
    async gallery(e) {
      await e.openFolder('Artwork');
      const { y } = await e.find('gridcell:Stone and Fern');
      await e.wheel(0, y - 207);
    },
    async graphite(e) {
      await e.openDrawing('Graphite');
      await e.brush('Shading Pencil');
      await fit(e, 3);
    },
    async zen(e) {
      await e.resize(408, 728);
      await e.openPicture('Misty Island');
      await fit(e, 4);
      await e.wheel(40, 0);
      await e.key('Tab');
    },
    async editor(e) {
      await blankPaper(e, 1600, 3200, 'Bristles');
      await e.replay(bristles, { brushes: bristleBrushes, size: .92, place: around(204, 372, .92 / 2.625, .95 / 2.625) });
      await e.command('Edit Brush');
      await e.tap('checkbox:Update last stroke');
    },
    async effects(e) {
      await e.openPicture('Shuttle Launch');
      await fit(e, 3);
      await e.wheel(0, -36, { zoom: true });
      await e.wheel(40, 0);
      await halftoneBeside(e, [[272, 62], [176, 887], [407, 887], [407, 62]]);
    },
    async photo(e) {
      await e.openPicture('Driftwood Riparium');
      await fit(e, 3);
      await e.wheel(0, -110, { zoom: true });
    },
  },
};
