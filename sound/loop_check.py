"""Checks a finished loop video: python loop_check.py video.mp4 info.json report.json
Exits 1 and lists the faults when the loop must not be posted."""
import json, subprocess, sys
import numpy as np
from loop_sound import clashes
video, info, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]; SR = 48000; bad, r = [], {}
def need(ok, text):
    if not ok: bad.append(text)
ff = lambda *a: subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, *a, '-'], capture_output=True, check=True).stdout
p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', video], capture_output=True, check=True).stdout)['streams']
v = next(s for s in p if s['codec_type'] == 'video'); need(any(s['codec_type'] == 'audio' for s in p), 'no sound track')
need((v['width'], v['height'], v['r_frame_rate']) == (1080, 1920, '30/1'), 'not 1080x1920 at 30 frames a second')
need(8 <= info['dur'] <= 10.5, 'length must be 8 to 10.5 seconds (the owner wants every video under 12, and YouTube rounds up)')
f = np.frombuffer(ff('-vf', 'scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'rgb24'), np.uint8).reshape(-1, 320, 180, 3).astype(np.float32)
need(abs(len(f) - info['dur'] * 30) <= 1, 'wrong number of frames')
step = np.abs(np.diff(f, axis=0)).mean((1, 2, 3)); seam = float(np.abs(f[0] - f[-1]).mean()); light = f.mean((1, 2, 3)); flash = np.abs(np.diff(light)).max()
r.update(frames=len(f), step_median=float(np.median(step)), step_max=float(step.max()), seam=seam, brightness=float(light.mean()), biggest_flash=float(flash))
need(seam <= max(1.3 * step.max(), .5), 'the loop jumps where the end meets the start')
need(np.median(step) >= .15, 'almost nothing moves')
need(flash <= 12, 'the picture flashes'); need(14 <= light.mean() <= 236, 'too dark or too bright')
need((f.min(-1) > 250).mean() < .25, 'large areas are burnt out to white')
a = np.frombuffer(ff('-ac', '1', '-ar', str(SR), '-f', 'f32le'), np.float32).astype(float); N = len(a); L = int(.03 * SR); win = np.hanning(L); late = []
for e in info['events']:  # when does this note's own pitch start?
    hz = 440 * 2 ** ((e[1] - 69) / 12); idx = np.arange(int((e[0] - .08) * SR), int((e[0] - .08) * SR) + int(.18 * SR)) % N
    s = np.convolve(a[idx] * np.exp(-1j * 2 * np.pi * hz * np.arange(len(idx)) / SR), win / win.sum(), 'same'); h = int(.01 * SR)
    j = np.abs(s[2 * h:] - s[:-2 * h])[L // 2:-(L // 2)]; late.append(((j.argmax() + L // 2 + h) / SR - .08) * 1000)
late = np.array(late); r.update(notes=len(late), note_offset_ms=float(np.median(late)), notes_within_25ms=float((np.abs(late) <= 25).mean()))
need(abs(np.median(late)) <= 10 and (np.abs(late) <= 25).mean() >= .85, 'the sound does not match the picture')
e = subprocess.run(['ffmpeg', '-nostats', '-i', video, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
r['loudness'] = float(e.rsplit('I:', 1)[1].split()[0]); need(-19 <= r['loudness'] <= -11, 'too quiet or too loud')
r['clashes'] = clashes(info['events']); need(len(r['clashes']) == 0, 'half tones clash: ' + str(r['clashes'][:4]))
r['faults'] = bad; json.dump(r, open(out, 'w'), indent=1); print(json.dumps(r)); sys.exit(1 if bad else 0)
