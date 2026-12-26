from kits.bars import bars, chosen, tapped
from kits.comic import crop
from kits.vector import NAVY, figure, finger_edits, pen, srgb, vector_desk

TAB = 'vector'
CLIP = 'vector-compound-path'
CHIP = 'Compound path'
SHOWS = 'Pale circles sit on a dark disc. Make compound path turns them into holes, and as the disc slides sideways the stripes show through every one.'
WINDOW = {'scale': 2, 'side': 200}
PLAN = {'view': [100, 56, 1400], 'stripes': ['#e2674b', '#f0b04c', '#f4e6c6', '#9fcabf', '#2c6f86', '#b23a4c', '#f0b04c', '#5fa5a8', '#e2674b', '#f4e6c6'], 'stripe': 161,
        'disc': [800, 262, 200], 'pale': '#e8e2d4', 'holes': [[728, 185, 61], [908, 272, 68], [772, 319, 47], [676, 290, 27], [808, 244, 23], [854, 156, 38], [854, 386, 40]],
        'start': [260, 30], 'arrive': [[0, 0], [0.25, 0.2], [0.8, 0.98], [0.9, 1]], 'command_s': 0.2, 'look_s': 0.45,
        'grip': [748, 262], 'slide': [[0, 0, 0], [0.25, -45, -2], [1.1, -250, -10], [2.3, 220, 8], [3.1, 0, 0], [3.25, 0, 0]]}


def film(app, plan):
    view = crop(*plan['view'])
    desk = vector_desk(app, paper='#fdfcf8')
    for i, code in enumerate(plan['stripes']):
        pen(app, plan['stripe'], code)
        (x0, y0), (x1, y1) = view([[250 + 142 * i, 20], [30 + 142 * i, 880]])
        steps = [k / 30 for k in range(31)]
        desk.lay([[round(0.3 * u, 4), x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.9, 60, 45] for u in steps])
        app.run()
    desk.ready()
    bars(app, actions=True)
    app.show()
    app.fit()
    app.layer('new_vector')
    scale = 1920 / plan['view'][2]
    off_x, off_y = plan['start']

    def place(x, y, radius):
        (left, top), = view([[x, y]])
        return [left + off_x, top + off_y], radius * scale

    app.color(srgb(NAVY))
    figure(app, 'ellipse', *place(*plan['disc']))
    app.color(srgb(plan['pale']))
    for hole in plan['holes']:
        figure(app, 'ellipse', *place(*hole))
    app.layer('tool', tool='move')
    app.invoke('select_all')
    finger_edits(app)
    (x, y), = view([plan['grip']])
    app.touch([(t, app.on(x + off_x * (1 - u), y + off_y * (1 - u))) for t, u in plan['arrive']], glide_s=0.2)
    app.wait(plan['command_s'])
    app.run()
    tapped(app, 'More', 'Button')
    app.wait(0.2)
    chosen(app, 'Make compound path', 'MenuItem', glide_s=0.3)
    app.wait(plan['look_s'])
    app.touch([(t, app.on(x + dx, y + dy)) for t, dx, dy in plan['slide']], glide_s=0.25)
    app.later('layer', action={'op': 'tool', 'tool': 'select'})
    app.wait(0.1)
