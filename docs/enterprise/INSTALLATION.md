# Installation

Target: Ubuntu Server, Docker Compose, private network. Do not publish this
application on the public internet from these files without your own review.

1. Install Docker Engine and the Compose plugin.
2. Create a key file outside the repository:

   ```sh
   sudo mkdir -p /etc/enterprise
   sudo openssl rand -hex 32 | sudo tee /etc/enterprise/kek >/dev/null
   sudo chmod 600 /etc/enterprise/kek
   ```

3. Copy `deploy/env.example` to `/etc/enterprise/wekan.env` and set `ROOT_URL`
   and `ENTERPRISE_KEK_FILE=/etc/enterprise/kek`.
4. From the repository root:

   ```sh
   docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d --build
   ```

5. Open `ROOT_URL`, create the first WeKan account, and in WeKan's admin panel
   mark that user as an administrator. Site administrators pass every
   enterprise permission check.
6. Open `/enterprise`.

The first build compiles Meteor. It is large and needs outbound network access
to Meteor's installers and npm.

`MONGO_URL`, `ROOT_URL` and the key file are environment and volume mounts.
They are not committed.

Health check: `GET /enterprise-api/health` returns `{"ok":true,"service":"enterprise"}`.

WeKan's own release `Dockerfile` does not contain this layer. Use
`deploy/Dockerfile`.
