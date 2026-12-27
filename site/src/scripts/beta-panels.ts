import { armProcessor, currentPlatform, showPlatformPick } from './docs-platform';

export function initBetaPanels() {
  const page = document.querySelector<HTMLElement>('[data-beta]');
  if (!page) return;
  const home = page.querySelector<HTMLElement>('.beta-home')!;
  const panels = page.querySelector<HTMLElement>('.beta-panels')!;
  const sheet = page.querySelector<HTMLDialogElement>('.beta-sheet')!;
  const sheetBody = sheet.querySelector<HTMLElement>('.sheet-body')!;
  const rows = [...page.querySelectorAll<HTMLAnchorElement>('.platform-row')];
  const narrow = matchMedia('(max-width: 1100px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const slide = (element: HTMLElement, from: string) => {
    if (!still.matches) element.animate([{ opacity: 0, translate: from }, { opacity: 1, translate: '0 0' }], { duration: 200, easing: 'ease-out' });
  };
  const join = page.querySelector<HTMLAnchorElement>('[data-join]')!;
  const pickDevice = async () => {
    const platform = currentPlatform();
    const arm = platform === 'windows' && await armProcessor();
    for (const variant of page.querySelectorAll<HTMLElement>('[data-architecture]')) variant.hidden = (variant.dataset.architecture === 'arm') !== arm;
    const choice = showPlatformPick(arm ? 'windowsArm' : platform)!;
    join.href = `#${choice.dataset.panel}`;
    join.textContent = choice.dataset.link!;
    join.parentElement!.hidden = false;
  };
  let opener: HTMLElement | null = null;
  let leaving = false;

  const find = (hash: string) => {
    const element = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    const panel = element?.closest<HTMLElement>('.beta-panel');
    return panel && page.contains(panel) ? { panel, target: element === panel ? null : element } : null;
  };
  const depth = () => (history.state as { betaDepth?: number } | null)?.betaDepth ?? 0;

  const render = (focus: boolean, motion = focus) => {
    const found = find(location.hash);
    const panel = found?.panel ?? null;
    const modal = panel !== null && narrow.matches;
    const before = [...page.querySelectorAll<HTMLElement>('.beta-panel')].find(each => !each.hidden) ?? null;
    const wasOpen = sheet.open;
    const docked = sheetBody.firstElementChild;
    if (docked && (docked !== panel || !modal)) panels.append(docked);
    for (const each of page.querySelectorAll<HTMLElement>('.beta-panel')) each.hidden = each !== panel;
    home.hidden = panel !== null && !modal;
    for (const row of rows) {
      if (panel && row.hash === `#${panel.id}`) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
    if (modal) {
      sheet.setAttribute('aria-labelledby', `${panel.id}-title`);
      if (panel.parentElement !== sheetBody) sheetBody.append(panel);
      if (!sheet.open) sheet.showModal();
      sheetBody.scrollTop = 0;
    } else if (sheet.open) sheet.close();
    if (motion && panel !== before) {
      if (modal && !wasOpen) slide(sheet, '100% 0');
      else if (panel) slide(panel, '24px 0');
      else if (!wasOpen) slide(home, '-24px 0');
    }
    if (!focus) return;
    if (!panel) {
      opener?.focus();
      opener = null;
      return;
    }
    const target = found!.target ?? panel.querySelector<HTMLElement>('h2')!;
    if (found!.target) target.scrollIntoView({ block: 'start' });
    else if (!modal) scrollTo({ top: 0 });
    target.focus({ preventScroll: true });
  };

  const close = () => {
    if (leaving) return;
    if (depth()) {
      leaving = true;
      history.go(-depth());
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      render(true);
    }
  };

  page.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor || !find(anchor.hash)) return;
    event.preventDefault();
    if (!find(location.hash)) opener = anchor;
    if (anchor.hash !== location.hash) history.pushState({ betaDepth: depth() + 1 }, '', anchor.hash);
    render(true);
  });
  for (const back of page.querySelectorAll('[data-back]')) back.addEventListener('click', event => {
    event.preventDefault();
    close();
  });
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  sheet.addEventListener('close', () => {
    if (!sheet.open && narrow.matches && find(location.hash)) close();
  });
  addEventListener('popstate', () => {
    leaving = false;
    render(true);
  });
  narrow.addEventListener('change', () => render(false));

  render(false);
  void pickDevice();
  const arrive = () => {
    if (find(location.hash)) render(true, false);
  };
  if (document.readyState === 'complete') arrive();
  else addEventListener('load', arrive, { once: true });
}
