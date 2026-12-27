#!/usr/bin/env bash
# Waits (up to 9 minutes per call) for GitHub's result of the last commit, then downloads it to results/.
SHA="${1:-$(git rev-parse HEAD)}"; URL="https://github.com/budeesha/lifehack-3d-render/releases/download/run-$SHA"
get() { curl -fsSL -o "${2:-results/$1}" "$URL/$1" 2>/dev/null; }
if [ -z "$1" ] && ! git diff --name-only HEAD~1 HEAD | grep -qx loop-request.json; then
  echo "The last commit did not change loop-request.json, so GitHub is not rendering it. Raise \"round\", commit and push."; exit 1
fi
# Inside GitHub Actions a push does not start another workflow, so start the render here, once per commit.
if [ -z "$1" ] && [ "$GITHUB_ACTIONS" = true ] && ! get status.json /dev/null; then
  BRANCH="$(git branch --show-current)"
  [ "$(git ls-remote origin "refs/heads/$BRANCH" | cut -f1)" = "$SHA" ] || { echo "Push the last commit to the branch $BRANCH first."; exit 1; }
  RUNS="$(gh run list --workflow loop.yml --commit "$SHA" --json databaseId --jq length)" || exit 1
  if [ "$RUNS" = 0 ]; then gh workflow run loop.yml --ref "$BRANCH" || exit 1; sleep 10; fi
fi
rm -rf results; mkdir -p results
for _ in $(seq 36); do
  if get status.json; then
    cat results/status.json; echo; for f in log.txt sheet.jpg full.jpg contact.jpg; do get $f; done
    get video.mp4 && echo "VIDEO $URL/video.mp4"
    ls -la results; grep -q '"result":"success"' results/status.json && exit 0
    echo "The run FAILED:"; tail -30 results/log.txt; exit 1
  fi
  sleep 15
done
echo "Still waiting for run-$SHA. Run this again."; exit 2
