from art import ASSETS
from kits.bars import bars, dragged, trial
from kits.photo import lasso

TAB = 'effects'
CLIP = 'effects-moving-water'
CHIP = 'Moving water'
SHOWS = "Rings spread over a lake under one dark tree. Amplitude, then Wavelength is dragged on the filter's bar, the reflection breaks up and the tree stands still."
WINDOW = {'scale': 2.4, 'side': 200}
WINDOWS = {'es': {'scale': 2.3}, 'pt-BR': {'scale': 2.15}, 'id': {'scale': 2.2}, 'fr': {'scale': 2.25}, 'ru': {'scale': 2.3}, 'it': {'scale': 2.25}}
PLAN = {'speed': 1.0, 'wavelength': 60, 'centre': [47.7, 57.4], 'shore': 646, 'height': [[0, 0], [0.2, 0], [1.6, 0.62], [2.0, 0.5]], 'width': [[0, 0.23], [0.15, 0.23], [1.5, 0.52], [1.8, 0.42]]}


def film(app, plan):
    bars(app)
    app.open(ASSETS / 'effects/misty-island.jpg')
    app.show()
    app.fit(zoom=1.01)
    lake = app.layers()[0]['id']
    app.invoke('copy_selection_to_layer')
    lasso(app, ('New selection', [(-60, plan['shore']), (1980, plan['shore']), (1980, 1130), (-60, 1130)]))
    app.invoke('clear_selected')
    app.invoke('deselect')
    app.layer('select', id=lake, mask=False)
    app.layer('tool', tool='hand')
    trial(app, 'ripple', distance=0, wavelength=plan['wavelength'], speed=plan['speed'], center_x=plan['centre'][0], center_y=plan['centre'][1])
    app.wait(0.2)
    dragged(app, 'Amplitude', [0, 1], plan['height'], glide_s=0.3)
    app.wait(0.2)
    dragged(app, 'Wavelength', [0, 1], plan['width'], glide_s=0.3)
