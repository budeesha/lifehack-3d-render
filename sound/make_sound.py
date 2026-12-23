"""Make a whole soundtrack: python3 sound/make_sound.py episodes/kitchen-1.json
Writes build/mix.wav and public/hack/timing.js. The 3D scene follows the times in timing.js."""
import datetime, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.environ.get('ASSETS', os.path.expanduser('~/.cache/lifehack-sound'))
WD = os.path.join(ROOT, 'build'); os.makedirs(WD, exist_ok=True)
EP = json.load(open(sys.argv[1], encoding='utf8'))
def load_hack(name):
    h = json.load(open(os.path.join(ROOT, 'public', 'hack', 'hacks', name + '.json'), encoding='utf8')); h['id'] = name
    assert os.path.exists(os.path.join(ROOT, 'public', 'hack', 'hacks', name + '.js')), f'{name}.js is missing'
    assert h['order'] in ('go_first', 'act_first'), f'{name}: order must be go_first or act_first'
    for k in ('tip', 'go', 'win', 'why'):
        for line in h[k]['caption']: assert len(line) <= 24, f'{name}: caption line too long (24 letters at most): {line}'
    return h
EP['hacks'] = [load_hack(n) for n in EP['hacks']]
SR, FPS, INTRO = 44100, 30, 2.7   # length of the island opening

# ---------- voices ----------
kokoro = Kokoro(os.path.join(ASSETS, 'kokoro-v1.0.onnx'), os.path.join(ASSETS, 'voices-v1.0.bin'))
def speak(who, text):
    v = EP['voices'][who]; pitch = v.get('pitch', 1.0)
    # Speak slower, then play back faster: a brighter voice at the same pace
    a, sr = kokoro.create(text, voice=v['voice'], speed=v.get('speed', 1.0) / pitch, lang='en-us')
    a = resample_poly(np.asarray(a, float), SR // 100, round(sr * pitch) // 100)
    loud = np.where(np.abs(a) > 0.02 * np.abs(a).max())[0]
    a = a[max(0, loud[0] - 900): loud[-1] + 3000]
    return a / np.sqrt(np.mean(a[np.abs(a) > 0.05 * np.abs(a).max()] ** 2)) * 0.16
LINES = {'hook': EP['hook'], 'ask': EP['outro']['ask'], 'follow': EP['outro']['follow']}
for i, h in enumerate(EP['hacks']):
    for k in ('tip', 'go', 'win', 'why'): LINES[f'{k}{i}'] = h[k]
clips = {k: {w: speak(w, l['say']) for w in l['who']} for k, l in LINES.items()}
L = {k: max(len(a) for a in c.values()) / SR for k, c in clips.items()}

# ---------- timeline: every action waits for the words ----------
# Every dated episode gets the next opening in turn. "open" in the episode file overrides it.
LOOKS = ['magic', 'island-top', 'gift', 'island-low', 'sky', 'island-side', 'island-orbit']
def next_look(name):
    m = re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)(-b|-c)?', name)
    if not m: return 'island'
    days = (datetime.date(*map(int, m.groups()[:3])) - datetime.date(2026, 12, 24)).days
    return LOOKS[(2 * days + (m[4] == '-b')) % len(LOOKS)]   # -c is the noon video, -b the evening one
OPEN = EP.get('open') or next_look(os.path.splitext(os.path.basename(sys.argv[1]))[0])
assert OPEN in LOOKS + ['island', 'table'], f'unknown opening: {OPEN}'
ISLAND = OPEN.startswith('island'); REVEAL = 1.15 if OPEN == 'gift' else 1.0   # when the first trick's result shows
if OPEN != 'island': INTRO = float(np.clip(0.1 + L['hook'] + 0.3, 2.1, 2.5 if ISLAND else 3.4))
T, hacks, at = {'hook': 0.25 if OPEN == 'island' else 0.1}, [], INTRO
for i, h in enumerate(EP['hacks']):
    c = {'start': at}; n = {k: L[f'{k}{i}'] for k in ('tip', 'go', 'win', 'why')}
    c['tip'] = max(at + 0.45, T['hook'] + L['hook'] + 0.25) if i == 0 else at + 0.4
    if h['order'] == 'go_first':     # somebody says it, then it happens
        c['go'] = max(c['tip'] + n['tip'] + 0.15, c['tip'] + h['setup'])
        c['act0'] = max(c['go'] + 0.55 * n['go'], c['tip'] + h['lead'])
    else:                            # it happens, then somebody reacts
        c['act0'] = max(c['tip'] + h['lead'], c['tip'] + 0.7 * n['tip'])
        c['go'] = max(c['tip'] + n['tip'] + 0.15, c['act0'] + 0.4)
    c['act1'] = max(c['act0'] + h['act'], c['go'] + n['go'] + 0.25)
    c['open'] = c['act1'] + 0.1; c['win'] = c['open'] + 0.3
    c['why'] = max(c['win'] + n['win'] + 0.25, c['open'] + 1.35)
    at = c['end'] = c['why'] + n['why'] + 0.5
    for k in n: c[k + 'End'] = c[k] + n[k]; T[f'{k}{i}'] = c[k]
    hacks.append({'id': h['id'], **c})
OUT = {'start': at, 'ask': at + 0.4}; OUT['follow'] = OUT['ask'] + L['ask'] + 0.25
T['ask'], T['follow'] = OUT['ask'], OUT['follow']
DUR = np.ceil((T['follow'] + L['follow'] + 1.3) * FPS) / FPS
N = round(DUR * SR); time = np.arange(N) / SR

voice, per = np.zeros(N), {w: np.zeros(N) for w in EP['voices']}
for k, c in clips.items():
    for w, a in c.items():
        j = round(T[k] * SR); per[w][j:j + len(a)] += a; voice[j:j + len(a)] += a * (0.75 if len(c) > 1 else 1)

def mouth(a):
    """How open the mouth is in each video frame, 0 to 1."""
    n = int(round(DUR * FPS)); r = np.array([np.sqrt(np.mean(a[int(i * SR / FPS): int((i + 1) * SR / FPS) + 1] ** 2)) for i in range(n)])
    r = np.clip(r / (np.percentile(r[r > 0.01], 85) + 1e-9), 0, 1) ** 0.8; out = np.zeros(n); y = 0
    for i, x in enumerate(r): y = x if x > y else max(x, y * 0.55); out[i] = y
    return [round(float(x), 2) for x in out]

# ---------- sound effects ----------
fx = np.zeros(N); rng = np.random.default_rng(5)
def add(at, a, vol):
    j = round(at * SR)
    if 0 <= j < N: a = a[:N - j]; fx[j:j + len(a)] += vol * a
def band(a, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), a)
def secs(d): return np.arange(int(d * SR)) / SR
def tone(f, d, decay, parts=((1, 1),)): u = secs(d); return sum(v * np.sin(2 * np.pi * f * m * u) * np.exp(-u * decay * (0.6 + 0.4 * m)) for m, v in parts) * np.minimum(1, u / 0.003)
def plop(f): u = secs(0.16); return np.sin(2 * np.pi * np.cumsum(f * (0.7 + 0.9 * u / 0.16)) / SR) * np.exp(-u * 26) * np.minimum(1, u / 0.002)
def bell(f): return tone(f, 1.6, 3.2, ((1, 1), (2.76, 0.35), (5.4, 0.12)))
def knock(f): u = secs(0.07); return (0.7 * np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.41 * u) + 0.35 * band(rng.standard_normal(len(u)), 1500, 6000)) * np.exp(-u * 70)
if ISLAND:
  k = INTRO / 2.7
  # flight: wind that swells as the camera dives
  u = secs(INTRO + 0.4); swell = np.interp(u, [0, 0.4 * k, 1.9 * k, 2.5 * k, INTRO + 0.4], [0.0, 0.35, 0.8, 1.0, 0]); noise = rng.standard_normal(len(u))
  add(0, (band(noise, 180, 700) * (1 - swell * 0.4) + band(noise, 600, 2600) * swell * 0.6) * swell, 0.17)
  # door: a small wooden creak and a chime
  u = secs(0.6); f = 95 + 60 * np.sin(np.pi * u / 0.6) + 10 * np.sin(2 * np.pi * 9 * u); ph = np.cumsum(f) / SR % 1
  add(1.5 * k, band(np.exp(-ph * 14) - 0.07, 500, 2400) * np.sin(np.pi * u / 0.6) ** 0.7, 0.10)
  for i, f in enumerate((1046.5, 1318.5, 1568.0)): add(2.25 * k + i * 0.09, bell(f), 0.055)
def note(m, d=0.5): return tone(440 * 2 ** ((m - 69) / 12), d, 9, ((1, 1), (4, 0.25)))
def hiss(d, lo, hi): u = secs(d); return band(rng.standard_normal(len(u)), lo, hi) * np.sin(np.pi * u / d)
def squeak(f, d): u = secs(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * u / d + 0.02 * np.sin(2 * np.pi * 31 * u))) / SR) * np.sin(np.pi * u / d)
if not ISLAND:   # the trick speeds by, the result pops, the hosts jump up
    if OPEN == 'magic':   # star dust: tiny bells climbing up
        for i, m in enumerate((84, 88, 91, 96, 95, 98, 100, 103)): add(0.04 + i * 0.115, note(m, 0.9), 0.045 + i * 0.004)
        add(0.25, hiss(0.95, 2500, 9000), 0.07); add(REVEAL, bell(1046.5), 0.10); add(REVEAL + 0.03, bell(1568.0), 0.07)
    elif OPEN == 'gift':   # the box rattles, the lid flies off
        for i in range(5): add(0.06 + i * 0.075, knock(190 + 25 * (i % 2)), 0.16)
        add(0.43, plop(330), 0.34); add(0.45, hiss(0.7, 900, 6000), 0.12)
        for i, m in enumerate((79, 83, 86, 91)): add(0.5 + i * 0.08, note(m, 0.7), 0.06)
    elif OPEN == 'sky':   # soft harp
        for i, m in enumerate((72, 76, 79, 83, 84, 88, 91)): add(0.03 + i * 0.13, note(m, 1.2), 0.07)
        add(0, hiss(1.3, 300, 1500), 0.08)
    else: add(0, hiss(0.9, 500, 3500), 0.12)
    add(REVEAL - 0.06, plop(520), 0.24); add(REVEAL + 0.05, plop(700), 0.2)
    for k, m in enumerate((72, 76, 79, 84)): add(REVEAL + 0.02 + k * 0.07, note(m, 0.8), 0.09)
    add(INTRO - 0.42, hiss(0.8, 400, 3000), 0.14)
SOUNDS = {'plop': lambda f, d: plop(f), 'knock': lambda f, d: knock(f), 'bell': lambda f, d: bell(f), 'note': lambda f, d: note(f, d or 0.5),
          'hiss': lambda f, d: hiss(d or 0.5, f, min(f * 4, 12000)), 'squeak': lambda f, d: squeak(f, d or 0.2)}
def play(fx_list, c):
    """Each effect: sound, at [moment, seconds], vol, f (list, used in turn), and optionally count or until, every, d (length)."""
    for e in fx_list:
        t = c[e['at'][0]] + e['at'][1]; stop = c[e['until'][0]] + e['until'][1] if 'until' in e else None; k = 0
        while k < 400 and (t < stop if stop is not None else k < e.get('count', 1)):
            loose = stop is not None
            add(t, SOUNDS[e['sound']](e['f'][k % len(e['f'])] * (rng.uniform(0.93, 1.07) if loose else 1), e.get('d')), e['vol'] * (rng.uniform(0.6, 1.3) if loose else 1))
            t += max(0.02, e.get('every', 0.1)) * (rng.uniform(0.6, 1.4) if loose else 1); k += 1
for i, c in enumerate(hacks):
    if i: add(c['start'] - 0.42, hiss(0.8, 400, 3000), 0.14)
    play(EP['hacks'][i].get('sfx', []), c)
    b = EP['hacks'][i].get('beats', [])
    for k in range(len(b)): add(c['act0'] + 0.55 + k * (c['act1'] - c['act0'] - 0.55) / len(b), note(79 + 2 * k), 0.10)
    add(c['open'] + 0.05, plop(760), 0.28)
    for k, f in enumerate((1568.0, 2093.0)): add(c['win'] + 0.5 + k * 0.1, bell(f), 0.05)
    add(c['why'] - 0.1, plop(900), 0.10)
add(OUT['start'] - 0.42, hiss(0.8, 400, 3000), 0.14); add(OUT['follow'], plop(900), 0.14)
for k, m in enumerate((72, 76, 79, 84)): add(OUT['follow'] + L['follow'] + 0.1 + k * 0.09, note(m, 0.9), 0.10)

# ---------- music and final mix ----------
json.dump({'dur': DUR}, open(os.path.join(WD, 'plan_total.json'), 'w')); json.dump(EP, open(os.path.join(WD, 'content.json'), 'w'))
subprocess.run([sys.executable, os.path.join(ROOT, 'sound', 'music.py')], check=True, env={**os.environ, 'WORKDIR': WD, 'ASSETS': ASSETS})
music = sf.read(os.path.join(WD, 'bgm.wav'))[0][:N]; music = np.pad(music, ((0, N - len(music)), (0, 0))); music *= 0.16 / np.sqrt(np.mean(music ** 2))
talking = np.convolve((np.abs(voice) > 0.015).astype(float), np.ones(SR // 5) / (SR // 5), 'same')
duck = 1 - 0.55 * np.clip(talking * 2.5, 0, 1)
mix = voice[:, None] + fx[:, None] * (1 - 0.25 * np.clip(talking * 2.5, 0, 1))[:, None] + music * 0.36 * duck[:, None]
mix *= np.minimum(1, (DUR - time) / 0.35)[:, None]
sf.write(os.path.join(WD, 'raw.wav'), mix / max(1, np.abs(mix).max() * 1.02), SR, subtype='FLOAT')
sf.write(os.path.join(WD, 'voice.wav'), voice / np.abs(voice).max() * 0.9, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(WD, 'raw.wav'), '-af', f'loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:{DUR}', '-ar', str(SR * 160 // 147), os.path.join(WD, 'mix.wav')], check=True)

r3 = lambda d: {k: (round(float(v), 3) if not isinstance(v, str) else v) for k, v in d.items()}
out = {'dur': round(float(DUR), 4), 'open': OPEN, 'intro': round(INTRO, 3), 'reveal': REVEAL, 'title': EP['title'], 'look': EP.get('look', {}), 'outroStart': round(float(OUT['start']), 3),
       'hacks': [{**r3(c), 'name': h['name'], 'color': h['color'], 'beats': h.get('beats', [])} for c, h in zip(hacks, EP['hacks'])],
       'lines': {k: {'who': l['who'], 'at': round(float(T[k]), 3), 'end': round(float(T[k] + L[k]), 3), 'caption': l.get('caption')} for k, l in LINES.items()},
       'mouth': {w: mouth(a) for w, a in per.items()}}
open(os.path.join(ROOT, 'public', 'hack', 'timing.js'), 'w').write('// Made by sound/make_sound.py. Do not edit.\nwindow.HACK_SOUND = ' + json.dumps(out) + ';\n')
def db(a): return round(20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9), 1)
on = talking > 0.2
print('OPENING', OPEN); print('TIMES', [(c['id'], round(float(c['start']), 1)) for c in hacks], 'outro', round(float(OUT['start']), 1), 'dur', round(float(DUR), 3))
print('LEVELS while talking: voice', db(voice[on]), 'music', db((music.mean(1) * 0.36 * duck)[on]), 'effects', db(fx[on]), '| not talking: music', db((music.mean(1) * 0.36 * duck)[~on]), 'effects', db(fx[~on]))
