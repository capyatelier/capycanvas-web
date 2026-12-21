import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

CORNERS = (np.s_[:12, :40], np.s_[:12, -40:], np.s_[-12:, :40], np.s_[-12:, -40:])


def lift_from_paper(painting, bare=CORNERS):
    rgb = np.asarray(Image.open(painting).convert('RGB')).astype(float) / 255
    paper = np.median(np.concatenate([rgb[corner].reshape(-1, 3) for corner in bare]), 0)
    change = rgb - paper
    alpha = np.where(change < 0, -change / paper, change / (1 - paper)).max(2).clip(0, 1)
    alpha = np.where(alpha < .012, 0, alpha)[..., None]
    paint = np.where(alpha > 0, (rgb - paper * (1 - alpha)) / np.maximum(alpha, 1e-4), 0).clip(0, 1)
    return Image.fromarray((np.dstack([paint, alpha]) * 255).round().astype('uint8'), 'RGBA')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('gpu_bench', type=Path)
    parser.add_argument('generator', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--form', choices=['tablet', 'phone'], action='append')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for form in args.form or ['tablet', 'phone']:
        with tempfile.TemporaryDirectory() as work:
            subprocess.run([sys.executable, args.generator.resolve(), form], cwd=work, check=True, stdout=subprocess.DEVNULL)
            scene = json.loads((Path(work) / f'{form}.json').read_text())
            scene['snapshots_s'] = [scene['until_s']]
            (Path(work) / 'scene.json').write_text(json.dumps(scene))
            subprocess.run([args.gpu_bench.resolve(), '--replay', 'scene.json', 'out'], cwd=work, check=True, stdout=subprocess.DEVNULL)
            painting = max((Path(work) / 'out').glob('*.png'))
            target = args.output / f'{args.generator.stem}-{form}.webp'
            lift_from_paper(painting).save(target, quality=95, alpha_quality=100, method=6)
            print(target)


if __name__ == '__main__':
    main()
