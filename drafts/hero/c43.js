await shot('k-1'); const l = await rows(/button: (More|Apply|Cancel|Brush color)|toolbar|slider/); return [await d.evaluate('document.title'), l];
