import math, sys
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
import film as F
BIN, PICK = '/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick'


class Hands(F.Film):
    def __init__(self, **window):
        super().__init__(BIN, PICK, **window)
        self.second = []

    def pinch(self, stops, turn=-38, lift_s=.14, glide_s=.3):
        at = [F.key_values([(t, value) for t, *values in stops for value in [values[i]]]) for i in range(3)]
        def ends(t):
            x, y, spread = (axis(t) for axis in at)
            dx, dy = spread / 2 * math.cos(math.radians(turn)), spread / 2 * math.sin(math.radians(turn))
            return [self.on(x - dx, y - dy), self.on(x + dx, y + dy)]
        dots = (self.dots, self.second); first, final = ends(0), ends(stops[-1][0])
        for k in range(int(glide_s * F.CLOCK)):
            u = F.smooth(k / (glide_s * F.CLOCK))
            for n in (0, 1): dots[n].append((self.start_s + self.t + k / F.CLOCK, [first[n][0] + (1 - u) * (26 if n else -26), first[n][1] + (1 - u) * 54], False))
        self.t += glide_s; last = stops[-1][0]
        for k in range(round(last * F.CLOCK) + 1):
            for n, point in enumerate(ends(k / F.CLOCK)):
                point = [round(v, 2) for v in point]; dots[n].append((self.start_s + self.t + k / F.CLOCK, point, True))
                self.cue(self.t + k / F.CLOCK, touch={'phase': 'down' if k == 0 else 'move', 'at': point, 'slot': n})
        self.t += last
        for n in (0, 1):
            self.cue(self.t + .017 + n * .002, touch={'phase': 'up', 'at': final[n], 'slot': n})
            for k in range(1, round(lift_s * F.CLOCK)): dots[n].append((self.start_s + self.t + k / F.CLOCK, final[n], False))
        self.t += lift_s

    def dot_all(self, folder):
        files = F.shots(folder)
        for dots in (self.dots, self.second): F.stamp_dots(files, dots, self.seen)
        return files
