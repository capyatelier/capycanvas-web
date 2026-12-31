import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { wait } from './studio.mjs';
import { escape, imported } from './fixtures.mjs';

const scripts = fileURLToPath(new URL('../../', import.meta.url));
const drawing = name => [`${scripts}store/screens/drawings/${name}.capy`, '', `${name}.capy`];
const tablet = name => [`${scripts}store/screens/drawings/tablet/${name}.capy`, '', `${name}.capy`];
const library = JSON.parse(await readFile(`${scripts}store/screens/library.json`, 'utf8'));
const sample = title => {
  const [path] = library.find(([, name]) => name === title);
  return [`${scripts}capture/files/${path}`, '', `${title}${path.slice(path.lastIndexOf('.'))}`];
};
const converted = title => imported(sample(title), title);

const dropbox = `window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('Dropbox', { create: true });`;
const artwork = ['Driftwood Riparium', 'Shuttle Launch', 'Misty Island', 'Green Valley'].map(name => [`${scripts}store/screens/drawings/${name}.capy`, 'Artwork', `${name}.capy`]);

const line = (from, to, steps = 20) => Array.from({ length: steps + 1 }, (_, i) => from.map((v, k) => v + (to[k] - v) * i / steps));
const loop = ([x, y], radius, turns = 1.25, steps = 30) => Array.from({ length: steps + 1 }, (_, i) => {
  const angle = Math.PI + turns * 2 * Math.PI * i / steps;
  return [x + radius * Math.cos(angle), y + radius * .8 * Math.sin(angle)];
});
const ring = JSON.parse(await readFile(new URL('enso.json', import.meta.url), 'utf8'));
const inked = width => { const s = 1 - Math.sqrt(Math.min(1, (1 - width) / .875)); return .5 * s + .5 * s * s; };
const traced = ({ samples }, [x, y], size) => {
  const between = (list, u) => {
    const i = Math.min(list.length - 2, Math.floor(u * (list.length - 1))), s = u * (list.length - 1) - i;
    return list[i].map((v, k) => v + (list[i + 1][k] - v) * s);
  };
  const lengths = [[0]];
  samples.forEach((at, i) => i && lengths.push([lengths[i - 1][0] + Math.hypot(at[0] - samples[i - 1][0], at[1] - samples[i - 1][1])]));
  return {
    points: samples.map(([dx, dy]) => [x + size * dx, y + size * dy]),
    pen: { ease: t => between(lengths, t)[0] / lengths.at(-1)[0], pressure: t => inked(between(samples, t)[2]), tilt: t => between(samples, t).slice(3) },
  };
};
const cloud = [line([62, 262], [150, 262]), loop([82, 250], 9), loop([107, 237], 12), loop([131, 249], 9), loop([107, 243], 7, 1, 24), line([76, 256], [138, 254])];

async function open(device, title) {
  await device.tap({ pattern: new RegExp(`^${escape(title)}, `), role: 'gridcell' }, device.has(/^Drawing canvas$/));
  await device.idle(20, 1.2);
}

async function color(device, hex) {
  if (!device.live) return;
  const shown = await device.evaluate(device.has(/^Edit Color$/));
  if (!shown) await device.tap(/^Brush color$/, device.has(/^Edit Color$/));
  await device.tap(/^Edit Color$/, device.has(/^Hex$/));
  await device.tap(/^Hex$/);
  await wait(.3);
  await device.key('a', ['control']);
  await device.type(hex.replace('#', ''));
  await device.key('Enter');
  await wait(.3);
  await device.tap(/^Use Color$/, `!${device.has(/^Use Color$/)}`);
  if (!shown && await device.evaluate(device.has(/^Edit Color$/))) await device.tap(/^Brush color$/, `!${device.has(/^Edit Color$/)}`);
}

const middle = ({ x, y, width, height }) => [x + width / 2, y + height / 2];

const titleBar = words => `(() => {
  const bar = [...document.querySelectorAll('.ctk-a11y [role=toolbar]')].find(n => ${words.pattern(/^Application header$/)}.test(n.getAttribute('aria-label'))).getBoundingClientRect();
  const tiles = [...document.querySelectorAll('.ctk-a11y [role=button]')].map(n => [n.getAttribute('aria-label'), n.getBoundingClientRect()])
    .filter(([, r]) => r.width > 0 && r.y >= bar.y && r.bottom <= bar.bottom)
    .map(([label, r]) => [label, [r.x + r.width / 2, r.y + r.height / 2]]).sort((a, b) => b[1][0] - a[1][0]);
  return { tiles, end: [bar.right - 4, bar.y + bar.height / 2] };
})()`;

export async function hideFullScreen(device, workspaces) {
  const { words } = device.studio, fullScreen = words.pattern(/^Full Screen$/);
  for (const workspace of workspaces) {
    await device.command(workspace);
    if (!device.live || !await device.evaluate(device.has(/^Full Screen$/, 'button'))) continue;
    const { tiles, end } = await device.evaluate(titleBar(words));
    const right = tiles.slice(0, tiles.findIndex(([label]) => fullScreen.test(label)) + 1), last = tiles[0][1];
    const listed = label => device.has(new RegExp(`^${escape(label)}$`), 'listitem');
    await device.press(right.at(-1)[1]);
    await device.tap(/^Customize Title Bar/, device.has(/^Done$/));
    await device.settle(2.5);
    for (const [label] of right) {
      await device.drag(last, middle(await device.find(/^Space$/, { role: 'listitem' })), .6, 30, .5);
      await device.until(listed(label), 5000);
    }
    for (const [label] of right.slice(0, -1).reverse()) {
      await device.drag(middle(await device.find(new RegExp(`^${escape(label)}$`), { role: 'listitem' })), end, .6, 30, .5);
      await device.until(`!${listed(label)}`, 5000);
    }
    await device.tap(/^Done$/, `!${device.has(/^Done$/)}`);
    await device.until(`!${device.has(/^Full Screen$/, 'button')}`, 5000);
  }
}

async function brushSize(device, brush, size) {
  await device.command(brush);
  await device.tap(/^Edit Brush size$/);
  await wait(.3);
  await device.key('a', ['control']);
  await device.type(String(size));
  await device.key('Enter');
}

async function hideTab(device, name) {
  await device.press({ pattern: new RegExp(`^${name}$`), role: 'tab' });
  await device.tap(new RegExp(`^Hide ${name} panel$`), `!${device.has(new RegExp(`^${name}$`), 'tab')}`);
}

async function fill(device) {
  if (await device.bridged()) return device.dispatch({ type: 'invoke', command: 'fill_view' });
  await device.tap(/^Main Menu$/, device.has(/^View$/));
  await wait(.8);
  await device.tap(/^View$/, device.has(/^Fill view$/));
  await device.tap(/^Fill view$/, `!${device.has(/^Fill view$/)}`);
}

async function fingerDraw(device) {
  if (await device.bridged()) return device.dispatch({ type: 'preferences', action: { type: 'edit', id: 'finger_drawing', value: 1 } });
  await device.command('One-finger drag');
  await device.tap({ pattern: /^One-finger drag$/, role: 'combobox' }, device.has(/^Draw$/, 'menuitemradio'));
  await device.tap({ pattern: /^Draw$/, role: 'menuitemradio' }, `!${device.has(/^Move canvas$/)}`);
  await device.key('Escape');
  await device.until(`!${device.has(/^One-finger drag$/, 'combobox')}`);
}

async function quiet(device, pattern = /^Fully converted|^Saved|^Opened/) {
  await device.until(`!${device.has(pattern)}`, 30000);
}

export const scenes = {
  zen: {
    theme: 'light', stage: [1280, 800], dissolve: .6,
    devices: { app: { width: 1280, height: 800, scale: 1, x: 0, y: 0 } },
    files: { app: [drawing('Misty Island')] },
    fingers: { hand: [930, 600] },
    async prepare({ app }) {
      await open(app, 'Misty Island');
      await app.command('Paint');
      await brushSize(app, 'Sumi Brush', 54);
      await app.command('Pencil');
      await hideFullScreen(app, ['Sketch']);
      await color(app, '#1c2433');
      await app.command('Fill view');
      await quiet(app);
      await app.settle(1);
    },
    async record({ app, fingers: { hand }, hold, mark }) {
      const wheel = [1120, 640], bubble = [310, 245], enso = traced(ring, [640, 250], 150);
      await hold(.5);
      mark('color');
      await hand.glide(await app.center(/^Brush color$/), .6);
      await hand.drag(wheel, { seconds: .85, press: .05 });
      await hold(.2);
      mark('tool');
      await hand.glide(await app.center(/^Pencil · Brush$/), .6);
      await hand.drag(bubble, { seconds: .95, press: .03, ease: 'early' });
      await hold(.2);
      mark('zen');
      await hand.glide(await app.center(/^Zen mode$/), .6);
      await hand.tap();
      await app.until(`!${app.has(/^Main Menu$|^File$/)}`, 5000);
      await hold(.35);
      mark('chooser');
      await hand.glide(bubble, .5);
      await hand.tap();
      await hold(.35);
      await hand.glide([bubble[0] + 80, bubble[1] - 26], .4);
      await hand.tap();
      await hold(.35);
      await hand.glide([bubble[0] + 250, bubble[1] - 104], .45);
      await hand.tap();
      mark('picked');
      await hold(.15);
      await hand.glide(enso.points[0], .4);
      mark('enso');
      await hand.stroke(enso.points, { seconds: 3.2, rest: 0, vanish: true, ...enso.pen });
      await hold(1.3);
    },
  },

  together: {
    theme: 'light', stage: [960, 600], background: '#e9e4da', dissolve: .5,
    devices: {
      tablet: { width: 1280, height: 800, scale: .5508, x: 190.5, y: 30, layer: 1, body: { pad: 15.5, corner: 15.5, line: 1 } },
      phone: { host: 'b', replay: true, width: 892, height: 412, scale: .459, x: 30, y: 371, layer: 2, body: { pad: 5.3, corner: 23.2, line: 1 } },
    },
    files: { tablet: [drawing('Misty Island')], phone: [drawing('Misty Island')] },
    fingers: { left: { at: [700, 330], device: 'tablet' }, right: { at: [330, 500], device: 'phone' } },
    async prepare({ tablet, phone }) {
      await open(tablet, 'Misty Island');
      await hideFullScreen(tablet, ['Sketch']);
      await open(phone, 'Misty Island');
      for (const device of [tablet, phone].filter(({ live }) => live)) {
        await device.idle(20, 1);
        await device.dispatch({ type: 'select_brush', id: 147 });
        await device.dispatch({ type: 'set_brush_size', value: 54 });
        await device.dispatch({ type: 'select_brush', id: 2 });
        await device.dispatch({ type: 'set_color', rgba: [...(device === phone ? [240, 112, 92] : [28, 36, 51]).map(value => value / 255), 1] });
        await device.dispatch({ type: 'invoke', command: 'fill_view' });
      }
      await phone.settle(.8);
      await phone.pinch([446, 206], 150, 150, [0, 44], .5, 16);
      await quiet(tablet);
      await quiet(phone);
      await phone.settle(1);
    },
    async record({ tablet, phone, fingers: { left, right }, at, mark }) {
      const on = async (finger, point, glide) => { await finger.glide(point, glide); await finger.tap(); };
      const wheel = await tablet.at([1120, 640]), bubble = [310, 245];
      const near = (x, y) => tablet.at([bubble[0] + x, bubble[1] + y]);
      const [first, second] = [traced(ring, await tablet.at([640, 250]), 150 * .5508), traced(ring, await phone.at([446, 146]), 104.5 * .459)];
      const hues = await Promise.all(Array.from({ length: 41 }, (_, i) => 3.783 - 2.236 * i / 40).map(turn => phone.at([678 + 124 * Math.cos(turn), 232 + 124 * Math.sin(turn)])));
      const bubbles = async () => {
        await at(.5);
        mark('color');
        await left.glide(await tablet.center(/^Brush color$/), .6);
        await left.drag(wheel, { seconds: .85, press: .05 });
        await at(2.3);
        mark('tool');
        await left.glide(await tablet.center(/^Pencil · Brush$/), .6);
        await left.drag(await near(0, 0), { seconds: .95, press: .03, ease: 'early' });
      };
      const navy = async () => {
        await at(.5);
        await on(right, await phone.center(/^Brush color$/), .55);
        await at(1.5);
        await right.glide(hues[0], .35);
        await right.trace(hues, { seconds: .85 });
        await right.glide(await phone.at([702, 151]), .28);
        await right.drag(await phone.at([656, 286]), { seconds: .7, press: .05, rest: .08 });
      };
      await Promise.all([bubbles(), navy()]);
      await at(4.1);
      mark('zen');
      await Promise.all([on(left, await tablet.center(/^Zen mode$/), .6), on(right, await phone.center(/^Pencil · Brush$/), .75)]);
      await at(5.3);
      mark('brushes');
      await Promise.all([on(left, await near(0, 0), .5), on(right, await phone.at([550, 318]), .6)]);
      await at(6.3);
      await Promise.all([on(left, await near(80, -26), .45), on(right, await phone.at([742, 166]), .6)]);
      await at(7.2);
      mark('picked');
      await Promise.all([on(left, await near(236, -150), .5), on(right, await phone.at([300, 200]), .55)]);
      await at(8.1);
      await Promise.all([left.glide(first.points[0], .9), on(right, await phone.center(/^Capy \(Zen Mode\)$/), .6)]);
      await at(9.1);
      await right.glide(second.points[0], .55);
      await at(9.8);
      mark('enso');
      await Promise.all([
        left.stroke(first.points, { seconds: 3.2, rest: 0, vanish: true, ...first.pen }),
        right.stroke(second.points, { seconds: 3.2, rest: 0, vanish: true, ...second.pen }),
      ]);
      await at(14.6);
    },
  },

  devices: {
    theme: 'light', stage: [960, 600], background: '#2f6a35', dissolve: .6,
    devices: {
      computer: { mirror: true, width: 1280, height: 800, scale: .75, x: 0, y: 0, layer: 1, opacity: 0 },
      phone: { host: 'b', replay: true, width: 412, height: 892, scale: .6164, x: 345.9, y: 18, layer: 2, body: { pad: 7.1, corner: 31.2, line: 1 } },
    },
    files: { computer: [], phone: [] },
    fingers: { hand: { at: [660, 450], device: 'phone' } },
    async before({ computer, phone }, extra) {
      for (const device of [computer, phone].filter(Boolean)) {
        await device.seed([...artwork, ...(extra[device.id] || [])], 'Dropbox');
        await device.inject(dropbox);
      }
    },
    async prepare({ computer, phone }) {
      await phone.resize(1280, 800);
      for (const device of [computer, phone]) {
        await device.tap(/^Add folder$/, device.has(/^Artwork$/, 'button'));
        await device.tap({ pattern: /^Artwork$/, role: 'button' }, device.has(/^Green Valley, /, 'gridcell'));
      }
      await open(computer, 'Green Valley');
      await hideFullScreen(computer, ['Paint']);
      await hideTab(computer, 'Diagnostics');
      await computer.command('Fill view');
      await computer.tap({ pattern: /^Gallery/, role: 'button' }, computer.has(/^Green Valley, /, 'gridcell'));
      await quiet(computer);
      await open(phone, 'Green Valley');
      await phone.command('Paint');
      await fingerDraw(phone);
      await brushSize(phone, 'Acrylic Round', 64);
      await color(phone, '#fffaf0');
      await phone.resize(412, 892);
      await phone.until(phone.has(/^Main Menu$/));
      await phone.settle(1);
      await phone.tap({ pattern: /^Gallery/, role: 'button' }, phone.has(/^Green Valley, /, 'gridcell'));
      await phone.settle(3);
      await open(phone, 'Green Valley');
      await fill(phone);
      await quiet(phone);
      await phone.settle(1);
    },
    async record({ studio, computer, phone, fingers: { hand }, at, mark }) {
      const rest = [660, 450];
      const strokes = await Promise.all(cloud.map(path => Promise.all(path.map(point => phone.at(point)))));
      const gallery = await phone.center(/^Gallery/, { role: 'button' });
      await at(.7);
      mark('paint');
      await hand.glide(strokes[0][0], .4);
      let start = 1.2;
      for (const path of strokes) {
        await hand.glide(path[0], .08);
        await at(start);
        const seconds = path.length > 21 ? .4 : .26;
        await hand.trace(path, { seconds });
        start += seconds + .28;
      }
      await at(5.3);
      mark('save');
      await hand.glide(gallery, .4);
      await hand.tap();
      await phone.until(phone.has(/^Green Valley, /, 'gridcell'), 8000);
      await at(6.4);
      mark('computer');
      await Promise.all([
        studio.animate('phone', { x: 672, y: 36, k: .936 }, .8),
        studio.animate('computer', { opacity: 1 }, .8),
        hand.glide([430, 420], .8),
      ]);
      hand.device = computer;
      await hand.glide(await computer.center(/^Green Valley, /, { role: 'gridcell' }), .45);
      await hand.tap();
      await computer.until(computer.has(/^Drawing canvas$/), 8000);
      await at(8.6);
      mark('phone');
      hand.device = phone;
      await hand.glide(await phone.center(/^Green Valley, /, { role: 'gridcell' }), .5);
      await hand.tap();
      await phone.until(phone.has(/^Drawing canvas$/), 8000);
      await at(10.3);
      mark('rest');
      await hand.glide(rest, .5);
      await at(12.6);
    },
    async handoff({ phone }) {
      return { computer: [[await phone.read('Dropbox/Artwork/Green Valley.capy'), 'Artwork', 'Green Valley.capy']] };
    },
  },

  toolbars: {
    theme: 'light', stage: [1280, 800], dissolve: .6,
    devices: { app: { width: 1280, height: 800, scale: 1, x: 0, y: 0 } },
    files: { app: [converted('Scarlet Tree')] },
    fingers: { hand: [700, 610] },
    async prepare({ app }) {
      await open(app, 'Scarlet Tree');
      await hideFullScreen(app, ['Paint']);
      await hideTab(app, 'Diagnostics');
      const column = await app.find(/^Properties Tabs$/);
      await app.drag([column.x - 3, 640], [1262, 640], .8);
      await app.settle(.6);
      await app.drag([1256, 640], [column.x - 3, 640], .8);
      await app.command('Fill view');
      await quiet(app);
      await app.settle(1);
    },
    async record({ app, fingers: { hand }, hold, mark }) {
      await hold(1);
      mark('carry');
      const tab = await app.rect(/^Color$/, { role: 'tab' });
      const properties = await app.rect(/^Properties Tabs$/);
      await hand.glide(tab.center, .55);
      await hand.drag([properties.x + properties.width * .78, properties.center[1]], { seconds: 1.2, press: .2, amount: -.04, rest: .3 });
      await hold(.7);
      mark('fold');
      const column = await app.rect(/^Properties Tabs$|^Color Tabs$/);
      const edge = [column.x - 3, 640];
      await hand.glide(edge, .55);
      await hand.drag([1262, 640], { seconds: .9, press: .1 });
      await hold(.8);
      mark('lift');
      const tool = await app.rect(/^Eyedropper/, { role: 'button' });
      const flip = await app.rect(/^Flip view horizontally/, { role: 'button', choose: 'top' });
      await hand.glide(tool.center, .7);
      await hand.drag([flip.x + flip.width + 26, flip.center[1]], { seconds: 1, lifted: () => app.until(app.has(/^Remove Tool$/, 'menuitem'), 5000) });
      mark('placed');
      await hold(.8);
      await hand.glide([700, 610], .6);
      await hold(1.3);
    },
  },

  workspaces: {
    theme: 'dark', stage: [960, 600], background: '#f1e7d6', dissolve: .3,
    devices: {
      tablet: { width: 1280, height: 800, scale: .5508, x: 190.5, y: 30, layer: 1, body: { pad: 15.5, corner: 15.5, line: 1 } },
      phone: { host: 'b', replay: true, width: 892, height: 412, scale: .459, x: 30, y: 371, layer: 2, body: { pad: 5.3, corner: 23.2, line: 1 } },
    },
    files: { tablet: [converted('Below the Summit')], phone: [converted('Below the Summit')] },
    fingers: { left: { at: [600, 112], device: 'tablet' }, right: { at: [92, 505], device: 'phone' } },
    async prepare({ tablet, phone }) {
      await open(tablet, 'Below the Summit');
      await hideFullScreen(tablet, ['Paint']);
      await hideTab(tablet, 'Diagnostics');
      await hideFullScreen(tablet, ['Photo']);
      await tablet.settle(2.5);
      await hideFullScreen(tablet, ['Sketch']);
      await tablet.command('Fill view');
      await tablet.pinch([640, 400], 200, 218, [0, 0], .4, 12);
      await quiet(tablet);
      await open(phone, 'Below the Summit');
      await phone.until(phone.has(/^Blend · Sculpt$/));
      await fill(phone);
      await phone.settle(.8);
      await phone.pinch([446, 206], 200, 216, [0, 0], .4, 12);
      await phone.settle(.8);
      await phone.drag([32, 20], [32, 240], .3, 18);
      await phone.until(`!${phone.has(/^Blend · Sculpt$/)}`, 5000);
      await quiet(phone);
      await phone.settle(1);
    },
    async record({ tablet, phone, fingers: { left, right }, at, mark }) {
      const [low, high] = [await phone.at([32, 240]), await phone.at([32, 20])];
      const swipe = to => right.drag(to, { seconds: .35, press: .03, rest: .05 });
      const beats = [['Paint', 1.4, [[low, high]]], ['Photo', 4.6, [[low, high]]], ['Sketch', 7.8, [[high, low], [high, low]]]];
      for (const [name, time, swipes] of beats) {
        const button = await tablet.center(new RegExp(`^${name}$`), { role: 'button', choose: 'last' });
        await at(time - .4);
        mark(name);
        await Promise.all([
          left.glide(button, .45).then(() => left.tap()),
          (async () => {
            for (const [from, to] of swipes) {
              await right.glide(from, swipes.length > 1 ? .25 : .45);
              await swipe(to);
            }
          })(),
        ]);
      }
      await tablet.until(`!${tablet.has(/^File$/)}`, 5000);
      await at(10.6);
      await Promise.all([left.glide([600, 112], .6), right.glide([92, 505], .6)]);
      await at(12.3);
    },
  },

  hotkeys: {
    theme: 'dark', stage: [640, 400], dissolve: .5,
    devices: { app: { width: 1280, height: 800, scale: .5, x: 0, y: 0 } },
    files: { app: [drawing('Shuttle Launch')] },
    fingers: { hand: [470, 330] },
    async prepare({ app }) {
      await open(app, 'Shuttle Launch');
      await hideFullScreen(app, ['Paint']);
      await hideTab(app, 'Diagnostics');
      await app.command('Fill view');
      await quiet(app);
      await app.settle(1);
    },
    async record({ studio, app, fingers: { hand }, hold, mark }) {
      const zoom = 1.83, corner = [372, 85];
      await hold(.8);
      mark('settings');
      await hand.glide(await app.center(/^Settings$/), .5);
      await hand.tap();
      await app.until(app.has(/^Keyboard Shortcuts$/, 'tab'), 5000);
      await hold(.25);
      await hand.glide(await app.center(/^Keyboard Shortcuts$/, { role: 'tab' }), .4);
      await hand.tap();
      await app.until(app.has(/^Preset$/), 5000);
      mark('move in');
      await studio.animate('app', { k: zoom, x: -zoom * .5 * corner[0], y: -zoom * .5 * corner[1] }, .7);
      await hand.glide(await app.center(/^Preset$/, { choose: 'largest' }), .35);
      await hand.tap();
      await app.until(app.has(/^Krita Style$/), 5000);
      await hold(.2);
      await hand.glide(await app.center(/^Krita Style$/), .35);
      await hand.tap();
      await app.until(`!${app.has(/^Krita Style$/, 'menuitem')}`, 5000);
      await hold(.2);
      mark('search');
      await hand.glide(await app.center(/^Search or press a shortcut$/), .35);
      await hand.tap();
      await hold(.15);
      await app.type('flip view', .45);
      await app.until(app.has(/^Flip view vertically$/), 5000);
      await hold(.45);
      mark('add');
      await hand.glide(await app.center(/^Flip view vertically$/, { choose: 'largest' }), .35);
      await hand.tap();
      await app.until(app.has(/^Add Shortcut$/), 5000);
      await hold(.2);
      await hand.glide(await app.center(/^Add Shortcut$/), .3);
      await hand.tap();
      await app.until(app.has(/^Cancel$/), 5000);
      await hold(.3);
      mark('keys');
      await app.key('m', ['shift']);
      await app.until(app.has(/^Shift\+M$/), 5000);
      await hold(.35);
      await hand.glide(await app.center(/^Add$/), .3);
      await hand.tap();
      await app.until(`!${app.has(/^Cancel$/)}`, 5000);
      mark('added');
      await hold(.8);
      await hand.glide(await app.center(/^Close$/, { choose: 'last' }), .35);
      await hand.tap();
      await app.until(`!${app.has(/^Add Shortcut$/)}`, 5000);
      await hold(.3);
      mark('close');
      const close = await app.find(/^Close$/, { choose: 'top' });
      const closed = studio.animate('app', { k: 1, x: 0, y: 0 }, .6);
      await hand.glide([(close.x + close.width / 2) * .5, (close.y + close.height / 2) * .5], .6);
      await closed;
      await hand.tap();
      await app.until(`!${app.has(/^Keyboard Shortcuts$/, 'tab')}`, 5000);
      await hold(.3);
      await hand.glide([470, 330], .5);
      await hold(.9);
    },
  },

  gallery: {
    theme: 'dark', stage: [1040, 650], dissolve: .6,
    devices: { app: { width: 1040, height: 650, scale: 1, x: 0, y: 0 } },
    files: {
      app: [
        ...library.map(([, title]) => title).filter(title => !['Green Valley', 'Misty Island', 'Shuttle Launch', 'Driftwood Riparium'].includes(title)).reverse().map(sample),
        tablet('Bristles'), tablet('Graphite'), tablet('Watercolor'),
        drawing('Shuttle Launch'), drawing('Driftwood Riparium'), drawing('Misty Island'), drawing('Green Valley'),
      ],
    },
    fingers: { hand: [760, 590] },
    async prepare({ app }) {
      await app.until(app.has(/^Green Valley, /, 'gridcell'), 30000);
      await app.tap([700, 625]);
      await wait(.4);
      await app.tap([700, 625]);
      await app.settle(2.5);
    },
    async record({ app, fingers: { hand }, hold, mark }) {
      await hold(1.2);
      mark('select');
      await hand.glide(await app.center(/^Select$/), .55);
      await hand.tap();
      await app.until(app.has(/^Done$/), 5000);
      await hold(.6);
      mark('pick');
      const tiles = [];
      for (const title of ['Green Valley', 'Misty Island', 'Driftwood Riparium', 'Shuttle Launch', 'Watercolor', 'Graphite']) tiles.push(await app.center(new RegExp(`^${title}, `), { role: 'gridcell' }));
      for (const tile of tiles) {
        await hand.glide(tile, .32, .015);
        await hand.tap(.08);
        await hold(.12);
      }
      await hold(.7);
      mark('move');
      await hand.glide(await app.center(/^Move to folder$/), .55);
      await hand.tap();
      await app.until(app.has(/^New folder, /, 'gridcell'), 5000);
      await hold(1.2);
      mark('folder');
      await hand.glide(await app.center(/^New folder, /, { role: 'gridcell' }), .55);
      await hand.tap();
      await app.until(`!${app.has(/^New folder, /, 'gridcell')}`, 5000);
      await hold(.7);
      await hand.glide([760, 590], .6);
      await hold(1.8);
    },
  },
};
