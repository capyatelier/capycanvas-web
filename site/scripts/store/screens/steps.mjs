export const primitives = ['tap', 'tapAt', 'tapOutside', 'longPress', 'secondary', 'drag', 'polygon', 'stroke', 'swipe', 'key', 'type', 'wait', 'gone', 'reveal', 'still', 'shot', 'tree', 'ifHas', 'hideKeyboard'];

export const desktops = ['linux', 'mac', 'windows'];
const control = platform => ['ios', 'mac'].includes(platform) ? 'command' : 'control';
const selectField = platform => platform === 'mac' ? [{ key: 'End' }, { key: 'Home', modifiers: ['shift'] }] : [{ key: 'a', modifiers: [control(platform)] }];

const macros = {
  command: ({ command: name, value }, platform) => [
    { key: 'k', modifiers: [control(platform)] },
    { wait: '^Search commands$' },
    { tap: '^Search commands$' },
    { type: name.replace(/[^\x20-\x7e]/g, '') },
    { wait: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$` },
    { still: true },
    { key: 'Enter' },
    ...(value === undefined ? [] : [{ still: true }, ...selectField(platform), { type: String(value) }, { key: 'Enter' }]),
    { still: true },
    { ifHas: '^Close command search$', then: [{ tap: '^Close command search$' }] },
    { still: true },
  ],
  menu: ({ menu: target, item, choose, rim }, platform) => [
    desktops.includes(platform) ? { secondary: target, choose, rim } : { longPress: target, choose, rim },
    { tap: `^${item}$` },
    { ifHas: '^Put back$|^Hide .* panel$', then: [{ dismiss: '^Put back$|^Hide .* panel$' }, { still: true }] },
  ],
  dismiss: ({ dismiss: popup }, platform) => [platform === 'ios' ? { tapOutside: popup } : { key: 'Escape' }],
  ios: ({ ios: steps }, platform) => platform === 'ios' ? steps : [],
  android: ({ android: steps }, platform) => platform === 'android' ? steps : [],
  desktop: ({ desktop: steps }, platform) => desktops.includes(platform) ? steps : [],
  touch: ({ touch: steps }, platform) => desktops.includes(platform) ? [] : steps,
  gallery: (_, platform) => [
    { ifHas: '^New drawing$', else: [{ ifHas: '^Gallery', then: [{ tap: '^Gallery' }], else: [{ key: 'g', modifiers: [control(platform), 'shift'] }] }] },
    { wait: '^New drawing$' },
    { still: true },
  ],
  folder: ({ folder }, platform) => [
    ...(desktops.includes(platform) ? [{ tap: `^${folder}$`, choose: 'smallest' }] : []),
    { wait: `^${folder}$` },
    { still: true },
  ],
  open: ({ open: name, folder = 'Artwork' }, platform) => [
    ...macros.gallery({}, platform),
    ...macros.folder({ folder }, platform),
    { reveal: `^${name},` },
    { tap: `^${name},` },
    { ifHas: '^Import “', then: [{ tap: '^Import$', choose: 'last' }] },
    { wait: '^Drawing canvas$' },
    { still: true },
  ],
  color: ({ color: hex }, platform) => {
    const pick = [
      { tap: '^Edit Color$' },
      { tap: '^Hex$' },
      { still: true },
      ...selectField(platform),
      { type: hex.replace('#', '') },
      { key: 'Enter' },
      { still: true },
      platform === 'android' ? { hideKeyboard: true } : { ifHas: '^Hide keyboard$', then: [{ tap: '^Hide keyboard$' }, { gone: '^Hide keyboard$' }, { still: true }] },
      { tap: '^Use Color$' },
      { gone: '^Use Color$' },
    ];
    return [{
      ifHas: '^Edit Color$',
      then: pick,
      else: [{ tap: '^Brush color$', choose: 'top' }, ...pick, { ifHas: '^Edit Color$', then: [{ tap: '^Brush color$', choose: 'top' }, { gone: '^Edit Color$' }, { still: true }] }],
    }];
  },
};

const keys = { ios: { Tab: 'tab' } };
const typedKeys = { ios: { Enter: '\n' } };

const placed = (step, platform, [sx, sy]) => {
  if (platform === 'ios' && step.key === 'Escape') throw new Error('XCUITest cannot send Escape: close the popup with a dismiss step');
  const typed = typedKeys[platform]?.[step.key];
  if (typed && !step.modifiers) return { type: typed };
  const at = ([x, y]) => [x * sx, y * sy];
  const line = ([x1, y1, x2, y2]) => [...at([x1, y1]), ...at([x2, y2])];
  return {
    ...step,
    ...('key' in step && { key: keys[platform]?.[step.key] ?? step.key }),
    ...('tapAt' in step && { tapAt: at(step.tapAt) }),
    ...(Array.isArray(step.drag) && { drag: at(step.drag) }),
    ...(Array.isArray(step.to) && { to: at(step.to) }),
    ...('polygon' in step && { polygon: step.polygon.map(at) }),
    ...('stroke' in step && { stroke: line(step.stroke) }),
    ...('swipe' in step && { swipe: line(step.swipe) }),
  };
};

export function expand(steps, platform, scale = [1, 1]) {
  return steps.flatMap(step => {
    const macro = Object.keys(macros).find(name => name in step);
    if (macro) return expand(macros[macro](step, platform), platform, scale);
    if ('ifHas' in step) return [{ ...step, then: expand(step.then ?? [], platform, scale), else: expand(step.else ?? [], platform, scale) }];
    if (!primitives.some(name => name in step)) throw new Error(`Unknown step ${JSON.stringify(step)}`);
    return [placed(step, platform, scale)];
  });
}

export async function play(device, steps, { shots }) {
  for (const step of steps) {
    if ('ifHas' in step) await play(device, await device.has(step.ifHas) ? step.then : step.else, { shots });
    else if ('tap' in step) await device.tap(step.tap, { choose: step.choose });
    else if ('tapAt' in step) await device.tap(step.tapAt);
    else if ('longPress' in step) await device.longPress(step.longPress, step);
    else if ('secondary' in step) await device.secondary(step.secondary, step);
    else if ('drag' in step) await device.drag(step.drag, step);
    else if ('polygon' in step) await device.trace(step.polygon);
    else if ('stroke' in step) await device.stroke(step.stroke);
    else if ('swipe' in step) await device.swipe(step.swipe, step.seconds);
    else if ('key' in step) await device.key(step.key, step.modifiers);
    else if ('type' in step) await device.type(step.type);
    else if ('wait' in step) await device.find(step.wait, { timeout: step.timeout ?? 30 });
    else if ('gone' in step) await device.gone(step.gone, { timeout: step.timeout ?? 30 });
    else if ('reveal' in step) await device.reveal(step.reveal, step);
    else if ('still' in step) await device.still();
    else if ('hideKeyboard' in step) await device.hideKeyboard();
    else if ('shot' in step) await device.shot(`${shots}/${step.shot}.png`);
    else if ('tree' in step) await device.dump(`${shots}/${step.tree}`);
  }
}
