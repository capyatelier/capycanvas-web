await shot('k-1'); return [await d.evaluate('document.title + " " + innerWidth + "x" + innerHeight'), (await labels()).filter(l => !/listitem|menuitem/.test(l)).slice(-26)];
