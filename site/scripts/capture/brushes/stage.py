import json
import math
import os
import time

import gi
gi.require_version('Gst', '1.0')
gi.require_version('GstApp', '1.0')
from gi.repository import Gio, GLib, Gst, GstApp  # noqa: E402,F401

CAST, DESK = 'org.gnome.Mutter.ScreenCast', 'org.gnome.Mutter.RemoteDesktop'
SCALE = float(os.environ['LAYER_MOTION_SCALE'])
LEFT_BUTTON, LEFT_SHIFT = 272, 0xffe1
WIDTH = 1920
ROW = WIDTH * 3
STEPS_PER_S = 120
CAPTURE = ('pipewiresrc path={} do-timestamp=true ! queue max-size-buffers=30 max-size-bytes=0 max-size-time=0 ! videoconvert n-threads=4 ! video/x-raw,format=RGB '
           '! appsink name=frames max-buffers=60 drop=false sync=false emit-signals=true')
Gst.init(None)
BUS = Gio.bus_get_sync(Gio.BusType.SESSION)


def call(service, path, interface, method, kind=None, values=()):
    return BUS.call_sync(service, path, interface, method, GLib.Variant(kind, values) if kind else None, None, 0, 5000, None).unpack()


def ease(u):
    return u * u * u * (10 - 15 * u + 6 * u * u)


def curve(a, b, bow=0.):
    side = -(b[1] - a[1]) * bow, (b[0] - a[0]) * bow
    return lambda u: tuple(p + (q - p) * u + s * 4 * u * (1 - u) for p, q, s in zip(a, b, side))


def lean(altitude, azimuth):
    flat = math.cos(math.radians(altitude)) / max(math.sin(math.radians(altitude)), 1e-3)
    return [round(math.degrees(math.atan(flat * turn(math.radians(azimuth)))), 2) for turn in (math.cos, math.sin)]


class Stage:
    def __init__(self):
        self.desk = call(DESK, '/org/gnome/Mutter/RemoteDesktop', DESK, 'CreateSession')[0]
        session = call(DESK, self.desk, 'org.freedesktop.DBus.Properties', 'Get', '(ss)', (f'{DESK}.Session', 'SessionId'))[0]
        cast = call(CAST, '/org/gnome/Mutter/ScreenCast', CAST, 'CreateSession', '(a{sv})', ({'remote-desktop-session-id': GLib.Variant('s', session)},))[0]
        self.stream = call(CAST, cast, f'{CAST}.Session', 'RecordMonitor', '(sa{sv})', ('', {'cursor-mode': GLib.Variant('u', 0)}))[0]
        self.film, self.frames, self.dots, self.marks, self.pens = None, [], [], [], 0
        self.watching, self.screen = False, None
        BUS.signal_subscribe(CAST, f'{CAST}.Stream', 'PipeWireStreamAdded', self.stream, None, 0, self.connect)
        self.send('Start')
        self.wait(1)
        for down in (True, False):
            self.send('NotifyKeyboardKeysym', '(ub)', (LEFT_SHIFT, down))

    def connect(self, *signal):
        self.pipe = Gst.parse_launch(CAPTURE.format(signal[5].unpack()[0]))
        self.pipe.get_by_name('frames').connect('new-sample', self.taken)
        self.pipe.set_state(Gst.State.PLAYING)

    def taken(self, sink):
        sample, now = sink.emit('pull-sample'), time.monotonic()
        if self.film is not None or self.watching:
            data = sample.get_buffer()
            _, seen = data.map(Gst.MapFlags.READ)
            if self.film is not None:
                self.film.write(seen.data)
                self.frames.append(now)
            else:
                self.screen = bytes(seen.data)
            data.unmap(seen)
        return Gst.FlowReturn.OK

    def edge(self, x, y):
        row = round(y * SCALE) * ROW
        colors = [self.screen[row + 3 * i:row + 3 * i + 3] for i in range(WIDTH)]
        start = round(x * SCALE)
        return next(i for i in range(start, WIDTH) if max(abs(a - b) for a, b in zip(colors[i], colors[start])) > 5) / SCALE

    def send(self, method, kind=None, values=()):
        return call(DESK, self.desk, f'{DESK}.Session', method, kind, values)

    def until(self, end):
        turn = GLib.MainContext.default()
        while time.monotonic() < end:
            if turn.pending():
                turn.iteration(False)
            else:
                time.sleep(max(0, min(.002, end - time.monotonic())))

    def wait(self, seconds):
        self.until(time.monotonic() + seconds)

    def mark(self, name):
        self.marks.append((time.monotonic(), name))

    def see(self, at, down, shown=True):
        self.dots.append((time.monotonic(), list(at), down, shown))

    def rest(self, at, down, seconds):
        self.see(at, down)
        self.wait(seconds)
        self.see(at, down)

    def gone(self):
        self.see((0, 0), False, False)

    def along(self, path, seconds, act, down):
        begun, steps = time.monotonic(), max(2, round(seconds * STEPS_PER_S))
        for k in range(1, steps + 1):
            self.until(begun + seconds * k / steps)
            at = path(ease(k / steps))
            act(*at)
            self.see(at, down)

    def move(self, x, y):
        self.send('NotifyPointerMotionAbsolute', '(sdd)', (self.stream, x * SCALE, y * SCALE))

    def button(self, down):
        self.send('NotifyPointerButton', '(ib)', (LEFT_BUTTON, down))

    def finger(self, phase, *at):
        if phase == 'Up':
            self.send('NotifyTouchUp', '(u)', (0,))
        else:
            self.send(f'NotifyTouch{phase}', '(sudd)', (self.stream, 0, *(v * SCALE for v in at)))

    def come(self, at, seconds, start=(46, 70)):
        self.along(curve((at[0] + start[0], at[1] + start[1]), at), seconds, lambda *_: None, False)

    def tap(self, at, after=.3, glide=.2):
        self.come(at, glide, (40, 60))
        self.finger('Down', *at)
        self.rest(at, True, .09)
        self.finger('Up')
        self.rest(at, False, .07)
        self.gone()
        self.wait(after)

    def swipe(self, a, b, seconds):
        self.come(a, .2)
        self.finger('Down', *a)
        self.see(a, True)
        self.along(curve(a, b), seconds, lambda *at: self.finger('Motion', *at), True)
        self.rest(b, True, .05)
        self.finger('Up')
        self.rest(b, False, .06)
        self.gone()

    def pen_event(self, **contact):
        file = f"{os.environ['LAYER_NATIVE_INPUT_DIR']}/pen-{self.pens}.json"
        with open(file + '.part', 'w') as part:
            json.dump(contact, part)
        os.rename(file + '.part', file)
        self.pens += 1

    def paint(self, samples, every=2, hover_s=.1):
        point = lambda sample: [round(v / SCALE, 3) for v in sample[1:3]]
        self.pen_event(pen='hover', point=point(samples[0]), tilt=lean(*samples[0][4:6]))
        self.wait(hover_s)
        kept, begun = samples[:-1:every] + [samples[-1]], time.monotonic()
        for i, sample in enumerate(kept):
            self.until(begun + sample[0])
            self.pen_event(pen='down' if i == 0 else 'up' if i == len(kept) - 1 else 'move', point=point(sample), pressure=sample[3], tilt=lean(*sample[4:6]))
        self.wait(.02)
        self.pen_event(pen='leave')
