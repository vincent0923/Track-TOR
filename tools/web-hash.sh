#!/bin/bash
# one hash of the web files that ship: "work" as they are in the folder (tools/check.mjs notes it once all passed),
# "staged" as they are about to be committed (.claude/hooks/pre-commit compares)
cd "$(git rev-parse --show-toplevel)" || exit 1
F=(index.html sw.js css js)
if [ "$1" = work ]; then
  T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
  cp "$(git rev-parse --git-path index)" "$T/index"; export GIT_INDEX_FILE="$T/index"; git add -A -- "${F[@]}" 2>/dev/null
fi
git ls-files -s -- "${F[@]}" | grep -v '\.md$' | sha1sum | cut -d' ' -f1
