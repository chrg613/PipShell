#!/bin/zsh
# Explicit, post-test step only. Refuse to publish from an existing repo.
set -eu
cd "${0:A:h}"
if [[ "${1-}" != "--after-mac-test" ]]; then
  print 'Once you have tested the app and want a new private GitHub repository, run'
  print 'zsh Publish-Private.command --after-mac-test'
  exit 0
fi
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  print -u2 'Already in a Git worktree. Inspect the remotes and publish manually.'
  exit 1
fi
command -v gh >/dev/null || { print -u2 'GitHub CLI required. Install gh and sign in with gh auth login.'; exit 1; }
account=$(gh api user --jq .login)
repo="$account/PipShell"
if gh repo view "$repo" >/dev/null 2>&1; then
  print -u2 "$repo already exists. No changes made."
  exit 1
fi
files=(README.md .gitignore package.json package-lock.json main.js pty.js preload.js
  build-preview.js test.js physics.test.js Launch.command Install-Mac.command
  Publish-Private.command app/index.html app/shell.css app/ui.js app/pip.js
  app/duet.js app/flight.js app/sky.js app/sound.js shell/.zshenv shell/.zshrc)
for f in "${files[@]}"; do
  if [[ ! -f "$f" || -L "$f" ]]; then print -u2 "Missing or linked file: $f"; exit 1; fi
done
npm test
print -l "${files[@]}"
print "The listed source files will go to a new PRIVATE repo at https://github.com/$repo"
read -r "reply?Type $repo to confirm the account and upload: "
[[ "$reply" == "$repo" ]] || { print 'Cancelled.'; exit 1; }
git init -b main
git add -- "${files[@]}"
git commit -m 'Build PipShell with dancing companions and throw physics'
gh repo create "$repo" --private --source=. --remote=origin --push
gh repo view "$repo" --json url,visibility
