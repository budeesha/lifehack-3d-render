Make two satisfying 3D loops with the satisfying-loop skill in this repository and hand them over for posting. Nobody is watching this run: don't ask questions.
Another program looks for the post files, uploads the videos and schedules them. Never post or upload them any other way, because they would then be posted twice.

The owner's rules: every video is 8 to 10.5 seconds; only calm and satisfying, so that people just watch; no text, races, questions or comment bait; every movement visibly changes the picture; every loop a completely different idea.

1. Run node tools/loop.mjs day. It names tomorrow's two episodes, <date>-loop1 (9 AM US Eastern) and <date>-loop2 (11 AM US Eastern), and says what is left to do for each.
2. Skip an episode that is handed over. If both are, report that and stop.
3. Read .claude/skills/satisfying-loop/SKILL.md completely and follow it from step 1 to step 7. Finish and hand over loop1 first. Then start loop2 with node tools/loop.mjs start, and check that loop1's line is in used-loops.md.
4. Open the test pictures yourself every round and be a strict judge. If a loop can't be made good enough, don't hand it over: say why. One good loop is better than two poor ones. Never reuse an old loop.
5. After every send that changes loop-request.json, run node tools/loop.mjs wait and repeat it until it reports success or failure.

Don't push to main, don't open a pull request, and don't change the shared files that the skill names or anything in .github.
If the same thing fails twice, don't try another route: finish what you can and report what failed.
End with the report from step 7 of the skill, and say that nobody has listened to the sound.
