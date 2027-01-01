#!/usr/bin/env bash
# A page that is already open fetches its parts when they are asked for, by names that change with every release.
# So the parts of the last releases are published too, or buttons on that page would stop working.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
for commit in $(git rev-list --first-parent --skip=1 -n "${1:-8}" HEAD); do
  git worktree add --quiet --detach "$work/$commit" "$commit"
  ln -s "$PWD/node_modules" "$work/$commit/node_modules"
  # An old release may not build with today's libraries. It is then left out.
  if (cd "$work/$commit" && npx vite build --logLevel error); then
    cp -r --update=none "$work/$commit/dist/assets/." dist/assets/ || true
    echo "Kept the parts of ${commit:0:7}"
  else
    echo "Left out ${commit:0:7}"
  fi
  git worktree remove --force "$work/$commit"
done
