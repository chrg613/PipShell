#!/bin/zsh
# Optional per-user launcher. Does not change login items or dotfiles.
set -eu
cd "${0:A:h}"
if [[ "$OSTYPE" != darwin* ]]; then print -u2 'Run this on your Mac.'; exit 1; fi
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=12?0:1)' 2>/dev/null || ! command -v npm >/dev/null; then
  export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
fi
if ! command -v node >/dev/null || ! command -v npm >/dev/null || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=12?0:1)'; then
  print -u2 'Install Node.js 22.12 or newer with npm, then retry.'
  exit 1
fi
appdir="$HOME/Applications"
target="$appdir/PipShell.app"
if [[ -e "$target" || -L "$target" ]]; then
  print -u2 "A launcher already exists at $target. Move the old one aside before reinstalling."
  exit 1
fi
mkdir -p "$appdir" "$HOME/Library/Logs"
if [[ ! -x node_modules/.bin/electron || ! -d node_modules/node-pty ]]; then
  npm ci --no-audit --no-fund
fi
node -e 'require("electron")'
# osacompile builds a local Finder launcher. Encode paths as AppleScript strings,
# then ask AppleScript to quote each argument for the shell.
node <<'JS'
const {execFileSync}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),home=require('node:os').homedir()
const project=process.cwd(),binary=require('electron'),bin=path.dirname(process.execPath)
const dest=path.join(home,'Applications','PipShell.app')
if(!fs.existsSync(binary))throw Error('Electron download incomplete')
for(const value of [project,binary,bin])if(/[\r\n]/.test(value))throw Error('Use a path without line breaks')
const q=JSON.stringify
const code=[
  'on run',
  '  set projectDir to quoted form of '+q(project),
  '  set executableFile to quoted form of '+q(binary),
  '  set toolsDir to quoted form of '+q(bin+':/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin'),
  '  set logFile to quoted form of '+q(path.join(home,'Library','Logs','PipShell.log')),
  '  do shell script "cd " & projectDir & " && export PATH=" & toolsDir & " && /usr/bin/nohup " & executableFile & " . </dev/null >>" & logFile & " 2>&1 &"',
  'end run'
].join('\n')
execFileSync('/usr/bin/osacompile',['-o',dest,'-e',code],{stdio:'inherit'})
console.log('Installed '+dest)
JS
print 'Keep this project folder in place. Drag the launcher from ~/Applications to your Dock if desired.'
open "$target"
