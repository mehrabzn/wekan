#!/bin/sh
# Database dump plus the enterprise file volume. Run on the Docker host.
# Usage: deploy/scripts/backup.sh /var/backups/enterprise
set -eu
dest=${1:-./enterprise-backup}
stamp=$(date -u +%Y%m%dT%H%M%SZ)
out="$dest/$stamp"
mkdir -p "$out"
docker compose -f deploy/docker-compose.yml exec -T mongodb \
  mongodump --archive --db wekan > "$out/wekan.archive"
docker compose -f deploy/docker-compose.yml cp wekan:/data/enterprise-files "$out/enterprise-files"
docker compose -f deploy/docker-compose.yml cp wekan:/data/tls "$out/tls"
echo "Backup written to $out"
echo "The enterprise signing key is NOT in this directory. Keep ENTERPRISE_KEK_FILE with the backup, outside git."
