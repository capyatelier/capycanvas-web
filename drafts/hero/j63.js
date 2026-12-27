await shot('k-1'); return [await d.evaluate('document.title'), await rows(/dialog|Full Screen|tab:|button: (Done|Close|Cancel)/)];
