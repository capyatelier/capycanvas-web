await shot('k-2'); return [await d.evaluate('document.title'), await rows(/dialog|alert|button: (Edit|Restart|Import|Cancel|OK|Paint ·)|radio: (Sketch|Paint)/)];
