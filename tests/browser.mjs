import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { browser } from '../site/scripts/browser.mjs';
import { serve } from '../site/scripts/serve.mjs';
import { checkDocumentation } from './docs-browser.mjs';
import { languages } from '../site/src/data/content.mjs';
import { appName } from '../site/src/data/branding.mjs';
import { buildReleaseSite } from './release-sites.mjs';
import { docTopics } from '../site/src/data/docs-nav.mjs';
import { gapGroups } from '../site/src/data/known-gaps.mjs';

const docTopicCount = docTopics.length;

const locales = Object.keys(languages);
const segments = { documentation: 'docs', versions: 'download/past-versions', beta: 'download/beta', gaps: 'known-gaps' };

await mkdir('artifacts/review',{recursive:true});
const host=await serve();
const navigating=/Inspected target navigated or closed|Execution context was destroyed|Cannot find context with specified id/;
const open=async()=>{
  const b=await browser(),{until}=b;
  b.until=async(expression,timeout)=>{for(let attempt=1;;attempt++){try{return await until(expression,timeout);}catch(error){if(attempt===5||!navigating.test(error.message))throw error;}}};
  b.navigate=async url=>{await b.call('Page.navigate',{url});await b.until("document.readyState === 'complete' && location.href !== 'about:blank'");};
  await b.call('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(navigator,'languages',{get:()=>['en-US','en'],configurable:true})"});
  return b;
};
const b=await open();
const crew=await Promise.all(Array.from({length:Math.min(8,availableParallelism())},open));
const share=async(jobs,work)=>{const left=[...jobs];await Promise.all(crew.map(async b=>{while(left.length)await work(b,left.shift());}));};
let checks=0,postersSeen=false;
const report=[];
const check=(value,message)=>{assert.ok(value,message);checks++;};
try {
  const sizes=[[1440,900],[1280,720],[1024,600],[768,1024],[390,844],[320,568],[844,390]];
  const layouts=(site,pages,name='')=>share(sizes.flatMap(size=>['light','dark'].flatMap(theme=>locales.flatMap(locale=>pages.map(page=>[size,theme,locale,page])))),async(b,[[width,height],theme,locale,page])=>{
    await b.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await b.theme(theme);
    const path=`${locale==='en'?'':'/'+locale}/${page==='home'?'':(segments[page]??page)+'/'}`;
    await b.navigate(site.url+path);
    const pictures=`[...document.images].filter(image=>image.hasAttribute('src')&&(${postersSeen}?!image.closest('.stage-media'):true))`;
    await b.evaluate(`document.querySelectorAll('[data-tabs],[data-loop]').forEach(root=>root.setAttribute('data-near','')); ${pictures}.forEach(image=>{image.loading='eager'}); Promise.all(${pictures}.map(i=>i.decode())).then(()=>null)`);
    await b.settle();
    const metrics=await b.evaluate(`(() => {
      const visible=e=>e.getClientRects().length>0;
      const bounds=[...document.querySelectorAll('h1,h2,h3,p,a,summary')].filter(visible).filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1).map(e=>e.textContent);
      const borders=[...document.querySelectorAll('header,nav,main,picture,section,a,li')].filter(visible).filter(e=>['Top','Right','Bottom','Left'].some(side=>parseFloat(getComputedStyle(e)['border'+side+'Width'])>0)).map(e=>e.className);
      return { title: document.title, brand: document.querySelector('.brand span')?.textContent, brandLabel: document.querySelector('.brand')?.getAttribute('aria-label'), siteName: document.querySelector('[property="og:site_name"]')?.content, unresolved: document.body.textContent.includes('{appName}'), height:innerHeight, borders, width:innerWidth, scroll:document.documentElement.scrollWidth, lang:document.documentElement.dataset.locale, bg:getComputedStyle(document.body).backgroundColor, bounds,
        labels:[...document.querySelectorAll('a,summary')].filter(visible).every(e=>(e.getAttribute('aria-label')||e.textContent||e.querySelector('img[alt]')?.alt||'').trim()),
        headings:document.querySelectorAll('h1').length,
        broken:${pictures}.some(i=>!i.complete||!i.naturalWidth)
      };
    })()`);
    const label=`${name}${width}x${height}/${theme}/${locale}/${page}`;
    check(metrics.scroll<=width,`Horizontal overflow ${label}: ${JSON.stringify(metrics)}`);
    check(metrics.bounds.length===0,`Clipped text ${label}: ${metrics.bounds}`);
    check(metrics.lang===locale,`Wrong language ${label}`);
    check(metrics.title.includes(appName(locale)) && metrics.siteName === appName(locale) && !metrics.unresolved, `Localized app identity ${label}`);
    check(metrics.brand === appName(locale) && metrics.brandLabel.startsWith(appName(locale)), `Localized header identity ${label}`);
    check(metrics.bg===(theme==='light'?'rgb(237, 237, 237)':'rgb(51, 51, 51)'),`Wrong theme ${label}`);
    check(metrics.labels&&metrics.headings===1&&!metrics.broken,`Accessibility/asset basics ${label}`);
    check(metrics.borders.length===0,`Unexpected borders ${label}: ${metrics.borders}`);
    if(page==='home') {
      postersSeen=true;
      const hero=await b.evaluate(`(()=>{const reel=document.querySelector('.reel'),buttons=[...reel.querySelectorAll('.reel-actions a')],header=document.querySelector('header').getBoundingClientRect().bottom,title=document.querySelector('h1').getBoundingClientRect().top,bottom=Math.max(...buttons.map(a=>a.getBoundingClientRect().bottom));return {ok:document.querySelector('header').classList.contains('over-reel')&&reel.querySelectorAll('.reel-media video').length===8&&buttons.length===2&&buttons[0].classList.contains('primary')&&bottom<=innerHeight+1&&title>=header-1,header:Math.round(header),title:Math.round(title),bottom:Math.round(bottom),height:innerHeight}})()`);
      check(hero.ok,`Hero shows its scenes, title and both actions above the fold ${label}: ${JSON.stringify(hero)}`);
      check(await b.evaluate("[...document.querySelectorAll('[role=tablist]')].map(list=>list.querySelectorAll('[role=tab][aria-selected=true]').length).join()==='1,1'&&document.querySelectorAll('.stage-info:not([hidden])').length===1&&document.querySelectorAll('.tabshow-text [role=tabpanel]:not([hidden])').length===1&&document.querySelectorAll('.compat-rows [aria-pressed=true]').length===1"),`One item of each control is shown ${label}`);
      check(await b.evaluate("document.querySelectorAll('footer.site-footer').length===1"),`Home has the site footer ${label}`);
    }
    const endsAt=(items,edge)=>`(()=>{const lines=new Map(),edge=${edge};for(const item of ${items}){const r=item.getBoundingClientRect(),line=Math.round((r.top+r.bottom)/2);lines.set(line,Math.max(lines.get(line)??0,r.right))}return lines.size>0&&[...lines.values()].every(right=>Math.abs(right-edge)<=1)})()`;
    if(width<=800) check(await b.evaluate(endsAt("document.querySelectorAll('.nav-links a')","document.querySelector('.nav-tools').getBoundingClientRect().right")),`Header links below the logo stay on the right ${label}`);
    if(page==='download') check(await b.evaluate(`[...document.querySelectorAll('.platform')].every(row=>${endsAt("row.querySelectorAll('.platform-actions > *')","row.getBoundingClientRect().right-parseFloat(getComputedStyle(row).paddingRight)")})`),`Buttons that wrap below their platform stay on the right ${label}`);
    if(page==='download') check(await b.evaluate("[...document.querySelectorAll('.pick .button,.platform .button')].filter(button=>button.getClientRects().length).every(button=>{const s=getComputedStyle(button),icon=button.querySelector('svg'),start=parseFloat(s.paddingInlineStart),end=parseFloat(s.paddingInlineEnd);return icon?end-start===8&&parseFloat(s.gap)===8:start===end})"),'Download icons use a smaller leading inset without changing label gaps or text-only buttons');
    if(page==='beta') check(await b.evaluate("(()=>{const hidden=[...document.querySelectorAll('[data-pick],[data-pick] [data-platform]')].filter(e=>e.hidden),middle=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2};hidden.forEach(e=>{e.hidden=false});const aligned=[...document.querySelectorAll('[data-pick] .button')].every(button=>{const icon=button.querySelector('svg');return icon.parentElement===button&&Math.abs(middle(icon)-middle(button))<=1});hidden.forEach(e=>{e.hidden=true});return aligned})()"),`Every beta button keeps its icon beside the label ${label}`);
    if(page==='documentation') {
      check(await b.evaluate(`(()=>{const cards=[...document.querySelectorAll('.docs-tour a')];return cards.length===18&&cards.every(card=>{const image=card.querySelector('img').getBoundingClientRect();return image.width>100&&Math.abs(image.width/image.height-1.6)<.02})&&document.querySelectorAll('.docs-manual a').length===${docTopicCount}&&document.querySelector('.docs-search input').getBoundingClientRect().width>200})()`),`Docs home shows the tour, search and full manual ${label}`);
    }
    if((width===1440&&locale==='en')||(width===390&&(locale==='en'||theme==='dark'))) await b.screenshot(`artifacts/review/${name.replace('/','-')}${width}-${theme}-${locale}-${page}.png`,true);
    report.push(label);
  });
  await layouts(host,['home','download','versions','beta','documentation','privacy','gaps','credits']);
  const releaseHost=await serve(0,await buildReleaseSite('releases'));
  try {
    await layouts(releaseHost,['download','versions'],'releases/');
    await b.call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
    await b.navigate(releaseHost.url+'/download/?lang=en');
    check(await b.evaluate("(()=>{const shown=[...document.querySelectorAll('[data-pick], [data-pick] [data-platform]')].filter(e=>!e.hidden);return shown.length===2&&shown[1].dataset.platform==='linux'&&shown[1].querySelector('a').href==='https://flatpak.capycanvas.art/capycanvas.flatpakref'&&document.querySelectorAll('.platform').length===6&&[...document.querySelectorAll('.platform')].every(e=>e.getClientRects().length)})()"),'The detected platform gets the big download button and every platform stays listed');
    check(await b.evaluate("(()=>{const field=document.querySelector('[data-platform=\"linux\"] .command code');return field?.textContent==='flatpak install https://flatpak.capycanvas.art/capycanvas.flatpakref'&&field.tabIndex<0&&field.scrollWidth<=field.clientWidth&&getComputedStyle(field.parentElement,'::before').content.startsWith('\"$\"')&&field.closest('[data-platform]').querySelector('a').nextElementSibling===field.parentElement})()"),'Linux shows the whole install command below the big button');
    const release=name=>`https://downloads.capycanvas.art/v1.0.2/capycanvas-1.0.2-${name}`;
    for (const [platform, userAgent, touchPoints, expected, architecture='x86'] of [
      ['MacIntel','Macintosh',5,['https://apps.apple.com/app/id6819141246']],
      ['Linux armv8l','Linux; Android 15',5,['https://play.google.com/store/apps/details?id=art.capycanvas.editor',release('android.apk')]],
      ['Win32','Windows NT 10.0',0,['https://apps.microsoft.com/detail/9N1DDPKRFXHK',release('windows-x64-setup.exe'),release('windows-x64.zip'),release('windows-arm64-setup.exe'),release('windows-arm64.zip')]],
      ['Win32','Windows NT 10.0',0,['https://apps.microsoft.com/detail/9N1DDPKRFXHK',release('windows-arm64-setup.exe'),release('windows-arm64.zip'),release('windows-x64-setup.exe'),release('windows-x64.zip')],'arm'],
      ['MacIntel','Macintosh',0,['https://apps.apple.com/app/id6819141246?platform=mac',release('macos-arm64.dmg')]],
    ]) {
      const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const [key,value] of Object.entries(${JSON.stringify({platform,userAgent,maxTouchPoints:touchPoints})})) Object.defineProperty(navigator,key,{get:()=>value,configurable:true});Object.defineProperty(navigator,'userAgentData',{get:()=>({platform:'',getHighEntropyValues:async()=>({architecture:${JSON.stringify(architecture)}})}),configurable:true});`});
      await b.navigate(releaseHost.url+'/download/?lang=en');
      await b.until(`!document.querySelector('[data-pick]').hidden&&!document.querySelector('[data-pick] [data-architecture="${architecture==='arm'?'arm':'x64'}"]')?.hidden`);
      check(await b.evaluate(`[...document.querySelectorAll('[data-pick] [data-platform]:not([hidden]) a')].filter(a=>a.getClientRects().length).map(a=>a.href).join()===${JSON.stringify(expected.join())}`),`The store comes first, with this ${platform} ${architecture} device's own files below it`);
      await b.navigate(releaseHost.url+'/?lang=en');
      check(await b.evaluate(`(()=>{const buttons=[...document.querySelectorAll('.reel-actions a')];return buttons.length===2&&buttons.every(a=>a.getClientRects().length)&&buttons[0].classList.contains('primary')&&new URL(buttons[0].href).pathname==='/download/'&&!document.querySelector('main .store-badge')})()`),'Home always sends Download to the download page');
      await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
    }
  } finally { await releaseHost.close(); }
  await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  for (const [platform, userAgent, touchPoints, expected, steps, architecture='x86'] of [
    ['Linux armv8l','Linux; Android 15',5,'android','android'],
    ['iPhone','iPhone; CPU iPhone OS 18_0 like Mac OS X',5,'ipad','ipad'],
    ['MacIntel','Macintosh',5,'ipad','ipad'],
    ['MacIntel','Macintosh',0,'mac','mac'],
    ['Linux x86_64','X11; Linux x86_64',0,'linux','linux'],
    ['Win32','Windows NT 10.0',0,'windows','windows'],
    ['Win32','Windows NT 10.0',0,'windowsArm','windows','arm'],
    ['Linux x86_64','X11; CrOS x86_64 16002.0.0',0,'other','web'],
  ]) {
    const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`for(const [key,value] of Object.entries(${JSON.stringify({platform,userAgent,maxTouchPoints:touchPoints})})) Object.defineProperty(navigator,key,{get:()=>value,configurable:true});Object.defineProperty(navigator,'userAgentData',{get:()=>({platform:'',getHighEntropyValues:async()=>({architecture:${JSON.stringify(architecture)}})}),configurable:true});`});
    await b.navigate(host.url+'/download/beta/?lang=en');
    await b.until("!document.querySelector('[data-pick]').hidden");
    check(await b.evaluate(`(()=>{const shown=[...document.querySelectorAll('[data-pick] [data-platform]')].filter(e=>e.getClientRects().length);const button=shown[0]?.querySelector('a.primary');return shown.length===1&&shown[0].dataset.platform===${JSON.stringify(expected)}&&button.getBoundingClientRect().right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&document.querySelector('[data-join]').getAttribute('href')===${JSON.stringify('#'+steps)}&&document.querySelector('[data-join]').textContent===${JSON.stringify(steps==='web'?'Where are my drawings?':['linux','windows','mac'].includes(steps)?'More details':'How to join')}&&!document.querySelector('[data-join]').parentElement.hidden})()`),`The beta page gives ${userAgent} the ${expected} button and the ${steps} steps`);
    if (steps==='mac') check(await b.evaluate("document.querySelector('[data-pick] [data-platform]:not([hidden]) a.primary').href==='https://downloads.capycanvas.art/beta-downloads/mac/capycanvas-beta-macos-arm64.dmg'"),'A Mac gets the beta disk image on the button');
    if (steps==='windows') {
      const installer=`https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-${architecture==='arm'?'arm64':'x64'}-setup.exe`;
      check(await b.evaluate(`(()=>{const shown=[...document.querySelectorAll('#windows [data-architecture]')].filter(e=>!e.hidden);return document.querySelector('[data-pick] [data-platform]:not([hidden]) a.primary').href===${JSON.stringify(installer)}&&shown.length===1&&shown[0].dataset.architecture===${JSON.stringify(architecture==='arm'?'arm':'x64')}&&document.querySelector('#windows .pick:not([hidden]) a.primary').href===${JSON.stringify(installer)}})()`),`A Windows PC with an ${architecture} processor gets its own installer on the button and in the steps`);
    }
    await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  }
  check(await b.evaluate("(()=>{const field=document.querySelector('[data-platform=\"linux\"] .command code');return field?.textContent==='flatpak install https://flatpak-beta.capycanvas.art/capycanvas-beta.flatpakref'})()"),'The Linux beta button has its install command');
  check(await b.evaluate("['android','ipad'].every(id=>!document.querySelector(`#${id} .button.primary`)&&document.querySelector(`#${id} ol li a`).getAttribute('href')==='#backup')"),'The Android and iPad steps start with the backup, not a join button');
  const tap = async element => {
    const [x, y] = JSON.parse(await b.evaluate(`JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(${element}.getBoundingClientRect()))`));
    for (const type of ['mousePressed', 'mouseReleased']) await b.call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  const press = async key => { const code = { Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38 }[key]; await b.call('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:code}); await b.call('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:code}); };
  const stage=async()=>JSON.parse(await b.evaluate(`JSON.stringify((()=>{const shown=[...document.querySelectorAll('.beta-panel')].filter(panel=>!panel.hidden),sheet=document.querySelector('.beta-sheet'),body=sheet.querySelector('.sheet-body'),active=document.activeElement;return {panel:shown.map(panel=>panel.id).join(),home:!document.querySelector('.beta-home').hidden,hash:location.hash,focus:active.id||active.getAttribute('href')||active.className,current:[...document.querySelectorAll('.platform-row[aria-current]')].map(row=>row.hash).join(),sheet:sheet.open&&sheet.matches(':modal'),inSheet:shown.some(panel=>sheet.contains(panel)),title:sheet.querySelector('h2')?.textContent,locked:getComputedStyle(document.documentElement).overflow==='hidden',moving:shown.concat(sheet.open?[sheet]:[]).some(element=>element.getAnimations().length>0),heading:document.querySelector('h1').checkVisibility(),offset:shown[0]&&(([panel,column])=>[panel.top-column.top,panel.left-column.left].map(Math.round).join())([shown[0],document.querySelector('.download-main')].map(element=>element.getBoundingClientRect())),fits:body.scrollWidth<=body.clientWidth&&document.documentElement.scrollWidth<=innerWidth}})())`));
  const still=()=>b.evaluate('Promise.allSettled(document.getAnimations().map(animation=>animation.finished)).then(()=>null)');
  const home="!location.hash&&!document.querySelector('.beta-home').hidden&&!document.querySelector('.beta-sheet').open";
  const returned=`${home}&&document.activeElement!==document.body`;
  const beforeScript=async(path,label,moves)=>{
    const held=[];let release=false;
    const stop=b.on('Fetch.requestPaused',({requestId})=>release?b.call('Fetch.continueRequest',{requestId}):held.push(requestId));
    await b.call('Fetch.enable',{patterns:[{urlPattern:'*/_astro/*.js',requestStage:'Request'}]});
    await b.call('Page.navigate',{url:host.url+path});
    await b.until("document.readyState!=='loading'&&!!document.querySelector('.other-platforms')&&getComputedStyle(document.querySelector('.download-page')).display==='grid'");
    await b.evaluate('document.fonts.ready.then(()=>null)');
    await b.settle();
    const place="(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width].map(Math.round).join()})";
    await b.evaluate(`window.firstPaint=[...document.querySelectorAll('main *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height>0).map(e=>[e,${place}(e)])`);
    const early=held.length>0&&await b.evaluate("!document.querySelector('[data-pick]').hidden");
    release=true;
    for (const requestId of held) await b.call('Fetch.continueRequest',{requestId});
    await b.until("!document.querySelector('[data-pick]').hidden&&document.readyState==='complete'");
    await still();await b.settle();
    await b.call('Fetch.disable');stop();
    const changed=JSON.parse(await b.evaluate(`JSON.stringify(window.firstPaint.filter(([e,box])=>!e.checkVisibility()||(${!moves}&&${place}(e)!==box)).map(([e])=>e.outerHTML.slice(0,90)))`));
    check(early&&changed.length===0,`The button is there before the page script runs and nothing shown disappears${moves?'':' or moves'} once it runs (${label}): ${JSON.stringify(changed)}`);
  };
  await b.call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
  await beforeScript('/download/?lang=en&view=first','download page',false);
  await beforeScript('/download/beta/?lang=en&view=first','wide',false);
  await beforeScript('/download/beta/?lang=en&view=first-link#android','wide, Android address',false);
  await beforeScript('/download/beta/?lang=en&view=first-apk#apk','wide, APK address',true);
  await b.navigate(host.url+'/download/beta/?lang=en&view=wide');
  const listTop=()=>b.evaluate("document.querySelector('.other-platforms').getBoundingClientRect().top+scrollY");
  const rest=await listTop();
  await tap(`document.querySelector('.platform-row[href="#android"]')`);
  let now=await stage();
  check(now.panel==='android'&&!now.home&&now.hash==='#android'&&now.focus==='android-title'&&now.current==='#android'&&!now.sheet&&now.moving&&!now.heading&&now.fits,`Selecting a row slides its steps over the whole left side: ${JSON.stringify(now)}`);
  check(await listTop()===rest,'The list of platforms stays where it is when steps open');
  check(await b.evaluate("(()=>{const rows=[...document.querySelectorAll('.platform')],line=row=>getComputedStyle(row,'::before'),radius=parseFloat(getComputedStyle(document.querySelector('.platform-row')).borderTopLeftRadius),open=rows.findIndex(row=>row.querySelector('[aria-current]'));return open>0&&rows.slice(1).every((row,i)=>parseFloat(line(row).left)>=radius&&parseFloat(line(row).right)>=radius&&(line(row).opacity==='0')===(i+1===open||i+1===open+1))})()"),'The dividers stop short of the rounded rows and hide next to the open row');
  await still();
  check((await stage()).offset==='0,0','The steps start where the heading was');
  check(await b.evaluate("(()=>{const size=e=>parseFloat(getComputedStyle(e).fontSize),panel=document.getElementById('android');return size(panel.querySelector('h2'))===size(document.querySelector('h1'))&&size(panel.querySelector('h3'))>=size(panel.querySelector('p'))*1.25})()"),'The steps title is as large as the page title and each section heading stands out');
  await tap(`document.querySelector('#android .panel-back')`);
  await b.until(home);
  now=await stage();
  check(now.panel===''&&now.focus==='#android'&&now.current===''&&now.heading,`Back returns to the short pick and the row: ${JSON.stringify(now)}`);
  await tap(`document.querySelector('.platform-row[href="#linux"]')`);
  await b.until("location.hash==='#linux'");
  await b.evaluate('history.back()');
  await b.until(home);
  check((await stage()).focus==='#linux','Browser Back closes the steps and returns to the row');
  await tap(`document.querySelector('.platform-row[href="#ipad"]')`);
  await b.evaluate("document.querySelector('#ipad a[href=\"#backup\"]').click()");
  now=await stage();
  check(now.panel==='backup'&&now.hash==='#backup'&&now.focus==='backup-title'&&now.current==='',`The first step opens the backup steps: ${JSON.stringify(now)}`);
  await tap(`document.querySelector('#backup .panel-back')`);
  await b.until(home);
  check((await stage()).focus==='#ipad'&&await b.evaluate('!history.state?.betaDepth'),'Back leaves every step the visitor opened');
  await tap(`document.querySelector('.lead a[href="#backup"]')`);
  check((await stage()).panel==='backup','The lead opens the backup steps');
  await b.evaluate("document.querySelector('.platform-row[href=\"#mac\"]').focus()");
  for (const type of ['keyDown','keyUp']) await b.call('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
  now=await stage();
  check(now.panel==='mac'&&now.focus==='mac-title'&&now.current==='#mac','A row opens from the keyboard');
  await b.navigate(host.url+'/download/beta/?lang=en&view=link#apk');
  await b.until("document.activeElement.id==='apk'");
  now=await stage();
  check(now.panel==='android'&&now.current==='#android'&&!now.home&&await b.evaluate("(()=>{const box=document.getElementById('apk').getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight})()"),`An APK link opens Android at its APK steps: ${JSON.stringify(now)}`);
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.navigate(host.url+'/download/beta/?lang=en&view=still');
  await tap(`document.querySelector('.platform-row[href="#web"]')`);
  now=await stage();
  check(now.panel==='web'&&!now.moving,`With reduced motion the steps appear without sliding: ${JSON.stringify(now)}`);
  await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await b.until("document.querySelector('.beta-sheet').open");
  now=await stage();
  check(now.inSheet&&now.title==='Web'&&now.panel==='web','Narrowing the window moves open steps into the phone view');
  await press('Escape');
  await b.until(home);
  await tap(`document.querySelector('.platform-row[href="#ipad"]')`);
  check((await stage()).sheet&&!(await stage()).moving,'With reduced motion the phone view opens without sliding');
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await beforeScript('/download/beta/?lang=en&view=first-phone','phone',true);
  await b.navigate(host.url+'/download/beta/?lang=en&view=phone');
  await tap(`document.querySelector('.platform-row[href="#android"]')`);
  now=await stage();
  check(now.sheet&&now.inSheet&&now.panel==='android'&&now.title==='Android'&&now.focus==='android-title'&&now.locked&&now.home&&now.moving&&now.fits,`On a phone a row opens its steps full screen: ${JSON.stringify(now)}`);
  check(await b.evaluate("(()=>{const sheet=document.querySelector('.beta-sheet'),title=sheet.querySelector('.page-title');return sheet.getAttribute('aria-labelledby')===title.id&&title.checkVisibility()&&getComputedStyle(title).fontSize===getComputedStyle(document.querySelector('h1')).fontSize})()"),'The phone view shows the steps title as large as the page title and is named by it');
  check(await b.evaluate("(()=>{const body=document.querySelector('.sheet-body');body.scrollTop=1e6;return body.scrollTop>0&&scrollY===0})()"),'The phone view scrolls on its own');
  await still();
  await tap(`document.querySelector('.sheet-back')`);
  await b.until(returned);
  now=await stage();
  check(now.focus==='#android'&&!now.locked&&!now.inSheet,`The back arrow closes the phone view: ${JSON.stringify(now)}`);
  await tap(`document.querySelector('.platform-row[href="#linux"]')`);
  await b.until("document.querySelector('.beta-sheet').open");
  await b.evaluate('history.back()');
  await b.until(returned);
  check((await stage()).focus==='#linux','Browser Back closes the phone view');
  await tap(`document.querySelector('.platform-row[href="#web"]')`);
  await b.until("document.querySelector('.beta-sheet').open");
  await press('Escape');
  await b.until(returned);
  check((await stage()).focus==='#web','Escape closes the phone view');
  await tap(`document.querySelector('[data-join]')`);
  now=await stage();
  check(now.sheet&&now.title==='Linux'&&now.hash==='#linux','The link under the button opens the steps for this device');
  await press('Escape');
  await b.until(returned);
  check(await b.evaluate("document.activeElement.matches('[data-join]')"),'Closing returns to the link under the button');
  await b.evaluate('window.betaPage=true');
  await tap(`document.querySelector('.platform-row[href="#android"]')`);
  await b.until("document.querySelector('.beta-sheet').open");
  await b.evaluate("(()=>{const sheet=document.querySelector('.beta-sheet');sheet.dispatchEvent(new Event('cancel',{cancelable:true}));sheet.close();sheet.dispatchEvent(new Event('close'));})()");
  await b.until(returned);
  check(await b.evaluate('window.betaPage===true&&!location.hash'),'Closing the phone view steps back once even when the browser closes it too');
  await tap(`document.querySelector('.platform-row[href="#android"]')`);
  await b.until("document.querySelector('.beta-sheet').open");
  await b.evaluate("(()=>{document.querySelector('.beta-sheet').close();document.querySelector('.platform-row[href=\"#linux\"]').click();})()");
  await still();
  now=await stage();
  check(await b.evaluate('window.betaPage===true')&&now.sheet&&now.title==='Linux'&&now.hash==='#linux',`A late close doesn't close the steps opened after it: ${JSON.stringify(now)}`);
  await press('Escape');
  await b.until(home);
  await b.navigate(host.url+'/download/beta/?lang=en&view=phone-link#backup');
  await b.until("document.querySelector('.beta-sheet').open&&document.activeElement.id==='backup-title'");
  check((await stage()).title==='Before you start','A backup link opens the phone view directly');
  await press('Escape');
  await b.until(home);
  await b.navigate(host.url+'/ko/download/beta/help/#linux');
  await b.until("location.pathname==='/ko/download/beta/'&&location.hash==='#linux'&&document.querySelector('.beta-sheet')?.open");
  check((await stage()).panel==='linux','The old Beta help address opens the same section on the beta page');
  await b.navigate(host.url+'/download/?lang=en');
  check(await b.evaluate("(()=>{const shown=document.querySelector('[data-pick] [data-platform]:not([hidden])');const released=!!document.querySelector('a[aria-describedby=\"platform-linux\"]');return !document.querySelector('[data-pick]').hidden&&shown.dataset.platform===(released?'linux':'other')})()"),'Without a Linux release, the big button opens the web app');
  const guideLayouts = await checkDocumentation(b,host,check,share);
  const crewErrors=crew.flatMap(b=>b.errors);
  check(crewErrors.length===0,`Browser console errors: ${crewErrors.join('\n')}`);
  await Promise.all(crew.splice(0).map(b=>b.close()));
  await b.call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await b.navigate(host.url+'/?lang=en'); await b.settle();
  const scenes = "[...document.querySelectorAll('.reel-media video')]";
  const shown = "document.querySelector('.reel-media video[data-on]')";
  const opener = async pick => {
    const {identifier} = await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`window.unpickedRandom=Math.random;Math.random=()=>${pick};`});
    await b.navigate(host.url+'/?lang=en');
    await b.until(`${shown}?.currentTime>.05`, 20000);
    await b.evaluate('void (Math.random=window.unpickedRandom)');
    await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
    return b.evaluate(`${shown}.dataset.src`);
  };
  check(!/\/(jellyfish|rocket)\.webm/.test(await opener(.13)),'The hero never opens on its two largest scenes');
  check(await opener(0)!==await opener(.99),'The hero opens on a random scene');
  await b.until("document.querySelector('.stage-media figure.on img').complete&&document.querySelector('.stage-media figure.on img').naturalWidth>0", 20000); checks++;
  const fetched = folder => b.evaluate(`[...new Set(performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname).filter(path=>path.startsWith('/assets/${folder}/')))].join()`);
  check(await fetched('landing')==='/assets/landing/watercolor.webp','Only the picture of the next section loads before the visitor scrolls');
  check((await fetched('hero')).split(',').length===1,'The hero loads one scene to begin with');
  await b.evaluate(`(()=>{const clip=${shown};clip.currentTime=clip.duration-5})()`);
  await b.until(`${scenes}.filter(clip=>clip.getAttribute('src')).length===2`, 20000); checks++;
  await b.until(`${scenes}.filter(clip=>clip.getAttribute('src')).every(clip=>performance.getEntriesByName(clip.src).length>0)`, 20000); checks++;
  check((await fetched('hero')).split(',').length===2,'The hero fetches only the next scene, shortly before it plays');
  await b.evaluate(`(()=>{const clip=${shown};window.firstScene=clip;window.nextScene=${scenes}.find(other=>other!==clip&&other.getAttribute('src'));clip.currentTime=clip.duration-1})()`);
  await b.until(`${shown}===nextScene&&'under' in firstScene.dataset&&getComputedStyle(firstScene).opacity==='1'&&Number(getComputedStyle(nextScene).opacity)<1`, 20000); checks++;
  await b.until(`!firstScene.getAttribute('src')&&getComputedStyle(nextScene).opacity==='1'&&${scenes}.filter(clip=>clip.getAttribute('src')).length===1`, 20000); checks++;
  const tabs = "[...document.querySelectorAll('.stage-tabs [role=tab]')]";
  const clips = "[...document.querySelectorAll('.stage-media .clip video')]";
  const parts = "[...document.querySelectorAll('.stage-media figure')[0].querySelectorAll('video')]";
  const paint = "document.querySelectorAll('.stage-media figure')[1].querySelector('video')";
  const picks = "[...document.querySelectorAll('#engine-watercolor [data-chip]')]";
  check(await b.evaluate(`${parts}.length===7&&${clips}.length===77&&${clips}.every(clip=>!clip.getAttribute('src'))`),'The brush clips wait until their section is on screen');
  check(await b.evaluate(`${clips}.every(clip=>clip.preload==='none')`),'The brush clips start with nothing preloaded');
  check(await b.evaluate(`${picks}.every(chip=>{const button=chip.getBoundingClientRect(),pill=chip.parentElement.getBoundingClientRect();return Math.abs(button.width-pill.width)<1&&Math.abs(button.height-pill.height)<1;})`),'Each watercolor chip button fills its chip');
  check(await b.evaluate(`(()=>{const plain=getComputedStyle(document.querySelector('.device-groups .chips li'));return ${picks}.every(chip=>{const look=getComputedStyle(chip),behind=getComputedStyle(chip.parentElement);return look.getPropertyValue('corner-shape')===plain.getPropertyValue('corner-shape')&&look.borderRadius===plain.borderRadius&&behind.backgroundColor==='rgba(0, 0, 0, 0)'&&/background-color/.test(look.transitionProperty);});})()`),'Each watercolor chip has the same corners as the other chips, nothing behind it, and eases its colour');
  await b.evaluate("document.getElementById('brushes').scrollIntoView()");
  await b.until(`${parts}[0].hasAttribute('data-shown')&&${parts}[0].currentSrc.includes('/assets/landing/watercolor.webm?v=')&&${parts}[0].currentTime>.05`, 20000); checks++;
  check(await b.evaluate(`Math.abs(parseFloat(getComputedStyle(${tabs}[0].querySelector('i')).animationDuration)-(${parts}[0].duration-Number(${parts}[0].dataset.fade)))<.01`),'The watercolor tab fills its bar until the clip hands over');
  const figures = "[...document.querySelectorAll('.stage-media figure')]";
  await b.until(`${parts}[0].duration>0&&${paint}.readyState>=2&&!${paint}.hasAttribute('data-shown')&&${figures}[1].classList.contains('live')`, 20000); checks++;
  await b.evaluate(`(()=>{const frame=${figures}[1];new MutationObserver((_,watch)=>{if(!frame.classList.contains('on'))return;window.paintOpened=${paint}.readyState>=2&&${paint}.currentTime===0&&frame.classList.contains('live')&&${figures}[0].classList.contains('back');watch.disconnect();}).observe(frame,{attributes:true,attributeFilter:['class']});})()`);
  await b.evaluate(`${parts}[0].currentTime=${parts}[0].duration-.2`);
  await b.until(`${tabs}[1].getAttribute('aria-selected')==='true'&&${parts}.every(clip=>clip.paused)&&${parts}.slice(1).every(clip=>!clip.getAttribute('src'))`, 5000); checks++;
  check(await b.evaluate('window.paintOpened===true'),'The next tab opens over the last picture with its clip already loaded, not on its still image');
  await b.until(`${paint}.hasAttribute('data-shown')&&!${figures}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${figures}[0]).opacity==='0'&&${parts}.every(clip=>!clip.hasAttribute('data-shown')&&!clip.getAttribute('src'))`, 10000); checks++;
  const finish = async n => { await b.until(`${parts}[${n}].duration>0`, 20000); checks++; await b.evaluate(`${parts}[${n}].currentTime=${parts}[${n}].duration-.2`); };
  const playing = n => `${picks}[${n}].getAttribute('aria-pressed')==='true'&&${picks}.filter(chip=>chip.getAttribute('aria-pressed')==='true').length===1&&${parts}[${n}].hasAttribute('data-shown')&&${parts}.every(clip=>clip===${parts}[${n}]||!clip.hasAttribute('data-shown')||+clip.style.zIndex<+${parts}[${n}].style.zIndex)&&!document.querySelector('.studio-grid').classList.contains('held')`;
  const onScreen = "document.querySelector('.stage-media figure.on video')";
  for (const n of Array(9).keys()) check(await b.evaluate(`(${onScreen}.dispatchEvent(new Event('ended')),${tabs}[${n + 2}].getAttribute('aria-selected')==='true')`),'The first round plays one clip from each tab');
  await b.evaluate(`${onScreen}.dispatchEvent(new Event('ended'))`);
  await b.until(`${tabs}[0].getAttribute('aria-selected')==='true'&&${playing(0)}`, 10000); checks++;
  await finish(0);
  await b.until(`${tabs}[0].getAttribute('aria-selected')==='true'&&${playing(1)}`, 10000); checks++;
  await b.navigate(host.url+'/?lang=en'); await b.settle();
  await b.evaluate("document.getElementById('brushes').scrollIntoView()");
  await tap(`${tabs}[0]`);
  await b.until(`${tabs}[0].getAttribute('aria-selected')==='true'&&${playing(0)}`, 10000); checks++;
  await b.until(`${parts}[0].currentTime>.4`, 10000); checks++;
  await finish(0);
  await b.until(`${playing(1)}&&${parts}[0].paused`, 10000); checks++;
  check(await b.evaluate(`${parts}[1].hasAttribute('data-over')&&getComputedStyle(${parts}[1]).transitionDuration==='0.7s'&&getComputedStyle(${parts}[0]).opacity==='1'`),'A clip fades in over the one it follows');
  await tap(`${picks}[5]`);
  await b.until(`${playing(5)}&&${parts}[5].currentTime<1`, 10000); checks++;
  await b.until(`!!${parts}[6].getAttribute('src')`, 10000); checks++;
  check(await b.evaluate(`[3,4].every(n=>!${parts}[n].getAttribute('src'))`),'The stage fetches only the clip that plays next, not the whole tab');
  await b.evaluate(`new MutationObserver((_,watch)=>{if(!${parts}[6].hasAttribute('data-shown'))return;window.rigger=[${parts}[6].currentTime,${parts}[6].readyState];watch.disconnect();}).observe(${parts}[6],{attributes:true,attributeFilter:['data-shown']})`);
  await finish(5);
  await b.until(`${playing(6)}&&${parts}[5].paused`, 10000); checks++;
  check(await b.evaluate('window.rigger[0]<.1&&window.rigger[1]>=2'),'A chip that follows another opens its clip at its first frame, already loaded');
  await finish(6);
  await b.until(`${tabs}[1].getAttribute('aria-selected')==='true'&&${parts}.every(clip=>clip.paused)&&!document.querySelector('.studio-grid').classList.contains('held')`, 5000); checks++;
  await b.until(`${paint}.hasAttribute('data-shown')&&${paint}.currentSrc.includes('/assets/landing/paint-alla-prima.webm?v=')&&${paint}.currentTime>.05`, 20000); checks++;
  await b.evaluate(`${tabs}[0].click()`);
  await b.evaluate(`${picks}[3].click()`);
  await b.until(`${parts}[3].hasAttribute('data-shown')&&!${parts}[3].paused&&${parts}[3].currentTime<1&&${picks}[3].getAttribute('aria-pressed')==='true'&&document.querySelector('.studio-grid').classList.contains('held')`, 10000); checks++;
  await b.evaluate(`${parts}[3].currentTime=${parts}[3].duration-.2`);
  await b.until(`${parts}[3].currentTime<1&&!${parts}[3].paused&&${picks}[3].getAttribute('aria-pressed')==='true'`, 5000); checks++;
  const shownParts = `${parts}.filter(clip=>clip.hasAttribute('data-shown')).map(clip=>${parts}.indexOf(clip)).join()`;
  await b.evaluate(`(()=>{window.queued=[];window.realFrame=HTMLVideoElement.prototype.requestVideoFrameCallback;HTMLVideoElement.prototype.requestVideoFrameCallback=function(then){window.queued.push([this,then]);return 0;};window.present=clip=>{const due=window.queued.filter(([v])=>v===clip);window.queued=window.queued.filter(([v])=>v!==clip);due.forEach(([,then])=>then(0,{}));return due.length;};})()`);
  await b.until(`${parts}[3].hasAttribute('data-shown')&&!${parts}[3].paused&&${parts}[3].currentTime>.1&&getComputedStyle(${parts}[3]).opacity==='1'`, 5000); checks++;
  await b.evaluate(`${picks}[4].click()`);
  await b.until(`${parts}[4].hasAttribute('data-shown')&&!${parts}[4].paused`, 10000); checks++;
  check(await b.evaluate(`${parts}[3].hasAttribute('data-shown')&&+${parts}[4].style.zIndex>+${parts}[3].style.zIndex`),'A new clip goes over the old one and the old one stays until the new one has painted');
  await b.evaluate(`${picks}[5].click()`);
  await b.until(`${parts}[5].hasAttribute('data-shown')&&!${parts}[5].paused`, 10000); checks++;
  check(await b.evaluate(`${parts}[3].hasAttribute('data-shown')&&!${parts}[4].hasAttribute('data-shown')&&!${parts}[4].getAttribute('src')`),'A clip replaced before it painted is dropped and the old picture stays');
  const beforeLate = await b.evaluate(shownParts);
  check(await b.evaluate(`window.present(${parts}[4])>0`),'The dropped clip still had a frame callback waiting');
  await b.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  check(await b.evaluate(`${shownParts}===${JSON.stringify(beforeLate)}`),'A late frame callback from a dropped clip changes nothing');
  check(await b.evaluate(`window.present(${parts}[5])>0`),'The new clip has its frame callback waiting');
  await b.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  check(await b.evaluate(`${shownParts}==='3,5'&&!!${parts}[3].getAttribute('src')`),'The clip a new one replaced stays underneath it');
  await b.evaluate(`${picks}[6].click()`);
  await b.until(`${parts}[6].hasAttribute('data-shown')&&!${parts}[6].paused`, 10000); checks++;
  check(await b.evaluate(`${shownParts}==='3,5,6'`),'The confirmed clip stays under the next one while it waits');
  check(await b.evaluate(`window.present(${parts}[6])>0`),'The next clip has its frame callback waiting');
  await b.until(`${shownParts}==='5,6'&&!${parts}[3].getAttribute('src')&&${figures}[0].classList.contains('live')`, 5000); checks++;
  await b.evaluate(`${picks}[5].click()`);
  check(await b.evaluate(`${shownParts}==='5,6'&&!!${parts}[5].getAttribute('src')`),'Choosing the chip just replaced keeps its clip in place under the one on screen');
  await b.until(`+${parts}[5].style.zIndex>+${parts}[6].style.zIndex&&!${parts}[5].paused&&${parts}[5].currentTime<1`, 10000); checks++;
  check(await b.evaluate(`window.present(${parts}[5])>0`),'The chosen clip has its frame callback waiting');
  await b.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  check(await b.evaluate(`${shownParts}==='5,6'`),'The clip it replaced stays underneath it in turn');
  await b.evaluate('HTMLVideoElement.prototype.requestVideoFrameCallback=window.realFrame');
  await b.evaluate(`(()=>{window.realDecode=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=()=>Promise.reject(new DOMException('broken','EncodingError'));})()`);
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.until(`${figures}[0].querySelector('img').complete&&${figures}[0].querySelector('img').currentSrc.includes('/assets/landing/watercolor-dry-brush.webp?v=')`, 10000); checks++;
  await b.evaluate('new Promise(done=>setTimeout(done,300))');
  check(await b.evaluate(`${shownParts}==='5,6'&&${figures}[0].classList.contains('live')`),'A still that fails to decode never replaces the clip on screen');
  await b.evaluate('HTMLImageElement.prototype.decode=window.realDecode');
  await b.evaluate(`${picks}[5].click()`);
  await b.until(`${shownParts}===''&&!${figures}[0].classList.contains('live')&&!${parts}[5].getAttribute('src')`, 5000); checks++;
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await b.until(`${shownParts}==='5'&&!${parts}[5].paused`, 10000); checks++;
  await b.evaluate('new Promise(done=>setTimeout(done,1000))');
  check(await b.evaluate(`!${figures}[0].classList.contains('live')`),'The still stays under the first clip until a second clip is confirmed');
  await b.evaluate(`${tabs}[1].click();${tabs}[0].click()`);
  check(await b.evaluate(`${figures}[0].classList.contains('on')&&!${figures}.some(frame=>frame.classList.contains('back'))&&${shownParts}==='5'`),'Going back to a tab while it fades out keeps its picture');
  await b.until(`getComputedStyle(${figures}[1]).opacity==='0'&&!${figures}[1].querySelector('video[data-shown]')&&${figures}[1].classList.contains('live')&&${figures}[0].classList.contains('live')&&${shownParts}==='0,5'&&!${parts}[0].paused`, 10000); checks++;
  await b.evaluate(`(()=>{window.queued=[];HTMLVideoElement.prototype.requestVideoFrameCallback=function(then){window.queued.push([this,then]);return 0;};})()`);
  await b.evaluate(`${picks}[1].click()`);
  await b.until(`${parts}[1].hasAttribute('data-shown')&&!${parts}[1].paused`, 10000); checks++;
  check(await b.evaluate(`${shownParts}==='0,1,5'`),'The next chip waits over the clip on screen');
  await b.evaluate(`${tabs}[1].click()`);
  check(await b.evaluate(`${shownParts}==='0,5'&&!${parts}[1].getAttribute('src')&&${figures}[0].classList.contains('back')`),'Leaving a tab drops its waiting clip and keeps its picture as the backdrop');
  check(await b.evaluate(`window.present(${parts}[1])>0`),'The dropped clip still had a frame callback waiting');
  await b.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  check(await b.evaluate(`${shownParts}==='0,5'&&${figures}[0].classList.contains('back')`),'A late frame callback from the tab you left changes nothing');
  await b.until(`${paint}.hasAttribute('data-shown')&&!${paint}.paused`, 10000); checks++;
  await b.evaluate('new Promise(done=>setTimeout(done,1200))');
  check(await b.evaluate(`${figures}[0].classList.contains('back')&&getComputedStyle(${figures}[0]).opacity==='1'`),'The backdrop stays until the new tab\'s clip has painted');
  await b.evaluate(`window.present(${paint})`);
  await b.until(`!${figures}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${figures}[0]).opacity==='0'&&${shownParts}===''&&!${parts}[0].getAttribute('src')`, 10000); checks++;
  await b.evaluate('HTMLVideoElement.prototype.requestVideoFrameCallback=window.realFrame');
  await b.evaluate(`${tabs}[1].click()`);
  await b.until(`${paint}.hasAttribute('data-shown')&&!${figures}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${figures}[2]).opacity==='0'`, 10000); checks++;
  await b.evaluate(`${tabs}[2].click()`);
  await b.until(`!${figures}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${figures}[2]).opacity==='1'`, 10000); checks++;
  check(await b.evaluate(`(()=>{const fading=getComputedStyle(${figures}[1]).opacity;${tabs}[1].click();return fading!=='0'&&${figures}[1].classList.contains('live')&&!${figures}[1].querySelector('video[data-shown]')&&${figures}[2].classList.contains('back');})()`),'Going back to a tab that is still fading out behind another starts it clean over the backdrop');
  await b.until(`${paint}.hasAttribute('data-shown')&&!${figures}.some(frame=>frame.classList.contains('back'))`, 10000); checks++;
  await b.evaluate(`${tabs}[3].click()`);
  await b.evaluate('scrollTo(0, 0)');
  check(await b.evaluate(`${tabs}[3].getAttribute('aria-selected')==='true'&&!document.getElementById(${tabs}[3].getAttribute('aria-controls')).hidden&&document.querySelectorAll('.stage-info:not([hidden])').length===1&&document.querySelectorAll('.stage-media figure.on').length===1&&[...document.querySelectorAll('.stage-media figure')].indexOf(document.querySelector('.stage-media figure.on'))===3&&document.querySelector('.studio-grid').classList.contains('held')`),'Choosing a brush category shows it and stops the slideshow');
  await b.evaluate(`${tabs}[3].focus()`);
  await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await b.call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  check(await b.evaluate(`document.activeElement===${tabs}[4]&&${tabs}[4].getAttribute('aria-selected')==='true'&&${tabs}[4].tabIndex===0&&${tabs}[3].tabIndex===-1`),'Arrow keys move between brush categories');
  await b.until(`!${figures}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${figures}[4]).opacity==='1'`, 10000); checks++;
  await b.evaluate('scrollTo(0, 0)');
  await b.evaluate('new Promise(done=>setTimeout(done,300))');
  await b.evaluate(`${tabs}[1].click()`);
  await b.until(`!${figures}[1].classList.contains('live')&&${figures}[1].querySelector('img').currentSrc.includes('/assets/landing/paint-alla-prima.webp?v=')&&!${figures}.some(frame=>frame.classList.contains('back'))&&!${paint}.getAttribute('src')`, 10000); checks++;
  const files = "document.querySelector('#compatibility video')";
  check(await b.evaluate(`!${files}.getAttribute('src')`),'The Files video waits until its section is on screen');
  await b.evaluate("document.getElementById('compatibility').scrollIntoView()");
  await b.until(`${files}.hasAttribute('data-shown')&&${files}.currentSrc.includes('/assets/landing/files.webm?v=')&&${files}.currentTime>.05`, 20000); checks++;
  check(await b.evaluate(`Math.abs(parseFloat(getComputedStyle(document.querySelector('.compat-rows [aria-pressed=true] i')).animationDuration)-${files}.duration)<.01`),'The Files row fills its bar over the length of the video');
  await b.evaluate(`${files}.currentTime=${files}.duration-.2`);
  await b.until(`document.querySelectorAll('.compat-rows button')[1].getAttribute('aria-pressed')==='true'&&${files}.paused`, 5000); checks++;
  const imported = "document.querySelectorAll('#compatibility video')[1]";
  await b.until(`${imported}.hasAttribute('data-shown')&&${imported}.currentSrc.includes('/assets/landing/brushes.webm?v=')&&${imported}.currentTime>.05&&Math.abs(parseFloat(getComputedStyle(document.querySelector('.compat-rows [aria-pressed=true] i')).animationDuration)-${imported}.duration+Number(${imported}.dataset.fade))<.01`, 20000); checks++;
  await b.evaluate(`${imported}.currentTime=${imported}.duration-.7`);
  await b.until(`document.querySelectorAll('.compat-rows button')[2].getAttribute('aria-pressed')==='true'&&${imported}.paused`, 5000); checks++;
  const customized = "document.querySelectorAll('#compatibility video')[2]";
  await b.until(`${customized}.hasAttribute('data-shown')&&${customized}.currentSrc.includes('/assets/landing/quick-menus.webm?v=')&&${customized}.currentTime>.05&&Math.abs(parseFloat(getComputedStyle(document.querySelector('.compat-rows [aria-pressed=true] i')).animationDuration)-${customized}.duration)<.01`, 20000); checks++;
  await b.evaluate("document.querySelectorAll('.compat-rows button')[2].click()");
  check(await b.evaluate("document.querySelectorAll('.compat-rows button')[2].getAttribute('aria-pressed')==='true'&&[...document.querySelectorAll('#compatibility figure')].indexOf(document.querySelector('#compatibility figure.on'))===2"),'Choosing a compatibility row shows its picture');
  const rows = "document.querySelectorAll('.compat-rows button')";
  const slides = "[...document.querySelectorAll('#compatibility figure')]";
  await b.until(`!${slides}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${slides}[2]).opacity==='1'`, 10000); checks++;
  const belt = "document.querySelector('[data-belt]')";
  const rows3 = `[...document.querySelectorAll('.device-groups .chips')].every(list=>new Set([...list.children].filter(item=>item.getBoundingClientRect().bottom<=list.getBoundingClientRect().bottom+1).map(item=>item.offsetTop)).size<=3)`;
  check(await b.evaluate(`${belt}.children.length===1&&!('moving' in ${belt}.dataset)&&${rows3}`),'The device lists stay within three rows on a large screen');
  await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await b.until(`'moving' in ${belt}.dataset`, 5000); checks++;
  await b.evaluate(`${belt}.scrollIntoView({block:'center'})`);
  const edge = `${belt}.firstElementChild.getBoundingClientRect().left`;
  const left = await b.evaluate(edge);
  await b.until(`${edge}<${left}-3`, 5000); checks++;
  check(await b.evaluate(`${belt}.children.length===2&&${belt}.lastElementChild.getAttribute('aria-hidden')==='true'&&!${belt}.lastElementChild.querySelector('[id]')&&${belt}.offsetHeight<60&&document.documentElement.scrollWidth===390&&new Set([...${belt}.querySelectorAll('li')].map(item=>item.getBoundingClientRect().top)).size===1`),'Phones show every device in one slowly moving row');
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.until(`!('moving' in ${belt}.dataset)`, 5000); checks++;
  check(await b.evaluate(`${belt}.children.length===1&&${belt}.scrollWidth>${belt}.clientWidth&&getComputedStyle(${belt}).overflowX==='auto'`),'With reduced motion the row stands still and scrolls by hand');
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await b.call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await b.until(`!('moving' in ${belt}.dataset)`, 5000); checks++;
  await b.evaluate("document.getElementById('compatibility').scrollIntoView()");
  const held = [];
  let stopHolding;
  const requested = new Promise(done => { stopHolding = b.on('Fetch.requestPaused', ({ requestId }) => done(held.push(requestId))); });
  await b.call('Fetch.enable', { patterns: [{ urlPattern: '*quick-menus.webp?slow*', requestStage: 'Request' }] });
  await b.evaluate(`Object.assign(${customized}.dataset,{src:'data:video/webm,',poster:'/assets/landing/quick-menus.webp?slow'});${rows}[1].click()`);
  await b.until(`${slides}[1].classList.contains('on')&&!${slides}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${slides}[1]).opacity==='1'`, 10000); checks++;
  await b.evaluate(`${rows}[0].click();${rows}[2].click()`);
  check(await b.evaluate(`(()=>{const z=${slides}.map(frame=>getComputedStyle(frame).zIndex);return ${slides}[1].classList.contains('back')&&${slides}[2].classList.contains('on')&&z[1]==='1'&&z[2]==='2'&&z.every((value,n)=>n===1||n===2||value==='auto');})()`),'A third quick tab change keeps the settled picture as the backdrop, above the tab fading out');
  check(await Promise.race([requested, new Promise(done => setTimeout(done, 10000, 0))]),'A tab whose video does not load asks for its picture');
  await b.evaluate(`Promise.allSettled(${slides}[2].getAnimations().map(animation=>animation.finished)).then(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))`);
  check(await b.evaluate(`!${slides}[2].querySelector('img').complete&&${slides}[1].classList.contains('back')&&getComputedStyle(${slides}[1]).opacity==='1'&&getComputedStyle(${slides}[2]).opacity==='1'`),'A tab without its video keeps the backdrop until its picture has loaded');
  for (const requestId of held) await b.call('Fetch.continueRequest', { requestId });
  await b.until(`${slides}[2].querySelector('img').complete&&!${slides}.some(frame=>frame.classList.contains('back'))&&getComputedStyle(${slides}[1]).opacity==='0'`, 10000); checks++;
  await b.call('Fetch.disable'); stopHolding();
  await b.evaluate('scrollTo(0, 0)');
  await b.evaluate("document.getElementById('workspace-tab-gallery').click()");
  check(await b.evaluate("!document.getElementById('workspace-gallery').hidden&&document.querySelectorAll('.tabshow-text [role=tabpanel]:not([hidden])').length===1"),'Choosing a workspace tab shows its text');
  await b.until(`!${shown}.paused`); checks++;
  check(await b.evaluate("!document.querySelector('.reel button')"),'The hero video plays without a pause button');
  await b.evaluate("scrollTo(0, document.querySelector('#free').offsetTop)");
  await b.until(`${scenes}.every(clip=>clip.paused)`); checks++;
  await b.evaluate("document.dispatchEvent(new Event('visibilitychange'))");
  await b.settle();
  check(await b.evaluate(`${scenes}.every(clip=>clip.paused)`),'The hero video stays paused while it is scrolled away');
  await b.evaluate("scrollTo(0, 0)");
  await b.evaluate("document.querySelector('.compat-note a').click()");
  await b.until("location.pathname==='/known-gaps/'&&document.readyState==='complete'"); checks++;
  check(await b.evaluate(`document.querySelectorAll('.gap').length===${gapGroups.flatMap(group=>group.items).length}&&document.querySelector('.gaps-report a').href==='https://github.com/capyatelier/capycanvas/issues/new'&&document.querySelector('.gaps-report').getBoundingClientRect().bottom<innerHeight`),'The compatibility note opens Known gaps, which asks for issues near the top');
  await b.navigate(host.url+'/docs/?lang=en'); await b.settle();
  const query = text => b.evaluate(`(()=>{const input=document.querySelector('.docs-search input');input.focus();input.value=${JSON.stringify(text)};input.dispatchEvent(new Event('input'))})()`);
  await query('lasso');
  check(await b.evaluate("(()=>{const input=document.querySelector('.docs-search input'),options=[...document.querySelectorAll('.docs-results [role=option]')];return input.getAttribute('role')==='combobox'&&input.getAttribute('aria-expanded')==='true'&&!document.querySelector('.docs-results[role=listbox]').hidden&&options.some(o=>o.querySelector('b').textContent==='Lasso fill')})()"),'Docs search lists sections by heading');
  await press('ArrowDown');
  check(await b.evaluate("(()=>{const input=document.querySelector('.docs-search input'),first=document.querySelector('.docs-results [role=option]');return document.activeElement===input&&input.getAttribute('aria-activedescendant')===first.id&&first.getAttribute('aria-selected')==='true'})()"),'Arrow keys move through search results while focus stays in the field');
  await press('Escape');
  check(await b.evaluate("(()=>{const input=document.querySelector('.docs-search input');return document.querySelector('.docs-results[role=listbox]').hidden&&input.getAttribute('aria-expanded')==='false'&&!input.hasAttribute('aria-activedescendant')&&document.activeElement===input&&input.value==='lasso'})()"),'Escape closes search results and keeps the query');
  await query('');
  await press('Enter');
  await b.settle();
  check(await b.evaluate("location.pathname==='/docs/'&&document.querySelector('.docs-results[role=listbox]').hidden&&!document.querySelectorAll('.docs-results [role=option]').length"),'Enter in an empty search field opens nothing');
  await query('zzzz');
  check(await b.evaluate("document.querySelector('.docs-results-empty').textContent==='No pages match'&&document.querySelector('.docs-results[role=listbox]').hidden"),'Docs search says when nothing matches');
  await query('Illustration tutorial');
  check(await b.evaluate("[...document.querySelectorAll('.docs-results [role=option] b')].some(b=>b.textContent==='Illustration tutorial')"),'Docs search finds pages by their full title');
  await query('lasso fill');
  for (let step = 0, index = await b.evaluate("[...document.querySelectorAll('.docs-results [role=option]')].findIndex(o=>o.querySelector('b').textContent==='Lasso fill')"); step <= index; step++) await press('ArrowDown');
  await press('Enter');
  await b.until("location.pathname==='/docs/drawing/fill/'&&location.hash==='#lasso-fill'&&!!document.getElementById('lasso-fill')"); checks++;
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.navigate(host.url+'/?lang=en'); await b.settle();
  check(await b.evaluate("!document.querySelector('.reel-media video[src]')&&document.querySelectorAll('.reel-media img').length===1&&!performance.getEntriesByType('resource').some(r=>r.name.endsWith('.webm'))&&document.querySelector('.studio-grid').classList.contains('held')"),'Reduced motion keeps the hero still, loads no video and stops the slideshows');
  await b.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'},{name:'prefers-reduced-motion',value:'no-preference'}]});
  // Preference detection and regional language tags, including unsupported-first lists.
  for(const [langs,expected] of [
    [['ja-JP'],'ja'], [['zh-TW'],'zh-Hant'], [['zh-HK'],'zh-Hant'], [['zh-MO'],'zh-Hant'],
    [['zh-Hant'],'zh-Hant'], [['zh-Hant-TW'],'zh-Hant'], [['zh-Hant-CN'],'zh-Hant'], [['zh_hant_hk'],'zh-Hant'],
    [['zh-Hans'],'zh'], [['zh-Hans-TW'],'zh'], [['zh-CN'],'zh'], [['zh-SG'],'zh'], [['zh'],'zh'],
    [['zh-Latn','zh-Hant'],'zh-Hant'], [['zh-Latn','ja-JP'],'ja'], [['ko-KR'],'ko'],
    [['es-MX'],'es'], [['pt-BR'],'pt-BR'], [['pt-br'],'pt-BR'], [['pt_PT'],'pt-BR'], [['pt'],'pt-BR'],
    [['id-ID'],'id'], [['fr-CA'],'fr'], [['de-DE'],'de'], [['ru-RU'],'ru'],
    [['th-TH'],'th'], [['vi-VN'],'vi'], [['tr-TR'],'tr'], [['it-IT'],'it'],
    [['ar-SA','fr-FR','ja-JP'],'fr'], [['ar-SA','pt-BR'],'pt-BR'], [['ar-SA'],'en'],
  ]) {
    const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(navigator,'languages',{get:()=>${JSON.stringify(langs)},configurable:true})`});
    for (const page of ['download', 'privacy']) {
      await b.evaluate('localStorage.clear()'); await b.navigate(host.url+'/'+page+'/');
      check(await b.evaluate(`document.documentElement.dataset.locale==='en'&&location.pathname==='/${page}/'`),'Browser language preserves the requested English URL');
      check(await b.evaluate(`document.querySelector('[data-language-suggestion]').hidden===${expected==='en'}`),'A translated page is suggested when available');
      if(expected!=='en') {
        check(await b.evaluate(`document.querySelector('[data-language-suggestion]').href.endsWith('/${expected}/${page}/')`),'Suggestion preserves the page');
        await b.evaluate("document.querySelector('[data-language-suggestion]').click()");
        await b.until(`document.documentElement.dataset.locale==='${expected}'`);checks++;
      }
    }
    await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  }
  // Explicit locale URLs take priority; language links preserve the page and persist.
  await b.navigate(host.url+'/ja/docs/');
  await b.evaluate("document.querySelector('.language-menu').open=true;document.querySelector('[data-language=ko]').click()");
  await b.until("document.documentElement.dataset.locale==='ko'");
  check(await b.evaluate("location.pathname==='/ko/docs/'&&localStorage.getItem('capycanvas.language')==='ko'"),'Manual selection persists and preserves page');
  await b.navigate(host.url+'/');
  await b.until("!document.querySelector('[data-language-suggestion]').hidden");
  check(await b.evaluate("location.pathname==='/'&&document.documentElement.dataset.locale==='en'&&document.querySelector('.language-menu [data-language=ko]').href.endsWith('/ko/')&&document.querySelector('[data-language-suggestion]').dataset.language==='ko'&&new URL(document.querySelector('[data-language-suggestion]').href).pathname==='/ko/'"),'The home page keeps its URL and suggests the saved language');
  await b.navigate(host.url+'/ja/');check(await b.evaluate("document.documentElement.dataset.locale==='ja'"),'Explicit locale URL wins over storage');
  await b.evaluate("document.querySelector('[data-language=en]').click()");await b.until("document.documentElement.dataset.locale==='en'");checks++;
  await b.until("document.readyState==='complete'");await b.settle();
  // Menus can be reached by keyboard, and Escape restores focus.
  await b.evaluate("document.querySelector('.language-menu summary').focus()");
  await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});
  await b.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await b.settle();
  check(await b.evaluate("document.querySelector('.language-menu').open"),'Keyboard opens language menu');
  await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  check(await b.evaluate("!document.querySelector('.language-menu').open&&document.activeElement.tagName==='SUMMARY'"),'Escape closes language menu');
  // Every choice remains reachable in the larger menu, even on a short mobile screen.
  for (const [width,height] of [[320,568],[844,390]]) {
    await b.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await b.navigate(host.url+'/pt-BR/download/'); await b.settle();
    await b.evaluate("document.querySelector('.language-menu').open=true");
    check(await b.evaluate(`(() => {
      const menu=document.querySelector('.language-options');
      const box=menu.getBoundingClientRect();
      const last=menu.querySelector('a:last-child');
      last.focus();
      const option=last.getBoundingClientRect();
      return menu.querySelectorAll('a').length===${locales.length}&&menu.scrollHeight>menu.clientHeight&&menu.scrollTop>0&&box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&option.bottom<=box.bottom;
    })()`),`All language choices fit and scroll at ${width}x${height}`);
  }
  await b.evaluate("document.querySelector('[data-language=it]').click()");
  await b.until("location.pathname==='/it/download/'&&document.documentElement.dataset.locale==='it'");checks++;
  // With script and storage unavailable, every page and language link is still usable.
  await b.call('Emulation.setScriptExecutionDisabled',{value:true});
  await b.navigate(host.url+'/ja/download/');
  check(await b.evaluate("document.documentElement.lang==='ja'&&document.querySelectorAll('.platform').length===6"),'No-JS page content');
  check(await b.evaluate("document.querySelectorAll('.platform .store-badge').length===4&&document.querySelector('[data-pick]').hidden&&!document.querySelector('.pwa')"),'No-JS store and direct download list remains available');
  await b.screenshot('artifacts/review/no-js-japanese.png',true);
  await b.navigate(host.url+'/fr/download/beta/');
  check(await b.evaluate("document.querySelector('[data-pick]').hidden&&document.querySelectorAll('.platform').length===6&&document.querySelector('.beta-home').checkVisibility()&&![...document.querySelectorAll('.beta-panel')].some(panel=>panel.checkVisibility())"),'Without JavaScript the beta page lists every platform and keeps the steps closed');
  await b.evaluate("document.querySelector('.platform-row[href=\"#ipad\"]').click()");
  await b.until("location.hash==='#ipad'");
  check(await b.evaluate("[...document.querySelectorAll('.beta-panel')].filter(panel=>panel.checkVisibility()).map(panel=>panel.id).join()==='ipad'&&!document.querySelector('.beta-home').checkVisibility()"),'Without JavaScript a platform row opens its steps in place of the pick');
  await b.evaluate("document.querySelector('#ipad .panel-back').click()");
  await b.until("location.hash===''&&document.querySelector('.beta-home').checkVisibility()");
  check(await b.evaluate("![...document.querySelectorAll('.beta-panel')].some(panel=>panel.checkVisibility())"),'Without JavaScript Back returns to the pick');
  await b.navigate(host.url+'/de/download/beta/help/');
  await b.until("location.pathname === '/de/download/beta/' && document.readyState !== 'loading'");
  checks++;
  await b.navigate(host.url+'/de/download/ipad-beta/');
  await b.until("location.pathname === '/de/download/beta/' && location.hash === '#ipad' && document.readyState !== 'loading'");
  check(await b.evaluate("!!document.getElementById('ipad')"),'Legacy localized beta URL redirects without JavaScript');
  await b.navigate(host.url+'/ja/download/android-beta/');
  await b.until("location.pathname === '/ja/download/beta/' && location.hash === '#android' && document.readyState !== 'loading'");
  check(await b.evaluate("!!document.getElementById('android')"),'Legacy Android beta URL redirects to its section');
  await b.navigate(host.url+'/ko/');
  check(await b.evaluate("document.querySelectorAll('.stage-info:not([hidden])').length===1&&document.querySelector('.reel h1').getClientRects().length===1&&[...document.querySelectorAll('.device-groups li')].map(li=>li.textContent).join()==='Mac mini,NVIDIA RTX PRO,AMD Radeon 780M,Intel Iris Xe,Surface Pro,Wacom Cintiq Pro,iPad Pro,Samsung Galaxy Tab S7,Wacom MovinkPad Pro 14,Huion Kamvas Pad 12,XP-Pen Magic Note Pad,TCL NXTPAPER 14,Lenovo Idea Tab,RubensTab T8,iPhone 11,iPad Air,Wacom MovinkPad 11,TCL NXTPAPER 11,Samsung Galaxy Note10'"),'The home page shows its first brush category and every device without JavaScript');
  await b.navigate(host.url+'/ko/privacy/');
  check(await b.evaluate(`document.querySelectorAll('.policy-prose h2').length===5&&!!document.querySelector('a[href="mailto:zackdrach@gmail.com"]')&&document.querySelectorAll('[data-language]').length===${locales.length}`),'The full privacy policy and language links work without JavaScript');
  await b.call('Emulation.setScriptExecutionDisabled',{value:false});
  const hdrTab = "document.querySelector('.stage-tabs [role=tab][aria-controls=\"engine-hdr\"]')";
  const hdrClip = "document.querySelector('.stage-media video[data-src*=\"/hdr-paint.webm?v=\"]')";
  const openHdr = async screen => {
    const {identifier} = await b.call('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const match=window.matchMedia.bind(window);window.matchMedia=query=>query==='(dynamic-range: high)'?{matches:${screen}}:match(query);})()`});
    await b.navigate(host.url+'/?lang=en'); await b.settle();
    await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
    await b.evaluate("document.getElementById('brushes').scrollIntoView()");
    await b.evaluate(`${hdrTab}.click()`);
  };
  const hdrPlays = file => b.until(`${hdrClip}.hasAttribute('data-shown')&&${hdrClip}.currentSrc.includes('/assets/landing/${file}?v=')&&${hdrClip}.currentTime>.05`, 20000);
  await openHdr(false);
  await hdrPlays('hdr-paint.webm'); checks++;
  await openHdr(true);
  await hdrPlays('hdr-paint-hdr.webm'); checks++;
  await b.evaluate(`${hdrClip}.dispatchEvent(new Event('error'))`);
  await hdrPlays('hdr-paint.webm'); checks++;
  const {identifier}=await b.call('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled')}})"});
  await b.navigate(host.url+'/?lang=en');
  check(await b.evaluate("document.documentElement.dataset.locale==='en'"),'English override works without storage');
  await b.call('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  await b.navigate(host.url+'/missing-page');check(await b.evaluate("!!document.querySelector('.error-page')"),'Real 404 response is readable');
  check(b.errors.length===0,`Browser console errors: ${b.errors.join('\n')}`);
  await writeFile('artifacts/review/report.json',JSON.stringify({checks,layouts:report.length+guideLayouts.length,report,guideLayouts},null,2)+'\n');
  console.log(`PASS: ${checks} checks across ${report.length+guideLayouts.length} responsive/theme/locale/page combinations, plus language, device, keyboard, no-JS, storage and 404 flows.`);
} finally {await Promise.all([b,...crew].map(b=>b.close()));await host.close();}
