const t = await barTop(); await pasteImage('Capybara.png'); await wait(2); await shot('k-1');
return [t, await rows(/button: (Apply|Cancel)/)];
