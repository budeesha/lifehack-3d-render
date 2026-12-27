#!/usr/bin/env bash
# Waits (up to 9 minutes per call) for GitHub's result of the last commit, then downloads it to results/.
SHA="${1:-$(git rev-parse HEAD)}"; URL="https://github.com/budeesha/lifehack-3d-render/releases/download/run-$SHA"
get() { curl -fsSL -o "results/$1" "$URL/$1" 2>/dev/null; }
if [ -z "$1" ] && ! git diff --name-only HEAD~1 HEAD | grep -qx loop-request.json; then
  echo "The last commit did not change loop-request.json, so GitHub is not rendering it. Raise \"round\", commit and push."; exit 1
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
