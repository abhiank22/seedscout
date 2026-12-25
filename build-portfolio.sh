#!/bin/sh
set -eu
out=${1:?Provide an empty output folder outside dist}
mkdir -p "$out"
if [ -n "$(ls -A "$out")" ]; then echo 'Output folder must be empty' >&2; exit 1; fi
cp dist/*.css dist/*.js dist/*.svg "$out"
cp dist/index.html "$out/finder.html"
sed 's/href="index.html"/href="finder.html"/g' dist/portfolio.html > "$out/index.html"
