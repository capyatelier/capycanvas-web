await gallery(); await click({ pattern: /^New drawing$/, role: 'button' }); await wait(1.5); await shot('r2-new');
return (await labels()).filter(l => !/gridcell/.test(l)).slice(0, 60);
