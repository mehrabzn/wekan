# Upgrade

From a round 5 install on Ubuntu to this revision, without replacing the
database, the uploaded files, the env file, or `/etc/enterprise/kek`.

Run these on the host, from the clone you already use (the directory that
contains `deploy/docker-compose.yml`).

## 1. Back up first

```sh
sudo mkdir -p /var/backups/enterprise
deploy/scripts/backup.sh /var/backups/enterprise
```

Confirm the new directory contains `wekan.archive` and `enterprise-files`.
Copy `/etc/enterprise/kek` to the same backup location, outside git. The
script does not copy the key.

Do not run `docker compose down -v`. That deletes the database volume.

## 2. Pull

```sh
git pull --ff-only origin main
```

Leave `/etc/enterprise/wekan.env` and `/etc/enterprise/kek` where they are.
This upgrade does not change their names.

## 3. Rebuild and start

```sh
docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d --build
```

`build` alone does not start containers. `up -d --build` rebuilds the app
image and recreates the app container. The named volumes `enterprise-db` and
`enterprise-data` are kept. MongoDB is not reinitialized.

If the build needs a proxy:

```sh
docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml build \
  --build-arg HTTP_PROXY=http://proxy.example:3128 \
  --build-arg HTTPS_PROXY=http://proxy.example:3128
docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d
```

## 4. Confirm

```sh
docker compose -p enterprise ps
curl -fsS http://127.0.0.1/enterprise-api/health
```

Wait until `enterprise-wekan-1` is `healthy`. A 502 while it is
`health: starting` means Node is not listening yet. The first start of a
new image is often one to three minutes.

Then sign in and open `/enterprise`. Projects, letters and uploaded files
from before the upgrade are still there. `seed` adds any missing preset
roles and the built-in equipment templates. It does not delete roles or
projects you added.

There is no separate migration command. Enterprise collections are
schemaless. New fields are written when a record is saved.

The upstream WeKan image does not contain this layer. Do not replace
`deploy/Dockerfile` with a release zip.
