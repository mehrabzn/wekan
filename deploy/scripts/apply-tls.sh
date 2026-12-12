#!/bin/sh
# After Administration / Certificate installs a cert, the files are in the
# enterprise-data volume at /data/tls/current. This reloads nginx once the
# HTTPS server in deploy/nginx/nginx.conf has been enabled.
set -eu
docker compose -f deploy/docker-compose.yml exec -T proxy nginx -t
docker compose -f deploy/docker-compose.yml exec -T proxy nginx -s reload
echo "Proxy reloaded. If nginx -t failed, the certificate files are still stored and the previous files remain in /data/tls/previous."
