from art import picture
from kits.bars import named, tapped
from kits.effects import cropped
from kits.photo import panels
from pens import trace

TAB = 'comic'
CLIP = 'comic-layer-mask'
CHIP = 'Layer mask'
SHOWS = "A painting under a halftone filter. Add mask is tapped in the Layers panel. Erasing on the filter's mask brings the shuttle back in full color, and brushing the other way puts the tone back where it spilled."
WINDOW = {'scale': 1.9, 'side': 200}
PLAN = {'at': (1206, 30), 'size': (470, 440), 'frame': [342, 0, 2520], 'dots': 11.4, 'contrast': 30, 'brush': 250, 'back_brush': 330, 'reveal': [
            [1.2, [[1016, 6], [968, 240], [992, 520], [962, 790], [1010, 1110]]],
            [1.1, [[1165, 1110], [1130, 760], [1168, 420], [1128, 160], [1150, 6]]],
            [1.0, [[880, 520], [640, 380], [380, 300], [250, 430], [470, 560], [740, 610]]]],
        'back': [[1.35, [[700, 690], [430, 590], [200, 440], [330, 270], [560, 300], [690, 430], [560, 500], [420, 440]]]], 'press': 0.9, 'gap': 0.12}


def film(app, plan):
    left, top, width = plan['frame']
    app.open(picture(cropped, file='shared/shuttle-launch.jpg', left=left, top=top, width=width))
    app.show(('properties', (900, 60), (640, 900)))
    app.effect('insert', effect='halftone')
    halftone = next(layer['id'] for layer in app.layers() if layer['editing'])
    for key, value in (('size', plan['dots']), ('contrast', plan['contrast'])):
        app.press('effect', action={'op': 'set', 'layer': halftone, 'key': key, 'value': {'kind': 'number', 'value': value}})
    app.layer('add_mask', id=halftone, replace=False)
    app.show()
    app.fit()
    for tool, size in (('brush', plan['back_brush']), ('eraser', plan['brush'])):
        app.invoke(tool)
        app.act('set_brush_size', value=size)
        app.pen(trace(plan['back'][0][1], seconds=0.4))
        app.run()
        app.invoke('undo')
    app.layer('delete_mask', id=halftone)
    named(app, 'Halftone', 'Shuttle')
    panels(app, ('layers', plan['at'], plan['size']))
    app.wait(0.1)
    tapped(app, 'Add mask', 'Button')
    app.later('invoke', command='eraser')
    app.wait(0.05)
    for seconds, path in plan['reveal']:
        app.pen(trace(path, seconds=seconds, force=plan['press'], thin=0.12, follow=0.4), gap=plan['gap'])
    app.later('invoke', command='brush')
    app.wait(0.2)
    for seconds, path in plan['back']:
        app.pen(trace(path, seconds=seconds, force=plan['press'], thin=0.12, follow=0.4), gap=plan['gap'])
