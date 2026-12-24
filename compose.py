"""Puts the background, captions and labels on the pictures and makes a video part.  python compose.py <frames> <out.mp4> [fps] [font]"""
import sys, os, json, glob, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]; FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 30
FONT = next(f for f in (sys.argv[4:] + ['fonts/Montserrat.ttf', 'C:/Windows/Fonts/ariblk.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']) if os.path.exists(f))
T = json.load(open('timing.json')); W, H = 1080, 1920
y, x = np.mgrid[0:H, 0:W]; d = np.clip(np.hypot((x - 540) / 900, (y - 860) / 1150), 0, 1)[..., None]
BG = Image.fromarray((np.array([44, 58, 104]) * (1 - d) ** 1.3 + np.array([7, 9, 22]) + np.random.default_rng(1).normal(0, .8, (H, W, 1))).clip(0, 255).astype('uint8')).convert('RGBA')
def font(s): return ImageFont.truetype(FONT, s)
def text(im, s, cx, cy, size, fill, pop=1.0):
    f = font(max(8, int(size * pop)))
    while f.getlength(s) > 960: f = font(f.size - 4)
    ImageDraw.Draw(im).text((cx, cy), s, font=f, fill=fill, anchor='mm', stroke_width=max(4, f.size // 9), stroke_fill=(6, 8, 20, 255))
files = sorted(glob.glob(os.path.join(src, '*.png'))); single = not out.endswith('.mp4')
if not single: p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for f in files:
    t = int(os.path.basename(f)[:5]) / FPS; im = BG.copy(); fr = Image.open(f).convert('RGBA'); fr = fr if fr.size == (W, H) else fr.resize((W, H)); im.alpha_composite(fr)
    for a, b, s in T['captions']:
        if a <= t < b:
            u = min(1, (t - a) / .16); text(im, s, 540, 300, 98, (90, 255, 140) if s[:3] in ('POP', 'Rig', 'Eve') else (255, 92, 70) if s[:3] in ('Wro', 'Sti') else (255, 255, 255), .7 + .3 * u + .06 * np.sin(np.pi * u))
    if T['labels'][0] <= t < T['labels'][1]:
        for s, cx, c in (('KEY PIN', 300, (255, 130, 80)), ('DRIVER', 590, (90, 185, 255)), ('SPRING', 875, (230, 235, 245))): text(im, s, cx, 1470, 50, c)
    im = im.convert('RGB')
    if single: im.save(os.path.join(out, os.path.basename(f)[:-3] + 'jpg'), quality=88)
    else: p.stdin.write(im.tobytes())
if not single: p.stdin.close(); assert p.wait() == 0
