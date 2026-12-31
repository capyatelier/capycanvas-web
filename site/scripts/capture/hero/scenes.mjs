import { fileURLToPath } from 'node:url';
import { wait } from '../workspace/studio.mjs';
import { like, pen, replay, trace } from './hand.mjs';
import { quickMenus } from './quick-menus.mjs';

const art = name => fileURLToPath(new URL(`./art/${name}`, import.meta.url));
const drawing = name => fileURLToPath(new URL(`../../store/screens/drawings/${name}`, import.meta.url));
const vary = reach => (Math.random() - .5) * reach;

const petals = (center, grow = 1) => {
  const at = (radius, angle) => [center[0] + grow * radius * Math.cos(angle * Math.PI / 180), center[1] + grow * radius * Math.sin(angle * Math.PI / 180)];
  return {
    flick: (hand, name, from, to, { hop = .16, ...feel } = {}) => hand.draw(replay(name, at(...from), at(...to), { seconds: .3, force: .9, floor: .05, ...feel }), { fly: { seconds: hop } }),
    curl: (hand, points, feel) => hand.draw(trace(points.map(point => at(...point)), { like: 142, force: .9, thin: .15, floor: .06, lift: .16, ...feel }), { fly: { seconds: .2 } }),
  };
};

const flower = (() => {
  const button = [1567, 34], wheel = [262, 560];
  const { flick, curl } = petals([800, 432]);
  const swatches = { violet: [184, 660], purple: [166, 682], magenta: [208, 675], pink: [195, 701], rose: [316, 674], coral: [328, 701], orange: [340, 660], amber: [357, 683], sun: [360, 640] };
  const rings = [
    ['violet', 150, .28, .05, async hand => { await flick(hand, 85, [112, 7], [392, -5.5], { seconds: .42 }); }],
    ['purple', 46, .46, .1, async hand => { await curl(hand, [[130, 12.5], [215, 11], [292, 6.5], [352, 1]], { speed: 760 }); }],
    ['magenta', 112, .42, 0, async hand => { await flick(hand, 79, [292, 12.8], [120, 12.8], { seconds: .24, flip: true }); }],
    ['pink', 20, .5, .08, async hand => { await flick(hand, 83, [110, 5], [318, 4], { seconds: .17, force: .8 }); await flick(hand, 16, [120, 9], [262, 8.4], { seconds: .13, force: .7, hop: .1 }); }],
    ['rose', 84, .4, 0, async hand => { await curl(hand, [[212, 10], [186, 3], [140, 0], [90, 0]], { speed: 620 }); }],
    ['orange', 58, .47, .12, async hand => { await flick(hand, 87, [46, 12.8], [168, 12.8], { seconds: .26 }); }],
    ['amber', 15, .42, .04, async hand => { await flick(hand, 17, [40, 6], [206, 6.5], { seconds: .15, force: .85 }); await flick(hand, 97, [212, 6.5], [217, 6.5], { seconds: .08, force: 1, hop: .1 }); }],
    ['sun', 40, .44, 0, async hand => { await flick(hand, 14, [20, 0], [74, 0], { seconds: .16 }); await flick(hand, 97, [14, 6], [20, 6], { seconds: .08, force: 1 }); }],
  ];
  const putBack = async app => {
    const { x, y, width } = await app.box(/^Brush color/, { choose: 'largest' });
    if (width < 100) return;
    await app.menu([x + width / 2, y + 6]);
    await app.click(/^Put back$/, { role: 'menuitem' });
    await wait(.6);
  };
  return {
    theme: 'dark', files: [[art('Mandala.png'), 'Mandala.png']], skip: .72, hold: .3,
    async prepare({ app, dot }) {
      await app.open('Mandala.png');
      await app.start('Sketch');
      await app.palette(95);
      await app.workspace('Paint');
      await app.device.command('Kaleidoscope');
      await app.set('Segments', 14);
      await app.set('Center Y', 36);
      await app.click(/^Mandala layer row$/, { role: 'listitem' });
      await app.workspace('Sketch');
      await app.view();
      await app.device.command('Acrylic Round');
      await app.slide('Color pickup', .4);
      await app.color('ffffff');
      await app.size(150);
      await dot.place(button);
      await dot.drag(wheel, { seconds: .8, press: .05, ease: 'early' });
      await wait(.7);
      const { x, y, width } = await app.box(/^Brush color/, { choose: 'largest' });
      await app.menu([x + width / 2, y + 6]);
      await app.click(/^Palette$/, { role: 'menuitemcheckbox' });
      if (await app.shows(/^Palette$/, 'menuitemcheckbox')) await app.device.key('Escape');
      await wait(.4);
    },
    async ready({ app, dot }) {
      await putBack(app);
      await app.color('ffffff');
      await app.size(150);
      await dot.place([1290, 250]);
    },
    async record({ app, dot, hand, slowly }) {
      await slowly(3, async () => {
        await hand.fly(button, { seconds: .4 });
        await dot.drag(wheel, { seconds: .8 * hand.slow, press: .05, ease: 'early' });
        await hand.rest(.12);
        for (const [color, size, hop, pause, paint] of rings) {
          await hand.tap(swatches[color].map(v => v + vary(7)), hop, 0);
          await app.size(size);
          await paint(hand);
          await hand.rest(pause);
        }
        await hand.fly([1330, 640], { seconds: .6 });
      });
    },
    tail: 2, lead: .3,
    async reset({ app }) { await app.undo(11); },
  };
})();

const jellyfish = (() => {
  const mirror = ([x, y]) => [1744 - x, y];
  const thinning = s => Math.min(1, .82 + s * 1.4) * (1 - .34 * s) * (s > .84 ? Math.max(.05, 1 - ((s - .84) / .16) ** 1.4) : 1);
  const tentacles = [
    () => replay(167, [989, 227.5], mirror([452, 186]), { part: [.41, .905], anchor: .42, seconds: 1.9, force: 1, shape: s => thinning(s) * Math.min(1, .55 + s * 9), flip: true }),
    () => replay(166, [972, 256], mirror([505, 620]), { part: [.775, .955], seconds: 1.75, force: 1, shape: thinning, flip: true }),
  ];
  const brush = 'Double-Loaded Acrylic Flat';
  const edit = async app => {
    await app.device.command(brush);
    for (let i = 0; i < 3 && !await app.shows(/^Edit Brush/); i++) await app.tap([1318, 32]);
    await app.click(/^Edit Brush/, { role: 'button' });
    await wait(.7);
  };
  const tab = (app, name) => app.click(new RegExp(`^${name}$`), { role: 'tab' });
  const inEditor = async (app, label, share) => {
    const at = await app.device.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=slider]')].filter(n => n.getAttribute('aria-label') === ${JSON.stringify(label)}).map(n => n.getBoundingClientRect()).filter(r => r.width > 0 && r.x > 1000).map(r => [r.x + 2 + (r.width - 4) * ${share}, r.y + r.height / 2])[0]`);
    await app.click(at, { hold: .1 });
  };
  const close = async app => { for (let i = 0; i < 2; i++) { await app.device.key('Escape'); await wait(.3); } };
  return {
    theme: 'dark', files: [[art('Jellyfish.jpg'), 'Jellyfish.jpg']], moving: true,
    async prepare({ app, hand }) {
      await app.open('Jellyfish.jpg');
      await app.start('Sketch');
      await app.device.command(brush);
      for (const color of ['ffd658', '2c0d03']) { await app.color(color); await app.device.key('x'); await wait(.4); }
      await edit(app);
      await tab(app, 'Tip');
      await app.click(/^Round$/, { role: 'radio' });
      await inEditor(app, 'Roundness', 1);
      await tab(app, 'Texture');
      await inEditor(app, 'Texture strength', 0);
      await tab(app, 'Blending');
      await inEditor(app, 'Threshold', 0);
      await tab(app, 'Dynamics');
      await app.tap(/^Pressure$/, { role: 'button' });
      await inEditor(app, 'Brush size', .95);
      await close(app);
      await edit(app);
      await tab(app, 'Second tip');
      await app.scroll([1420, 800], -400, 20);
      await app.choose([art('Tentacle Line.png')], () => app.tap(/^Import tip image/, { role: 'button' }));
      await app.device.key('Escape');
      await wait(.4);
      await app.workspace('Paint');
      await app.device.command('Domain Warp');
      await app.set('Distortion', 20);
      await app.set('Pattern size', 256);
      await app.set('Speed', .27);
      await app.click(/^Jellyfish layer row$/, { role: 'listitem' });
      await app.tap(/^New layer/, { role: 'button' });
      await app.workspace('Sketch');
      await app.view();
      await app.device.command(brush);
      await app.size(16);
      for (const tentacle of tentacles) await hand.draw(tentacle(), { fly: { seconds: .3 } });
      await wait(1);
      await app.undo(2);
    },
    async ready({ dot }) { await dot.place([1104, 330]); },
    async record({ hand, slowly }) {
      await slowly(2.6, async () => {
        await hand.rest(.35);
        await hand.draw(tentacles[0](), { fly: { seconds: .45 }, hover: .06 });
        await hand.draw(tentacles[1](), { fly: { seconds: .6, arc: .1 }, hover: .05 });
        await hand.fly([1250, 880], { seconds: .6 });
        await hand.rest(2.1);
      });
    },
    lead: .05, tail: .05,
    async reset({ app }) { await app.undo(2); },
  };
})();

const hare = (() => {
  const placed = points => points.map(([x, y]) => [x + 40, y + 21]);
  const arc = ([x, y], angle, bend, length, power) => {
    const points = [[x, y]], count = 70;
    for (let i = 0; i < count; i++) { const a = (angle + bend * ((i + .5) / count) ** power) * Math.PI / 180; x += Math.cos(a) * length / count; y += Math.sin(a) * length / count; points.push([x, y]); }
    return points;
  };
  const whiskers = [
    [[901, 457], -27, 40, 440, 79, .21, .42], [[897, 438], -46, 52, 318, 19, .17, .17], [[906, 494], -7, 21, 402, 142, .23, .2], [[904, 475], -17, 34, 286, 87, .16, .15],
    [[902, 526], 13, 37, 352, 83, .19, .22], [[906, 509], 5, 24, 226, 16, .13, .14], [[897, 543], 27, 33, 248, 85, .15, .19], [[899, 447], -60, 38, 168, 13, .12, .24],
  ];
  const whisker = (hand, [from, angle, bend, length, name, seconds, hop]) => hand.draw(pen(arc(placed([from])[0], angle, bend, length, 1.35 + name % 5 * .12), like(name),
    { seconds: seconds * 1.35, force: 1, floor: .015, shape: s => Math.min(1.6, 1.75 * (1 - s) ** .85 + .02) }), { fly: { seconds: hop } });
  const left = [[812, 572], [774, 600], [716, 624], [650, 622], [594, 592], [556, 540], [554, 484], [588, 452], [628, 464], [634, 498], [608, 512]];
  const right = [[806, 578], [850, 594], [902, 598], [956, 578], [998, 538], [1014, 488], [998, 450], [966, 446], [954, 472], [972, 490]];
  const swell = (peak, end) => s => s < peak ? .5 + .5 * Math.sin(Math.PI / 2 * s / peak) : end + (1 - end) * (1 - (s - peak) / (1 - peak)) ** 1.25;
  const tufts = [[85, [800, 566], [662, 600], false, .8, .16, .24], [16, [782, 590], [604, 578], true, .7, .19, .13], [19, [768, 606], [690, 628], false, .6, .12, .12], [83, [816, 572], [932, 578], true, .72, .15, .2], [87, [842, 598], [986, 546], false, .55, .17, .13]];
  const moustache = async hand => {
    await hand.draw(trace(placed(left), { speed: 1000, like: 142, radius: 150, force: 1, thin: .1, floor: .04, lift: .1, shape: swell(.24, .12) }), { fly: { seconds: .42 } });
    await hand.draw(trace(placed(right), { speed: 1080, like: 79, radius: 130, force: .92, thin: .1, floor: .04, lift: .12, shape: swell(.2, .1) }), { fly: { seconds: .3 } });
    for (const [name, from, to, flip, force, seconds, hop] of tufts) await hand.draw(replay(name, ...placed([from, to]), { flip, seconds, force, floor: .05 }), { fly: { seconds: hop } });
  };
  const pullOut = async (app, name, to) => {
    const row = new RegExp(`^${name},`), floating = new RegExp(`^${name}`);
    await app.device.command(name);
    for (let turn = 0; turn < 3 && !await app.shows(floating, 'button'); turn++) {
      if (!await app.shows(row, 'listitem')) await app.tap([1318, 32]);
      for (let i = 0; i < 15 && !(await app.shows(row, 'listitem') && (await app.box(row, { role: 'listitem' })).height > 60); i++) await app.scroll([1400, 400], 120, 1);
      const { x, y, height } = await app.box(row, { role: 'listitem' });
      await app.carry([x + 150, y + height / 2], [760, 860]);
      await app.device.key('Escape');
      await wait(.6);
    }
    await app.carry(await app.middle(floating, { role: 'button' }), to);
  };
  return {
    theme: 'light', files: [[art('Hare Face.jpg'), 'Hare Face.jpg']],
    async prepare({ app, dot, hand }) {
      await app.open('Hare Face.jpg');
      await app.start('Sketch');
      await app.device.command('New layer');
      await app.workspace('Sketch');
      await app.view();
      await pullOut(app, 'Pointy Pencil', [1040, 205]);
      await pullOut(app, 'Spott', [1180, 205]);
      await dot.place([1200, 700]);
      await app.tap(/^Spott/, { role: 'button' });
      await app.size(64);
      await app.color('20130d');
      await moustache(hand);
      await app.undo(7);
    },
    async ready({ app, dot }) {
      await app.tap(/^Pointy Pencil/, { role: 'button' });
      await app.size(18);
      await app.color('20130d');
      await dot.place([1130, 600]);
    },
    async record({ app, dot, hand, slowly }) {
      const spott = await app.middle(/^Spott/, { role: 'button' });
      await slowly(1.8, async () => {
        for (const [i, hair] of whiskers.entries()) { await whisker(hand, hair); if (i === 4) await hand.rest(.12); }
        await hand.fly(spott, { seconds: .5, arc: .08 });
        await dot.tap(.055 * hand.slow);
        await hand.rest(.16);
        await moustache(hand);
        await hand.rest(.1);
        await hand.fly([1196, 720], { seconds: .55 });
      });
    },
    lead: .5, tail: 2.2,
    async reset({ app }) { await app.undo(whiskers.length + 7); },
  };
})();

const capybara = {
  theme: 'dark', files: [[art('Bridge.jpg'), 'Bridge.jpg']], named: 'Bridge',
  async prepare({ app, title }) {
    await app.open(`${title}.jpg`);
    await app.start('Sketch');
    await app.device.command('Acrylic Round');
    await app.slide('Color pickup', .4);
    await app.artisticFilters('Painterly', 'Posterize');
  },
  async ready({ app, dot, hand }) {
    await app.place(art('Capybara.png'), app.studio.words.name('Capybara'));
    await dot.place([800, 640]);
    for (const to of [[860, 610], [800, 640]]) { await hand.pull([[to, .4]]); await wait(.4); }
    await dot.place([430, 200]);
  },
  async record({ app, hand, slowly, note }) {
    const filters = [189, 32], layers = [1518, 32];
    await slowly(1.6, async () => {
      await hand.fly([351, 306], { seconds: .4 });
      await hand.pull([[[571, 450], .9]]);
      await hand.rest(.16);
      await hand.fly([1000, 720], { seconds: .34 });
      await hand.pull([[[1039, 688], .6]]);
      await hand.rest(.05);
      await hand.tap([1030, 904], .4, .3);
      await hand.tap(filters, .6, .3);
      await hand.tap(await app.row(/^Painterly/, [184, 41]), .5, .4);
      await hand.tap(filters, .5, .2);
      await hand.fly(await app.along(/^Radius/, .195), { seconds: .42 });
      await hand.pull([[await app.along(/^Radius/, .475), .9]], { hold: .14 });
      note(await app.reading(/^Radius/));
      await hand.tap(await app.middle(/^Apply/, { role: 'button' }), .4, .2);
      await hand.tap(layers, .4, .25);
      await hand.tap([1412, 222], .3, .15);
      await hand.tap(layers, .3, .12);
      await hand.tap(filters, .66, .3);
      await hand.tap(await app.row(/^Posterize/, [184, 41]), .42, .35);
      await hand.tap(filters, .42, .25);
      await hand.fly(await app.along(/^Levels/, .065), { seconds: .42 });
      await hand.pull([[await app.along(/^Levels/, .03), .8], [await app.along(/^Levels/, .0175), .8]], { hold: .14 });
      note(await app.reading(/^Levels/));
      await hand.tap(await app.middle(/^Apply/, { role: 'button' }), .4, .2);
      await hand.fly([1120, 1010], { seconds: .6 });
    });
  },
  lead: .7, tail: 2, quicken: 1.2,
};

const onGraph = async app => {
  const { x, y, width, height } = await app.box(/^RGB$/, { role: 'img' });
  return (right, down) => [x + right / 264 * width, y + down / 124 * height];
};

const riparium = {
  theme: 'dark', files: [[art('Riparium.png'), 'Riparium.png']], named: 'Riparium',
  async prepare({ app, title, hand, dot, locale, below }) {
    await app.open(`${title}.png`);
    await app.speak(locale);
    await app.start('Photo');
    await app.device.command('Curves');
    await app.device.key('h');
    await app.reveal([/^All filters/], () => app.tap(/^Filters/, { role: 'tab' }));
    await app.reveal([/^Blur/, 'menuitemradio'], () => app.click(/^All filters/));
    await app.tap(/^Blur/, { role: 'menuitemradio' });
    await app.view();
    if (below) {
      await app.scroll(below, 40, 2);
      await app.device.pinch([700, 540], 150, 150, [0, -34], .5, 20);
    }
    const graph = await onGraph(app);
    await dot.place(graph(37, 98));
    await hand.fine([[graph(43, 115), .5], [graph(42, 112), .22]]);
    await dot.place(graph(174, 35));
    await hand.fine([[graph(148, -6), .6], [graph(156, 4), .3]]);
    await wait(.8);
    await app.tap(/^Bloom/);
    await app.tap(/^Cancel$/, { role: 'button' });
    await app.undo(2);
    await app.tap(/^Filters/, { role: 'tab' });
  },
  async ready({ dot }) { await dot.place([1150, 620]); },
  async record({ app, hand, slowly, note }) {
    const graph = await onGraph(app);
    await slowly(6, async () => {
      await hand.fly(graph(37, 98), { seconds: .5 });
      await hand.fine([[graph(43, 115), .5], [graph(42, 112), .22]]);
      await hand.rest(.05);
      await hand.fly(graph(174, 35), { seconds: .36 });
      await hand.fine([[graph(148, -6), .7], [graph(156, 4), .35]]);
    });
    await slowly(3, async () => {
      await hand.rest(.12);
      await hand.tap(await app.row(/^Bloom$/, [130, 33], 'button'), .5, .3);
      await hand.fly(await app.along(/^Radius/, .539), { seconds: .66 });
      await hand.fine([[await app.along(/^Radius/, .93), .7], [await app.along(/^Radius/, .893), .2]]);
      await hand.fly(await app.along(/^Strength/, .304), { seconds: .28 });
      await hand.fine([[await app.along(/^Strength/, .831), .75], [await app.along(/^Strength/, .734), .35]]);
      note(await app.reading(/^Radius/), await app.reading(/^Strength/));
      await hand.rest(.1);
      await hand.tap(await app.middle(/^Apply/, { role: 'button' }), .42, .05);
      await hand.fly([1130, 700], { seconds: .55 });
    });
  },
  lead: .5, tail: 2,
};

const shelf = ['river-and-bridge.clip', 'asparagus.procreate', 'waves.clip', 'discomedusae.procreate', 'lemons-oranges-rose.procreate', 'suprematism.procreate', 'wild-strawberries.procreate', 'plovers.procreate', 'forest-pond.clip', 'shower-below-the-summit.procreate', 'youth.procreate', 'scarlet-tree.clip', 'moss-tower.psd', 'young-hare.procreate', 'stone-and-fern.psd', 'shuttle-launch.clip', 'misty-island.clip', 'green-valley.clip'];
const kinds = { procreate: 'paintings', clip: 'drawings', psd: 'photos' };
const shelved = file => {
  const [name, kind] = file.split('.');
  return [fileURLToPath(new URL(`../files/${kinds[kind]}/${file}`, import.meta.url)), `${name.split('-').map(word => word === 'and' || word === 'the' ? word : word[0].toUpperCase() + word.slice(1)).join(' ')}.${kind}`];
};

const gallery = {
  theme: 'dark', stage: [1600, 1000], files: [...shelf.map(shelved), [art('Riparium.png'), 'Riparium.png']],
  async prepare(context) {
    await riparium.prepare({ ...context, title: 'Riparium', locale: 'en', below: [1450, 600] });
    await context.device.evaluate(`navigator.storage.getDirectory().then(root => root.getDirectoryHandle('capy-gallery')).then(folder => folder.removeEntry('Riparium.png')).then(() => 1)`);
  },
  async ready({ app, device, dot }) {
    await app.click(/^Gallery/);
    await device.until(device.has(/^Riparium, /, 'gridcell'), 10000);
    await dot.place([820, 620]);
  },
  async record({ app, device, hand, note }) {
    await hand.tap(await app.middle(/^Riparium, /, { role: 'gridcell' }), .75, .1);
    await device.until(device.has(/^RGB$/, 'img'), 5000);
    const graph = await onGraph(app);
    await hand.rest(.35);
    await hand.fly(graph(37, 98), { seconds: .7 });
    await hand.fine([[graph(43, 115), .5], [graph(42, 112), .22]]);
    await hand.rest(.05);
    await hand.fly(graph(174, 35), { seconds: .36 });
    await hand.fine([[graph(148, -6), .7], [graph(156, 4), .35]]);
    await hand.rest(.12);
    await hand.tap(await app.row(/^Bloom$/, [130, 33], 'button'), .5, .3);
    await hand.fly(await app.along(/^Radius/, .539), { seconds: .66 });
    await hand.fine([[await app.along(/^Radius/, .93), .7], [await app.along(/^Radius/, .893), .2]]);
    await hand.fly(await app.along(/^Strength/, .304), { seconds: .28 });
    await hand.fine([[await app.along(/^Strength/, .831), .75], [await app.along(/^Strength/, .734), .35]]);
    note(await app.reading(/^Radius/), await app.reading(/^Strength/));
    await hand.rest(.1);
    await hand.tap(await app.middle(/^Apply/, { role: 'button' }), .42, .05);
    await hand.rest(.7);
    await hand.tap(await app.middle(/^Gallery/, { role: 'button' }), .7, .05);
    await device.until(device.has(/^Riparium, /, 'gridcell'), 10000);
    await hand.fly([820, 620], { seconds: .7 });
  },
  lead: .7, tail: 1.8,
};

const mandala = (() => {
  const { flick, curl } = petals([819, 545], 1.12);
  const swatches = { violet: [188, 786], purple: [225, 786], magenta: [263, 786], rose: [302, 824], orange: [111, 862], sun: [188, 862] };
  const rings = [
    ['violet', 111, .3, hand => flick(hand, 85, [112, 7], [392, -5.5], { seconds: .42, hop: .4 })],
    ['purple', 34, .5, hand => curl(hand, [[130, 12.5], [215, 11], [292, 6.5], [352, 1]], { speed: 760 })],
    ['magenta', 83, .46, hand => flick(hand, 79, [292, 12.8], [120, 12.8], { seconds: .24, flip: true, hop: .34 })],
    ['orange', 43, .5, hand => flick(hand, 87, [46, 12.8], [168, 12.8], { seconds: .26, hop: .36 })],
    ['sun', 30, .5, hand => flick(hand, 14, [20, 0], [74, 0], { seconds: .16, hop: .4 })],
  ];
  return {
    theme: 'dark', stage: [1600, 1000], files: [[art('Mandala small.png'), 'Mandala.png']],
    async prepare({ app, device }) {
      await app.open('Mandala.png');
      await app.start('Paint');
      await app.palette(95);
      await app.tap(/^Palettes$/, { role: 'tab' });
      await device.command('Kaleidoscope');
      await app.reveal([/^Edit Segments$/], () => app.tap(/^Properties$/, { role: 'button' }));
      await app.set('Segments', 14);
      await app.click(/^Mandala layer row$/, { role: 'listitem' });
      await device.command('Acrylic Round');
      await app.slide('Color pickup', .25);
      await app.view();
    },
    async ready({ app, dot }) {
      await app.color('ffffff');
      await app.size(111);
      await dot.place([470, 700]);
    },
    async record({ app, hand }) {
      for (const [color, size, hop, paint] of rings) {
        await hand.tap(swatches[color].map(v => v + vary(5)), hop, 0);
        await app.size(size);
        await paint(hand);
      }
      await hand.fly([1010, 860], { seconds: .5 });
    },
    lead: .4, tail: 1.4,
  };
})();

const rocket = {
  theme: 'dark', files: [[drawing('Shuttle Launch.capy'), 'Shuttle Launch.capy']],
  async prepare({ app }) {
    await app.device.tap({ pattern: /^Shuttle Launch, /, role: 'gridcell' }, app.device.has(/^Drawing canvas$/));
    await app.opened();
    await app.start('Sketch');
    await app.device.command('Polygonal lasso');
    await app.artisticFilters('Halftone');
  },
  async ready({ dot }) {
    await dot.place([1010, 560]);
  },
  async record({ app, hand, slowly, note }) {
    const filters = [189, 32];
    await slowly(1.5, async () => {
      await hand.fly([907, 140], { seconds: .42, arc: .07 });
      await hand.corner([921.5, 1], .2);
      await hand.rest(.03);
      await hand.fly([1583, 126], { seconds: .54, arc: -.05 });
      await hand.corner([1599, 1], .15);
      await hand.rest(.05);
      await hand.fly([1599, 1199], { seconds: .6, arc: .03 });
      await hand.corner(null, .06);
      await hand.rest(.04);
      await hand.fly([703, 1199], { seconds: .56, arc: -.04 });
      await hand.corner(null, .06);
      await hand.rest(.1);
      await app.device.key('Enter');
      await hand.rest(.12);
      await hand.tap(filters, .68, .4);
      await hand.tap(await app.row(/^Halftone/, [189, 41]), .46, .5);
      await hand.tap(filters, .44, .15);
      await hand.fly(await app.along(/^Dot spacing/, .208), { seconds: .4 });
    });
    await slowly(2.4, async () => {
      await hand.pull([[await app.along(/^Dot spacing/, .646), .85], [await app.along(/^Dot spacing/, .278), .75]], { hold: .14 });
      await hand.fly(await app.along(/^Angle/, .5417), { seconds: .3 });
      await hand.pull([[await app.along(/^Angle/, .81), .8], [await app.along(/^Angle/, .5417), .75]], { hold: .14 });
      note(await app.reading(/^Dot spacing/), await app.reading(/^Angle/));
    });
    await hand.tap(await app.middle(/^Apply/, { role: 'button' }), .42, .12);
    await hand.fly([1180, 640], { seconds: .5 });
  },
  lead: .5, tail: 2,
  async reset({ app }) { await app.undo(2); },
};

export const scenes = { flower, hare, jellyfish, capybara, riparium, rocket, gallery, mandala, 'quick-menus': quickMenus };

export const stills = {
  selection: { theme: 'dark', stage: [1600, 1000], files: ['young-hare.procreate'].map(shelved) },
  phone: { theme: 'dark', stage: [892, 412], files: ['shower-below-the-summit.procreate', 'scarlet-tree.clip', 'green-valley.clip', 'forest-pond.clip', 'shuttle-launch.clip', 'plovers.procreate'].map(shelved) },
};
