from kits.bars import bars, chosen
from kits.comic import crop, tap
from kits.vector import figure, finger_edits, vector_desk, srgb

TAB = 'vector'
CLIP = 'vector-bezier-handles'
CHIP = 'Bézier handles'
SHOWS = 'A finger pulls one handle of a circle and both sides lean with it. Corner is tapped in the bar, and the round top snaps to a point that pulls up into a drop.'
WINDOW = {'scale': 2.6, 'side': 200, 'above': 20}
PLAN = {'view': [400, 282, 800], 'fill': '#2b6878', 'circle': [800, 450, 85], 'anchor': [800, 365], 
        'pull': [[0, 847, 365], [0.3, 858, 365], [1.0, 918, 358], [1.8, 914, 312], [2.0, 913, 311]],
        'bend': [[0, 800, 365], [0.1, 803, 354], [0.5, 815, 332], [1.3, 829, 306], [1.6, 827, 308], [1.8, 827, 308]]}


def film(app, plan):
    view = crop(*plan['view'])
    vector_desk(app).ready()
    bars(app, actions=True)
    app.show()
    app.fit()
    app.color(srgb(plan['fill']))
    x, y, radius = plan['circle']
    (cx, cy), (edge, _) = view([[x, y]])[0], view([[x + radius, y]])[0]
    figure(app, 'ellipse', [cx, cy], edge - cx)
    app.invoke('edit_points')
    tap(app, [cx, cy])
    tap(app, view([plan['anchor']])[0])
    app.run()
    finger_edits(app)
    drag = lambda stops: app.touch([(t, app.on(*view([[px, py]])[0])) for t, px, py in stops], glide_s=0.25)
    drag(plan['pull'])
    app.wait(0.4)
    chosen(app, 'Corner', 'Button', glide_s=0.35)
    app.wait(0.1)
    drag(plan['bend'])
