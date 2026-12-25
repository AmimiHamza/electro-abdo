#!/usr/bin/env bash
# Builds /opt/electroabdo/src.tgz into /opt/electroabdo/app.new on the server,
# with a memory cap so the other sites are not affected. See README.md.
set -euo pipefail
R=/opt/electroabdo; rm -rf $R/app.new; mkdir -p $R/app.new; tar -xzf $R/src.tgz -C $R/app.new
install -d -m 750 -o electroabdo -g electroabdo /var/lib/electroabdo /var/lib/electroabdo/uploads
mkdir -p $R/app.new/public; rm -rf $R/app.new/public/uploads; ln -s /var/lib/electroabdo/uploads $R/app.new/public/uploads
chown -R electroabdo:electroabdo $R/app.new
systemd-run --quiet --wait --pipe --collect -p MemoryMax=2200M -p MemorySwapMax=1G -p Nice=15 -p User=electroabdo -p WorkingDirectory=$R/app.new -p EnvironmentFile=/etc/electroabdo/env -E HOME=/var/lib/electroabdo -E NEXT_TELEMETRY_DISABLED=1 -E NODE_OPTIONS=--max-old-space-size=1536 \
 bash -o pipefail -c 'npx --yes npm@11.21.3 ci --no-fund --no-audit 2>&1 | tail -4 && npm run build 2>&1 | grep -vE "^[├│└┌]" | tail -25; exit ${PIPESTATUS[0]}'
test -f $R/app.new/.next/BUILD_ID && echo "BUILD OK"; free -m | sed -n 2p
