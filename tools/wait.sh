#!/usr/bin/env bash
# Waits (up to 9 minutes per call) for GitHub's result of the last commit, then downloads it to results/.
SHA="${1:-$(git rev-parse HEAD)}"; URL="https://github.com/budeesha/lifehack-3d-render/releases/download/run-$SHA"
get() { curl -fsSL -o "results/$1" "$URL/$1" 2>/dev/null; }
if [ -z "$1" ] && ! git diff --name-only HEAD~1 HEAD | grep -qx request.json; then
  echo "The last commit did not change request.json, so GitHub is not rendering it. Raise \"round\" in request.json, commit and push."; exit 1
fi
mkdir -p results
for _ in $(seq 36); do
  if get status.json; then
    cat results/status.json; echo; get log.txt
    for id in $(node -e 'const r=require("./request.json"),e=require("./episodes/"+r.episode+".json");console.log(((r.hacks&&r.hacks.length)?r.hacks:e.hacks).concat("opening").join(" "))'); do get "sheet-$id.jpg"; done
    get contact.jpg; get video.mp4 && echo "VIDEO $URL/video.mp4"
    ls -la results
    grep -q '"result":"success"' results/status.json && exit 0
    echo "The run FAILED. See results/log.txt"; exit 1
  fi
  sleep 15
done
echo "Still waiting for run-$SHA. Run this again."; exit 2
