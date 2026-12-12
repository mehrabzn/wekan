#!/bin/sh
# Restore a backup created by backup.sh. This replaces the WeKan database
# and the enterprise file directory. The app is stopped for the restore.
# Usage: deploy/scripts/restore.sh /var/backups/enterprise/20261209T000000Z
set -eu
ROOT=$(CDPATH= cd -- "$(dirname "$0")/../.." && pwd)
compose() {
  docker compose -p enterprise -f "$ROOT/deploy/docker-compose.yml" "$@"
}
src=${1:?backup directory required}
test -f "$src/wekan.archive"
compose stop wekan
cid=$(compose ps -aq wekan)
test -n "$cid"
compose exec -T mongodb mongorestore --archive --drop --nsInclude='wekan.*' < "$src/wekan.archive"
compose start wekan
# The file volume is mounted only while the container is running, so the copy
# has to happen after start. docker cp into a stopped container never reaches it.
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if compose exec -T wekan true 2>/dev/null; then
    break
  fi
  sleep 1
done
if [ -d "$src/enterprise-files" ]; then
  compose exec -T wekan rm -rf /data/enterprise-files.restore
  compose cp "$src/enterprise-files" wekan:/data/enterprise-files.restore
  compose exec -T wekan sh -c 'rm -rf /data/enterprise-files && mv /data/enterprise-files.restore /data/enterprise-files'
fi
if [ -d "$src/tls" ]; then
  compose exec -T wekan rm -rf /data/tls.restore
  compose cp "$src/tls" wekan:/data/tls.restore
  compose exec -T wekan sh -c 'rm -rf /data/tls && mv /data/tls.restore /data/tls'
fi
echo "Restore finished. The wekan service was started again."
