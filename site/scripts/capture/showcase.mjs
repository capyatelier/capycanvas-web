import { readFile } from 'node:fs/promises';
import { artwork, scenes } from './showcase-scenes.mjs';
import { settleLayout } from './shoot.mjs';

const command = id => `layerApp.state().commands.find(c=>c.id===${JSON.stringify(id)})`;
const thumbnailsDrawn = `[...document.querySelectorAll('#layer-rows .layer-thumbnail canvas')].filter(c=>c.checkVisibility()).every(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return true;return false})`;

export default async function showcase({ e, capture }) {
  const restoreLayout = async () => {
    if (await e.read(`${command('reset_layout')}?.enabled`)) {
      await e.invoke('reset_layout');
      await e.wait("!!document.querySelector('.workspace-form[open] .suggested-action')");
      await e.click('.workspace-form[open] .suggested-action');
      await e.wait("!document.querySelector('.workspace-form[open]') && !JSON.parse(layerApp.app.workspace_view()).busy");
    }
    if (await e.read('layerApp.state().workspace.zen_mode')) await e.invoke('zen_mode');
    await e.wait('!layerApp.state().workspace.zen_mode');
  };
  const steps = {
    action: ({ action }) => action.type === 'invoke' ? e.invoke(action.command) : e.send(action),
    select_layer: ({ name }) => e.select(name),
    layer_visibility: ({ name, visible }) => e.visible(name, visible),
    show_panel: ({ panel }) => e.show(panel),
  };
  const revisit = async () => { await e.workspace('painter'); await e.workspace('illustrator'); await settleLayout(e.b); await e.invoke('fit_canvas'); await e.canvas(); await settleLayout(e.b, undefined, 12); };

  const scene = scenes.find(scene => scene.id === 'paint');
  await e.workspace(scene.workspace);
  await restoreLayout();
  await e.provide(scene.source, await readFile(new URL(scene.source, artwork)));
  await e.open(scene.source);
  for (const step of scene.steps) await steps[step.type](step);
  await capture('showcase/paint', { full: true, verify: true, themes: ['light'], setup: () => e.b.until(thumbnailsDrawn, 120000), variant: revisit });
}
