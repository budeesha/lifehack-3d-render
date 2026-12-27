"""Sound for a loop: python loop_sound.py loops/<id>.json info.json out.wav
info.json is HACK.info(): {dur, events: [[time, MIDI note, power, pan -0.6..0.6, optional voice]]}
Every note starts exactly at its event. All sound wraps round the end, so the loop has no seam."""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 48000; TAU = 2 * np.pi
f0 = lambda m: 440 * 2 ** ((m - 69) / 12)

def partials(m, length, parts, attack=.003):
    """parts: (times the pitch, loudness, how fast it fades per second)"""
    t = np.arange(int(length * SR)) / SR; x = np.zeros_like(t)
    for r, a, d in parts:
        if f0(m) * r < 15000: x += a * np.sin(TAU * f0(m) * r * t) * np.exp(-t * d)
    return x * np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / .1)

def drop(m):  # soft piano with the small "plip" of a water drop
    x = partials(m, 3.6, [(k * (1 + .0004 * k * k) ** .5, a, 1 + .55 * k) for k, a in enumerate([1, .38, .16, .07, .03], 1)], .004)
    t = np.arange(len(x)) / SR; fall = 520 + 900 * np.minimum(t / .09, 1) ** 1.5
    return x + .2 * np.sin(TAU * np.cumsum(fall) / SR) * np.exp(-t * 34) * np.minimum(1, t / .003)

VOICES = {
    'kalimba': lambda m: partials(m, 2.6, [(1, 1, 2 + (m - 48) / 24), (2, .22, 4 + (m - 48) / 12), (5.4, .1, 24)]),
    'drop': drop,
    'musicbox': lambda m: partials(m, 2.4, [(1, .9, 2.6), (2, .16, 4), (3.01, .14, 6), (6.2, .07, 18)], .002),
    'glass': lambda m: partials(m, 3.2, [(1, .9, 1.7), (2.32, .2, 3.2), (4.25, .08, 7)], .004),
    'wood': lambda m: partials(m, .9, [(1, 1, 7), (3.93, .22, 20), (9.2, .05, 50)], .002),
    'harp': lambda m: partials(m, 3.0, [(k, .9 / k ** 1.5, .9 + .8 * k) for k in range(1, 9)]),
    'bowl': lambda m: partials(m, 4.2, [(1, .6, .8), (1.003, .4, .8), (2.71, .16, 1.6), (5.1, .05, 4)], .008),
}

def make(cfg, info):
    dur, ev = info['dur'], info['events']; N = round(dur * SR); rng = np.random.default_rng(5); dry = np.zeros((N, 2))
    if not ev: raise SystemExit('The loop has no events, so it would be silent.')
    for e in ev:
        t, m, power, pan = e[:4]; voice = e[4] if len(e) > 4 else cfg['voice']
        x = VOICES[voice](m); i = (round(t * SR) + np.arange(len(x))) % N; a = (max(-.6, min(.6, pan)) + 1) * np.pi / 4
        together = sum(abs(o[0] - t) < .012 for o in ev)
        np.add.at(dry, i, np.outer(x, [np.cos(a), np.sin(a)]) * .3 * power ** .8 / together ** .5 * 1.22 ** ((63 - m) / 12))
    T = cfg.get('room', 2.4); t = np.arange(min(N, int(T * SR))) / SR
    ir = sosfilt(butter(2, [250, 5200], 'band', fs=SR, output='sos'), rng.standard_normal((len(t), 2)), axis=0) * np.exp(-t * 6.9 / T)[:, None] * np.minimum(1, t / .02)[:, None]
    ir /= np.sqrt((ir ** 2).sum(0))  # room echo; circular, so echoes from the end fall on the start
    mix = dry + np.fft.irfft(np.fft.rfft(dry, N, axis=0) * np.fft.rfft(ir, N, axis=0), N, axis=0) * cfg.get('wet', .3)
    tt = np.arange(N) / SR; whole = lambda f: round(f * dur) / dur  # whole turns in one loop
    pads = cfg.get('pads', []); seg = dur / max(1, len(pads))
    for i, c in enumerate(pads):  # soft chords, cross-faded round the loop
        u = (tt - cfg.get('pad_start', 0) - i * seg + dur / 2) % dur - dur / 2
        if len(pads) == 1: g = np.ones(N)
        else: g = np.sin(np.clip((u + .6) / 1.2, 0, 1) * np.clip((seg + .6 - u) / 1.2, 0, 1) * np.pi / 2)
        for n, m in enumerate(c):
            for ch, det in ((0, -.08), (1, .08)): mix[:, ch] += .022 * g * (np.sin(TAU * whole(f0(m) + det) * tt + n) + .25 * np.sin(TAU * whole(2 * f0(m) - det) * tt))
    for n, m in enumerate(cfg.get('low', [])): mix += (.035 * .63 ** n * np.sin(TAU * whole(f0(m)) * tt))[:, None]
    if cfg.get('air'):  # very quiet soft wind
        F = np.fft.rfftfreq(N, 1 / SR); air = np.fft.irfft(np.fft.rfft(rng.standard_normal((N, 2)), axis=0) * (F / (F + 200) / (1 + (F / 900) ** 2))[:, None], N, axis=0)
        mix += air / air.std() * min(.006, cfg['air'])
    mix *= .5 / np.percentile(np.abs(mix), 99.9); mix = np.tanh(mix * 1.15) / 1.15
    # the same loudness for every loop, by the level of the louder half-second blocks
    b = mix[:N // (SR // 2) * (SR // 2)].reshape(-1, SR // 2, 2); level = np.sqrt((b ** 2).mean((1, 2))); mix *= 10 ** (-16.5 / 20) / np.sqrt((level[level >= np.median(level)] ** 2).mean())
    return np.tanh(mix / .84) * .84

def clashes(ev):
    """Neighbouring half tones that sound at almost the same time."""
    return [(a[0], a[1], b[1]) for i, a in enumerate(ev) for b in ev[i + 1:] if abs(a[0] - b[0]) < .3 and abs(a[1] - b[1]) in (1, 11, 13)]

if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1], encoding='utf-8'))['sound']; info = json.load(open(sys.argv[2]))
    x = make(cfg, info); wavfile.write(sys.argv[3], SR, (x * 32767).astype(np.int16))
    print('sound: %d notes, peak %.2f, note clashes: %s' % (len(info['events']), np.abs(x).max(), clashes(info['events'])[:5] or 'none'))
