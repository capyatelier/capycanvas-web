from kits.comic import crop, tap
from kits.vector import figure, finger_edits, vector_desk, srgb

TAB = 'vector'
CLIP = 'vector-bezier-handles'
CHIP = 'Bézier handles'
SHOWS = 'A finger pulls one handle of a circle out, up and round, and that side swells and leans after it.'
WINDOW = {'scale': 3, 'side': 200, 'above': 60}
PLAN = {'view': [505, 246, 610], 'fill': '#2b6878', 'circle': [800, 450, 110], 'anchor': [800, 340], 'handle': [861, 340],
        'pull': [[0, 861, 340], [0.35, 888, 341], [1.1, 952, 338], [2.0, 936, 268], [2.6, 905, 262], [3.6, 958, 322], [4.6, 918, 284], [4.9, 915, 285]]}


def film(app, plan):
    view = crop(*plan['view'])
    vector_desk(app).ready()
    app.color(srgb(plan['fill']))
    x, y, radius = plan['circle']
    (cx, cy), (edge, _) = view([[x, y]])[0], view([[x + radius, y]])[0]
    figure(app, 'ellipse', [cx, cy], edge - cx)
    app.invoke('edit_points')
    tap(app, [cx, cy])
    tap(app, view([plan['anchor']])[0])
    app.run()
    finger_edits(app)
    app.touch([(t, app.on(*view([[px, py]])[0])) for t, px, py in plan['pull']], glide_s=0.25)
