# Life-hack 3D videos

Makes short vertical 3D life-hack videos, with voices, music and sound effects, on GitHub Actions.
How it works, and how to add a hack or an object: [the skill](.claude/skills/lifehack-3d/SKILL.md).
It also makes calm 3D loops for the same channel: [the loop skill](.claude/skills/satisfying-loop/SKILL.md).

## Let Gemini make the loops
1. Make a key at https://aistudio.google.com/apikey and save it in this repository under Settings > Secrets and variables > Actions as the **secret** `GEMINI_API_KEY`. Never put it in a file.
2. Test: Actions > Gemini makes the loops > Run workflow.
3. When the result is good, add the **variable** `GEMINI_LOOPS` with the value `on` in the same settings page. It then makes the next day's two loops every day.
   Pause any other AI that makes the same loops first, or both will work on the same day.

On a computer, start `gemini` in this folder and write "make the next loop". It finds the skill by itself.

Uses three.js (MIT), Kokoro voices (Apache 2.0) and the FluidR3 sound font (MIT).
