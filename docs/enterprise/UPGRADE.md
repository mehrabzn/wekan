# Upgrade

1. Back up with `deploy/scripts/backup.sh` and keep the KEK file.
2. Pull the new revision of this repository.
3. Rebuild:

   ```sh
   docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d --build
   ```

Enterprise collections are schemaless. New fields are added by the service
when records are written. `seed` inserts missing preset roles and the nine
LOM templates; it does not delete roles you added.

The upstream WeKan `Dockerfile` and release zips do not carry this layer.
Upgrading by swapping in an official WeKan image removes the enterprise
modules. Keep using `deploy/Dockerfile`.

After a certificate change, reload the proxy with `deploy/scripts/apply-tls.sh`
only once the HTTPS server block is enabled.
