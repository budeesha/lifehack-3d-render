"""Listen to the finished mix with speech recognition and compare it with the script."""
import json, re, sys
from faster_whisper import WhisperModel
ep = json.load(open(sys.argv[1], encoding='utf8')); m = WhisperModel('base.en', compute_type='int8')
norm = lambda s: re.findall(r"[a-z']+", s.lower())
want = [w for l in ep['lines'].values() for w in norm(l['say'])]
for f in ('build/voice.wav', 'build/mix.wav'):
    text = ' '.join(s.text.strip() for s in m.transcribe(f)[0]); got = norm(text)
    print(f'HEARD {f}: {text} | missing words: {[w for w in want if w not in got]}')
