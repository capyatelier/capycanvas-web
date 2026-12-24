import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { wait } from './studio.mjs';

const scripts = fileURLToPath(new URL('../../', import.meta.url));
const drawing = name => [`${scripts}store/screens/drawings/${name}.capy`, '', `${name}.capy`];
const tablet = name => [`${scripts}store/screens/drawings/tablet/${name}.capy`, '', `${name}.capy`];
const library = JSON.parse(await readFile(`${scripts}store/screens/library.json`, 'utf8'));
const sample = title => {
  const [path] = library.find(([, name]) => name === title);
  return [`${scripts}capture/files/${path}`, '', `${title}${path.slice(path.lastIndexOf('.'))}`];
};
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const dropbox = `window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('Dropbox', { create: true });`;
const artwork = ['Driftwood Riparium', 'Shuttle Launch', 'Misty Island', 'Green Valley'].map(name => [`${scripts}store/screens/drawings/${name}.capy`, 'Artwork', `${name}.capy`]);

const line = (from, to, steps = 20) => Array.from({ length: steps + 1 }, (_, i) => from.map((v, k) => v + (to[k] - v) * i / steps));
const loop = ([x, y], radius, turns = 1.25, steps = 30) => Array.from({ length: steps + 1 }, (_, i) => {
  const angle = Math.PI + turns * 2 * Math.PI * i / steps;
  return [x + radius * Math.cos(angle), y + radius * .8 * Math.sin(angle)];
});
const cloud = [line([62, 262], [150, 262]), loop([82, 250], 9), loop([107, 237], 12), loop([131, 249], 9), loop([107, 243], 7, 1, 24), line([76, 256], [138, 254])];

async function open(device, title) {
  await device.tap({ pattern: new RegExp(`^${escape(title)}, `), role: 'gridcell' }, device.has(/^Drawing canvas$/));
  await device.settle(1.2);
}

async function convert(device, file, title, tries = 2) {
  const saved = device.has(new RegExp(`^${escape(title)}, `), 'gridcell');
  await device.tap({ pattern: new RegExp(`^${escape(file)}, `), role: 'gridcell' }, device.has(/^Import “/));
  await device.tap({ pattern: /^Import$/, choose: 'last' }, device.has(/^Drawing canvas$/));
  await device.settle(1.5);
  try {
    await device.tap({ pattern: /^Gallery/, role: 'button', timeout: 10000 }, saved);
  } catch (error) {
    await device.reload();
    if (!await device.evaluate(saved)) {
      if (tries <= 1) throw error;
      return convert(device, file, title, tries - 1);
    }
  }
  await device.reload();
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

async function hideTab(device, name) {
  await device.press({ pattern: new RegExp(`^${name}$`), role: 'tab' });
  await device.tap(new RegExp(`^Hide ${name} panel$`), `!${device.has(new RegExp(`^${name}$`), 'tab')}`);
}

async function fill(device) {
  await device.tap(/^Main Menu$/, device.has(/^View$/));
  await wait(.8);
  await device.tap(/^View$/, device.has(/^Fill view$/));
  await device.tap(/^Fill view$/, `!${device.has(/^Fill view$/)}`);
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
      await app.command('Sketch');
      await color(app, '#2f7fd6');
      await app.command('Fill view');
      await quiet(app);
      await app.settle(1);
    },
    async record({ app, fingers: { hand }, hold, mark }) {
      const ring = [1120, 640], bubble = [640, 230];
      await hold(.9);
      mark('color');
      await hand.glide(await app.center(/^Brush color$/), .5);
      await hand.drag(ring, { seconds: .9, press: .15 });
      mark('tool');
      await hand.glide(await app.center(/^Pencil · Brush$/), .5);
      await hand.drag(bubble, { seconds: .8, press: .15 });
      mark('zen');
      await hand.glide(await app.center(/^Zen mode$/), .55);
      await hand.tap();
      await app.until(`!${app.has(/^Main Menu$|^File$/)}`, 5000);
      await hold(.45);
      mark('chooser');
      await hand.glide(bubble, .5);
      await hand.tap();
      await hold(.35);
      await hand.glide([bubble[0] + 80, bubble[1] - 26], .4);
      await hand.tap();
      await hold(.35);
      await hand.glide([bubble[0] + 241, bubble[1] - 20], .45);
      await hand.tap();
      mark('picked');
      await hold(.3);
      await hand.glide([930, 600], .6);
      await hold(1.3);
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
      for (const device of [computer, phone]) {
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
      await computer.command('Paint');
      await hideTab(computer, 'Diagnostics');
      await computer.command('Fill view');
      await computer.tap({ pattern: /^Gallery/, role: 'button' }, computer.has(/^Green Valley, /, 'gridcell'));
      await quiet(computer);
      await open(phone, 'Green Valley');
      await phone.command('Paint');
      await phone.command('One-finger drag');
      await phone.tap({ pattern: /^One-finger drag$/, role: 'combobox' }, phone.has(/^Draw$/, 'menuitemradio'));
      await phone.tap({ pattern: /^Draw$/, role: 'menuitemradio' }, `!${phone.has(/^Move canvas$/)}`);
      await phone.key('Escape');
      await phone.until(`!${phone.has(/^One-finger drag$/, 'combobox')}`);
      await phone.command('Acrylic Round');
      await phone.tap(/^Edit Brush size$/);
      await wait(.3);
      await phone.key('a', ['control']);
      await phone.type('64');
      await phone.key('Enter');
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
      await at(.5);
      mark('paint');
      await hand.glide(strokes[0][0], .35);
      let start = .9;
      for (const path of strokes) {
        await hand.glide(path[0], .06);
        await at(start);
        const seconds = path.length > 21 ? .26 : .16;
        await hand.trace(path, { seconds });
        start += seconds + .2;
      }
      await at(3.4);
      mark('save');
      await hand.glide(gallery, .3);
      await hand.tap();
      await phone.until(phone.has(/^Green Valley, /, 'gridcell'), 8000);
      await at(4.1);
      mark('computer');
      await Promise.all([
        studio.animate('phone', { x: 672, y: 36, k: .936 }, .7),
        studio.animate('computer', { opacity: 1 }, .7),
        hand.glide([430, 420], .7),
      ]);
      hand.device = computer;
      await hand.glide(await computer.center(/^Green Valley, /, { role: 'gridcell' }), .35);
      await hand.tap();
      await computer.until(computer.has(/^Drawing canvas$/), 8000);
      await at(5.7);
      mark('phone');
      hand.device = phone;
      await hand.glide(await phone.center(/^Green Valley, /, { role: 'gridcell' }), .4);
      await hand.tap();
      await phone.until(phone.has(/^Drawing canvas$/), 8000);
      await at(7);
      await hand.glide(rest, .4);
      await at(7.3);
      mark('return');
      await Promise.all([
        studio.animate('phone', { x: 345.9, y: 18, k: 1 }, .7),
        studio.animate('computer', { opacity: 0 }, .7),
      ]);
      await at(8.1);
    },
    async handoff({ phone }) {
      return { computer: [[await phone.read('Dropbox/Artwork/Green Valley.capy'), 'Artwork', 'Green Valley.capy']] };
    },
  },

  toolbars: {
    theme: 'light', stage: [1280, 800], dissolve: .6,
    devices: { app: { width: 1280, height: 800, scale: 1, x: 0, y: 0 } },
    files: { app: [sample('Scarlet Tree')] },
    fingers: { hand: [700, 610] },
    async prepare({ app }) {
      await convert(app, 'Scarlet Tree.clip', 'Scarlet Tree');
      await open(app, 'Scarlet Tree');
      await app.command('Paint');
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
      await hold(.8);
      mark('carry');
      const tab = await app.rect(/^Color$/, { role: 'tab' });
      const properties = await app.rect(/^Properties Tabs$/);
      await hand.glide(tab.center, .45);
      await hand.drag([properties.x + properties.width * .78, properties.center[1]], { seconds: 1.2, press: .2, amount: -.04, rest: .3 });
      await hold(.45);
      mark('fold');
      const column = await app.rect(/^Properties Tabs$|^Color Tabs$/);
      const edge = [column.x - 3, 640];
      await hand.glide(edge, .45);
      await hand.drag([1262, 640], { seconds: .8, press: .1 });
      await hold(.6);
      mark('unfold');
      await hand.glide([1256, 640], .4);
      await hand.drag(edge, { seconds: .8, press: .1 });
      mark('open');
      await hold(.3);
      await hand.glide([700, 610], .6);
      await hold(1.4);
    },
  },

  workspaces: {
    theme: 'dark', stage: [960, 600], background: '#f1e7d6', dissolve: .3,
    devices: {
      tablet: { width: 1280, height: 800, scale: .5508, x: 190.5, y: 30, layer: 1, body: { pad: 15.5, corner: 15.5, line: 1 } },
      phone: { host: 'b', replay: true, width: 892, height: 412, scale: .459, x: 30, y: 371, layer: 2, body: { pad: 5.3, corner: 23.2, line: 1 } },
    },
    files: { tablet: [sample('Below the Summit')], phone: [sample('Below the Summit')] },
    fingers: { left: { at: [700, 560], device: 'tablet' }, right: { at: [470, 585], device: 'phone' } },
    async prepare({ tablet, phone }) {
      await convert(tablet, 'Below the Summit.procreate', 'Below the Summit');
      await open(tablet, 'Below the Summit');
      await tablet.command('Paint');
      await hideTab(tablet, 'Diagnostics');
      await tablet.command('Photo');
      await tablet.settle(2.5);
      await tablet.command('Sketch');
      await tablet.command('Fill view');
      await tablet.pinch([640, 400], 200, 218, [0, 0], .4, 12);
      await quiet(tablet);
      await convert(phone, 'Below the Summit.procreate', 'Below the Summit');
      await open(phone, 'Below the Summit');
      await phone.until(phone.has(/^Blend · Sculpt$/));
      await fill(phone);
      await phone.settle(.8);
      await phone.drag([32, 20], [32, 240], .3, 18);
      await phone.until(`!${phone.has(/^Blend · Sculpt$/)}`, 5000);
      await quiet(phone);
      await phone.settle(1);
    },
    async record({ tablet, phone, fingers: { left, right }, at, mark }) {
      const [low, high] = [await phone.at([32, 240]), await phone.at([32, 20])];
      const swipe = to => right.drag(to, { seconds: .28, press: .03, rest: .05 });
      const beats = [['Paint', .8, [[low, high]]], ['Photo', 2.1, [[low, high]]], ['Sketch', 4.2, [[high, low], [high, low]]]];
      for (const [name, time, swipes] of beats) {
        const button = await tablet.center(new RegExp(`^${name}$`), { role: 'button' });
        await at(time - .4);
        mark(name);
        await Promise.all([
          left.glide(button, .35).then(() => left.tap()),
          (async () => {
            for (const [from, to] of swipes) {
              await right.glide(from, swipes.length > 1 ? .2 : .35);
              await swipe(to);
            }
          })(),
        ]);
      }
      await at(5.3);
      await Promise.all([left.glide([700, 560], .45), right.glide([470, 585], .45)]);
      await at(6);
    },
  },

  hotkeys: {
    theme: 'dark', stage: [640, 400], dissolve: .5,
    devices: { app: { width: 1280, height: 800, scale: .5, x: 0, y: 0 } },
    files: { app: [drawing('Shuttle Launch')] },
    fingers: { hand: [470, 330] },
    async prepare({ app }) {
      await open(app, 'Shuttle Launch');
      await app.command('Paint');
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
      await hold(.85);
      mark('select');
      await hand.glide(await app.center(/^Select$/), .45);
      await hand.tap();
      await app.until(app.has(/^Done$/), 5000);
      await hold(.2);
      mark('pick');
      const tiles = [];
      for (const title of ['Green Valley', 'Misty Island', 'Driftwood Riparium', 'Shuttle Launch', 'Watercolor', 'Graphite']) tiles.push(await app.center(new RegExp(`^${title}, `), { role: 'gridcell' }));
      for (const tile of tiles) {
        await hand.glide(tile, .24, .015);
        await hand.tap(.08);
        await hold(.06);
      }
      await hold(.3);
      mark('move');
      await hand.glide(await app.center(/^Move to folder$/), .45);
      await hand.tap();
      await app.until(app.has(/^New folder, /, 'gridcell'), 5000);
      await hold(.7);
      mark('folder');
      await hand.glide(await app.center(/^New folder, /, { role: 'gridcell' }), .45);
      await hand.tap();
      await app.until(`!${app.has(/^New folder, /, 'gridcell')}`, 5000);
      await hold(.3);
      await hand.glide([760, 590], .6);
      await hold(1.6);
    },
  },
};
