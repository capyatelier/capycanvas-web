from art import picture
from kits.effects import add_filter, drag, shaded_ball, slider_panel

TAB = 'effects'
CLIP = 'effects-posterize'
CHIP = 'Posterize'
SHOWS = 'Levels is dragged down, and a smoothly shaded ball breaks into fewer and fewer flat bands of color, until it looks like a screen print.'
PLAN = {'panel': [1192, 24], 'limits': [2, 256], 'levels': [[0, 252], [0.45, 40], [0.8, 27], [1.2, 18], [1.7, 13], [2.2, 10.6], [2.8, 9], [3.3, 8], [3.9, 7], [4.5, 6], [5.1, 5]]}


def film(app, plan):
    app.open(picture(shaded_ball))
    app.fit()
    add_filter(app, 'posterize', levels=256)
    slider = slider_panel(app, 'Levels', plan['panel'])
    drag(app, slider, plan['limits'], plan['levels'], glide_s=0.15)
