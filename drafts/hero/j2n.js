await shot('k-1'); return [await d.evaluate('document.title'), await rows(/^tab: |Edit Brush|^radio/)];
