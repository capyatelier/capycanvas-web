import { readFile } from 'node:fs/promises';
import { wait } from '../workspace/studio.mjs';

const recorded = Object.fromEntries(Object.entries(JSON.parse(await readFile(new URL('./strokes.json', import.meta.url), 'utf8'))).map(([name, points]) => [name, points.map(([x, y, pressure, time, tilt, roll]) => ({ x, y, pressure, time, tilt, roll }))]));

const mix = (a, b, u) => a + (b - a) * u;
const between = (a, b, u) => a.map((v, k) => mix(v, b[k], u));
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const clamp = u => Math.max(0, Math.min(1, u));
const lengths = path => path.reduce((sums, point, i) => (sums.push(i ? sums[i - 1] + distance(path[i - 1], point) : 0), sums), []);
const degrees = radians => Math.round(radians * 57.3);

const table = (xs, ys) => x => {
  let a = 0, b = xs.length - 1;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[b]) return ys[b];
  while (b - a > 1) { const m = a + b >> 1; if (xs[m] <= x) a = m; else b = m; }
  return mix(ys[a], ys[b], (x - xs[a]) / Math.max(1e-9, xs[b] - xs[a]));
};

const soften = (values, reach) => values.map((_, i) => {
  let sum = 0, weight = 0;
  for (let j = -reach; j <= reach; j++) {
    const w = 1 - Math.abs(j) / (reach + 1);
    sum += values[Math.max(0, Math.min(values.length - 1, i + j))] * w; weight += w;
  }
  return sum / weight;
});

const easedSteps = (from, to, count) => Array.from({ length: count + 1 }, (_, i) => {
  const t = i / count;
  return between(from, to, t ** 2.1 / (t ** 2.1 + (1 - t) ** 2.7));
});

function profile(name, first = 0, last = 1) {
  const all = recorded[name], whole = all.at(-1).time, part = all.filter(({ time }) => time >= first * whole && time <= last * whole);
  const begin = part[0].time, seconds = part.at(-1).time - begin, time = part.map(point => (point.time - begin) / seconds);
  const xs = soften(part.map(({ x }) => x), 2), ys = soften(part.map(({ y }) => y), 2), path = xs.map((x, i) => [x, ys[i]]);
  const along = lengths(path), hardest = Math.max(...part.map(({ pressure }) => pressure));
  return {
    path, seconds, ease: table(time, along.map(v => v / along.at(-1))),
    press: table(time, soften(part.map(({ pressure }) => pressure / hardest), 1)),
    tilt: table(time, part.map(({ tilt }) => tilt)), roll: table(time, part.map(({ roll }) => roll)),
  };
}

export function pen(path, feel, { stretch = 1.6, seconds = feel.seconds * stretch, force = .9, floor = .02, shape } = {}) {
  return {
    path, seconds, ease: feel.ease, length: lengths(path).at(-1),
    pressure: t => Math.max(floor, Math.min(1, force * feel.press(t) * (shape ? shape(feel.ease(t)) : 1))),
    tilt: t => [degrees(feel.tilt(t)), degrees(feel.roll(t))],
  };
}

export const like = name => profile(name);

export function replay(name, from, to, options = {}) {
  const feel = profile(name, ...(options.part || [])), [start] = feel.path, end = options.anchor ? feel.path[Math.round(options.anchor * (feel.path.length - 1))] : feel.path.at(-1);
  const local = ([x, y]) => [x - start[0], (y - start[1]) * (options.flip ? -1 : 1)];
  const [ex, ey] = local(end), [dx, dy] = [to[0] - from[0], to[1] - from[1]], square = ex ** 2 + ey ** 2;
  const cos = (ex * dx + ey * dy) / square, sin = (ex * dy - ey * dx) / square;
  return pen(feel.path.map(point => { const [x, y] = local(point); return [from[0] + cos * x - sin * y, from[1] + sin * x + cos * y]; }), feel, options);
}

function spline(points, count = 30) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const near = [points[i - 1] ?? points[i].map((v, k) => 2 * v - points[i + 1][k]), points[i], points[i + 1], points[i + 2] ?? points[i + 1].map((v, k) => 2 * v - points[i][k])];
    const knots = [0];
    for (let j = 1; j < 4; j++) knots.push(knots[j - 1] + Math.max(1e-3, Math.sqrt(distance(near[j - 1], near[j]))));
    for (let j = 0; j < count; j++) {
      const u = mix(knots[1], knots[2], j / count), blend = (a, b, x, y) => a.map((v, k) => (v * (y - u) + b[k] * (u - x)) / (y - x));
      const sides = [0, 1, 2].map(k => blend(near[k], near[k + 1], knots[k], knots[k + 1]));
      out.push(blend(blend(sides[0], sides[1], knots[0], knots[2]), blend(sides[1], sides[2], knots[1], knots[3]), knots[1], knots[2]));
    }
  }
  out.push(points.at(-1));
  const reach = Math.round(count * .45), xs = soften(out.map(([x]) => x), reach), ys = soften(out.map(([, y]) => y), reach);
  return out.map((point, i) => between(between([xs[i], ys[i]], point, Math.max(0, 1 - i / reach)), point, Math.max(0, 1 - (out.length - 1 - i) / reach)));
}

function evenly(points, count) {
  const raw = spline(points), sums = lengths(raw), at = table(sums, raw.map((_, i) => i));
  return Array.from({ length: count + 1 }, (_, i) => { const x = at(sums.at(-1) * i / count), j = Math.min(raw.length - 2, Math.floor(x)); return between(raw[j], raw[j + 1], x - j); });
}

function reversals(path, [x, y], least) {
  const values = path.map(point => point[0] * x + point[1] * y), found = [0];
  let high = 0, low = 0, way = 0;
  values.forEach((value, i) => {
    if (value > values[high]) high = i;
    if (value < values[low]) low = i;
    if (way >= 0 && values[high] - value > least) { if (high) found.push(high); way = -1; low = high = i; }
    else if (way <= 0 && value - values[low] > least) { if (low) found.push(low); way = 1; low = high = i; }
  });
  return [...found, path.length - 1];
}

function smoothly(xs, ys) {
  const steps = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i])), slopes = xs.map((_, i) => i && i < steps.length ? 2 / (1 / steps[i - 1] + 1 / steps[i]) : steps[Math.min(i, steps.length - 1)]);
  return x => {
    const i = Math.max(0, Math.min(steps.length - 1, xs.findLastIndex(value => value <= x))), h = xs[i + 1] - xs[i], u = clamp((x - xs[i]) / h);
    return mix(ys[i], ys[i + 1], u * u * (3 - 2 * u)) + h * u * (1 - u) * ((1 - u) * slopes[i] - u * slopes[i + 1]);
  };
}

const landing = (seconds, settle) => {
  const whole = seconds + settle / 2;
  return { seconds: whole, at: t => { const x = t * whole; return (x < settle ? x * x / 2 / settle : x - settle / 2) / seconds; } };
};

export function paced(points, { like: name, axis, least, stretch = 1, settle = .14, thin = 0, lift = .06, ...options }) {
  const count = 520, path = evenly(points, count), length = lengths(path).at(-1), turns = reversals(path, axis[0], least[0]).map(i => i / count * length);
  const hand = recorded[name], xs = soften(hand.map(({ x }) => x), 2), ys = soften(hand.map(({ y }) => y), 2), track = xs.map((x, i) => [x, ys[i]]), sums = soften(lengths(track), 4), time = hand.map(point => point.time);
  const beats = reversals(track, axis[1], least[1]).slice(1, turns.length + 1);
  if (beats.length < turns.length) throw new Error(`Stroke ${name} turns ${beats.length} times, not ${turns.length}`);
  const travelled = table(time, sums), start = time[beats[0]], last = mix(time[beats.at(-2)], time[beats.at(-1)], .68), { seconds, at } = landing((last - start) * stretch, settle);
  const reach = smoothly([...beats.slice(0, -1).map(i => sums[i]), travelled(last)], turns);
  const moment = t => mix(start, last, at(t));
  const ease = t => clamp(reach(travelled(moment(t))) / length), used = hand.filter(point => point.time >= start && point.time <= last), hardest = Math.max(...used.map(({ pressure }) => pressure));
  const pace = Array.from({ length: 101 }, (_, i) => ease(Math.min(1, i / 100 + .02)) - ease(Math.max(0, i / 100 - .02))), quickest = Math.max(...pace), quick = table(pace.map((_, i) => i / 100), soften(pace.map(v => v / quickest), 3));
  const weight = table(time, soften(hand.map(({ pressure }) => pressure / hardest), 3)), leaning = key => table(time, soften(hand.map(point => point[key]), 3));
  const tilt = leaning('tilt'), roll = leaning('roll');
  const press = t => { const s = ease(t); return weight(moment(t)) * Math.min(1, .45 + .55 * clamp(s / .05)) * Math.min(1, clamp((1 - s) / lift) ** .6 + .02) * (1 - thin * quick(t)); };
  return pen(path, { seconds, ease, press, tilt: t => tilt(moment(t)), roll: t => roll(moment(t)) }, { stretch: 1, ...options });
}

export function trace(points, options = {}) {
  const count = 260, path = evenly(points, count);
  const length = lengths(path).at(-1), reach = 6, steps = path.map((_, i) => i / count);
  const turn = path.map((point, i) => {
    if (i < reach || i > count - reach) return 0;
    const a = path[i - reach], z = path[i + reach], u = Math.atan2(point[1] - a[1], point[0] - a[0]), v = Math.atan2(z[1] - point[1], z[0] - point[0]);
    return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / (reach * length / count);
  });
  const bend = soften(turn.map((v, i) => v || turn[i < 9 ? 9 : count - 9]), 8);
  const feel = profile(options.like ?? 142), inverse = table(steps.map(feel.ease), steps);
  const pace = s => { const t = inverse(s), a = clamp(t - .03), z = clamp(t + .03); return (feel.ease(z) - feel.ease(a)) / (z - a); };
  const speed = path.map((_, i) => (1 / (1 + (options.radius ?? 110) * bend[i])) ** .75 * Math.max(.12, pace(i / count)) ** .55), time = [0];
  for (let i = 1; i <= count; i++) time.push(time[i - 1] + 2 / (speed[i] + speed[i - 1]));
  const { seconds, at } = landing(length / (options.speed ?? 1100), options.settle ?? 0), run = table(time.map(v => v / time.at(-1)), steps), ease = t => run(at(t)), fastest = Math.max(...speed), quick = table(steps, speed.map(v => v / fastest)), lift = options.lift ?? .06;
  const press = t => { const s = ease(t); return Math.min(1, .45 + .55 * clamp(s / .05)) * Math.min(1, clamp((1 - s) / lift) ** .6 + .02) * (1 - (options.thin ?? .3) * quick(s)); };
  return pen(path, { seconds, ease, press, tilt: feel.tilt, roll: feel.roll }, { stretch: 1, ...options });
}

export class Hand {
  constructor(b, device, dot) { this.b = b; this.device = device; this.dot = dot; this.slow = 1; this.leaving = [0, 0]; }

  rest(seconds) { return wait(seconds * this.slow); }

  fly(to, { seconds, arc, bias = 1 } = {}) {
    const from = this.dot.at, far = distance(from, to), T = seconds ?? Math.min(.62, .15 + far / 2300), speed = Math.hypot(...this.leaving), capped = Math.min(speed, far * 1.1 / T + 260);
    const start = speed ? this.leaving.map(v => v / speed * capped) : [0, 0], count = 40;
    const points = Array.from({ length: count + 1 }, (_, i) => {
      const u = i / count, cube = u ** 3, near = u - 6 * cube + 8 * cube * u - 3 * cube * u * u, along = u ** bias, side = arc ? Math.sin(Math.PI * along) * arc : 0;
      const point = between(from, to, along ** 3 * (10 - 15 * along + 6 * along * along)).map((v, k) => v + T * start[k] * near);
      return [point[0] - (to[1] - from[1]) * side, point[1] + (to[0] - from[0]) * side].map(v => Number(v.toFixed(2)));
    });
    this.leaving = [0, 0];
    return this.dot.follow(points, T * this.slow);
  }

  reach(to, { width = 44, arc = .05 } = {}) {
    return this.fly(to, { seconds: .26 + .13 * Math.log2(distance(this.dot.at, to) / width + 1), arc, bias: .86 });
  }

  async coast(seconds = .42) {
    const speed = Math.hypot(...this.leaving), start = this.leaving.map(v => v / (speed || 1) * Math.min(speed, 900)), from = this.dot.at;
    const points = Array.from({ length: 31 }, (_, i) => from.map((v, k) => v + start[k] * seconds / 3 * (1 - (1 - i / 30) ** 3)));
    this.leaving = [0, 0];
    await Promise.all([this.dot.follow(points, seconds * this.slow), this.dot.fade(seconds * this.slow)]);
    await this.dot.hide();
  }

  async draw(stroke, { fly, hover } = {}) {
    await this.fly(stroke.path[0], fly);
    if (hover) await this.rest(hover);
    await this.dot.stroke(stroke.path, { seconds: stroke.seconds * this.slow, ease: stroke.ease, press: 0, rest: 0, pressure: stroke.pressure, tilt: stroke.tilt });
    const [a, z] = [stroke.path.at(-9), stroke.path.at(-1)], reach = distance(a, z) || 1, left = 1 - stroke.ease(.93);
    this.leaving = z.map((v, k) => (v - a[k]) / reach * left * stroke.length / (.07 * stroke.seconds));
  }

  async pull(stops, { hold = .1, press = .06, rate = 26, least = .004 } = {}) {
    const { dot } = this;
    await dot.place(dot.at, true);
    await dot.touch('touchStart', [dot.at]);
    await this.rest(press);
    for (const [to, seconds] of stops) {
      const points = easedSteps(dot.at, to, Math.round(seconds * rate)).slice(1);
      for (const point of points) {
        const begin = Date.now();
        await dot.place(point, true);
        await dot.touch('touchMove', [point]);
        await wait(Math.max(least, seconds * this.slow / points.length - (Date.now() - begin) / 1000));
      }
      await this.rest(hold);
    }
    await dot.touch('touchEnd');
    await dot.place(dot.at, false);
    this.leaving = [0, 0];
  }

  fine(stops) { return this.pull(stops, { hold: .12, press: .08, rate: 14, least: .01 }); }

  async tap(at, seconds = .4, after = .2) {
    await this.fly(at, { seconds });
    await this.dot.tap(.05 * this.slow);
    await this.rest(after);
  }

  async corner(to, seconds) {
    const { dot, device } = this, from = dot.at, steps = to ? 12 : 0;
    await dot.place(from, true);
    await device.pen('mousePressed', from, { pressure: .5 });
    if (!to) await this.rest(seconds);
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, point = between(from, to, u * u * (3 - 2 * u));
      await dot.place(point, true);
      await device.pen('mouseMoved', point, { pressure: .5 });
      await this.rest(seconds / steps);
    }
    await device.pen('mouseReleased', to || from, { pressure: 0 });
    await dot.place(to || from, false);
  }
}
