#!/usr/bin/env bash
# Deploys to Hostinger over SSH. Uses your SSH key, or SSHPASS if it is set. Never put a password in this file.
#   HOST=user@address [PORT=65002] scripts/deploy-hostinger.sh
set -euo pipefail
: "${HOST:?set HOST=user@address}"
PORT="${PORT:-65002}"
APP=syscan-app
SITE=domains/syscan.ca
cd "$(dirname "$0")/.."

ssh_cmd=(ssh -p "$PORT" -o StrictHostKeyChecking=accept-new)
[ -n "${SSHPASS:-}" ] && ssh_cmd=(sshpass -eSSHPASS "${ssh_cmd[@]}")
remote() { "${ssh_cmd[@]}" "$HOST" "$@"; }

npm run build

# Keep a copy of what is live, including the database, before changing anything.
remote "set -e; b=~/syscan-backup/\$(date +%Y%m%d-%H%M%S); mkdir -p \$b; tar czf \$b/public_html.tgz -C ~/$SITE public_html; \
  for d in $APP syscan-data; do [ -d ~/\$d ] && tar czf \$b/\$d.tgz --exclude=node_modules -C ~ \$d || true; done"

COPYFILE_DISABLE=1 tar czf - app.cjs server/index.js server/db.js package.json package-lock.json dist |
  remote "set -e; mkdir -p ~/$APP/tmp; cd ~/$APP; rm -rf dist; tar xzf -; \
    PATH=/opt/alt/alt-nodejs22/root/usr/bin:\$PATH npm ci --omit=dev --no-audit --no-fund"

# Old hashed assets stay, so visitors with the previous page open are not left with missing files.
COPYFILE_DISABLE=1 tar czf - -C dist . | remote "set -e; cd ~/$SITE/public_html; tar xzf -"
COPYFILE_DISABLE=1 tar czf - -C deploy .htaccess | remote "set -e; cd ~/$SITE/public_html; tar xzf -; sed -i \"s|__HOME__|\$HOME|g\" .htaccess; \
  rm -f default.php; touch ~/$APP/tmp/restart.txt"
echo "Deployed."
