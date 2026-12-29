from film import Refused
from kits.comic import srgb
from kits.photo import middle


def bars(app, actions=False, tools=False):
    layout = app.state()['layout']
    layout['settings_presentation'] = 'fixed_bar'
    app.act('restore_workspace', workspace={'version': 2, 'layout': layout, 'zen_mode': False})
    for command, wanted in (('show_canvas_action_bar', actions), ('show_tool_settings_bar', tools)):
        if wanted:
            app.invoke(command)
    app.act('customize', action={'type': 'set_settings_bar_position', 'position': 'top_center'})


def on_bar(app, key, shown, hidden=()):
    entries = [{'id': name, 'visible': name in shown} for name in (*shown, *hidden)]
    app.act('customize', action={'type': 'set_bar_settings', 'key': key, 'entries': entries})


def setting(layer, key, value, kind='number'):
    return {'type': 'effect', 'action': {'op': 'set', 'layer': layer, 'key': key, 'value': {'kind': kind, 'value': value}}}


def trial(app, effect, **values):
    app.effect('try_filter', effect=effect)
    newest = max(row['id'] for row in app.layers())
    nearby, layer = range(newest + 1, newest + 40), None
    for key, value in values.items():
        for candidate in [layer] if layer else nearby:
            try:
                app.press(**setting(candidate, key, value))
                layer = candidate
                break
            except Refused:
                continue
        assert layer, f'{effect} has no setting called {key}'
    return layer


def press(app, label, role=None):
    tapped(app, label, role)
    app.run()
    app.dots.clear()


def tile(app, label):
    starts = tuple(app.words.shown(label))
    return next(n['rect'] for n in app.controls() if n['label'].startswith(starts) and n['role'] == 'Button')


def tapped(app, label, role=None, **finger):
    app.tap(middle(app.find(label, role)), **finger)


def dragged(app, label, limits, stops, **finger):
    x, y, w, h = app.find(label, 'Slider')
    low, high = limits
    app.touch([(t, [x + w * (value - low) / (high - low), y + h / 2]) for t, value in stops], **finger)


def chosen(app, label, role=None, **finger):
    app.film()
    tapped(app, label, role, **finger)


def poked(app, at, glide_s=0.1):
    app.touch([(0.0, app.on(*at)), (0.04, app.on(*at))], glide_s=glide_s, lift_s=0.03)


def typed(app, text, step=0.1):
    for letter in text:
        app.cue(app.t, key={'keysym': ord(letter), 'text': letter, 'modifiers': []})
        app.wait(step)


def searched(app, text, command, seconds=0.4):
    app.later('invoke', command='search_commands')
    app.wait(0.35)
    asked = app.words.typed(text)
    typed(app, asked, seconds / len(asked))
    app.wait(0.2)
    chosen(app, command, 'Button')


def tool_drawer(app, tool, choice, at=(245, 60)):
    app.show(('toolbar', at))
    app.tap(middle(tile(app, tool)))
    app.wait(0.25)
    chosen(app, choice, glide_s=0.3)
    app.later('customize', action={'type': 'set_panel_visible', 'panel': 'toolbar', 'visible': False})


def named(app, *names):
    for layer, name in zip(app.layers(), names):
        app.layer('rename', id=layer['id'], name=app.words.called(name))


def palette(app, name, colours):
    swatches = [[app.words.called(label), {'space': 'Srgb', 'rgba': [*srgb(code), 1.0]}] for label, code in colours.items()]
    app.act('color', action={'op': 'library', 'action': {'op': 'import', 'name': app.words.called(name), 'swatches': swatches}})
