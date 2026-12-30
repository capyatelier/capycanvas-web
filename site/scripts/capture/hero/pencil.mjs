const accent = '#4fa3ff', size = 2.5;
const chevron = (side, near, width, alpha) => `<path d="M24 ${side * (near + 6.5)} 30.5 ${side * near} 37 ${side * (near + 6.5)}" stroke-width="${width}" opacity="${alpha}"/>`;
const side = way => `<g data-side="${way}" opacity="0">${chevron(way, 16.5, 2.8, .6)}${chevron(way, 10.5, 3.4, 1)}</g>`;
const drawing = `<g transform="scale(${size}) rotate(-32)">
  <g data-body><path d="M0 0 15.5-7H71.5a7 7 0 0 1 0 14H15.5Z" fill="#3a393d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M15.5-7V7" stroke="#fff" stroke-width="2"/></g>
  <g data-tap transform="translate(27 -14.5)" fill="none" stroke="${accent}" stroke-width="2.4">
    <circle data-spot r="5.6" fill="${accent}" stroke="none" opacity="0"/><circle data-ring="1" r="11" opacity="0"/><circle data-ring=".7" r="17" opacity="0"/>
  </g>
  <g data-squeeze fill="none" stroke="${accent}" stroke-linecap="round" stroke-linejoin="round">${side(-1)}${side(1)}</g>
</g>`;

const script = `window.__pencil = {
  element: (() => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = ${JSON.stringify(drawing)};
    Object.assign(svg.style, { position: 'fixed', left: 0, top: 0, width: '1px', height: '1px', overflow: 'visible', opacity: 0, zIndex: 2147483647, pointerEvents: 'none', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,.45))' });
    document.body.append(svg);
    return svg;
  })(),
  play(part, frames, duration, easing = 'ease-out') { return part.animate(frames, { duration, easing, fill: 'forwards' }).finished; },
  all(name) { return [...this.element.querySelectorAll('[data-' + name + ']')]; },
  show([x, y], ms) { this.element.style.translate = x + 'px ' + y + 'px'; return this.play(this.element, { opacity: [0, 1], transform: ['translate(16px,-12px)', 'none'] }, ms, 'cubic-bezier(.2,.7,.3,1)'); },
  hide(ms) { return this.play(this.element, { opacity: [1, 0] }, ms, 'ease-in'); },
  tap(ms) {
    const [body] = this.all('body'), [spot] = this.all('spot');
    this.play(body, { transform: ['translate(0,0)', 'translate(0,1.6px)', 'translate(0,0)'] }, ms * .7);
    this.play(spot, { opacity: [0, 1, 1, 0], transform: ['scale(1.5)', 'scale(1)', 'scale(1)', 'scale(.9)'], offset: [0, .16, .55, 1] }, ms);
    return Promise.all(this.all('ring').map((ring, i) => this.play(ring, { opacity: [0, Number(ring.dataset.ring), 0], transform: ['scale(.45)', 'scale(1)', 'scale(1.18)'], offset: [0, .35, 1] }, ms * (1 + i * .12))));
  },
  squeeze(ms) {
    const [body] = this.all('body');
    this.play(body, { transform: ['scale(1,1)', 'scale(1,1)', 'scale(1,.8)', 'scale(1,.8)', 'scale(1,1)'], offset: [0, .3, .6, .82, 1] }, ms);
    return Promise.all(this.all('side').map(part => {
      const way = Number(part.dataset.side), away = 'translate(0,' + way * 7 + 'px)', home = 'translate(0,' + -way * 1.4 + 'px)';
      return this.play(part, { opacity: [0, 1, 1, 0], transform: [away, away, home, home], offset: [0, .16, .6, .86] }, ms, 'ease-in-out');
    }));
  },
}; true`;

export class Pencil {
  constructor(hand, act) { this.hand = hand; this.b = hand.b; this.dot = hand.dot; this.act = act; }

  async ready(at) {
    if (!await this.b.evaluate('!!window.__pencil')) await this.b.evaluate(script);
    await this.play('show', 200, at);
    for (const part of ['tap', 'squeeze', 'hide']) await this.play(part, 200);
  }

  play(name, ms, ...values) { return this.b.evaluate(`__pencil.${name}(${[...values, ms].map(value => JSON.stringify(value)).join()}).then(() => true)`); }

  async doubleTap(at) {
    await this.arrive(at);
    await this.play('tap', 260);
    await this.hand.rest(.08);
    await Promise.all([this.play('tap', 360), this.hand.rest(.15).then(() => this.act('double_tap', at))]);
    await this.leave(at);
  }

  async squeeze(at) {
    await this.arrive(at);
    await Promise.all([this.play('squeeze', 820), this.hand.rest(.5).then(() => this.act('squeeze', at))]);
    await this.leave(at);
  }

  async arrive(at) {
    await Promise.all([this.play('show', 260, at), this.dot.fade(.2)]);
    await this.hand.rest(.3);
  }

  async leave(at) {
    await this.dot.place(at, false);
    this.play('hide', 240);
    await this.dot.fade(.16, 1);
  }
}
