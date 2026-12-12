#!/bin/sh
# Restore a backup created by backup.sh. This replaces the WeKan database.
# Usage: deploy/scripts/restore.sh /var/backups/enterprise/20261209T000000Z
set -eu
src=${1:?backup directory required}
test -f "$src/wekan.archive"
docker compose -f deploy/docker-compose.yml exec -T mongodb \
  mongorestore --archive --drop --nsInclude=wekan.* < "$src/wekan.archive"
docker compose -f deploy/docker-compose.yml cp "$src/enterprise-files" wekan:/data/enterprise-files
if [ -d "$src/tls" ]; then
  docker compose -f deploy/docker-compose.yml cp "$src/tls" wekan:/data/tls
fi
echo "Restore finished. Restart the wekan service."
