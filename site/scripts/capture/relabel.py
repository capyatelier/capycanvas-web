import json
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools/tour-video'))
from words import Words  # noqa: E402

app, locale, drawing, renamed = sys.argv[1:]
words = Words(app, locale)


def relabel(part):
    if isinstance(part, dict):
        return {key: words.first_name(value) if key == 'name' and isinstance(value, str) else relabel(value) for key, value in part.items()}
    return [relabel(value) for value in part] if isinstance(part, list) else part


Path(renamed).parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(drawing) as before, zipfile.ZipFile(renamed, 'w') as after:
    for entry in before.infolist():
        data = before.read(entry)
        if entry.filename == 'manifest.json':
            data = json.dumps(relabel(json.loads(data)), ensure_ascii=False, separators=(',', ':')).encode()
        after.writestr(entry, data)
