import sys, subprocess, os
import numpy as np
src, out, brisk, idle = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
x0 = float(sys.argv[5]) if len(sys.argv) > 5 else .3
L = open(f'clips/{src}/list.txt').read().split('\n')
F = [(a[6:-1], float(b.split()[1])) for a, b in zip(L, L[1:]) if a.startswith('file') and b.startswith('duration')]
W, H = 320, 180
raw = subprocess.run(['ffmpeg', '-v', 'error', '-start_number', '0', '-i', f'clips/{src}/%05d.jpg', '-vf', f'scale={W}:{H}:flags=area,format=yuv444p', '-f', 'rawvideo', '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, 3, H, W)[:, :, :, int(W * x0):].astype(np.int16)
at = np.cumsum([0] + [d for _, d in F]); mid = (at[:-1] + at[1:]) / 2
n = min(len(A), len(F)); step = max(1, int(.12 / (at[-1] / len(F))))
change = np.array([(np.abs(A[min(n - 1, i + step)] - A[max(0, i - step)]).max(0) > 14).sum() for i in range(n)])
busy = change > 130
wide = np.array([busy[(mid[:n] > t - .12) & (mid[:n] < t + .12)].any() for t in mid[:n]])
speed = np.where(wide, brisk, idle).astype(float)
soft = np.array([speed[(mid[:n] > t - .1) & (mid[:n] < t + .1)].mean() for t in mid[:n]])
os.makedirs(f'clips/{out}', exist_ok=True)
rows, total = ['ffconcat version 1.0'], 0
for i, (f, d) in enumerate(F):
    k = soft[min(i, n - 1)] if at[i] < at[-1] - 2 else 1
    total += d / k; rows += [f"file '../{src}/{f}'", f'duration {d / k:.5f}']
rows.append(f"file '../{src}/{F[-1][0]}'")
open(f'clips/{out}/list.txt', 'w').write('\n'.join(rows) + '\n')
print('from', round(at[-1], 1), 'to', round(total, 1), 'painting share', round(float((np.diff(at)[:n] * wide).sum() / at[-1]), 2))
