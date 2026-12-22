import json
import sys

import gi

gi.require_version('Atspi', '2.0')
from gi.repository import Atspi

State = Atspi.StateType
ON = (State.CHECKED, State.SELECTED, State.PRESSED)


def application(pid):
    desktop = Atspi.get_desktop(0)
    for index in range(desktop.get_child_count()):
        app = desktop.get_child_at_index(index)
        if app is not None and app.get_process_id() == pid:
            return app
    return None


def extents(node):
    try:
        return node.get_extents(Atspi.CoordType.WINDOW)
    except gi.repository.GLib.Error:
        return None


def walk(node, rows):
    try:
        states = node.get_state_set()
        name = node.get_name() or node.get_description() or ''
        role = node.get_role_name()
        count = node.get_child_count()
    except gi.repository.GLib.Error:
        return
    box = extents(node)
    if name and box and box.width > 0 and box.height > 0:
        rows.append({
            'label': name, 'type': role, 'x': box.x, 'y': box.y, 'w': box.width, 'h': box.height,
            'on': any(states.contains(state) for state in ON),
            'showing': states.contains(State.SHOWING),
        })
    for index in range(count):
        try:
            child = node.get_child_at_index(index)
        except gi.repository.GLib.Error:
            continue
        if child is not None:
            walk(child, rows)


for line in sys.stdin:
    request = json.loads(line)
    app = application(request['pid'])
    rows = []
    if app is not None:
        walk(app, rows)
    print(json.dumps({'found': app is not None, 'rows': rows}), flush=True)
