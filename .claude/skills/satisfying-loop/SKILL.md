---
name: satisfying-loop
description: Make a calm, seamless 3D loop video (8 to 10.5 seconds, vertical, one soft note for every movement, no text) for the For Fun channel, and hand it over for posting. Use for "make a satisfying loop", "make the next loop", "make today's loops", or the scheduled daily run. Rendering happens on GitHub Actions; the owner's own job uploads the video.
---

# Satisfying loops

You write one small 3D scene. GitHub makes the sound and draws the pictures. The viewer only watches: calm, no
thinking, no feeling of being asked for anything.

## The owner's rules
1. **Under 12 seconds.** Make it 8 to 10.5 seconds: YouTube rounds up. The checks refuse anything longer.
2. **Only satisfying.** No on-screen text, numbers, faces, races, winners, puzzles, questions or "wait for it".
3. **Every loop is a completely different idea** from everything in `used-loops.md`. New colors on an old idea is not new.
   The two loops of one day must also differ in family, background (one light, one dark), movement and voice.
4. **Sound belongs to the picture.** Every note is something the viewer sees touch, land, pass or light up.
5. **Every movement changes the picture.** What moves must leave something visibly different behind: another color, place, height or light.
   The change spreads until the whole picture is different, then goes back before the loop ends. A tile that turns and lands
   looking the same as before is not enough. A light that only passes by must leave a trail of at least a few objects still glowing.
6. **Never post, schedule or upload it yourself.** Handing over (step 6) is enough. Anything else would post it twice.

## Files
| Path | What it is |
|---|---|
| `public/loops/<id>.js` | One scene. `bead-wave.js` (light, solid objects) and `glow-rain.js` (dark, glowing, own shader) are the examples: read both |
| `loops/<id>.json` | Its title idea and sound settings |
| `public/loops/loopkit.js` | Camera, light room, soft motion, glow. Read it, don't change it |
| `sound/loop_sound.py` | The voices. Don't change it |
| `used-loops.md` | Every loop so far |
| `loop-request.json` | What GitHub should make when you push |

Only add your own scene and its json, one line in `used-loops.md`, `loop-request.json` and `posts/`. If a shared file has a
fault, stop and report it.

## Steps

### 1. Choose the idea
Read `used-loops.md`. Take an idea below or make a better one. A good idea has one clear movement that is understood in
the first second, a pattern that builds and comes back, and natural contacts for the notes.
- **Wave:** pendulums of growing length seen from the front; a field of pins that rises and falls; rings of beads breathing
- **Machine:** a golden music box cylinder plucking its comb; a ball lift that never stops; interlocking cams lifting glass rods
- **Falling and fitting:** marbles rolling into a spiral of cups; soft cubes dropping into matching holes; tiles turning over in a wave
- **Paths:** glass marbles on crossing tracks that never collide; a ball on a Möbius track; beads running round a flower-shaped rail
- **Nature:** petals opening in a ring; lanterns rising from a lake; snow globes; jellyfish pulsing in turn
- **Soft and granular:** a rake drawing circles in sand; colored sand running between tilting trays; bubbles rising through shelves
- **Light:** candles lighting in a spiral; glass bars that glow when a ball passes; a tunnel of rings in turn
- **Order:** domino rings that stand up again behind the wave; colored balls sorting into a rainbow and flowing back

Avoid what is hard to fake well: cutting, crushing, real liquids being poured, cloth, hair, animals and people.

### 2. Write the scene
`public/loops/<id>.js` (id: lowercase letters, numbers, hyphens), wrapped like the examples:
- `var K = LoopKit({ duration, sub: 12, fov, glowFrom, glow, vignette, exposure })`. Duration is a whole number of frames
  (1/30 s). `sub` is the number of soft exposures per frame: 12, or 16 when something moves fast. No more than 16.
- `K.pose = function (t, a, b)` sets **everything** from `t` alone, in any order. No `Math.random()`, clock or counters that
  add up: 18 computers draw parts. Use a fixed formula for scatter, as `rnd` does in `glow-rain.js`.
- **The loop:** `t = 0` and `t = duration` must be the same picture. Every movement does a whole number of turns or
  cycles in the loop, and a moment is measured with `K.mod(t - eventTime, duration)` so tails run over the end.
- `t` can be a little below 0 or above the duration. `K.mod` handles that.
- `K.start({ events: [[time, MIDI note, power 0.4 to 1.3, pan -0.6 to 0.6], ...] })`. Compute the times from the same
  numbers that move the objects, never by hand. The first event at 0.1 to 0.2 s. 20 to 120 notes.
- Look: rounded, solid, tidy objects with small brass or glass details. Physical materials, a soft key light with shadows
  (jitter it with `a` and `b` as `bead-wave.js` does), and `K.room` for reflections. Strong light washes colors out, so choose deeper ones than you want.
- The contact answers softly: a small glow, a ring or a tiny bounce that fades in under a second. No flashes.
- Camera: still or drifting very slowly, whole object inside the frame. Keep the important part between 12% and 75%
  of the height and away from the right edge, where the Shorts buttons are.
- Movement is slow in, slow out. Nothing jerks, blinks or appears from nowhere in view.
- Under 60,000 triangles and 150 meshes. Use `InstancedMesh` for crowds. The scene is drawn without a graphics card.

### 3. Write the sound settings
`loops/<id>.json`: `{ "title": "...", "sound": { "voice": "...", "room": 2.4, "wet": 0.3 } }`
- `voice`: `kalimba` (warm), `drop` (piano with water), `musicbox` (tiny metal), `glass` (clear, long), `wood` (short, dry),
  `harp` (soft strings), `bowl` (deep, long). Use one that fits the material. A fifth value in an event overrides it.
- `room` 1.5 to 3.5 and `wet` 0.2 to 0.45 are the echo. `pads`: a list of chords (MIDI notes) that share the loop evenly, for dark
  or slow loops. `low`: up to 3 quiet low notes held through the loop. `air`: 0.0035 for soft wind.
- Use one five-note scale for the notes, for example C D E G A (60 62 64 67 69 and their octaves, 48 to 88). With `pads`, use notes of
  the chord that is sounding. The checks refuse neighboring half tones that sound together.
- You can't hear it. Keep it sparse and in the scale, and say in the report that nobody has listened.

### 4. Test (about 5 minutes)
Go to the branch with `node tools/loop.mjs start <episode>`. Set `loop-request.json` to
`{ "mode": "test", "episode": "<episode>", "loop": "<id>", "round": 1 }`, then
```
node tools/loop.mjs send "Test 1"
node tools/loop.mjs wait
```
`send` checks, commits and pushes. `wait` takes up to 9 minutes (give it a timeout of 600000 ms); run it again if it says it is still waiting. **GitHub starts only when `loop-request.json` changes**, so raise
`round` every time. The test also checks the length, the loop, the notes and that the scene follows from `t` alone.

Open `results/sheet.jpg` (12 moments through the loop, then 4 moments 0.1 s apart) and `results/full.jpg` (one real frame). Look as a stranger who
scrolls fast:
- Would you stop for the first picture? Is the idea clear without words?
- Rule 5: compare the first picture with the one in the middle of the loop. Is the difference clear at a glance, on a phone? If they look alike, change the scene.
- Do things touch exactly where they should, without floating, sinking in or passing through each other?
- Are colors rich, with no gray veil, burnt white areas, black shadows, speckles or jagged edges?
- Is anything cut off, too small, or empty for long? Does it look as finished as the two example loops?

Fix and test again, at most 5 rounds. If it still doesn't look finished, start again with a simpler idea. A simple loop that
looks perfect beats a clever one that doesn't.

### 5. Make the video (about 6 to 15 minutes)
Add one line to `used-loops.md`: `| <id> | idea | family | look | voice | <episode> |`. Set `"mode": "video"`, raise `round`, `send`, and
`wait` until it ends. GitHub refuses the loop when it jumps, flashes, is too long, or the notes don't match the
picture; `results/log.txt` says why. Look at `results/contact.jpg` too. If something is wrong, fix it and render once more.

A finished loop is published as release `video-<episode>`, and GitHub adds it to `main`. Don't push to `main`.
Start the next loop's branch from the newest `origin/main` only after that, or `used-loops.md` misses this one.

### 6. Hand over
Only after `"result":"success"` for the video, write `posts/<episode>.json` with a JSON library, with exactly two text fields:
- `title`: calm and concrete, says what is seen, one emoji, ends with `#shorts`, 70 characters or less. Like "Glowing Rain on Dark Water 🌧️ Calm
  Satisfying Loop #shorts". Different first words from the last titles. No questions, commands, "wait for it" or claims about sleep or health.
- `description`: one plain sentence about the picture, an empty line, `Sound on, and relax.`, an empty line, then 5 hashtags:
  `#shorts #satisfying #oddlysatisfying #relaxing` and one that fits. No questions, no requests to like, comment or follow. No `<` or `>`.

`send` only that file. Don't change `loop-request.json` with it. Check that
`https://raw.githubusercontent.com/budeesha/lifehack-3d-render/refs/heads/claude/<episode>/posts/<episode>.json` opens and holds the right text.
You can't see the upload, so say "handed over", never "scheduled" or "posted".

### 7. Report
For each loop: the idea, title, length, voice, test rounds, planned time, the video link that `wait` printed, and anything that looks
imperfect. Say plainly if something failed.
