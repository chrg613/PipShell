#!/bin/zsh
set -e
cd "${0:A:h}"
if ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=12?0:1)' 2>/dev/null || ! command -v npm >/dev/null; then
  export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
fi
if ! command -v node >/dev/null || ! command -v npm >/dev/null || ! node -e 'let [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=12?0:1)'; then
  print 'PipShell needs Node.js 22.12+ and npm. Install Node.js 24 LTS and run again.'
  exit 1
fi
if [[ ! -x node_modules/.bin/electron || ! -d node_modules/node-pty ]]; then
  print 'Installing PipShell dependencies in this directory…'
  npm ci --no-audit --no-fund
fi
exec npm start
