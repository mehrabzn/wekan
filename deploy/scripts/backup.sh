#!/bin/sh
# Database dump plus the enterprise file volume. Run on the Docker host.
# Usage: deploy/scripts/backup.sh /var/backups/enterprise
set -eu
ROOT=$(CDPATH= cd -- "$(dirname "$0")/../.." && pwd)
compose() {
  docker compose -p enterprise -f "$ROOT/deploy/docker-compose.yml" "$@"
}
dest=${1:-./enterprise-backup}
stamp=$(date -u +%Y%m%dT%H%M%SZ)
out="$dest/$stamp"
mkdir -p "$out"
compose exec -T mongodb mongodump --archive --db wekan > "$out/wekan.archive"
compose exec -T wekan mkdir -p /data/enterprise-files /data/tls
compose cp wekan:/data/enterprise-files "$out/enterprise-files"
compose cp wekan:/data/tls "$out/tls"
test -s "$out/wekan.archive"
echo "Backup written to $out"
echo "The enterprise signing key is NOT in this directory. Keep ENTERPRISE_KEK_FILE with the backup, outside git."
