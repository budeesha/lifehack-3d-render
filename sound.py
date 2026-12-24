"""Voice, sound effects and soft music. Writes timing.json (the picture follows it) and mix.wav.  python sound.py <folder with the Kokoro files>"""
import sys, os, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from kokoro_onnx import Kokoro
SR = 44100; A = sys.argv[1]; rng = np.random.default_rng(4)
SAY = {'hook': "This is what happens inside a lock when you turn the key.",
       'pins': "Five pairs of pins sit on springs. They stick into the core, so it can't turn.",
       'bad': "The wrong key pushes them to the wrong places. Still blocked.",
       'good': "The right key lines up every gap on one straight edge.",
       'turn': "Now the core is free to turn.",
       'pop': "Two steel balls slide in, and the lock pops open!"}
SHOW = {'hook': ["What happens", "INSIDE a lock?"], 'pins': ["5 pairs of pins", "They block the core"], 'bad': ["Wrong key", "Still blocked!"],
        'good': ["Right key", "Every gap lines up"], 'turn': ["Now it can turn"], 'pop': ["2 balls slide in", "POP! It's open"]}
k = Kokoro(os.path.join(A, 'kokoro-v1.0.onnx'), os.path.join(A, 'voices-v1.0.bin')); V = {}
for n, s in SAY.items():
    x, sr = k.create(s, voice='am_michael', speed=1.08, lang='en-us'); x = resample_poly(np.asarray(x, float), SR // 100, sr // 100)
    loud = np.where(np.abs(x) > .02 * np.abs(x).max())[0]; x = x[max(0, loud[0] - 500):loud[-1] + 2500]
    V[n] = x / np.sqrt(np.mean(x[np.abs(x) > .05 * np.abs(x).max()] ** 2)) * .17
L = {n: len(v) / SR for n, v in V.items()}
at = {'hook': .15}; at['pins'] = max(3.1, at['hook'] + L['hook'] + .35)
T = {'slice': 1.5}
at['bad'] = at['pins'] + L['pins'] + .45; T['bad_in'] = at['bad'] - .5; T['bad_turn'] = T['bad_in'] + 1.75; T['bad_out'] = max(T['bad_turn'] + 1.2, at['bad'] + L['bad'] + .1)
T['good_in'] = T['bad_out'] + .85; at['good'] = T['good_in'] + .35; T['turn'] = max(T['good_in'] + 3.1, at['good'] + L['good'] + .35)
at['turn'] = T['turn'] - .1; at['pop'] = at['turn'] + L['turn'] + .2; T['pop'] = max(T['turn'] + 1.5, at['pop'] + L['pop'] * .66); T['balls'] = max(T['turn'] + 1.25, at['pop'] + .55); T['end'] = round(max(T['pop'] + 2.4, at['pop'] + L['pop'] + .7), 2)
T['camera'] = [[0, 'wide', 1], [T['slice'], 'inside', 1.4], [at['pins'] - .1, 'pins', 1.2], [T['bad_in'] - .3, 'low', .9], [T['bad_in'] + 1.0, 'pins', .8],
               [T['bad_out'] + .1, 'low', .8], [T['good_in'] + 1.1, 'gap', 1.2], [T['turn'] - .35, 'turn', .8], [T['pop'] - .15, 'end', .8]]
T['captions'] = []
for n, parts in SHOW.items():
    d = (L[n] + .25) / len(parts)
    if n == 'pop': cuts = [at[n], T['pop'] - .05, T['end']]
    else: cuts = [at[n] + i * d for i in range(len(parts) + 1)]
    for i, p in enumerate(parts): T['captions'].append([round(cuts[i], 3), round(cuts[i + 1], 3), p])
T['labels'] = [at['pins'] + 1.2, at['bad'] - .75]

N = int(T['end'] * SR); voice, fx, music = np.zeros(N), np.zeros(N), np.zeros(N)
def put(b, t, x, g=1.0):
    i = int(t * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
tt = lambda d: np.arange(int(d * SR)) / SR
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def ring(freqs, d, decay): t = tt(d); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * decay * (1 + i * .35)) / (i + 1) for i, f in enumerate(freqs))
def click(p=1.0): t = tt(.09); return ring([2300 * p, 3900 * p, 6100 * p], .09, 60) * .5 + band(rng.normal(size=len(t)), 1500, 9000) * np.exp(-t * 160) * .7
def thud(): t = tt(.25); return np.sin(2 * np.pi * (95 * t + 1.6 * np.exp(-t * 30))) * np.exp(-t * 22) + band(rng.normal(size=len(t)), 300, 2500) * np.exp(-t * 70) * .6
def slide(d, lo=1800, hi=7000): t = tt(d); return band(rng.normal(size=len(t)), lo, hi) * np.sin(np.pi * t / d) ** .7 * (.75 + .25 * np.sin(2 * np.pi * 31 * t))
def whoosh(d): t = tt(d); return band(rng.normal(size=len(t)), 200, 1600) * np.sin(np.pi * t / d) ** 2
for n, x in V.items(): put(voice, at[n], x)
put(fx, T['slice'], whoosh(1.1), .5); put(fx, T['slice'], slide(.8), .10)
put(fx, T['bad_in'] + .3, slide(1.1), .10); put(fx, T['good_in'] + .5, slide(2.0), .08)
# clicks happen when the key really passes the pins: solve the easing for each pin
ease = lambda u: u * u * (3 - 2 * u); us = np.linspace(0, 1, 4001)
def passes(start, dur, tip=3.75): return [start + dur * us[np.argmax(-6.2 * (1 - ease(us)) + tip > .72 + .62 * i)] for i in range(5)]
for i, t in enumerate(passes(T['bad_in'], 1.5)): put(fx, t, click(.8), .16)
for i, t in enumerate(passes(T['good_in'], 2.6)): put(fx, t, click(1 + .07 * i), .26)
put(fx, T['good_in'] + 2.5, ring([1318, 1976, 2637], .9, 6), .10)
for i in range(3): put(fx, T['bad_turn'] + .10 + i / 3, thud(), .34)
put(fx, T['bad_out'], slide(.6), .10)
put(fx, T['turn'] + .1, slide(1.0, 700, 3500), .12); put(fx, T['turn'] + 1.15, click(.6), .3); put(fx, T['balls'] + .4, click(.8), .45); put(fx, T['balls'] + .47, click(.7), .35)
put(fx, T['pop'], thud(), .6); put(fx, T['pop'], ring([1180, 1870, 2960, 4210], 1.3, 5), .16); put(fx, T['pop'], click(.55), .5)
beat = 60 / 96; notes = [[57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 64, 67], [55, 62, 67, 71]]; t0 = 0; b = 0
while t0 < T['end']:
    ch = notes[(b // 8) % 4]; f = 440 * 2 ** ((ch[[0, 2, 1, 3, 2, 1, 3, 2][b % 8]] - 69) / 12); t = tt(.9)
    put(music, t0, (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 6), .05)
    if b % 8 == 0: t = tt(beat * 4); put(music, t0, np.sin(2 * np.pi * 440 * 2 ** ((ch[0] - 81) / 12) * t) * np.minimum(1, t * 8) * np.minimum(1, (beat * 4 - t) * 4), .07)
    t0 += beat / 2; b += 1
env = np.convolve(np.abs(voice), np.ones(4410) / 4410, 'same'); music *= 1 - .45 * np.minimum(1, env / .05)
mix = voice + fx + music; mix *= np.minimum(1, (T['end'] - np.arange(N) / SR) / .3); mix = np.tanh(mix * 1.5); mix *= .89 / np.abs(mix).max()
sf.write('mix.wav', np.stack([mix, mix], 1), SR); json.dump(T, open('timing.json', 'w'), indent=1); print(json.dumps(T)); print({n: round(v, 2) for n, v in L.items()})
