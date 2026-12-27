Object.assign(ctx, {
  comp: {
    dark: [[620, [[40, 820], [300, 640], [560, 700], [860, 860]], .6], [560, [[1590, 130], [1380, 50], [1180, 200], [1250, 430]], .6]],
    mid: [[600, [[60, 330], [380, 130], [260, 420], [640, 170], [500, 470], [880, 240]], 1.0]],
    light: [[460, [[700, 70], [950, 130], [1160, 60], [1430, 40]], .5], [300, [[620, 800], [860, 740], [1010, 850]], .35]],
    gold: [[520, [[560, 610], [800, 420], [1010, 520], [1190, 320], [1450, 290]], .8]],
    hot: [[500, [[960, 840], [1180, 630], [1090, 810], [1390, 590], [1300, 800], [1570, 540]], .95], [250, [[400, 340], [560, 250], [720, 330]], .3]],
    soft: [[380, [[1170, 560], [1390, 430], [1590, 420]], .4]],
    pale: [[340, [[740, 650], [930, 370], [1110, 250], [1290, 110]], .55], [190, [[300, 170], [460, 80], [630, 90]], .28]],
  },
  trial: async (name, map, ground) => {
    for (const k of Object.keys(comp)) for (const [size, points, seconds] of comp[k]) await swipe(map[k], points, { size, seconds });
    await away(); await shot(name); await undo(Object.values(comp).flat().length);
  },
});
await undo(mess.reduce((a, m) => a + m.length - 1, 0));
await trial('p4a', { dark: '17364F', mid: '2F7B9C', light: '70ADB9', gold: 'C79F65', hot: 'CA4B35', soft: 'E0C69A', pale: 'F2E5C9' });
await trial('p4b', { dark: '20294F', mid: '1c7f8f', light: '51C8EB', gold: 'FFCC45', hot: 'ED3B55', soft: 'F6B68D', pale: 'FFF0CB' });
return 1;
