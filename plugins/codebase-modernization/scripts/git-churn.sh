#!/usr/bin/env bash
# Hotspot ranking: files by size x change frequency. Stack independent, read-only.
# Usage: git-churn.sh [months] [path...]
# Output: score<TAB>lines<TAB>commits<TAB>path, highest score first. score = lines * commits.
set -euo pipefail

months="${1:-12}"
shift || true

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "not a git repository" >&2; exit 1; }

churn=$(mktemp)
trap 'rm -f "$churn"' EXIT

git log --since="${months} months ago" --no-merges --name-only --pretty=format: -- "$@" \
  | grep -v '^$' | sort | uniq -c | awk '{c=$1; $1=""; sub(/^ /,""); print c "\t" $0}' > "$churn"

while IFS=$'\t' read -r commits path; do
  [ -f "$path" ] || continue
  lines=$(wc -l < "$path" | tr -d ' ')
  printf '%s\t%s\t%s\t%s\n' "$((lines * commits))" "$lines" "$commits" "$path"
done < "$churn" | sort -t$'\t' -k1,1nr
