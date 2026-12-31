import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { clock } from '../demo/motion.mjs';

export const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));

const stagePage = ({ width, height, background }) => `<!doctype html><meta charset="utf-8"><title>Stage</title>
<style>
html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:${background};touch-action:none}
.device{position:absolute;left:0;top:0;transform-origin:0 0;touch-action:none}
.screen{position:absolute;overflow:hidden;touch-action:none;isolation:isolate}
.screen iframe,.screen canvas{position:absolute;left:0;top:0;border:0;transform-origin:0 0;touch-action:none;background:#000}
.finger{position:fixed;left:0;top:0;border-radius:50%;clip-path:circle(50%);background-color:rgba(128,128,128,.65);backdrop-filter:grayscale(1) invert(1);z-index:2147483647;pointer-events:none;visibility:hidden;transition:scale 90ms ease-out,background-color 100ms ease-out}
.finger[data-pressed=true]{scale:.82;background-color:rgba(72,72,72,.72)}
</style><body></body>`;

const stageScript = `window.__stage = {
  devices: {}, fingers: {},
  device(id, o) {
    const d = document.createElement('div'), screen = document.createElement('div'), frame = document.createElement(o.mirror ? 'canvas' : 'iframe');
    d.className = 'device'; screen.className = 'screen'; d.id = id;
    if (o.mirror) { frame.width = Math.round(o.width * o.mirror); frame.height = Math.round(o.height * o.mirror); frame.getContext('2d').fillRect(0, 0, frame.width, frame.height); }
    else { frame.name = id; frame.src = o.src; frame.width = o.width; frame.height = o.height; }
    const w = o.width * o.scale, h = o.height * o.scale;
    const body = o.body || { pad: 0, corner: 0, line: 0 };
    const outer = [w + 2 * body.pad, h + 2 * body.pad];
    Object.assign(d.style, { width: outer[0] + 'px', height: outer[1] + 'px', borderRadius: (body.corner + body.pad) + 'px', zIndex: String(o.layer || 1) });
    if (o.body) Object.assign(d.style, { background: '#0b0c0e', boxShadow: 'inset 0 0 0 ' + body.line + 'px rgb(70,72,76), 0 ' + (outer[0] * .045) + 'px ' + (outer[0] * .12) + 'px rgba(0,0,0,.55)' });
    Object.assign(screen.style, { left: body.pad + 'px', top: body.pad + 'px', width: w + 'px', height: h + 'px', borderRadius: body.corner + 'px' });
    Object.assign(frame.style, { width: o.width + 'px', height: o.height + 'px', transform: 'scale(' + o.scale + ')' });
    screen.append(frame); d.append(screen); document.body.append(d);
    this.devices[id] = { element: d, frame, base: o, paint: o.mirror && frame.getContext('2d'), state: { x: o.x, y: o.y, k: 1, opacity: o.opacity ?? 1 } };
    this.apply(id);
  },
  async show(id, data) {
    const { frame, paint } = this.devices[id];
    const image = await createImageBitmap(typeof data === 'string' ? await (await fetch('data:image/jpeg;base64,' + data)).blob() : data);
    paint.drawImage(image, 0, 0, frame.width, frame.height);
    image.close();
    return true;
  },
  async load(id, at, data) {
    const device = this.devices[id];
    (device.tape ??= []).push({ at, blob: await (await fetch('data:image/jpeg;base64,' + data)).blob() });
    return device.tape.length;
  },
  play(id) {
    const device = this.devices[id], begin = performance.now();
    let shown = -1, busy = false;
    const step = () => {
      const t = (performance.now() - begin) / 1000;
      let index = shown < 0 ? 0 : shown;
      while (index + 1 < device.tape.length && device.tape[index + 1].at <= t) index++;
      if (index !== shown && !busy) {
        busy = true;
        this.show(id, device.tape[index].blob).then(() => { busy = false; });
        shown = index;
      }
      if (index + 1 < device.tape.length) requestAnimationFrame(step);
    };
    step();
  },
  apply(id) {
    const { element, state } = this.devices[id];
    element.style.transform = 'translate(' + state.x + 'px,' + state.y + 'px) scale(' + state.k + ')';
    element.style.opacity = String(state.opacity);
  },
  animate(id, target, seconds) {
    const device = this.devices[id], from = { ...device.state }, to = { ...from, ...target };
    return new Promise(done => {
      let begin;
      const step = now => {
        begin ??= now;
        const t = seconds > 0 ? Math.min(1, (now - begin) / (seconds * 1000)) : 1, u = t * t * t * (10 - 15 * t + 6 * t * t);
        for (const key of Object.keys(to)) device.state[key] = from[key] + (to[key] - from[key]) * u;
        this.apply(id);
        t < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
  },
  follow(name, points, seconds) {
    return new Promise(done => {
      let begin;
      const step = now => {
        begin ??= now;
        const t = Math.min(1, (now - begin) / (seconds * 1000)), at = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(at));
        this.place(name, points[i].map((v, k) => v + (points[i + 1][k] - v) * (at - i)), false);
        t < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
  },
  screen(id) {
    const { frame } = this.devices[id], r = frame.getBoundingClientRect();
    return { x: r.x, y: r.y, scale: r.width / frame.offsetWidth };
  },
  finger(name, size) {
    const f = document.createElement('div');
    f.className = 'finger'; f.dataset.pressed = 'false';
    Object.assign(f.style, { width: size + 'px', height: size + 'px' });
    document.body.append(f);
    this.fingers[name] = { element: f, size, at: [-100, -100] };
  },
  place(name, at, pressed) {
    const f = this.fingers[name];
    f.at = at;
    f.element.style.translate = (at[0] - f.size / 2) + 'px ' + (at[1] - f.size / 2) + 'px';
    f.element.style.visibility = 'visible';
    if (pressed !== undefined) f.element.dataset.pressed = String(pressed);
  },
  hide(name) { this.fingers[name].element.style.visibility = 'hidden'; },
  fade(name, seconds, to) {
    const { element } = this.fingers[name];
    return element.animate({ opacity: to ? [0, 1] : [1, 0] }, { duration: seconds * 1000, easing: to ? 'ease-out' : 'ease-in' }).finished.then(() => { if (!to) this.hide(name); });
  },
  glide(name, path, seconds) {
    const clock = ${clock.toString()};
    const [a, c, d, z] = path;
    return new Promise(done => {
      let begin;
      const step = now => {
        begin ??= now;
        const t = Math.min(1, (now - begin) / (seconds * 1000)), u = clock(t, 'early');
        this.place(name, a.map((v, i) => (1 - u) ** 3 * v + 3 * (1 - u) ** 2 * u * c[i] + 3 * (1 - u) * u * u * d[i] + u ** 3 * z[i]));
        t < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
  },
};`;

const query = (pattern, role = '', choose = 'first') => `(() => {
  const all = [...document.querySelectorAll('.ctk-a11y [aria-label]')].filter(n => ${pattern}.test(n.getAttribute('aria-label')) && n.getBoundingClientRect().width > 0 && (!${JSON.stringify(role)} || n.getAttribute('role') === ${JSON.stringify(role)}));
  if (!all.length) return null;
  const area = n => { const r = n.getBoundingClientRect(); return r.width * r.height; };
  const top = n => n.getBoundingClientRect().y;
  const found = { largest: () => all.reduce((a, z) => area(z) > area(a) ? z : a), top: () => all.reduce((a, z) => top(z) < top(a) ? z : a), last: () => all.at(-1) }[${JSON.stringify(choose)}]?.() ?? all[0];
  const r = found.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height, label: found.getAttribute('aria-label') };
})()`;

const bow = (from, to, amount) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  return [from, [from[0] + dx * .32 - dy * amount, from[1] + dy * .32 + dx * amount], [from[0] + dx * .72 - dy * amount, from[1] + dy * .72 + dx * amount], to];
};

const keyCodes = { Enter: [13, 'Enter', '\r'], Escape: [27, 'Escape'], Tab: [9, 'Tab'], Backspace: [8, 'Backspace'] };
const modifierBits = { alt: 1, control: 2, meta: 4, shift: 8 };

export const sameKeys = `for (const [name, value] of Object.entries({ platform: 'Linux x86_64', userAgentData: undefined, userAgent: navigator.userAgent.replace(/\\([^)]*\\)/, '(X11; Linux x86_64)') })) Object.defineProperty(navigator, name, { get: () => value, configurable: true });`;

export class Studio {
  constructor(b, app, hosts, launch, words) {
    this.b = b; this.app = app; this.hosts = hosts; this.launch = launch; this.words = words; this.devices = {}; this.mirrors = [];
    this.contexts = new Map(); this.sessions = new Map(); this.scripts = [];
    b.on('Target.attachedToTarget', ({ sessionId, targetInfo }) => {
      if (targetInfo.type !== 'iframe') return;
      this.sessions.set(targetInfo.targetId, { session: sessionId, url: targetInfo.url });
      for (const method of ['Runtime.enable', 'Page.enable']) b.call(method, {}, sessionId).catch(() => {});
      b.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: this.theme }] }, sessionId).catch(() => {});
      b.call('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {});
    });
    b.on('Target.targetInfoChanged', ({ targetInfo }) => {
      const known = this.sessions.get(targetInfo.targetId);
      if (known) known.url = targetInfo.url;
    });
    b.on('Runtime.executionContextCreated', ({ context }) => {
      if (context.auxData?.isDefault && context.auxData.frameId) this.contexts.set(context.auxData.frameId, context.id);
    });
    b.on('Runtime.executionContextDestroyed', ({ executionContextId }) => {
      for (const [frame, id] of this.contexts) if (id === executionContextId) this.contexts.delete(frame);
    });
  }

  async open({ width, height, scale, background, theme }) {
    const { b } = this;
    await writeFile(`${this.app}/seed.html`, '<!doctype html><meta charset="utf-8"><title>Seed</title>');
    await writeFile(`${this.app}/stage.html`, stagePage({ width, height, background }));
    for (const host of Object.values(this.hosts)) await b.call('Storage.clearDataForOrigin', { origin: host.url, storageTypes: 'all' });
    await b.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    await b.theme(theme);
    this.theme = theme;
    await b.call('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
    for (const id of this.scripts) await b.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: id });
    this.scripts = [];
    this.devices = {};
    this.size = [width, height]; this.scale = scale;
    await b.navigate(`${this.hosts.a.url}/stage.html`);
    await b.evaluate(stageScript);
  }

  async inject(source) {
    const { identifier } = await this.b.call('Page.addScriptToEvaluateOnNewDocument', { source });
    this.scripts.push(identifier);
  }

  async add(id, spec, take) {
    const host = this.hosts[spec.host || 'a'];
    if (take?.mode) {
      const density = Math.max(1, Math.ceil(spec.scale * this.scale * 4) / 4);
      await this.b.evaluate(`__stage.device(${JSON.stringify(id)}, ${JSON.stringify({ ...spec, mirror: density })})`);
      const device = new Device(this, id, host, undefined, density, take);
      this.devices[id] = device;
      if (take.mode === 'replay') {
        for (const { at, data } of take.tape) await this.b.evaluate(`__stage.load(${JSON.stringify(id)}, ${at}, ${JSON.stringify(data)})`);
        await this.b.evaluate(`__stage.show(${JSON.stringify(id)}, __stage.devices[${JSON.stringify(id)}].tape[0].blob)`);
      }
      return device;
    }
    if (!spec.mirror) {
      await this.b.evaluate(`__stage.device(${JSON.stringify(id)}, ${JSON.stringify({ ...spec, src: `${host.url}/seed.html` })})`);
      const device = new Device(this, id, host);
      this.devices[id] = device;
      await device.ready(`document.readyState === 'complete' && location.pathname === '/seed.html'`);
      return device;
    }
    const density = Math.max(1, Math.ceil(spec.scale * this.scale * 4) / 4);
    const own = await this.launch({ width: spec.width, height: spec.height, scale: density });
    this.mirrors.push(own);
    await own.theme(this.theme);
    await this.b.evaluate(`__stage.device(${JSON.stringify(id)}, ${JSON.stringify({ ...spec, mirror: density })})`);
    const device = new Device(this, id, host, own, density);
    this.devices[id] = device;
    await own.navigate(`${host.url}/seed.html`);
    return device;
  }

  async finger(name, at, device) {
    const size = 28.5 / this.scale;
    const finger = new Finger(this, name, size, device);
    await this.b.evaluate(`__stage.finger(${JSON.stringify(name)}, ${size})`);
    if (at) await finger.place(at);
    return finger;
  }

  async close() {
    await Promise.all(this.mirrors.map(own => own.close()));
    this.mirrors = [];
  }

  get errors() { return [this.b, ...this.mirrors].flatMap(b => b.errors); }

  async diagnose(folder) {
    await mkdir(folder, { recursive: true });
    await this.b.screenshot(`${folder}/stage.png`).catch(() => {});
    const iframes = Object.values(this.devices).some(device => device.live && !device.own);
    await Promise.all([
      ...Object.values(this.devices).map(device => device.diagnose(folder).catch(error => writeFile(`${folder}/${device.id}-error.txt`, String(error.stack || error)))),
      iframes ? trace(this.b, 3, `${folder}/stage-trace.json`).catch(() => {}) : undefined,
    ]);
  }

  animate(id, target, seconds) { return this.b.evaluate(`__stage.animate(${JSON.stringify(id)}, ${JSON.stringify(target)}, ${seconds})`); }

  touch(type, points = []) { return touch(this.b, type, points); }

  pen(type, point, options) { return pen(this.b, type, point, options); }

  key(key, modifiers = []) { return press(this.b, key, modifiers); }

  type(text, seconds = 0) { return write(this.b, text, seconds); }
}

const traced = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'toplevel', 'blink.user_timing', 'v8.execute', 'gpu', 'viz', 'cc', 'benchmark', 'renderer.scheduler'];

export async function trace(b, seconds, path) {
  const complete = new Promise(done => { const off = b.on('Tracing.tracingComplete', params => { off(); done(params); }); });
  await b.call('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { includedCategories: traced } }, null);
  await wait(seconds);
  await b.call('Tracing.end', {}, null);
  const { stream } = await complete, chunks = [];
  for (;;) {
    const { data, eof, base64Encoded } = await b.call('IO.read', { handle: stream, size: 1 << 20 }, null);
    chunks.push(Buffer.from(data, base64Encoded ? 'base64' : 'utf8'));
    if (eof) break;
  }
  await b.call('IO.close', { handle: stream }, null);
  await writeFile(path, Buffer.concat(chunks));
}

const touch = (b, type, points) => b.call('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 6, radiusY: 6, force: 1 })) });

const mouse = (b, type, [x, y], buttons) => b.call('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: 1 });
const pen = (b, type, [x, y], { pressure = 0, tilt = [0, 0], time } = {}) => b.call('Input.dispatchMouseEvent', {
  type, x, y, pointerType: 'pen', force: pressure, tiltX: tilt[0], tiltY: tilt[1],
  button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1,
  ...(time ? { timestamp: time / 1000 } : {}),
});
const walk = points => {
  const lengths = points.reduce((sum, point, i) => [...sum, i ? sum.at(-1) + Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]) : 0], []);
  const along = u => {
    const distance = u * lengths.at(-1), i = Math.max(1, lengths.findIndex(length => length >= distance)), span = lengths[i] - lengths[i - 1] || 1, s = (distance - lengths[i - 1]) / span;
    return points[i - 1].map((v, k) => v + (points[i][k] - v) * s);
  };
  return along;
};

async function press(b, key, modifiers) {
  const bits = modifiers.reduce((sum, m) => sum | modifierBits[m], 0);
  const named = keyCodes[key], chord = bits & (modifierBits.control | modifierBits.meta | modifierBits.alt);
  const value = named ? key : bits & modifierBits.shift ? key.toUpperCase() : key.toLowerCase();
  const code = named ? named[1] : `Key${key.toUpperCase()}`, virtual = named ? named[0] : key.toUpperCase().charCodeAt(0);
  const text = named ? named[2] : chord ? undefined : value;
  await b.call('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: value, code, windowsVirtualKeyCode: virtual, modifiers: bits, ...(text ? { text } : {}) });
  await b.call('Input.dispatchKeyEvent', { type: 'keyUp', key: value, code, windowsVirtualKeyCode: virtual, modifiers: bits });
}

async function write(b, text, seconds) {
  for (const character of text) {
    await b.call('Input.insertText', { text: character });
    if (seconds) await wait(seconds / text.length);
  }
}

export class Device {
  constructor(studio, id, host, own, density, take = {}) {
    this.studio = studio; this.b = studio.b; this.id = id; this.host = host; this.own = own; this.density = density;
    this.mode = take.mode || 'live'; this.trace = take.trace ? [...take.trace] : []; this.tape = [];
  }

  get live() { return this.mode === 'live'; }

  record(on) {
    this.tracing = on;
    if (on) this.tape = this.latest ? [{ at: 0, data: this.latest }] : [];
    this.begin = Date.now() / 1000;
  }

  async frameId() {
    const { frameTree } = await this.b.call('Page.getFrameTree');
    const frame = (frameTree.childFrames || []).find(child => child.frame.name === this.id);
    if (!frame) throw new Error(`No frame for ${this.id}`);
    return frame.frame.id;
  }

  async ready(expression, timeout = 60000) {
    if (!this.live) return;
    const end = Date.now() + timeout;
    for (;;) {
      try {
        if (await this.evaluate(expression)) return;
      } catch (error) {
        if (!/context|Cannot find|No frame|navigated/i.test(error.message)) throw error;
      }
      if (Date.now() > end) throw new Error(`${this.id} never reached ${expression}`);
      await wait(.05);
    }
  }

  async evaluate(expression) {
    if (!this.live) return undefined;
    if (this.own) return this.own.evaluate(expression);
    const session = [...this.studio.sessions.values()].find(({ url }) => url.startsWith(`${this.host.url}/`))?.session;
    const contextId = session ? undefined : this.studio.contexts.get(await this.frameId());
    if (!session && !contextId) throw new Error(`No context for ${this.id}`);
    const r = session
      ? await this.b.call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, session)
      : await this.b.call('Runtime.evaluate', { expression, contextId, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.exception?.value || r.exceptionDetails.text);
    return r.result.value;
  }

  until(expression, timeout = 30000) { return this.ready(`!!document.documentElement && (${expression})`, timeout); }

  path(path) {
    return path.split('/').map(part => part.replace(/^(.+?)(\.\w+)?$/, (_, title, type = '') => this.studio.words.name(title) + type)).join('/');
  }

  async seed(files, base = 'capy-gallery') {
    if (!this.live) return;
    for (const [path, folder, name] of files) {
      const data = (Buffer.isBuffer(path) ? path : await readFile(path)).toString('base64');
      await this.evaluate(`(async () => {
        const bytes = Uint8Array.from(atob(${JSON.stringify(data)}), c => c.charCodeAt(0));
        let dir = await navigator.storage.getDirectory();
        for (const part of ${JSON.stringify(this.path(`${base}/${folder}`))}.split('/').filter(Boolean)) dir = await dir.getDirectoryHandle(part, { create: true });
        const file = await dir.getFileHandle(${JSON.stringify(this.path(name))}, { create: true });
        const stream = await file.createWritable(); await stream.write(bytes); await stream.close();
        await new Promise(r => setTimeout(r, 25));
        return true;
      })()`);
    }
  }

  async list(path) {
    if (!this.live) return [];
    return this.evaluate(`(async () => {
      let dir = await navigator.storage.getDirectory();
      for (const part of ${JSON.stringify(path)}.split('/').filter(Boolean)) dir = await dir.getDirectoryHandle(part);
      const names = [];
      for await (const [name] of dir.entries()) names.push(name);
      return names.sort();
    })()`);
  }

  async diagnose(folder) {
    if (!this.live) return;
    const controls = await Promise.race([this.labels(), wait(5).then(() => ['(no answer in 5 s)'])]);
    await writeFile(`${folder}/${this.id}-controls.txt`, controls.join('\n') + '\n');
    if (!this.own) return;
    await this.own.screenshot(`${folder}/${this.id}.png`).catch(() => {});
    await trace(this.own, 3, `${folder}/${this.id}-trace.json`);
  }

  async read(path) {
    return Buffer.from(await this.evaluate(`(async () => {
      const parts = ${JSON.stringify(this.path(path))}.split('/');
      let dir = await navigator.storage.getDirectory();
      for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part);
      const bytes = new Uint8Array(await (await (await dir.getFileHandle(parts.at(-1))).getFile()).arrayBuffer());
      let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
      return btoa(text);
    })()`), 'base64');
  }

  async launch() {
    if (!this.live) return;
    if (this.own) {
      await this.own.call('Page.navigate', { url: `${this.host.url}/` });
      if (!this.mirroring) await this.mirror();
    } else await this.b.evaluate(`__stage.devices[${JSON.stringify(this.id)}].frame.src = ${JSON.stringify(`${this.host.url}/`)}`);
    await this.ready(`location.pathname === '/' && !document.getElementById('launch') && !!document.querySelector('.ctk-a11y [role=button]')`);
    await this.evaluate(`document.querySelector('.ctk-a11y [role=button]').focus(); document.activeElement.blur()`);
  }

  async mirror() {
    this.mirroring = true;
    let latest, busy = false;
    const pump = async () => {
      busy = true;
      while (latest) {
        const data = latest; latest = undefined;
        await this.b.evaluate(`__stage.show(${JSON.stringify(this.id)}, ${JSON.stringify(data)})`).catch(() => {});
      }
      busy = false;
    };
    this.own.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      this.own.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
      this.latest = data;
      if (this.tracing) this.tape.push({ at: Math.max(0, metadata.timestamp - this.begin), data });
      latest = data;
      if (!busy) pump();
    });
    const [width, height] = (await this.own.evaluate('[innerWidth, innerHeight]')).map(size => Math.round(size * this.density));
    await this.own.call('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  }

  async reload() {
    if (!this.live) return;
    if (this.own) await this.own.call('Page.navigate', { url: 'about:blank' });
    else await this.b.evaluate(`__stage.devices[${JSON.stringify(this.id)}].frame.src = 'about:blank'`);
    await wait(.3);
    await this.launch();
  }

  has(pattern, role) { return `!!${query(this.studio.words.pattern(pattern), role)}`; }

  async find(pattern, { role, choose, timeout = 30000 } = {}) {
    if (this.mode === 'replay' && this.tracing) return this.trace.shift();
    if (!this.live) return { x: 0, y: 0, width: 1, height: 1, label: '' };
    const named = query(this.studio.words.pattern(pattern), role, choose);
    await this.until(`!!${named}`, timeout);
    const found = await this.evaluate(named);
    if (this.tracing) this.trace.push(found);
    return found;
  }

  async screen() { return this.b.evaluate(`__stage.screen(${JSON.stringify(this.id)})`); }

  async at([x, y]) {
    const s = await this.screen();
    return [s.x + x * s.scale, s.y + y * s.scale];
  }

  async rect(pattern, options) {
    const r = await this.find(pattern, options), s = await this.screen();
    return { x: s.x + r.x * s.scale, y: s.y + r.y * s.scale, width: r.width * s.scale, height: r.height * s.scale, center: [s.x + (r.x + r.width / 2) * s.scale, s.y + (r.y + r.height / 2) * s.scale], label: r.label };
  }

  async center(pattern, options) { return (await this.rect(pattern, options)).center; }

  async labels() {
    if (!this.live) return [];
    return this.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label]')].filter(n => n.getBoundingClientRect().width > 0).map(n => { const r = n.getBoundingClientRect(); return (n.getAttribute('role') || '') + ': ' + n.getAttribute('aria-label') + ' [' + [r.x, r.y, r.width, r.height].map(Math.round) + ']'; })`);
  }

  async inject(source) {
    if (!this.live) return;
    if (this.own) await this.own.call('Page.addScriptToEvaluateOnNewDocument', { source });
    else await this.studio.inject(`if (location.origin === ${JSON.stringify(this.host.url)}) {${source}}`);
  }

  async resize(width, height) {
    if (!this.live) return;
    if (this.own) await this.own.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: this.density, mobile: false });
    else await this.b.evaluate(`Object.assign(__stage.devices[${JSON.stringify(this.id)}].frame.style, { width: '${width}px', height: '${height}px' })`);
  }

  focus() { return this.own || !this.live ? Promise.resolve() : this.b.evaluate(`__stage.devices[${JSON.stringify(this.id)}].frame.contentWindow.focus()`); }

  async local([x, y]) {
    const s = await this.screen();
    return [(x - s.x) / s.scale, (y - s.y) / s.scale];
  }

  async touch(type, points = []) {
    if (!this.live) return;
    if (!this.own) return this.studio.touch(type, points);
    return touch(this.own, type, await Promise.all(points.map(point => this.local(point))));
  }

  async mouse(type, point, buttons) {
    if (!this.live) return;
    if (!this.own) return mouse(this.b, type, point, buttons);
    return mouse(this.own, type, await this.local(point), buttons);
  }

  async pen(type, point, options) {
    if (!this.live) return;
    if (!this.own) return pen(this.b, type, point, options);
    return pen(this.own, type, await this.local(point), options);
  }

  async key(key, modifiers = []) {
    if (!this.live) return;
    await this.focus();
    return press(this.own || this.b, key, modifiers);
  }

  async type(text, seconds = 0) {
    if (!this.live) return;
    await this.focus();
    return write(this.own || this.b, this.studio.words.typed(text), seconds);
  }

  point(target) {
    if (Array.isArray(target)) return this.at(target);
    return target instanceof RegExp ? this.center(target) : this.center(target.pattern, target);
  }

  async tap(target, condition, tries = 4) {
    if (!this.live) return;
    for (let attempt = 0; attempt < tries; attempt++) {
      const at = await this.point(target);
      await this.touch('touchStart', [at]); await wait(.08); await this.touch('touchEnd');
      if (!condition) return;
      try { await this.until(condition, 2500); return; } catch {}
    }
    throw new Error(`${this.id} ignored taps waiting for ${condition}`);
  }

  async press(target, seconds = .8) {
    if (!this.live) return;
    const at = await this.point(target);
    await this.touch('touchStart', [at]); await wait(seconds); await this.touch('touchEnd');
  }

  async drag(from, to, seconds = .5, steps = 24, hold = .05) {
    if (!this.live) return;
    const [a, z] = [await this.at(from), await this.at(to)];
    await this.touch('touchStart', [a]); await wait(hold);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await this.touch('touchMove', [[a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t]]);
      await wait(seconds / steps);
    }
    await wait(.1); await this.touch('touchEnd');
  }

  async pinch(center, from, to, pan = [0, 0], seconds = .6, steps = 30) {
    if (!this.live) return;
    const c = await this.at(center), { scale } = await this.screen();
    const points = (d, t) => [[c[0] - d * scale + pan[0] * t * scale, c[1] + pan[1] * t * scale], [c[0] + d * scale + pan[0] * t * scale, c[1] + pan[1] * t * scale]];
    await this.touch('touchStart', points(from, 0)); await wait(.05);
    for (let i = 1; i <= steps; i++) {
      await this.touch('touchMove', points(from + (to - from) * i / steps, i / steps));
      await wait(seconds / steps);
    }
    await wait(.15); await this.touch('touchEnd');
  }

  async command(name) {
    if (!this.live) return;
    await this.key('k', ['control']);
    await this.until(this.has(/^Search commands$/));
    await this.type(name);
    await this.until(this.has(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)));
    await wait(.3);
    await this.key('Enter');
    await this.until(`!${this.has(/^Search commands$/)}`);
    await wait(.4);
  }

  async settle(seconds = .5) {
    if (!this.live) return;
    await this.evaluate(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    await wait(seconds);
  }

  async bridged() { return this.live && await this.evaluate('!!window.capyCapture'); }

  async dispatch(action) {
    if (!this.live) return;
    if (!await this.bridged()) throw new Error(`${this.id} has no capture bridge: build the web app with CAPY_WEB_FEATURES=capture`);
    await this.evaluate(`capyCapture.dispatch(${JSON.stringify(JSON.stringify(action))}).catch(error => { throw new Error(String(error)); })`);
  }

  async state() { return this.live && await this.bridged() ? this.evaluate('capyCapture.state()') : undefined; }

  async idle(timeout = 20, fallback = 1) {
    if (!this.live) return;
    if (!await this.bridged()) return this.settle(fallback);
    const end = Date.now() + timeout * 1000;
    let still = 0, state;
    while (still < 3) {
      state = await this.state();
      still = state.idle ? still + 1 : 0;
      if (Date.now() > end) throw new Error(`${this.id} never went idle: ${JSON.stringify(state)}`);
      await wait(.05);
    }
  }
}

export class Finger {
  constructor(studio, name, size, device) { this.studio = studio; this.b = studio.b; this.name = name; this.size = size; this.device = device; this.at = [-100, -100]; }

  touch(type, points) { return this.device ? this.device.touch(type, points) : this.studio.touch(type, points); }

  pen(type, point, options) { return this.device ? this.device.pen(type, point, options) : this.studio.pen(type, point, options); }

  async place(at, pressed) {
    this.at = at;
    await this.b.evaluate(`__stage.place(${JSON.stringify(this.name)}, ${JSON.stringify(at)}${pressed === undefined ? '' : `, ${pressed}`})`);
  }

  hide() { return this.b.evaluate(`__stage.hide(${JSON.stringify(this.name)})`); }

  fade(seconds, to = 0) { return this.b.evaluate(`__stage.fade(${JSON.stringify(this.name)}, ${seconds}, ${to})`); }

  async glide(to, seconds, amount = .03) {
    const path = bow(this.at, to, amount);
    await this.b.evaluate(`__stage.glide(${JSON.stringify(this.name)}, ${JSON.stringify(path)}, ${seconds})`);
    this.at = to;
  }

  async follow(points, seconds) {
    await this.b.evaluate(`__stage.follow(${JSON.stringify(this.name)}, ${JSON.stringify(points)}, ${seconds})`);
    this.at = points.at(-1);
  }

  async tap(seconds = .1) {
    await this.place(this.at, true);
    await this.touch('touchStart', [this.at]);
    await wait(seconds);
    await this.touch('touchEnd');
    await this.place(this.at, false);
  }

  async trace(points, { seconds = .4, press = .03, rest = .03, ease = t => clock(t, 'balanced') } = {}) {
    const along = walk(points);
    await this.place(points[0], true);
    await this.touch('touchStart', [points[0]]);
    await wait(press);
    const begin = Date.now();
    for (;;) {
      const t = Math.min(1, (Date.now() - begin) / (seconds * 1000)), at = along(ease(t));
      await Promise.all([this.place(at), this.touch('touchMove', [at])]);
      if (t >= 1) break;
      await wait(1 / 90);
    }
    await wait(rest);
    await this.touch('touchEnd');
    await this.place(this.at, false);
  }

  async stroke(points, { seconds = 1, pressure = () => .6, tilt = () => [0, 0], ease = 'balanced', press = .02, rest = .04, vanish = false } = {}) {
    const along = walk(points), at = t => along(typeof ease === 'function' ? ease(t) : clock(t, ease)), state = t => ({ pressure: pressure(t), tilt: tilt(t) });
    await this.place(points[0], true);
    await this.pen('mouseMoved', points[0], { pressure: 0 });
    await this.pen('mousePressed', points[0], state(0));
    await wait(press);
    const begin = Date.now();
    let t = 0, last = 0, then = begin;
    while (t < 1) {
      const now = Date.now();
      t = Math.min(1, (now - begin) / (seconds * 1000));
      const [a, z] = [at(last), at(t)], steps = Math.max(1, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / 3));
      await Promise.all([
        ...Array.from({ length: steps }, (_, i) => {
          const k = (i + 1) / steps, u = last + (t - last) * k;
          return this.pen('mouseMoved', at(u), { ...state(u), time: then + (now - then) * k });
        }),
        this.place(z),
      ]);
      last = t; then = now;
      await wait(1 / 120);
    }
    await wait(rest);
    if (vanish) await this.hide();
    await this.pen('mouseReleased', at(1), { pressure: 0 });
    await this.pen('mouseMoved', [-40, -40], { pressure: 0 });
    if (!vanish) await this.place(at(1), false);
  }

  async drag(to, { seconds = .8, press = .15, lifted, amount = 0, rest = .2, ease = 'balanced' } = {}) {
    const path = bow(this.at, to, amount);
    await this.place(this.at, true);
    await this.touch('touchStart', [this.at]);
    await (lifted ? lifted() : wait(press));
    const begin = Date.now();
    for (;;) {
      const t = Math.min(1, (Date.now() - begin) / (seconds * 1000)), u = clock(t, ease);
      const at = path[0].map((v, i) => (1 - u) ** 3 * v + 3 * (1 - u) ** 2 * u * path[1][i] + 3 * (1 - u) * u * u * path[2][i] + u ** 3 * path[3][i]);
      await Promise.all([this.place(at), this.touch('touchMove', [at])]);
      if (t >= 1) break;
      await wait(1 / 90);
    }
    await wait(rest);
    await this.touch('touchEnd');
    await this.place(this.at, false);
  }
}
