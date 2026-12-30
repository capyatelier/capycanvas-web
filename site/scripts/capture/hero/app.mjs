import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { appLanguage } from '../languages.mjs';
import { escape } from '../workspace/fixtures.mjs';
import { hideFullScreen } from '../workspace/scenes.mjs';
import { wait } from '../workspace/studio.mjs';

const channels = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);

export class App {
  constructor(studio, device, dot, languages) { this.studio = studio; this.b = studio.b; this.device = device; this.dot = dot; this.languages = languages; }

  async speak(locale) {
    const { device } = this, tag = appLanguage(locale), named = locale === 'en' ? /^Paint$/ : this.languages[locale].pattern(/^Paint$/);
    await device.evaluate(`window.__captureLanguages = ${JSON.stringify([tag])}; dispatchEvent(new Event('languagechange')); 1`);
    this.studio.words = this.languages[locale];
    await device.until(`[...document.querySelectorAll('.ctk-a11y [role=button]')].some(n => ${named}.test(n.getAttribute('aria-label')))`, 15000);
    await this.calm();
    await wait(.8);
  }

  calm() { return this.moving ? wait(2.5) : this.device.idle(30, 1); }

  shows(pattern, role) { return this.device.evaluate(this.device.has(pattern, role)); }

  box(pattern, options) { return this.device.rect(pattern, options); }

  async middle(pattern, options) { return (await this.box(pattern, options)).center; }

  async row(pattern, [right, down], role = 'listitem') {
    const { x, y } = await this.box(pattern, { role });
    return [x + right, y + down];
  }

  async along(pattern, share, options) {
    const { x, y, width, height } = await this.box(pattern, { role: 'slider', ...options });
    return [x + width * share, y + height / 2];
  }

  async click(target, options = {}) {
    const at = Array.isArray(target) ? target : await this.middle(target, options);
    await this.device.mouse('mouseMoved', at, 0);
    await this.device.mouse('mousePressed', at, 1);
    await wait(options.hold ?? 0);
    await this.device.mouse('mouseReleased', at, 0);
    await wait(.35);
  }

  async tap(target, options) {
    await this.dot.place(Array.isArray(target) ? target : await this.middle(target, options));
    await Promise.all([this.dot.touch('touchStart', [this.dot.at]), this.dot.touch('touchEnd')]);
    await wait(.5);
  }

  async reveal([pattern, role], tap) {
    for (let i = 0; i < 4; i++) {
      await tap();
      try { await this.device.until(this.device.has(pattern, role), 3000); return; } catch { await this.device.key('Escape'); await wait(.5); }
    }
    throw new Error(`Nothing brought up ${pattern}`);
  }

  async menu(at) {
    const event = { x: at[0], y: at[1] };
    await this.b.call('Input.dispatchMouseEvent', { type: 'mouseMoved', ...event });
    await this.b.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...event, button: 'right', buttons: 2, clickCount: 1 });
    await this.b.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...event, button: 'right', buttons: 0, clickCount: 1 });
    await wait(.5);
  }

  async carry(from, to, hold = .15) {
    await this.device.mouse('mouseMoved', from, 0);
    await wait(.1);
    await this.device.mouse('mousePressed', from, 1);
    await wait(hold);
    for (let i = 1; i <= 30; i++) { await this.device.mouse('mouseMoved', from.map((v, k) => v + (to[k] - v) * i / 30), 1); await wait(.02); }
    await wait(.3);
    await this.device.mouse('mouseReleased', to, 0);
    await wait(.8);
  }

  async scroll([x, y], distance, times = 8) {
    for (let i = 0; i < times; i++) { await this.b.call('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: distance }); await wait(.08); }
    await wait(.4);
  }

  async clearPointer() {
    await this.b.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: this.studio.size[0] - 1, y: this.studio.size[1] - 1, buttons: 0, pointerType: 'mouse' });
    await this.device.evaluate(`for (const canvas of document.querySelectorAll('canvas')) for (const type of ['pointerout', 'pointerleave']) canvas.dispatchEvent(new PointerEvent(type, { bubbles: type === 'pointerout', pointerId: 1, pointerType: 'mouse', isPrimary: true })); 1`);
    for (const at of [this.studio.size.map(edge => edge - 2), [-40, -40]]) await this.device.pen('mouseMoved', at, { pressure: 0 });
    await wait(.2);
  }

  invoke(command) { return this.device.dispatch({ type: 'invoke', command }); }

  color(hex) { return this.device.dispatch({ type: 'set_color', rgba: channels(hex) }); }

  size(value) { return this.device.dispatch({ type: 'set_brush_size', value }); }

  palette(id) { return this.device.dispatch({ type: 'color', action: { op: 'library', action: { op: 'select_palette', id } } }); }

  async undo(times) { for (let i = 0; i < times; i++) { await this.device.key('z', ['control']); await wait(.15); } await wait(.3); }

  async workspace(name) { await this.click(new RegExp(`^${name}$`), { role: 'button', choose: 'last' }); await wait(.8); }

  async view() { await this.invoke('fill_view'); await wait(.5); }

  async open(file) {
    const { device } = this;
    await device.tap({ pattern: new RegExp(`^${escape(file)}, `), role: 'gridcell' }, device.has(/^Import “/));
    await device.tap({ pattern: /^Import$/, choose: 'last' }, device.has(/^Drawing canvas$/));
    await this.opened();
  }

  async opened() {
    const { device } = this;
    for (const end = Date.now() + 60000; !(await device.state()).idle;) {
      if (Date.now() > end) throw new Error('The drawing never finished opening');
      await wait(1);
      await device.key('Escape');
    }
    await device.idle(60, 1.5);
    await wait(2);
  }

  async start(workspace) {
    await hideFullScreen(this.device, [workspace]);
    await this.workspace(workspace);
    await this.view();
  }

  async set(label, value, choose = 'last') {
    const { device } = this, field = new RegExp(`^Edit ${label}$`);
    for (let i = 0; i < 3; i++) {
      await this.click(field, { choose });
      await device.key('a', ['control']);
      await device.type(String(value));
      await device.key('Enter');
      await wait(.3);
      if ((await this.value(label)).includes(String(value))) return;
    }
    throw new Error(`${label} never took ${value}`);
  }

  value(label) {
    const named = this.studio.words.pattern(new RegExp(`^Edit ${label}$`));
    return this.device.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label]')].filter(n => ${named}.test(n.getAttribute('aria-label'))).map(n => n.value || n.textContent || n.getAttribute('aria-valuetext') || '').join()`);
  }

  async reading(pattern) {
    const value = await this.device.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=slider]')].filter(n => ${this.studio.words.pattern(pattern)}.test(n.getAttribute('aria-label')) && n.getBoundingClientRect().width > 0).map(n => n.getAttribute('aria-valuenow') ?? n.value)[0]`);
    return Math.round(value * 10) / 10;
  }

  async slide(label, share, options) { await this.click(await this.along(new RegExp(`^${label}`), share, options), { hold: .1 }); }

  async barOnTop() {
    await this.reveal([/^Top center/, 'radio'], async () => this.tap(await this.lowest(/^More$/)));
    await this.tap(/^Top center/, { role: 'radio' });
    await this.device.key('Escape');
    await wait(.4);
  }

  async lowest(pattern) {
    await this.device.until(this.device.has(pattern, 'button'), 8000);
    const found = await this.device.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=button]')].filter(n => ${this.studio.words.pattern(pattern)}.test(n.getAttribute('aria-label'))).map(n => n.getBoundingClientRect()).filter(r => r.width > 0).sort((a, z) => z.y - a.y).map(r => [r.x + r.width / 2, r.y + r.height / 2])[0]`);
    if (!found) throw new Error(`No ${pattern}`);
    return found;
  }

  async artisticFilters(...tried) {
    await this.tap(/^Filters panel/, { role: 'button' });
    await this.tap(/^Artistic/, { role: 'button' });
    await this.scroll([555, 400], -300);
    for (const filter of tried) {
      await this.tap(new RegExp(`^${filter}`), { role: 'listitem' });
      await this.device.idle(30, 1);
    }
    await this.tap(/^Filters panel/, { role: 'button' });
    if (tried.length) await this.tap(/^Cancel$/, { role: 'button' });
  }

  async place(image, name) {
    const folder = await mkdtemp(join(tmpdir(), 'capy-hero-')), file = join(folder, `${name}${extname(image)}`);
    await copyFile(image, file);
    await this.choose([file], () => this.device.command('Import Image as Layer…'));
    await this.device.until(this.device.has(/^Apply transform/, 'button'), 10000);
    await wait(1.5);
    await rm(folder, { recursive: true });
  }

  async choose(files, open) {
    await this.device.evaluate('window.showOpenFilePicker = undefined; 1');
    await this.b.call('Page.setInterceptFileChooserDialog', { enabled: true });
    const chooser = new Promise(done => { const off = this.b.on('Page.fileChooserOpened', event => { off(); done(event); }); });
    await open();
    const { backendNodeId } = await chooser;
    await this.b.call('DOM.setFileInputFiles', { files, backendNodeId });
    await this.b.call('Page.setInterceptFileChooserDialog', { enabled: false });
    await wait(1);
  }
}
