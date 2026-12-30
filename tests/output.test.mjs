import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { docsUI } from '../site/src/data/docs-ui.mjs';
import { docTopics } from '../site/src/data/docs-nav.mjs';
import footage from '../site/src/data/clips.json' with { type: 'json' };
import { content, languages } from '../site/src/data/content.mjs';
import { appName, globalBrandAliases } from '../site/src/data/branding.mjs';
import { homeContent, languageSuggestions } from '../site/src/data/home-content.mjs';
import { landingContent } from '../site/src/data/landing-content.mjs';
import { gapGroups, knownGaps } from '../site/src/data/known-gaps.mjs';
import { creditGroups, credits, licenses } from '../site/src/data/credits.mjs';
import { releasesUrl } from '../site/src/lib/releases.mjs';
import { capture } from '../site/src/lib/captures.mjs';

const root=resolve(process.env.SITE_OUTPUT || 'docs');
const videoSeconds=file=>{
  const head=file.subarray(0,4096), at=head.indexOf(Buffer.from([0x44,0x89])), size=head[at+2]&15;
  return (size===8?head.readDoubleBE(at+3):head.readFloatBE(at+3))/1000;
};
const read=path=>readFile(join(root,path),'utf8');
const versions=new Map();
const unversioned=html=>html.replace(/(\/assets\/(?:landing|hero)\/(?:[\w-]+\/)?[\w-]+\.(?:webm|webp))(?:\?v=([0-9a-f]{12}))?(?=")/g,(_,url,version)=>{
  if(!versions.has(url)) versions.set(url,createHash('sha256').update(readFileSync(new URL(`../site/public${url}`,import.meta.url))).digest('hex').slice(0,12));
  assert.equal(version,versions.get(url),`${url} identifies its contents so browsers can keep it`);
  return url;
});
const assets=new URL('../site/public/assets/',import.meta.url);
const videos=folder=>readdirSync(new URL(folder,assets)).filter(file=>/(?<!-hdr)\.webm$/.test(file)).map(file=>file.slice(0,-5)).sort();
const withWords={landing:videos('landing/ja/'),hero:videos('hero/ja/')};
const pages=['home','download','versions','beta','documentation','privacy','gaps','credits'];
const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const escapeText=text=>escape(text).replaceAll("'",'&#39;');
const lead=t=>escapeText(t.intro).replace('{feedback}',`<a href="https://github.com/capyatelier/capycanvas/issues">${escapeText(t.feedback)}</a>`);
const segments={documentation:'docs',versions:'download/past-versions',beta:'download/beta',gaps:'known-gaps'};
const route=(l,p)=>`${l==='en'?'':l+'/'}${p==='home'?'':(segments[p]??p)+'/'}`;
const releaseFile=/^https:\/\/downloads\.capycanvas\.art\/v([^/]+)\/capycanvas-\1-(?:android\.apk|linux-x86_64\.flatpak|windows-(?:x64|arm64)(?:-setup\.exe|\.zip)|macos-arm64\.dmg)$/;
function shape(value) { return Array.isArray(value)?value.map(shape):value && typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,shape(v)])):typeof value; }
for(const locale of Object.keys(languages)) {
  test(`${locale}: translation coverage matches English`,()=>assert.deepEqual(shape(content[locale]),shape(content.en)));
  test(`${locale}: homepage and language suggestion translations`,()=>{
    assert.deepEqual(shape(homeContent[locale]),shape(homeContent.en));
    assert.deepEqual(shape(landingContent[locale]),shape(landingContent.en));
    assert.deepEqual(shape(knownGaps[locale]),shape(knownGaps.en));
    assert.deepEqual(shape(credits[locale]),shape(credits.en));
    assert.ok(landingContent[locale].compat.note.includes('{gaps}'),'The compatibility note links the known gaps');
    assert.ok(knownGaps[locale].report.includes('{issue}'),'The known gaps page links to a new GitHub issue');
    assert.ok(languageSuggestions[locale]);
  });
  for(const page of pages) test(`${locale}/${page}: static content, metadata and navigation`,async()=>{
    const html=unversioned(await read(route(locale,page)+'index.html'));
    const bundle=async url=>{
      const code=await read(url.pathname);
      return [code,...await Promise.all([...code.matchAll(/from\s*"(\.\/[^"]+)"/g)].map(([,path])=>bundle(new URL(path,url))))].join('\n');
    };
    const modules=await Promise.all([...html.matchAll(/<script type="module"([^>]*)>([\s\S]*?)<\/script>/g)].map(async ([,attributes,code])=>{
      const source=attributes.match(/src="([^"]+)"/)?.[1];
      return source?bundle(new URL(source,'https://capycanvas.art')):code;
    }));
    assert.match(html,new RegExp(`<html lang="${content[locale].lang}"`));
    assert.ok(html.includes(`<meta property="og:site_name" content="${appName(locale)}">`));
    assert.ok(html.match(/<title>(.*?)<\/title>/)[1].includes(appName(locale)));
    assert.doesNotMatch(html, /\{appName\}/, 'Brand placeholders resolve before publication');
    assert.equal((html.match(/<h1(?: [^>]*)?>/g)||[]).length,1);
    assert.equal((html.match(/<main /g)||[]).length,1);
    assert.equal((html.match(/rel="alternate"/g)||[]).length,Object.keys(languages).length+1);
    assert.match(html,/<meta name="description" content=".+?">/);
    assert.ok(html.includes(`<link rel="canonical" href="https://capycanvas.art/${route(locale,page)}">`));
    for(const code of Object.keys(languages)) {
      const path='/'+route(code,page);
      assert.ok(html.includes(`<link rel="alternate" hreflang="${content[code].lang}" href="https://capycanvas.art${path}">`));
      assert.ok(html.includes(`href="${path}${code==='en'?'?lang=en':''}" lang="${content[code].lang}" hreflang="${content[code].lang}" data-language="${code}"`));
    }
    assert.match(html,/<meta name="color-scheme" content="light dark">/);
    assert.match(html,/<meta name="darkreader-lock">/);
    const styleHash=createHash('sha256').update(await read('assets/style.css')).digest('hex').slice(0,12);
    assert.ok(html.includes(`<link rel="stylesheet" href="/assets/style.css?v=${styleHash}">`),'The stylesheet URL identifies its contents so a deployment refreshes cached CSS');
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(([,id])=>id);
    assert.equal(new Set(ids).size,ids.length,'Component IDs are unique');
    assert.match(html,/href="https:\/\/editor\.capycanvas\.art\/"/);
    assert.match(html,/data-language="en"/); assert.match(html,/data-language="ja"/); assert.match(html,/data-language="zh"/); assert.match(html,/data-language="ko"/);
    assert.ok(html.includes(page==='gaps'?knownGaps[locale].title:page==='credits'?credits[locale].title:content[locale][page].title));
    assert.doesNotMatch(html,/<hr(?:\s|>)/);
    assert.doesNotMatch(html,/undefined|\[object Object\]|lorem ipsum/i);
    assert.doesNotMatch(html,/\bTODO\b/);
    const footer = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer?.includes(content[locale].footer.madeBy));
    assert.ok(footer.includes(`href="/${route(locale,'privacy')}"`));
    const header = html.match(/<header[\s\S]*?<\/header>/)?.[0];
    assert.ok(!header.includes(`href="/${route(locale,'privacy')}" aria-current="page"`));
    assert.ok(!header.match(/<nav[\s\S]*?<\/nav>/)?.[0].includes(`href="/${route(locale,'privacy')}"`), 'Privacy is in the footer, not header navigation');
    assert.ok(header.includes(`aria-label="${appName(locale)} · ${escape(content[locale].nav.home)}"`));
    assert.ok(header.includes(`<span>${appName(locale)}</span>`));
    assert.match(html,/class="nav-links"/);
    assert.match(html,/href="https:\/\/github.com\/capyatelier\/capycanvas" target="_blank" rel="noopener noreferrer"/);
    if(page==='home') {
      const t=landingContent[locale];
      assert.match(header,/class="site-header over-reel"/);
      assert.match(html,/<main id="main" class="landing">/);
      assert.ok(html.includes(`<h1 id="landing-title">${escapeText(t.hero.title)}</h1>`));
      assert.ok(html.includes(`<title>${escape(homeContent[locale].metaTitle)}</title>`));
      const website = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]);
      assert.equal(website.name, appName(locale));
      assert.deepEqual(website.alternateName, globalBrandAliases.filter(alias => alias !== appName(locale)));
      assert.equal(website.url, 'https://capycanvas.art/');
      assert.ok(html.includes(`<a class="button primary" href="/${route(locale,'download')}">${escapeText(t.hero.download)}</a>`), 'Download is the primary home action');
      assert.ok(html.includes(`<a class="button glass" href="https://editor.capycanvas.art/">${escapeText(t.hero.browser)}</a>`), 'The browser version is the second home action');
      const played=html.replace(new RegExp(`/assets/(landing|hero)/${locale}/`,'g'),'/assets/$1/');
      const scenes=[...played.match(/<div class="reel-media"[\s\S]*?<\/div>/)[0].matchAll(/<video muted playsinline preload="none" data-src="(\/assets\/hero\/([\w-]+)\.webm)"( data-never-first="true")? data-still="(\/assets\/hero\/\2\.webp)" style="--focus: \d+%"><\/video>/g)];
      assert.deepEqual(scenes.map(([,,name])=>name),['flower','hare','jellyfish','paint','watercolor','capybara','riparium','rocket'],'The hero has eight silent scenes that load nothing by themselves');
      assert.deepEqual(scenes.filter(([,,,last])=>last).map(([,,name])=>name),['jellyfish','rocket'],'The hero never opens on its two largest scenes');
      for(const [,clip,,,still] of scenes) for(const file of [clip,still]) assert.ok(existsSync(new URL(`../site/public${file}`,import.meta.url)),`${file} exists`);
      assert.match(played,/<noscript><img src="\/assets\/hero\/hare\.webp" width="1920" height="1440" alt=""/,'The hero shows a still without JavaScript');
      assert.doesNotMatch(html,/<video[^>]+\scontrols(?:\s|=|>)/,'Home page videos have no visible controls');
      for(const [shelf,spoken] of Object.entries(withWords)) {
        const shown=[...html.matchAll(new RegExp(`/assets/${shelf}/(?:([\\w-]+)/)?([\\w-]+?)(?:-hdr)?\\.web[mp]`,'g'))];
        assert.deepEqual([...new Set(shown.filter(([,folder])=>folder).map(([,,name])=>name))].sort(),locale==='en'?[]:spoken,`Every ${shelf} video with words in it speaks the language of the page`);
        assert.ok(shown.every(([,folder,name])=>folder===(locale!=='en'&&spoken.includes(name)?locale:undefined)),`A ${shelf} video comes in the language of the page or has no words`);
      }
      const stage=[...played.match(/<div class="stage-media"[\s\S]*?<\/div>/)[0].matchAll(/<figure data-frame class="(on clip|clip)"><img(?: src="\/assets\/landing\/([\w-]+)\.webp")? width="1280" height="720" alt="" loading="lazy" decoding="async">([\s\S]*?)<\/figure>/g)].map(([,look,still,videos])=>({look,still,clips:[...videos.matchAll(/<video muted playsinline preload="none" data-src="\/assets\/landing\/([\w-]+)\.webm"(?: data-hdr="\/assets\/landing\/\1-hdr\.webm")? data-fade="([\d.]+)" data-poster="\/assets\/landing\/\1\.webp"><\/video>/g)].map(([,clip])=>clip)}));
      assert.deepEqual(stage.map(({look})=>look),['on clip',...Array(10).fill('clip')],'The stage has one picture for each brush tab and opens on Watercolor');
      Object.entries(t.engines.items).forEach(([key,{chips}],n)=>{
        const {still,clips}=stage[n];
        assert.ok(clips.every(clip=>clip===key||clip.startsWith(`${key}-`))&&new Set(clips).size===7&&still===(n===0?clips[0]:undefined),`The ${key} tab paints seven clips of its own and only the first tab downloads a still`);
        const pressed=[...html.match(new RegExp(`id="engine-${key}"[\\s\\S]*?</ul>`))[0].matchAll(/<button type="button" data-chip aria-pressed="(true|false)">([^<]*)</g)];
        assert.deepEqual(pressed.map(([,state,text])=>[state,text]),chips.map((chip,index)=>[String(index===0),escapeText(chip)]),`Each ${key} chip picks its clip, starting with the first`);
      });
      assert.ok(html.includes('<div class="compat-body" data-tabs data-seconds="12">'), 'Each compatibility slide stays as long as the Files video');
      assert.ok(played.includes('<figure data-frame class="on"><img src="/assets/landing/files.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"><video muted playsinline preload="none" data-src="/assets/landing/files.webm" data-poster="/assets/landing/files.webp"></video></figure>'), 'The Files slide plays its video over its first frame');
      assert.ok(played.includes('<figure data-frame><img width="1280" height="720" alt="" loading="lazy" decoding="async"><video muted playsinline preload="none" data-src="/assets/landing/brushes.webm" data-fade="0.5" data-poster="/assets/landing/brushes.webp"></video></figure>'), 'The Brushes slide downloads its first frame only when it is shown');
      assert.ok(played.includes('<div class="proof" data-loop><img src="/assets/landing/speed-paris.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" data-over data-src="/assets/landing/speed-paris.webm" data-fade="0.35"></video></div>'), 'The speed section loops the map video over its still');
      for(const clip of [...stage.flatMap(({clips})=>clips),'files','brushes','speed-paris']) for(const type of ['webm','webp']) assert.ok(existsSync(new URL(`../site/public/assets/landing/${clip}.${type}`,import.meta.url)),`${clip}.${type} is published`);
      for(const [,path,hdr,fade] of html.matchAll(/<video [^>]*data-src="\/assets\/([\w/-]+)\.webm"(?: data-hdr="\/assets\/([\w/-]+)-hdr\.webm")?(?: data-fade="([\d.]+)")?/g)) {
        const facts=footage[path]??footage[path.replace(`/${locale}/`,'/')];
        assert.equal(Number(fade??0),facts.fade,`${path} hands over before its closing fade`);
        assert.equal(hdr,facts.hdr?path:undefined,`${path} offers an HDR take only when it has one`);
      }
      for(const text of [t.hero.text,t.hero.platforms,...t.engines.title,t.speed.title,t.speed.caption,t.compat.title,t.compat.text,...t.compat.note.split('{gaps}'),t.workspace.title,t.free.title,t.free.budget]) assert.ok(html.includes(escapeText(text)),`Home shows "${text}"`);
      for(const item of Object.values(t.engines.items)) for(const text of [item.label,item.title,...item.chips]) assert.ok(html.includes(escapeText(text)),`Home shows brush engine text "${text}"`);
      for(const item of Object.values(t.workspace.items)) for(const text of [item.label,item.title,item.text]) assert.ok(html.includes(escapeText(text)),`Home shows workspace text "${text}"`);
      const tablists=[...html.matchAll(/<div class="(stage-tabs|tabstrip)" role="tablist"[\s\S]*?<\/div>/g)];
      assert.deepEqual(tablists.map(([list])=>[(list.match(/role="tab" /g)||[]).length,(list.match(/aria-selected="true"/g)||[]).length]),[[11,1],[6,1]],'Each tab list has one chosen tab without JavaScript');
      for(const [,id] of html.matchAll(/aria-controls="([^"]+)"/g)) assert.match(html,new RegExp(`role="tabpanel" id="${id}"`),`Tab ${id} controls a panel`);
      const devices=html.match(/<div class="device-groups">([\s\S]*?)<\/section>/)[1];
      assert.deepEqual([...devices.matchAll(/<ul class="chips"[^>]*>([\s\S]*?)<\/ul>/g)].map(([,list])=>[...list.matchAll(/<li>([^<]+)<\/li>/g)].map(([,name])=>name)),[
        ['Mac mini','NVIDIA RTX PRO','AMD Radeon 780M','Intel Iris Xe','Surface Pro','Wacom Cintiq Pro'],
        ['iPad Pro','Samsung Galaxy Tab S7','Wacom MovinkPad Pro 14','Huion Kamvas Pad 12','XP-Pen Magic Note Pad','TCL NXTPAPER 14','Lenovo Idea Tab','RubensTab T8','iPhone 11','iPad Air','Wacom MovinkPad 11','TCL NXTPAPER 11','Samsung Galaxy Note10'],
      ],'Every validated device is listed under its group');
      assert.ok(modules.some(code=>code.includes('[data-tabs]')), 'Tab behavior is bundled with the home page');
      assert.ok(html.includes(`<meta property="og:image" content="https://capycanvas.art/assets/${capture('showcase/paint',locale,'light').file}">`),'Link previews show the editor in the page language');
      assert.match(html,/<meta property="og:image:width" content="1920">/);
    } else if(page!=='gaps') {
      assert.match(html,/aria-current="page"/);
    }
    assert.doesNotMatch(html,/github\.com\/babymastodon\//,'Pages link to the capyatelier repositories');
    if(page==='home') assert.ok(html.includes(`<a href="/${route(locale,'gaps')}">${escapeText(landingContent[locale].compat.gaps)}</a>`),'The compatibility note links to the known gaps page');
    assert.ok(html.includes(`<a href="/${route(locale,'credits')}"`),'Every page links to the credits from the footer');
    if(page==='credits') {
      const t=credits[locale];
      assert.match(html,new RegExp(`<h1[^>]*>${escapeText(t.title)}</h1>`));
      assert.ok(html.includes(`<title>${escape(t.title)} — ${appName(locale)}</title>`));
      assert.ok(html.includes(`<meta name="description" content="${escape(t.meta)}">`));
      const rows=[...html.matchAll(/<li class="credit"[^>]*>([\s\S]*?)<\/li>/g)].map(([,row])=>row);
      const items=creditGroups.flatMap(group=>group.items);
      assert.equal(rows.length,items.length,'Credits lists every picture');
      assert.ok(html.includes(escapeText(t.modified)),'Credits states the license of modified images');
      for(const [row,{title,image,artist,source,license}] of rows.map((row,i)=>[row,items[i]])) {
        assert.ok(row.includes(escapeText(title))&&row.includes(escapeText(artist)),`Credits names ${title} and its artist`);
        assert.ok(row.includes(`src="/assets/credits/${image}.webp"`)&&existsSync(new URL(`../site/public/assets/credits/${image}.webp`,import.meta.url)),`Credits shows a thumbnail of ${title}`);
        assert.ok(license&&row.includes(`href="${escape(licenses[license])}"`),`Credits gives the license of ${title}`);
        if(source) assert.ok(row.includes(`href="${escape(source)}"`),`Credits links ${title} to its source`);
      }
    }
    if(page==='gaps') {
      const t=knownGaps[locale];
      assert.match(html,new RegExp(`<h1[^>]*>${escapeText(t.title)}</h1>`));
      assert.ok(html.includes(`<title>${escape(t.title)} — ${appName(locale)}</title>`));
      assert.ok(html.includes(`<meta name="description" content="${escape(t.meta)}">`));
      assert.ok(html.includes(`<a href="https://github.com/capyatelier/capycanvas/issues/new">${escapeText(t.issue)}</a>`),'Known gaps asks for new issues on GitHub');
      const rows=[...html.matchAll(/<li class="gap"[^>]* id="(\w+)"[^>]*>([\s\S]*?)<\/li>/g)];
      const items=gapGroups.flatMap(group=>group.items);
      assert.deepEqual(rows.map(([,id])=>id),items.map(({id})=>id),'Known gaps lists every gap in order');
      for(const [[,,row],{id,apps=[],when,issue}] of rows.map((row,i)=>[row,items[i]])) {
        for(const text of t.items[id]) assert.ok(row.includes(escapeText(text)),`Gap ${id} shows "${text}"`);
        assert.equal((row.match(/class="gap-app"/g)||[]).length,apps.length,`Gap ${id} shows its apps`);
        assert.ok(row.includes(escapeText(t.when[when])),`Gap ${id} shows its month`);
        assert.equal(row.includes(`/issues/${issue}"`),!!issue,`Gap ${id} links its issue`);
      }
      for(const group of gapGroups) assert.ok(html.includes(`>${escapeText(t.groups[group.id])}</h2>`),`Known gaps shows the ${group.id} heading`);
      assert.ok(gapGroups.slice(2).every(group=>group.items.every(item=>!item.apps)),'Only file and brush gaps name apps');
    }
    if(page==='download'||page==='versions') {
      for(const [,url] of html.matchAll(/href="(https:\/\/downloads\.capycanvas\.art\/[^"]+)"/g)) assert.match(url,releaseFile);
    }
    if(page==='versions') {
      assert.ok(html.includes(`href="${releasesUrl}"`));
      assert.ok(html.includes(escapeText(html.includes('<article class="release"')?content[locale].versions.intro:content[locale].versions.empty)));
    }
    if(page==='beta') {
      const main=html.slice(html.indexOf('<main '),html.indexOf('</main>')).replace(/ data-astro-cid-\w+/g,'');
      const text=markup=>markup.replace(/<[^>]+>/g,'').trim();
      const commands=markup=>[...markup.matchAll(/<div class="command( no-prompt)?"><code>([\s\S]*?)<\/code><button type="button" data-copy="([^"]*)" data-copied="([^"]*)"/g)].map(([,bare,code,copy,copied])=>({prompt:!bare,command:text(code),labels:[copy,copied]}));
      const files=markup=>[...(markup.match(/<div class="pick-files">([\s\S]*?)<\/div>/)?.[1]??'').matchAll(/<a class="button" href="([^"]+)"><svg[\s\S]*?<\/svg>([^<]+)<\/a>/g)].map(([,href,label])=>label===escapeText(content[locale].download.variants[href.includes('arm64')?'arm64Zip':'x64Zip'])&&href);
      const box=(prompt,command)=>({prompt,command,labels:[escape(content[locale].download.copy),escape(content[locale].download.copied)]});
      const t=content[locale].beta,d=content[locale].download,s=content[locale].betaSteps;
      const name=platform=>escapeText(d.platforms[['ipad','android','linux','windows','mac'].indexOf(platform)]);
      const play='https://play.google.com/apps/testing/art.capycanvas.editor',testFlight='https://testflight.apple.com/join/VBcE4Z8r',flatpak='https://flatpak-beta.capycanvas.art/capycanvas-beta.flatpakref',webBeta='https://beta.capycanvas.art/',apk='https://downloads.capycanvas.art/beta-downloads/android/index.html',installer=architecture=>`https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-${architecture}-setup.exe`,zip=architecture=>`https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-${architecture}.zip`,diskImage='https://downloads.capycanvas.art/beta-downloads/mac/capycanvas-beta-macos-arm64.dmg';
      assert.ok(html.includes(`<meta name="description" content="${escape(t.meta)}">`));
      assert.doesNotMatch(main,/\*\*|\{\w+\}/,'Bold marks and placeholders resolve');
      assert.ok(main.includes(`<div class="beta-home"><h1>${escapeText(t.heading)}</h1><p class="lead">${escapeText(t.intro).replace('{backup}',`<a href="#backup">${escapeText(t.backup)}</a>`).replace('{report}',`<a href="https://github.com/capyatelier/capycanvas/issues">${escapeText(t.report)}</a>`)}</p><div class="pick" data-pick hidden>`),'The lead opens the backup steps and links GitHub issues');
      const steps=main.slice(main.indexOf('<div class="beta-panels">'),main.indexOf('<section class="other-platforms"'));
      const view=main.replace(steps,'');
      const pick=view.slice(view.indexOf('<div class="pick" data-pick hidden>'),view.indexOf('<p class="page-links" hidden>'));
      const variants=pick.split('<div data-platform="').slice(1).map(chunk=>({platform:chunk.match(/^\w+/)[0],panel:chunk.match(/data-panel="(\w+)"/)[1],link:chunk.match(/data-link="([^"]*)"/)[1],hidden:/^\w+" data-panel="\w+" data-link="[^"]*" hidden>/.test(chunk),primary:[...chunk.matchAll(/<a class="button primary[^"]*" href="([^"]+)">/g)].map(([,href])=>href),architecture:text(chunk).match(/Windows (x64|ARM64)/)?.[1]??null,files:files(chunk),note:chunk.includes(`<p class="pick-note">${escapeText(t.notes[chunk.match(/^\w+/)[0]])}</p>`),commands:commands(chunk)}));
      const variant=(platform,panel,href,link,note,commands=[],files=[])=>({platform,panel,link:escape(link),hidden:true,primary:[href],architecture:platform.startsWith('windows')?d.variants[href.includes('arm64')?'arm64':'x64']:null,files,note,commands});
      assert.deepEqual(variants,[
        variant('android','android',play,t.howToJoin,true),
        variant('ipad','ipad',testFlight,t.howToJoin,true),
        variant('mac','mac',diskImage,t.moreDetails,false),
        variant('linux','linux',flatpak,t.moreDetails,false,[box(true,`flatpak install ${flatpak}`)]),
        variant('windows','windows',installer('x64'),t.moreDetails,true,[],[zip('x64')]),
        variant('windowsArm','windows',installer('arm64'),t.moreDetails,true,[],[zip('arm64')]),
        variant('other','web',webBeta,t.drawings,false),
      ],'Each device gets one big button, at most one line and a link to its steps, all hidden until the page picks one');
      assert.ok(modules.some(code=>code.includes('[data-beta]')),'The panels are bundled with the beta page');
      assert.ok(view.includes(`<p class="page-links" hidden><a class="button" href="#web" data-join>${escapeText(t.drawings)}</a></p>`),'One link under the button opens the steps once the page picks a device');
      const card=view.slice(view.indexOf('<section class="other-platforms"'));
      assert.ok(card.includes(`<h2 id="other-platforms">${escapeText(d.otherPlatforms)}</h2>`));
      assert.deepEqual([...card.matchAll(/<li class="platform"><a class="platform-row" href="#(\w+)"><svg[\s\S]*?<\/svg><span>([^<]+)<\/span><svg[^>]*class="chevron"[\s\S]*?<\/svg><\/a><\/li>/g)].map(([,id,label])=>[id,label]),[['web',escapeText(d.web)],['ipad',name('ipad')],['android',name('android')],['linux',name('linux')],['windows',name('windows')],['mac',name('mac')]],'Each platform row is one link to its steps, web first');
      assert.doesNotMatch(card,/class="button/,'The rows carry no store or download buttons');
      assert.doesNotMatch(view,/obtainium/i,'Obtainium stays out of the default view');
      const panels=steps.split('<section class="beta-panel" id="').slice(1).map(chunk=>({id:chunk.match(/^\w+/)[0],chunk}));
      assert.deepEqual(panels.map(({id,chunk})=>[id,chunk.match(/^\w+" aria-labelledby="(\w+)-title">/)?.[1],text(chunk.match(/<h2 class="page-title" id="\w+-title" tabindex="-1">([^<]+)<\/h2>/)[1]),[...chunk.matchAll(/<a class="button primary[^"]*" href="([^"]+)">/g)].map(([,href])=>href)]),[
        ['backup','backup',escapeText(s.backup.title),[]],
        ['web','web',escapeText(d.web),[webBeta]],
        ['ipad','ipad',name('ipad'),[]],
        ['android','android',name('android'),[]],
        ['linux','linux',name('linux'),[flatpak]],
        ['windows','windows',name('windows'),[installer('x64'),installer('arm64')]],
        ['mac','mac',name('mac'),[diskImage]],
      ],'Every platform and the backup steps have a panel with its own address and a page-sized title');
      const panel=Object.fromEntries(panels.map(({id,chunk})=>[id,chunk]));
      for (const [id,line] of [['ipad',`<p>${escapeText(t.notes.ipad)}</p>`],['android',`<p>${escapeText(s.android.replaces)}</p>`]]) assert.ok(panel[id].includes(line),`The ${id} panel says what the beta replaces`);
      for (const id of ['web','mac']) assert.doesNotMatch(panel[id],/pick-note/,`The ${id} panel has no line under its button`);
      assert.deepEqual([...panel.mac.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([,line])=>line),[s.mac.install,s.mac.update,s.mac.remove].map(line=>escapeText(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')),'The Mac steps say how to install, update and remove the beta');
      assert.doesNotMatch(panel.mac,/testflight|#backup/i,'The Mac beta is a download that leaves the regular app alone');
      const own=architecture=>architecture==='arm'?'arm64':'x64',other=architecture=>architecture==='arm'?'x64':'arm64';
      assert.deepEqual([...panel.windows.matchAll(/<div class="pick" data-architecture="(\w+)"( hidden)?>([\s\S]*?)<p class="pick-note">([\s\S]*?)<\/p><\/div>/g)].map(([,architecture,hidden,body,note])=>[architecture,!!hidden,body.includes(`<a class="button primary" href="${installer(own(architecture))}">`),files(body).join(),[...note.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([,href,label])=>[href,label])]),['x64','arm'].map(architecture=>[
        architecture,architecture==='arm',true,zip(own(architecture)),[[installer(other(architecture)),escapeText(d.installers[other(architecture)])],[zip(other(architecture)),escapeText(d.variants[`${other(architecture)}Zip`])]],
      ]),'The Windows steps show the x64 installer and ZIP until the page finds an ARM processor, with one line that links the other processor\'s files');
      for (const line of [t.notes.windows,t.notes.windowsArm]) assert.ok(!panel.windows.includes(escapeText(line)),'The Windows steps name the processors once');
      assert.ok(panel.ipad.includes(`href="https://apps.apple.com/app/testflight/id899247664"`),'The iPad steps link TestFlight in the App Store');
      assert.deepEqual([...panel.android.matchAll(/<h3(?: id="(\w+)" tabindex="-1")?>([^<]+)<\/h3>/g)].map(([,id,label])=>[id??null,label]),[[null,'Google Play'],['apk',escapeText(d.variants.apk)],['obtainium','Obtainium']],'Android has Google Play, APK and Obtainium subheadings, the last two with their own addresses');
      assert.ok(panel.android.includes(`<a class="button panel-action" href="${apk}">`),'The Android panel has an APK button');
      assert.ok(panel.android.includes(`href="obtainium://add/${apk}"`),'The Android panel adds the APK page to Obtainium');
      for (const id of ['ipad','android']) assert.ok(panel[id].includes(`<li><a href="#backup">${escapeText(s.backupLink)}</a></li>`),`The ${id} steps start with the backup`);
      for (const label of [s.saveCopy,s.mainMenu]) assert.ok(panel.backup.includes(`<strong>${escapeText(label)}</strong>`),`The backup steps name ${label} in bold`);
      assert.ok(!/…<\/strong>\./.test(main),'No menu path ending in an ellipsis is followed by a period');
      assert.deepEqual(commands(steps),[
        box(false,apk),
        box(true,`flatpak install ${flatpak}`),
        box(true,'flatpak make-current art.capycanvas.CapyCanvas stable'),
        box(true,'flatpak uninstall art.capycanvas.CapyCanvas//beta'),
      ],'Each command in the steps has a copy button');
      assert.ok(main.includes(`<dialog class="beta-sheet"><div class="sheet-bar"><button type="button" class="sheet-back" data-back aria-label="${escape(t.back)}"><svg`),'The phone view is a dialog with a labelled back button');
      assert.equal((main.match(/<a class="button panel-back" href="#" data-back>/g)||[]).length,7,'Every panel has a Back link that works without JavaScript');
      for (const platform of ['ipad','android']) {
        const redirect=await read(`${locale==='en'?'':locale+'/'}download/${platform}-beta/index.html`);
        assert.ok(redirect.includes(`http-equiv="refresh" content="0;url=/${route(locale,'beta')}#${platform}"`));
        assert.ok(redirect.includes('name="robots" content="noindex"'));
        assert.ok(redirect.includes(`href="https://capycanvas.art/${route(locale,'beta')}#${platform}"`));
      }
      const help=await read(`${route(locale,'beta')}help/index.html`);
      assert.ok(help.includes(`http-equiv="refresh" content="0;url=/${route(locale,'beta')}"`),'The old Beta help address opens the beta page');
      assert.ok(help.includes(`const target = "/${route(locale,'beta')}";`)&&help.includes("location.replace(path + location.search + (fragment ? '#' + fragment : location.hash))"),'The old Beta help address keeps its section');
      assert.ok(help.includes('name="robots" content="noindex"'));
    }
    if(page==='download') {
      const t=content[locale].download;
      for (const platform of t.platforms) assert.ok(html.includes(`>${escapeText(platform)}</h3>`));
      for (const [platform, url] of [['ipad','https://apps.apple.com/app/id6819141246'],['android','https://play.google.com/store/apps/details?id=art.capycanvas.editor'],['windows','https://apps.microsoft.com/detail/9N1DDPKRFXHK'],['mac','https://apps.apple.com/app/id6819141246?platform=mac']]) {
        assert.ok(html.includes(`data-store="${platform}" href="${url}"`));
        assert.ok(html.includes(`href="${url}" aria-describedby="platform-${platform}"`));
      }
      assert.match(html,/<div class="pick" data-pick hidden[^>]*>/);
      assert.match(html,/<\/p>\s*<script>[^<]*\[data-pick\][^<]*<\/script>/,'The page picks the platform before it first paints');
      assert.match(html,new RegExp(`<h1[^>]*>${escapeText(t.heading)}</h1><p class="lead"[^>]*>${lead(t)}</p><div class="pick"`));
      assert.match(html,new RegExp(`<h3 id="platform-web"[^>]*>${escapeText(t.web)}</h3></div><div class="platform-actions"[^>]*><a class="button" href="https:\\/\\/editor\\.capycanvas\\.art\\/" aria-describedby="platform-web"[^>]*>${escapeText(t.openWebApp)}</a></div></li></ul>`),'The platform list ends with the web app');
      assert.ok(html.indexOf('class="pick"')<html.indexOf(`>${escapeText(t.otherPlatforms)}</h2>`));
      assert.ok(html.includes(`href="/${route(locale,'versions')}"`)&&html.includes(`href="/${route(locale,'beta')}"`)&&!html.includes(`href="${releasesUrl}"`));
      assert.ok(html.includes(`<meta name="description" content="${escape(t.meta)}">`));
      assert.doesNotMatch(html,/class="pwa"|data-pwa-guide/);
    }
    if(page==='documentation') {
      const t=landingContent[locale].tour;
      assert.ok(html.includes(`<h1>${escapeText(t.title)}</h1>`));
      assert.ok(html.includes(`placeholder="${escape(t.search)}"`));
      assert.ok(html.includes(`data-empty="${escape(t.empty)}"`));
      for(const title of [...Object.values(t.groups),t.manual]) assert.ok(html.includes(escapeText(title)),`Docs home shows "${title}"`);
      for(const group of Object.values(docsUI[locale].groups)) assert.ok(html.includes(`<h3>${escapeText(group)}</h3>`),`The manual index lists ${group}`);
      for (const {slug} of docTopics) assert.ok(html.includes(`href="/${route(locale, 'documentation')}${slug}/"`));
      const index=JSON.parse(html.match(/<script type="application\/json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(index.length,docTopics.length,'Search covers every manual page');
      assert.ok(index.some(([,,href,headings])=>href===`/${route(locale,'documentation')}drawing/fill/`&&headings.length>3),'Search covers section headings');
      assert.equal((html.match(/class="docs-tour"/g)||[]).length,3,'The tour has the landing page groups');
      const cards=[...html.matchAll(/<ul class="docs-tour">([\s\S]*?)<\/ul>/g)].flatMap(([,list])=>[...list.matchAll(/<a href="([^"]+)"/g)].map(([,href])=>href.replace(`/${route(locale,'documentation')}`,'')));
      assert.deepEqual(cards,['brushes/wet-media/','brushes/wet-media/','illustration/ink/','brushes/dry-media/','drawing/blend-liquify/','layers/masks/','layers/vector/','drawing/blend-liquify/','filters/artistic-texture/','retouch/dodge-burn/','color-management/hdr/','input/pen/','customize/zen/','start/device-support/','customize/toolbars/','customize/workspaces/','input/keyboard/','files/open-save/'],'Each tour card opens its manual page');
      assert.match(html,/<input type="search" role="combobox"[^>]*aria-controls="docs-results" aria-expanded="false"/);
      for(const [,,href,headings] of index){
        const target=await read(href.slice(1)+'index.html');
        for(const [text,link] of headings){
          const id=link.split('#')[1];
          assert.ok(target.includes(`<h2 id="${id}"`),`Search anchor ${link} points at its heading "${text}"`);
        }
      }
    }
  });
}
async function files(dir) { const entries=await readdir(dir,{withFileTypes:true}); return (await Promise.all(entries.map(e=>e.isDirectory()?files(join(dir,e.name)):join(dir,e.name)))).flat(); }
test('every local link and referenced asset resolves in the published output',async()=>{
  for(const path of (await files(root)).filter(p=>p.endsWith('.html'))) {
    const html=await readFile(path,'utf8');
    const references=[...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map(([,raw])=>raw).concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap(([,set])=>set.split(',').map(entry=>entry.trim().split(/\s+/)[0])));
    for(const raw of references) {
      if(!raw.startsWith('/'))continue;
      const pathname=new URL(raw,'https://capycanvas.art').pathname;
      const target=join(root,pathname,pathname.endsWith('/')?'index.html':'');
      assert.ok((await stat(target)).isFile(),`${path}: missing ${raw}`);
    }
  }
});
test('sitemap, error page and distributable notices',async()=>{
  assert.equal((await read('sitemap.xml')).match(/<loc>/g).length,Object.keys(languages).length*(pages.length+docTopics.length));
  assert.match(await read('robots.txt'),/Sitemap: https:\/\/capycanvas.art\/sitemap.xml/);
  assert.match(await read('404.html'),/name="robots" content="noindex"/);
  for(const name of ['LICENSE','LICENSE-MIT','LICENSE-APACHE','BRANDING.md','THIRD_PARTY_NOTICES.md']) assert.equal(await read(name),await readFile(name,'utf8'));
});
test('real screenshots are distinct, compressed WebP images with provenance',async()=>{
  const images=await Promise.all(['light','dark'].map(t=>readFile(join(root,'assets',capture('docs/illustration/overview','en',t).file))));
  for(const data of images) { assert.equal(data.subarray(0,4).toString(),'RIFF'); assert.equal(data.subarray(8,12).toString(),'WEBP'); assert.ok(data.length>10000&&data.length<900000); }
  assert.notDeepEqual(images[0],images[1]);
  const manifest=JSON.parse(await read('assets/capture.json')); assert.ok(manifest.captures.every(entry=>/^[a-f0-9]{40}$/.test(entry.revision)&&manifest.sources[entry.revision])); assert.match(manifest.artwork,/abstract study/);
});
test('favicon cache version matches the shipped icon',async()=>{
  const hash=createHash('sha256').update(await readFile(join(root,'assets/favicon.png'))).digest('hex').slice(0,12);
  for(const path of (await files(root)).filter(p=>p.endsWith('.html'))) assert.ok((await readFile(path,'utf8')).includes(`href="/assets/favicon.png?v=${hash}"`));
});
test('no external script, style, font, iframe, tracking or runtime dependency',async()=>{
  for(const path of (await files(root)).filter(p=>p.endsWith('.html'))) assert.doesNotMatch(await readFile(path,'utf8'),/<(?:script|iframe)[^>]*src="https?:|<link[^>]*rel="stylesheet"[^>]*href="https?:/);
  assert.doesNotMatch(await read('assets/style.css'),/@import|url\(https?:/);
});

test('Every language has the same home page videos',()=>{
  assert.ok(withWords.landing.length>=42,'Every video with words in it is translated');
  assert.deepEqual(withWords.hero,['capybara','flower','hare','jellyfish','riparium','rocket'],'Every scene at the top with words in it is translated');
  for(const locale of Object.keys(languages).filter(locale=>locale!=='en')) for(const [shelf,spoken] of Object.entries(withWords)) {
    assert.deepEqual(videos(`${shelf}/${locale}/`),spoken,`${locale} has every ${shelf} video with words in it`);
    for(const name of spoken) for(const file of [`${name}.webp`,...footage[`${shelf}/${name}`].hdr?[`${name}-hdr.webm`]:[]]) assert.ok(existsSync(new URL(`${shelf}/${locale}/${file}`,assets)),`${shelf}/${locale}/${file} is published`);
  }
});

test('The clip list gives the length of every home page video',async()=>{
  const spoken=Object.keys(languages).filter(locale=>locale!=='en').flatMap(locale=>Object.entries(withWords).flatMap(([shelf,names])=>names.map(name=>[`${shelf}/${locale}/${name}`,footage[`${shelf}/${locale}/${name}`]??footage[`${shelf}/${name}`]])));
  for(const [path,{seconds,hdr}] of [...Object.entries(footage),...spoken]) for(const take of hdr?[path,`${path}-hdr`]:[path])
    assert.ok(Math.abs(videoSeconds(await readFile(new URL(`../site/public/assets/${take}.webm`,import.meta.url)))-seconds)<.05,`${take} lasts ${seconds} s`);
});
