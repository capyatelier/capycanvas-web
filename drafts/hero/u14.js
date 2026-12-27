for (let i = 0; i < 10; i++) { await d.key('z', ['control']); await wait(.15); } await wait(.5); await shot('k-3');
await dot.place([205.6, 600.5]); await dot.drag([214.5, 589.2], { seconds: .4, press: .05, rest: .05 }); await wait(.3); await px(260);
ctx.small = async () => {
  await tint('buff'); await X([1040, 540], 28, 270, 120, 7, 3);
  await tint('teal'); await X([800, 640], 6, 270, 110, 7, 11);
  await tint('sky'); await X([655, 420], -165, 250, 120, 7, 5);
  await tint('ochre'); await X([1240, 470], -48, 270, 110, 6, 21);
  await tint('paper'); await X([930, 330], -28, 240, 110, 7, 7);
  await tint('indigo'); await X([905, 800], 76, 260, 110, 7, 13);
  await tint('red'); await X([1265, 660], 22, 270, 120, 7, 17);
};
ctx.K = 1; const t0 = Date.now(); await lastMedium(); await resize(260, 130); await small(); await dot.place([1300, 1050]); await wait(1); await shot('k-1'); return Date.now() - t0;
