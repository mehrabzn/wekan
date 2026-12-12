#!/bin/sh
# Start ClamAV when the signature database is in the image, then the app.
# clamscan is the fallback when the daemon is not listening.
set -eu
if [ -x /usr/sbin/clamd ]; then
  mkdir -p /run/clamav
  if id clamav >/dev/null 2>&1; then
    chown clamav:clamav /run/clamav || true
  fi
  if [ -f /var/lib/clamav/main.cvd ] || [ -f /var/lib/clamav/main.cld ] || [ -f /var/lib/clamav/daily.cvd ] || [ -f /var/lib/clamav/daily.cld ]; then
    clamd || echo "[enterprise] clamd did not start; uploads will use clamscan" >&2
  else
    echo "[enterprise] ClamAV signatures are missing; uploads will not be scanned" >&2
  fi
fi
exec "$@"
