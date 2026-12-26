from kits.comic import PAPER, Desk, exact_fill, line_art, recolor

TAB = 'comic'
CLIP = 'comic-auto-flatting'
CHIP = 'Auto-flatting'
SHOWS = 'One command fills every closed area on a layer of its own, a few taps pick the palette, then the line art fades away and the colors meet with no white between them.'
PLAN = {'ink': 20.5, 'hatch_ink': 0.42, 'command_s': 0.9, 'look_s': 0.6, 'step': 0.15, 'reload': 0.09, 'fade_s': 0.7}


def film(app, plan):
    desk = Desk(app, paper=PAPER)
    ink = next(layer['id'] for layer in app.layers() if layer['editing'])
    line_art(app, desk, plan['ink'], plan['hatch_ink'])
    desk.ready()
    exact_fill(app)
    app.layer('tool', tool='paint')
    app.wait(plan['command_s'])
    app.later('invoke', command='flat_all_areas')
    app.wait(plan['look_s'])
    app.film(hold=True)
    exact_fill(app)
    recolor(app, step=plan['step'], reload=plan['reload'])
    app.wait(0.25)
    app.later('layer', action={'op': 'select', 'id': ink, 'mask': False})
    app.sweep(lambda v: {'type': 'set_layer_opacity', 'id': None, 'opacity': v}, [(0, 1), (plan['fade_s'], 0)])
