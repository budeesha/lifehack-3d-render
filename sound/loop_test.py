"""python sound/loop_test.py <loop> <test|video>: makes the sound, and in test mode also pictures and rule checks."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from loop_sound import clashes
loop, mode = sys.argv[1:3]; os.makedirs('build', exist_ok=True); bad = []; GL = os.environ.get('LOOP_GL', 'cpu')
def draw(times, out, size, extra=''):
    r = subprocess.run(['node', 'render/render.mjs', '--page', 'loop', '--gl', GL, '--size', size, '--query', f'loop={loop}{extra}', '--times', ','.join(times), '--out', out], capture_output=True, text=True)
    if r.returncode: sys.exit('The scene failed:\n' + r.stdout[-500:] + r.stderr[-3000:])
    return json.loads(r.stdout.split(' ms ', 1)[1].strip().splitlines()[0])
info = draw(['0'], 'build/first', '270x480', '&sub=1'); json.dump(info, open('build/info.json', 'w')); D = info['dur']; ev = info['events']
if not 8 <= D <= 10.5: bad.append('length %.2f s: it must be 8 to 10.5 seconds' % D)
if abs(D * 30 - round(D * 30)) > 1e-6: bad.append('the length must be a whole number of frames (1/30 s)')
if not 12 <= len(ev) <= 160: bad.append('%d notes: use 12 to 160' % len(ev))
if any(not 0 <= e[0] < D for e in ev): bad.append('a note is outside the loop')
if any(not 36 <= e[1] <= 96 for e in ev): bad.append('a note is too low or too high (36 to 96)')
if clashes(ev): bad.append('half tones clash: %s' % clashes(ev)[:5])
subprocess.run([sys.executable, 'sound/loop_sound.py', f'loops/{loop}.json', 'build/info.json', 'build/mix.wav'], check=True)
if mode == 'test':
    from PIL import Image, ImageChops, ImageStat
    even = ['%.3f' % (D * i / 12) for i in range(12)]; mid = D * .4; close = ['%.3f' % (mid + i * .1) for i in range(4)]
    draw(even + close, 'build/a', '540x960', '&sub=6'); draw([str(D), close[0]], 'build/b', '540x960', '&sub=6')
    gap = lambda a, b: max(ImageStat.Stat(ImageChops.difference(Image.open(a), Image.open(b))).mean)
    if gap(f'build/a-{even[0]}.jpg', f'build/b-{D}.jpg') > .4: bad.append('the picture at the end is not the picture at the start, so the loop would jump')
    if gap(f'build/a-{close[0]}.jpg', f'build/b-{close[0]}.jpg') > .4: bad.append('the same moment looks different the second time: everything must follow from t alone')
    sheet = Image.new('RGB', (4 * 405, 4 * 720))
    for i, t in enumerate(even + close): sheet.paste(Image.open(f'build/a-{t}.jpg').resize((405, 720)), (i % 4 * 405, i // 4 * 720))
    sheet.save('build/sheet.jpg', quality=88)
    draw([close[0]], 'build/full', '1080x1920'); os.replace(f'build/full-{close[0]}.jpg', 'build/full.jpg')
print('length %.2f s, %d notes' % (D, len(ev)))
if bad: sys.exit('FAULTS:\n- ' + '\n- '.join(bad))
print('Rules OK')
