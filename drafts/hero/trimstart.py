import re, sys
name, start, hold = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
pairs = re.findall(r"file '(.*?)'\nduration ([\d.]+)", open(f'clips/{name}/list.txt').read())
t, kept = 0, []
for file, span in pairs:
    if t >= start: kept.append([file, float(span)])
    t += float(span)
kept[0][1] = hold
lines = ['ffconcat version 1.0'] + [line for file, span in kept for line in (f"file '{file}'", f'duration {span:.5f}')]
open(f'clips/{name}/trim.txt', 'w').write('\n'.join(lines) + '\n')
print(name, len(kept), round(sum(s for _, s in kept), 2))
