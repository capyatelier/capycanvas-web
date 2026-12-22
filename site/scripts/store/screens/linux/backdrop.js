imports.gi.versions.Gtk = '4.0';
const {GLib, Gtk} = imports.gi;
const [control] = ARGV;
if (!control) throw Error('Usage: backdrop.js CONTROL_FILE');
Gtk.init();
const style = new Gtk.CssProvider();
Gtk.StyleContext.add_provider_for_display(imports.gi.Gdk.Display.get_default(), style, Gtk.STYLE_PROVIDER_PRIORITY_USER);
const paint = color => style.load_from_string(`window { background: ${color}; }`);
let shown = '';
const follow = () => {
    const [ok, bytes] = GLib.file_get_contents(control);
    const color = ok ? new TextDecoder().decode(bytes).trim() : '';
    if (/^#[0-9a-f]{6}$/.test(color) && color !== shown) {
        paint(color);
        shown = color;
        GLib.timeout_add(GLib.PRIORITY_DEFAULT, 50, () => {
            GLib.file_set_contents(`${control}.shown`, color);
            return GLib.SOURCE_REMOVE;
        });
    }
    return GLib.SOURCE_CONTINUE;
};
const loop = new GLib.MainLoop(null, false);
const window = new Gtk.Window({decorated: false, title: 'Backdrop'});
window.connect('close-request', () => { loop.quit(); return false; });
window.maximize();
window.present();
follow();
GLib.timeout_add(GLib.PRIORITY_DEFAULT, 20, follow);
loop.run();
