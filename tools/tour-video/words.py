import json
import re
import sys
from functools import cache
from itertools import product
from pathlib import Path

KIT = Path(__file__).resolve().parent
NAMES = json.loads((KIT / 'names.json').read_text())
APP_FOLDER = {'zh': 'zh-Hans'}
FIRST_NAMES = {'Paper': 'documents-paper', 'Background': 'color-features-export-background', 'Background color': 'commands-background-color', 'Current ink': 'documents-current-ink'}
PLACE = re.compile(r'\{\s*(\$?[\w-]+|"[^"]*")\s*\}')
CHOICE = re.compile(r'\{\s*\$\w+\s*->(.*?)\n\s*\}', re.S)
VARIANT = re.compile(r'^\s*\*?\[[^\]]+\]\s*(.*(?:\n(?!\s*\*?\[).*)*)', re.M)


def catalog(folder):
    found, key = {}, None
    for file in sorted(Path(folder).glob('*.ftl')):
        for line in file.read_text().splitlines():
            start = re.match(r'(-?[a-zA-Z][\w-]*) *= ?(.*)$', line)
            if start:
                key = start.group(1)
                found[key] = start.group(2)
            elif key and line[:1].isspace():
                found[key] += '\n' + line.strip() if not line.strip().startswith('}') else '\n }' + line.strip()[1:]
            elif line.strip():
                key = None
    return {key: spelled(text) for key, text in found.items()}


def spelled(text):
    choice = CHOICE.search(text)
    if not choice:
        return [text.strip()]
    return [text[:choice.start()].strip('\n') + option.strip() + text[choice.end():] for option in VARIANT.findall(choice.group(1))]


def folders(app):
    table = (Path(app) / 'crates/layer-ui/src/localization_languages.rs').read_text()
    return re.findall(r'\("\w+", "([\w-]+)", "[^"]*", "\w+"\)', table)


def languages(app):
    site = {folder: locale for locale, folder in APP_FOLDER.items()}
    return [site.get(folder, folder) for folder in folders(app) if folder != 'en']


class Words:
    def __init__(self, app, locale='en'):
        folder = APP_FOLDER.get(locale, locale)
        self.locale, self.choice = locale, folders(app).index(folder) + 1
        self.shown = cache(self.shown)
        if locale == 'en':
            return
        self.english, self.local = (catalog(Path(app) / 'assets/locales' / name) for name in ('en', folder))
        self.exact, self.patterns = {}, []
        for key, texts in self.english.items():
            for text in texts:
                parts = PLACE.split(self.filled(text, self.english))
                if len(parts) == 1:
                    self.exact.setdefault(parts[0], []).append(key)
                elif ''.join(parts[::2]).strip():
                    groups = ''.join(re.escape(part) if i % 2 == 0 else '(.+?)' for i, part in enumerate(parts))
                    self.patterns.append((re.compile(groups + r'\Z', re.S), parts[1::2], key))

    def filled(self, text, messages, depth=4):
        def value(place):
            name = place.group(1)
            return name[1:-1] if name.startswith('"') else messages[name][0] if name in messages else place.group(0)

        for _ in range(depth):
            text = PLACE.sub(value, text)
        return text

    def called(self, name):
        if self.locale == 'en' or name not in NAMES:
            return name
        return NAMES[name][self.locale]

    def first_name(self, layer):
        if self.locale == 'en':
            return layer
        if numbered := re.fullmatch(r'Layer (\d+)', layer):
            return self.local['documents-layer-name'][0].replace('{ $number }', numbered.group(1))
        return self.local[FIRST_NAMES[layer]][0] if layer in FIRST_NAMES else layer

    def typed(self, text):
        return NAMES[f'search: {text}'][self.locale] if self.locale != 'en' else text

    def shown(self, label, depth=2):
        if self.locale == 'en':
            return frozenset([label])
        found = {self.filled(text, self.local) for key in self.exact.get(label, ()) for text in self.local[key]}
        if label in NAMES:
            found.add(self.called(label))
        if found:
            return frozenset(found)
        found.add(label)
        for pattern, places, key in self.patterns if depth else ():
            match = pattern.match(label)
            if not match:
                continue
            values = [sorted(self.shown(value, depth - 1)) for value in match.groups()]
            for text in self.local[key]:
                parts = PLACE.split(self.filled(text, self.local))
                for chosen in product(*values):
                    given = dict(zip(places, chosen))
                    found.add(''.join(given.get(part, part) if i % 2 else part for i, part in enumerate(parts)))
        return frozenset(found)

    def begins(self, label, start):
        if self.locale == 'en':
            return label.startswith(start)
        return label in self.openings(start)

    @cache
    def openings(self, start):
        return {text for english in self.exact if english.startswith(start) for text in self.shown(english)}


def table(app, locale):
    words = Words(app, locale)
    local = lambda key: [words.filled(text, words.local) for text in words.local[key]]
    return {'exact': {text: [option for key in sorted(keys, key=lambda key: not key.startswith('workspace-builtin')) for option in local(key)] for text, keys in words.exact.items()},
            'patterns': [[pattern.pattern.removesuffix(r'\Z'), places, local(key)] for pattern, places, key in words.patterns],
            'names': {name: options[locale] for name, options in NAMES.items()}}


if __name__ == '__main__':
    print(json.dumps(table(*sys.argv[1:]), ensure_ascii=False))
