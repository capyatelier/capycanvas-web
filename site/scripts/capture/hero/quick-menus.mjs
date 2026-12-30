import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { wait } from '../workspace/studio.mjs';
import { paced } from './hand.mjs';
import { Pencil } from './pencil.mjs';

const brushes = { chips: 158, ink: 147 }, paint = { orange: 'f0643c', violet: 'a67ff9' };
const ground = fileURLToPath(new URL('./art/Plum.png', import.meta.url));
const essentials = 1, size = 110, tapped = [760, 430], squeezed = [330, 570];

const between = (list, at) => { const k = Math.min(list.length - 2, Math.floor(at)); return list[k] + (list[k + 1] - list[k]) * (at - k); };
const loops = (from, to, y, across, down, drift, lean) => Array.from({ length: (across.length - 1) * 8 + 1 }, (_, i) => {
  const angle = i / 4 * Math.PI - Math.PI / 2, u = i / 8 / (across.length - 1), size = 1 + .18 * Math.sin(i * 1.7) + .1 * Math.cos(i * .9), rise = Math.sin(angle) * between(down, i / 8) * size;
  return [from + (to - from) * u + Math.cos(angle) * between(across, i / 8) * size - (drift * u + rise) * lean, y + drift * u + rise];
});
const hatch = ([x, y], [right, top], length, slant, count) => Array.from({ length: count + 1 }, (_, i) => {
  const u = i / count, reach = length * (.62 + .38 * Math.sin(u * 2.9 + .2)) * (1 + .16 * Math.sin(i * 2.7) + .1 * Math.cos(i * 4.1)) * (i % 2 ? .5 : -.5), angle = slant + .09 * Math.sin(i * 1.3);
  return [x + (right - x) * (u + .018 * Math.sin(i * 3.1)) + Math.cos(angle) * reach, y + (top - y) * u + Math.sin(angle) * reach];
});
const orange = loops(170, 800, 270, [115, 115, 115, 115], [135, 135, 135, 135], 40, .25);
const violet = hatch([820, 470], [1130, 250], 235, .62, 13);
const ink = loops(100, 1110, 520, [104, 90, 126, 92, 84], [104, 92, 122, 96, 62], -40, .36).map(([x, y], i) => [x, y - 60 * Math.sin((x - 110) / 960 * Math.PI) ** 2 + 14 * Math.sin(i * .43)]);
const curling = { like: 108, axis: [[0, 1], [0, 1]], least: [40, 60] }, hatching = { like: 137, axis: [[.81, .58], [-.45, .9]], least: [30, 80] };
const strokes = {
  orange: paced(orange, { ...curling, stretch: 1.6, floor: .5, lift: .12 }),
  violet: paced(violet, { ...hatching, stretch: 1.2, floor: .4, lift: .1 }),
  ink: paced(ink, { ...curling, stretch: 1.65, thin: .5, floor: .05, lift: .14 }),
};
const hues = { violet: 122, blue: 38 };

const around = ([x, y], from, to) => Array.from({ length: 41 }, (_, i) => {
  const u = i / 40, angle = (from + (to - from) * u) * Math.PI / 180, radius = 139 + 6 * Math.sin(u * Math.PI) - 3 * u;
  return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
});
const settling = t => { const u = t ** .86; return u ** 3 * (10 - 15 * u + 6 * u * u); };

async function turn(hand, center, from, to) {
  const arc = around(center, hues[from], hues[to]);
  await hand.reach(arc[0]);
  await hand.dot.trace(arc, { seconds: .55 + Math.abs(hues[to] - hues[from]) / 210, press: .1, rest: .12, ease: settling });
}

async function scroll(hand, from, far) {
  await hand.reach(from, { width: 60 });
  await hand.dot.trace(Array.from({ length: 21 }, (_, i) => [from[0] + 5 * Math.sin(i / 20 * Math.PI), from[1] + far * i / 20]), { seconds: .5, press: .05, rest: .12, ease: settling });
}

async function settings({ app, device }) {
  await device.command('Quick Menus…');
  await wait(.8);
  await app.click(/^Color\. Opens with/, { role: 'button' });
  await wait(.6);
}

async function choices({ app, device }) {
  await app.click(/^Add…/, { role: 'button' });
  await wait(.6);
  await app.scroll([740, 500], 400, 4);
  await device.until(device.has(/^Double-tap/, 'button'));
}

const brush = (device, id) => device.dispatch({ type: 'select_brush', id });
const gesture = (device, kind, [x, y]) => device.evaluate(`capyCapture.pencilGesture(${JSON.stringify(kind)}, ${x}, ${y}); 1`);

export const quickMenus = {
  theme: 'dark', files: [[ground, 'Plum.png']], stage: [1280, 720], opening: true, alone: true,
  async prepare({ app, device }) {
    await app.open('Plum.png');
    await app.invoke('add_layer');
    await brush(device, brushes.ink);
    await app.size(84);
    await device.dispatch({ type: 'quick_menu', action: { action: 'open', menu: essentials, origin: [700, 330] } });
    await wait(.8);
    const ink = choose => app.box(/^Sumi Ink$/, { role: 'button', choose }), row = await ink('top');
    const [x, y] = await app.middle(/^Pencil$/, { role: 'button', choose: 'last' });
    for (let tries = 0; Math.abs((await ink('last')).center[1] - y) > 40; tries++) {
      assert.ok(tries < 4, 'Sumi Ink dragged into Essentials');
      await app.carry([row.x + 80, row.center[1]], [x - 4, y], .45 + .2 * tries);
    }
    await device.key('Escape');
    await brush(device, brushes.chips);
    await app.click(/^Edit Brush…$/, { role: 'button' });
    await app.set('Spacing', 22);
    await app.click(/^Close$/, { role: 'button' });
    await device.evaluate(`capyCapture.pencilSettings(JSON.stringify({ double_tap: 'switch_eraser', squeeze: 'show_tool_palette' })); 1`);
    await app.start('Sketch');
  },
  async ready({ app, device, dot, hand }) {
    await settings({ app, device });
    if (!await app.shows(/^Remove Pencil double-tap/, 'button')) {
      await choices({ app, device });
      await app.click(/^Double-tap/, { role: 'button' });
      await app.click(/^Replace$/, { role: 'button' });
    }
    await app.click(/^Remove Pencil double-tap/, { role: 'button' });
    await app.click(/^Close$/, { role: 'button' });
    await wait(.6);
    await brush(device, brushes.chips);
    await app.size(size);
    for (const color of ['orange', 'violet']) { await app.color(paint[color]); await hand.draw(strokes[color]); }
    hand.leaving = [0, 0];
    await new Pencil(hand).ready(tapped);
    await dot.place([250, 180]);
  },
  async record({ app, device, dot, hand }) {
    const pencil = new Pencil(hand, (kind, at) => gesture(device, kind, at));
    const press = async (pattern, role, { choose, look = 0, after = .2 } = {}) => {
      await hand.rest(look);
      const { center, width, height } = await app.box(pattern, { role, choose }), room = [width, height].map(side => side * .28);
      await hand.reach(center.map((v, i) => Math.max(v - room[i], Math.min(v + room[i], dot.at[i]))), { width: Math.min(width, height) });
      await hand.rest(.06);
      await dot.tap(.08);
      await hand.rest(after);
    };
    await press(/^Main Menu$/, 'button');
    await press(/^Preferences$/, 'menuitem', { look: .4, after: .3 });
    await press(/^Quick Menus$/, 'tab');
    await press(/^Color\. Opens with/, 'button', { look: 1, after: .3 });
    await press(/^Add…/, 'button', { look: .9, after: .3 });
    await hand.rest(.5);
    const squeeze = await app.box(/^Squeeze/, { role: 'button' });
    await scroll(hand, [squeeze.center[0], squeeze.y - 22], -100);
    await press(/^Double-tap/, 'button', { look: 1, after: .3 });
    const added = await app.box(/^Pencil double-tap/, { role: 'button' });
    await hand.reach([added.center[0] + 10, added.center[1] + added.height / 2 + 22], { width: 60 });
    await hand.rest(.8);
    await press(/^Close$/, 'button');
    await hand.reach(tapped, { width: 90 });
    await pencil.doubleTap(tapped);
    await turn(hand, tapped, 'violet', 'blue');
    await hand.reach(squeezed, { width: 90 });
    await pencil.squeeze(squeezed);
    await press(/^Sumi Ink$/, 'button', { choose: 'last', look: .6, after: .15 });
    await hand.reach(strokes.ink.path[0]);
    await hand.draw(strokes.ink, { fly: { seconds: .02 } });
    await hand.coast();
  },
  lead: .3, tail: .8,
};
