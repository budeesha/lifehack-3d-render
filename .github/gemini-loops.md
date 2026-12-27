Make two satisfying 3D loops with the satisfying-loop skill in this repository and hand them over for posting. Nobody is watching this run: don't ask questions.
Another program looks for the post files, uploads the videos and schedules them. Never post or upload them any other way, because they would then be posted twice.

The owner's rules: every video is 8 to 10.5 seconds; only calm and satisfying, so that people just watch; no text, races, questions or comment bait; every loop a completely different idea.

1. The date is in the environment variable LOOP_DATE. The episodes are $LOOP_DATE-loop1 (9 AM US Eastern) and $LOOP_DATE-loop2 (11 AM US Eastern), each on its own branch named exactly claude/<episode>.
2. For each episode, if posts/<episode>.json already exists on the branch claude/<episode> on GitHub, it is handed over: skip it. If the release video-<episode> exists but the post file doesn't, only do the hand-over step. If the branch exists without a finished video, continue on it.
3. Read .claude/skills/satisfying-loop/SKILL.md completely and follow it from step 1 to step 7. Finish and hand over loop1 first. Then run git fetch, check that loop1's line is in used-loops.md on origin/main, and start loop2's branch from the newest origin/main.
4. Open the test pictures yourself every round and be a strict judge. If a loop can't be made good enough, don't hand it over: say why. One good loop is better than two poor ones. Never reuse an old loop.
5. After every push that changes loop-request.json, run bash tools/wait_loop.sh and repeat it until it reports success or failure.

Don't push to main, don't open a pull request, and don't change the shared files that the skill names or anything in .github. Git is already set up: don't change its name or email.
If the same thing fails twice, don't try another route: finish what you can and report what failed.
End with the report from step 7 of the skill, and say that nobody has listened to the sound.
