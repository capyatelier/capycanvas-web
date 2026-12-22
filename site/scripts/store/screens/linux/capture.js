const {Gio, GioUnix, GLib, Gst, GstApp, GstVideo, GdkPixbuf} = imports.gi;
Gst.init(null);
const destination = 'org.gnome.Mutter.ScreenCast';
const call = (path, iface, method, signature, values) => Gio.DBus.session.call_sync(
    destination, path, iface, method, new GLib.Variant(signature, values), null,
    Gio.DBusCallFlags.NONE, 5000, null,
).deep_unpack();
const loop = new GLib.MainLoop(null, false);
const session = call('/org/gnome/Mutter/ScreenCast', destination, 'CreateSession', '(a{sv})', [{}])[0];
const stream = call(session, `${destination}.Session`, 'RecordMonitor', '(sa{sv})',
    ['', {'cursor-mode': new GLib.Variant('u', 0)}])[0];
let sink, latest;
Gio.DBus.session.signal_subscribe(destination, `${destination}.Stream`, 'PipeWireStreamAdded', stream, null,
    Gio.DBusSignalFlags.NONE, (_c, _s, _p, _i, _n, parameters) => {
        const pipeline = Gst.parse_launch(`pipewiresrc path=${parameters.deep_unpack()[0]} ! videoconvert ! video/x-raw,format=RGB ! appsink name=frames max-buffers=1 drop=true sync=false`);
        sink = pipeline.get_by_name('frames');
        pipeline.set_state(Gst.State.PLAYING);
    });
call(session, `${destination}.Session`, 'Start', '()', []);

const current = () => {
    for (let sample; sink && (sample = sink.try_pull_sample(0));) latest = sample;
    return latest;
};
const answer = (request, reply) => {
    const sample = current();
    if (!sample) return false;
    const buffer = sample.get_buffer();
    const [ok, map] = buffer.map(Gst.MapFlags.READ);
    if (!ok) throw Error('Cannot map the captured frame');
    try {
        if (request === 'hash') {
            reply(GLib.compute_checksum_for_data(GLib.ChecksumType.SHA1, map.data));
        } else {
            const info = GstVideo.VideoInfo.new_from_caps(sample.get_caps());
            GdkPixbuf.Pixbuf.new_from_bytes(new GLib.Bytes(map.data), GdkPixbuf.Colorspace.RGB, false, 8,
                info.width, info.height, info.stride[0]).savev(request.slice('save '.length), 'png', [], []);
            reply('saved');
        }
    } finally {
        buffer.unmap(map);
    }
    return true;
};
const input = new Gio.DataInputStream({base_stream: new GioUnix.InputStream({fd: 0, close_fd: false})});
const output = new Gio.DataOutputStream({base_stream: new GioUnix.OutputStream({fd: 1, close_fd: false})});
const reply = text => output.put_string(`${text}\n`, null);
const next = () => input.read_line_async(GLib.PRIORITY_DEFAULT, null, (_stream, result) => {
    const [line] = input.read_line_finish_utf8(result);
    if (line === null) {
        loop.quit();
        return;
    }
    const deadline = GLib.get_monotonic_time() + 15000000;
    GLib.timeout_add(GLib.PRIORITY_DEFAULT, 10, () => {
        try {
            if (line !== 'hash' && !line.startsWith('save ')) throw Error(`Unknown request: ${line}`);
            if (!answer(line, reply)) {
                if (GLib.get_monotonic_time() < deadline) return GLib.SOURCE_CONTINUE;
                throw Error('No monitor frame within 15 s');
            }
        } catch (error) {
            reply(`error ${error.message}`);
        }
        next();
        return GLib.SOURCE_REMOVE;
    });
});
next();
loop.run();
call(session, `${destination}.Session`, 'Stop', '()', []);
