import hashlib
import json
from pathlib import Path
import re
import struct


def pictures(path, platforms):
    path = Path(path).resolve()
    manifest = json.loads(path.read_text(encoding='utf-8'))
    if manifest.get('schema') != 2 or manifest.get('platform') not in platforms:
        raise ValueError(f"Expected a composed picture manifest for {' or '.join(sorted(platforms))}")
    if not re.fullmatch(r'[0-9a-f]{40}', str(manifest.get('appRevision'))):
        raise ValueError('The manifest must name the app commit the screens came from')
    groups = {}
    for picture in manifest['pictures']:
        relative = Path(picture['file'])
        file = (path.parent / relative).resolve()
        if relative.is_absolute() or not file.is_relative_to(path.parent) or file.is_symlink():
            raise ValueError('Pictures must stay inside the manifest directory')
        data = file.read_bytes()
        if data[:8] != b'\x89PNG\r\n\x1a\n' or len(data) < 33:
            raise ValueError(f'Expected a PNG: {relative}')
        width, height = struct.unpack('>II', data[16:24])
        if data[25] != 2:
            raise ValueError(f'Expected an opaque RGB picture: {relative}')
        if [width, height] != [picture['width'], picture['height']] or hashlib.sha256(data).hexdigest() != picture['sha256']:
            raise ValueError(f'Size or SHA-256 differs from the manifest: {relative}')
        group = groups.setdefault((picture['language'], picture['device']), [])
        group.append({**picture, 'platform': manifest['platform'], 'path': file})
    if not groups:
        raise ValueError('The manifest lists no pictures')
    result = []
    for key, group in sorted(groups.items()):
        group.sort(key=lambda picture: picture['position'])
        if [p['position'] for p in group] != list(range(1, len(group) + 1)) or len({p['scene'] for p in group}) != len(group):
            raise ValueError(f'{key[1]}/{key[0]}: positions must run from 1 with one picture per scene')
        result.extend({**picture, 'of': len(group)} for picture in group)
    return result
