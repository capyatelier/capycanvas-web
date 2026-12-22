import hashlib
import importlib
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest
import zlib

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'site/scripts/store'))
pictures = importlib.import_module('pictures').pictures


def png(width, height, color_type=2):
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    channels = 3 if color_type == 2 else 4
    rows = b''.join(b'\x00' + b'\x80' * width * channels for _ in range(height))
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, color_type, 0, 0, 0)) +
            chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b''))


class Pictures(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)

    def manifest(self, entries, **fields):
        listed = []
        for position, scene, data in entries:
            file = f'mac-{position}-{scene}.png'
            (self.root / file).write_bytes(data)
            width, height = struct.unpack('>II', data[16:24])
            listed.append({'form': 'desktop', 'device': 'mac', 'position': position, 'scene': scene, 'language': 'en',
                           'caption': scene.title(), 'file': file, 'width': width, 'height': height,
                           'sha256': hashlib.sha256(data).hexdigest()})
        path = self.root / 'mac.json'
        path.write_text(json.dumps({'schema': 2, 'platform': 'mac', 'appRevision': 'a' * 40, 'pictures': listed, **fields}))
        return path

    def test_complete_sets_load_in_order_with_their_size(self):
        path = self.manifest([(2, 'watercolor', png(8, 5)), (1, 'paint', png(8, 5))])
        loaded = pictures(path, {'mac'})
        self.assertEqual([p['scene'] for p in loaded], ['paint', 'watercolor'])
        self.assertEqual({p['of'] for p in loaded}, {2})
        self.assertEqual(loaded[0]['path'], (self.root / 'mac-1-paint.png').resolve())

    def test_other_platforms_old_manifests_and_missing_provenance_are_refused(self):
        path = self.manifest([(1, 'paint', png(8, 5))])
        with self.assertRaisesRegex(ValueError, 'for ios'):
            pictures(path, {'ios'})
        with self.assertRaisesRegex(ValueError, 'composed picture manifest'):
            pictures(self.manifest([(1, 'paint', png(8, 5))], schema=1), {'mac'})
        with self.assertRaisesRegex(ValueError, 'app commit'):
            pictures(self.manifest([(1, 'paint', png(8, 5))], appRevision='main'), {'mac'})

    def test_gaps_repeats_alpha_and_changed_files_are_refused(self):
        with self.assertRaisesRegex(ValueError, 'positions must run from 1'):
            pictures(self.manifest([(1, 'paint', png(8, 5)), (3, 'gallery', png(8, 5))]), {'mac'})
        with self.assertRaisesRegex(ValueError, 'one picture per scene'):
            pictures(self.manifest([(1, 'paint', png(8, 5)), (2, 'paint', png(8, 5))]), {'mac'})
        with self.assertRaisesRegex(ValueError, 'opaque RGB'):
            pictures(self.manifest([(1, 'paint', png(8, 5, color_type=6))]), {'mac'})
        path = self.manifest([(1, 'paint', png(8, 5))])
        (self.root / 'mac-1-paint.png').write_bytes(png(8, 6))
        with self.assertRaisesRegex(ValueError, 'differs from the manifest'):
            pictures(path, {'mac'})

    def test_files_outside_the_manifest_folder_are_refused(self):
        path = self.manifest([(1, 'paint', png(8, 5))])
        manifest = json.loads(path.read_text())
        manifest['pictures'][0]['file'] = '../elsewhere.png'
        path.write_text(json.dumps(manifest))
        with self.assertRaisesRegex(ValueError, 'inside the manifest directory'):
            pictures(path, {'mac'})


if __name__ == '__main__':
    unittest.main()
