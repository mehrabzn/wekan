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
    # Background. A foreground clamd would hold this script and Node would never listen,
    # so nginx would answer 502 for as long as the container lived.
    clamd >/tmp/clamd.log 2>&1 &
  else
    echo "[enterprise] ClamAV signatures are missing; uploads will not be scanned" >&2
  fi
fi
exec "$@"
