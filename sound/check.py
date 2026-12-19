"""Listen to the finished mix with speech recognition and compare it with the script."""
import json, os, re, sys
import soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
ep = json.load(open(sys.argv[1], encoding='utf8')); m = WhisperModel('base.en', compute_type='int8')
norm = lambda s: re.findall(r"[a-z']+", s.lower())
load = lambda n: json.load(open(f'public/hack/hacks/{n}.json', encoding='utf8'))
lines = [ep['hook'], *(h[k] for h in map(load, ep['hacks']) for k in ('tip', 'go', 'win', 'why')), *ep['outro'].values()]
want = [w for l in lines for w in norm(l['say'])]
for f in ('build/voice.wav', 'build/mix.wav'):
    a, sr = sf.read(f, dtype='float32', always_2d=True); a = resample_poly(a.mean(1), 16000, sr).astype('float32')
    text = ' '.join(s.text.strip() for s in m.transcribe(a)[0]); got = norm(text)
    missing = [w for w in want if w not in got]
    print(f'HEARD {f}: {text} | missing words: {missing}')
json.dump({'heard': text, 'missing_words': missing}, open('build/heard.json', 'w'))
