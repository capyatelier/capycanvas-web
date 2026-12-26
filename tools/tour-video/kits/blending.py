import math


def there_and_back(start, turn, end, arc):
    way = 1 if turn[0] > start[0] else -1
    drop = (end[1] - turn[1]) * 0.45
    steps = (0, 0.25, 0.5, 0.75, 1)
    out = [(start[0] + (turn[0] - start[0]) * u, start[1] + (turn[1] - start[1]) * u - arc * math.sin(math.pi * u)) for u in steps]
    back = [(turn[0] + (end[0] - turn[0]) * u, turn[1] + drop + (end[1] - turn[1] - drop) * u - 0.5 * arc * math.sin(math.pi * u)) for u in steps]
    return out + [(turn[0] + way * abs(drop) * 0.45, turn[1] + drop * 0.5)] + back


def swaying(start, turn, end, sway, waves):
    way = 1 if turn[0] > start[0] else -1
    drop = (end[1] - turn[1]) * 0.6
    n = 8 * waves

    def leg(a, b, side):
        return [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n + side * sway * math.sin(2 * math.pi * waves * k / n)) for k in range(n + 1)]

    return leg(start, turn, -1) + [(turn[0] + way * drop * 0.5, turn[1] + drop * 0.5)] + leg((turn[0], turn[1] + drop), end, -1)
