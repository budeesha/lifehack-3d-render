# Life-hack 3D videos

Makes short vertical 3D life-hack videos, with voices, music and sound effects, on GitHub Actions.
How it works, and how to add a hack or an object: [the skill](.claude/skills/lifehack-3d/SKILL.md).
It also makes calm 3D loops for the same channel: [the loop skill](.claude/skills/satisfying-loop/SKILL.md).

## Make the loops with Antigravity
1. Open this folder as a project in Antigravity. It reads `GEMINI.md` and the skill in `.agents/skills` by itself.
2. Allow one terminal command: Settings > Permissions > Tool permissions > Terminal commands > Add > Allow:
   `regex:node tools/loop\.mjs (day|start|send|wait)( [\w .,:"-]+)?`
3. Try it once: write "Read prompts/daily-loops.md and do it".
4. When the result is good, make it daily with `/automation`. Pause any other AI that makes the same loops first.

Uses three.js (MIT), Kokoro voices (Apache 2.0) and the FluidR3 sound font (MIT).
