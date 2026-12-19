#!/usr/bin/env bash
# Free sound tools: Kokoro voices (Apache 2.0) and FluidR3 instruments (MIT).
set -e
ASSETS="${ASSETS:-$HOME/.cache/lifehack-sound}"; mkdir -p "$ASSETS"
pip install -q --break-system-packages kokoro-onnx soundfile scipy numpy
pip install -q --break-system-packages --no-deps tinysoundfont
cd "$ASSETS"
get() { [ -s "$1" ] || { curl -fsSL --retry 3 -o "$1.part" "$2" && mv "$1.part" "$1"; }; }
get kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx &
get voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin &
get FluidR3_GM.sf2 https://github.com/pianobooster/fluid-soundfont/releases/download/v3.1/FluidR3_GM.sf2 &
wait
ls -la "$ASSETS"
