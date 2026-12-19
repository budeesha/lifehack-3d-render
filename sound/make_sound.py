"""Make a whole soundtrack: python3 sound/make_sound.py episodes/garlic.json
Writes build/mix.wav and public/hack/timing.js. The 3D scene follows the times in timing.js."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.environ.get('ASSETS', os.path.expanduser('~/.cache/lifehack-sound'))
WD = os.path.join(ROOT, 'build'); os.makedirs(WD, exist_ok=True)
EP = json.load(open(sys.argv[1], encoding='utf8'))
SR, FPS, INTRO = 44100, 30, 2.7   # INTRO matches HACK.INTRO in island.js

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
clips = {k: {w: speak(w, l['say']) for w in l['who']} for k, l in EP['lines'].items()}
L = {k: max(len(a) for a in c.values()) / SR for k, c in clips.items()}

# ---------- timeline: every action waits for the words ----------
T = {'hook': 0.25}
T['put'] = max(INTRO + 0.45, T['hook'] + L['hook'] + 0.25)
T['shake'] = max(T['put'] + L['put'] + 0.2, T['put'] + 1.9)
T['rattleStart'] = max(T['shake'] + 0.55 * L['shake'], T['put'] + 2.7)
T['rattleEnd'] = max(T['rattleStart'] + 2.2, T['shake'] + L['shake'] + 0.9)
T['open'] = T['rattleEnd'] + 0.1
T['peeled'] = T['open'] + 0.35
T['why'] = max(T['peeled'] + L['peeled'] + 0.45, T['open'] + 1.7)
DUR = np.ceil((T['why'] + L['why'] + 1.1) * FPS) / FPS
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
# flight: wind that swells as the camera dives
u = secs(INTRO + 0.4); swell = np.interp(u, [0, 0.4, 1.9, 2.5, INTRO + 0.4], [0.0, 0.35, 0.8, 1.0, 0]); noise = rng.standard_normal(len(u))
add(0, (band(noise, 180, 700) * (1 - swell * 0.4) + band(noise, 600, 2600) * swell * 0.6) * swell, 0.17)
# door: a small wooden creak and a chime
u = secs(0.6); f = 95 + 60 * np.sin(np.pi * u / 0.6) + 10 * np.sin(2 * np.pi * 9 * u); ph = np.cumsum(f) / SR % 1
add(1.5, band(np.exp(-ph * 14) - 0.07, 500, 2400) * np.sin(np.pi * u / 0.6) ** 0.7, 0.10)
for i, f in enumerate((1046.5, 1318.5, 1568.0)): add(2.25 + i * 0.09, bell(f), 0.055)
for k in range(8): add(T['put'] + 0.55 + k * 0.16, plop(420 + 45 * (k * 3 % 5)), 0.17)       # cloves drop in
add(T['rattleStart'] - 0.05, knock(760), 0.28); add(T['rattleStart'] - 0.02, bell(1240)[:SR // 4], 0.03)   # bowls meet
t = T['rattleStart'] + 0.12
while t < T['rattleEnd'] - 0.12: add(t, knock(rng.uniform(620, 1250)), rng.uniform(0.07, 0.19)); t += rng.uniform(0.022, 0.06)
add(T['open'] + 0.05, plop(760), 0.30)                                                          # bowls open
for k, m in enumerate((72, 74, 76, 79, 81, 84, 86, 88)): add(T['open'] + 0.85 + k * 0.07, tone(440 * 2 ** ((m - 69) / 12), 0.5, 9, ((1, 1), (4, 0.25))), 0.085)   # cloves line up
for i, f in enumerate((1568.0, 2093.0)): add(T['open'] + 1.45 + i * 0.1, bell(f), 0.06)
add(T['why'] - 0.1, plop(900), 0.10)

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

cues = {k: round(float(v), 3) for k, v in T.items()}; cues.update({k + 'End': round(T[k] + L[k], 3) for k in L})
out = {'dur': round(float(DUR), 4), 'cues': cues, 'mouth': {w: mouth(a) for w, a in per.items()}}
open(os.path.join(ROOT, 'public', 'hack', 'timing.js'), 'w').write('// Made by sound/make_sound.py. Do not edit.\nwindow.HACK_SOUND = ' + json.dumps(out) + ';\n')
def db(a): return round(20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9), 1)
on = talking > 0.2
print('TIMES', json.dumps(cues), 'dur', round(float(DUR), 3))
print('LEVELS while talking: voice', db(voice[on]), 'music', db((music.mean(1) * 0.36 * duck)[on]), 'effects', db(fx[on]), '| not talking: music', db((music.mean(1) * 0.36 * duck)[~on]), 'effects', db(fx[~on]))
