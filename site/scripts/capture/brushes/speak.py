import hashlib
import json
import os
import sqlite3
import sys
import zlib
from contextlib import closing
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'tools/tour-video'))
from words import Words  # noqa: E402

LOCALE = os.environ.get('DEMO_LOCALE', 'en')
DRAWING = 'Bands'


def renamed_drawing(storage, title):
    (storage / f'gallery/{DRAWING}.capy').rename(storage / f'gallery/{title}.capy')
    session = next((storage / 'state/sessions/packed').glob('*/head.1')).parent
    generation = next((session / 'generations').glob('*.json'))
    text = generation.read_text()
    for before, after in ((f'"file:///gallery/{DRAWING}.capy"', f'"file:///gallery/{quote(title)}.capy"'), (f'"{DRAWING}.capy"', f'"{title}.capy"'), (f'"{DRAWING}"', f'"{title}"')):
        assert before in text, f'the saved session has no {before}'
        text = text.replace(before, after)
    before = hashlib.sha256(generation.read_bytes()).hexdigest()
    generation.write_text(text)
    head = bytearray((session / 'head.1').read_bytes())
    at = head.index(before.encode())
    head[at:at + 64] = hashlib.sha256(generation.read_bytes()).hexdigest().encode()
    head[20:24] = zlib.crc32(head[24:], zlib.crc32(head[8:20])).to_bytes(4, 'little')
    (session / 'head.1').write_bytes(head)


def renamed_colors(storage, words):
    with closing(sqlite3.connect(storage / 'data/workspaces/workspaces.sqlite3')) as saved, saved:
        editing = json.loads(saved.execute('SELECT json FROM editing').fetchone()[0])
        library = editing['color_library']
        palette = next(palette for palette in library['palettes'] if palette['id'] == library['active'])
        for entry in (palette, *palette['swatches']):
            entry['name'] = words.called(entry['name'])
        saved.execute('UPDATE editing SET json = ?', (json.dumps(editing, ensure_ascii=False),))


def speak(storage, app):
    words = Words(app, LOCALE)
    if LOCALE != 'en':
        renamed_drawing(storage, words.called(DRAWING))
        renamed_colors(storage, words)
    return words
