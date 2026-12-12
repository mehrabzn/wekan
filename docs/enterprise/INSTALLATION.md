# Installation

Ubuntu Server, Docker Compose, private network. These steps were run on
Ubuntu 24.04. Do not publish this application on the public internet from
these files without your own review.

The three services share Compose's default bridge. nginx reaches the app at
`http://wekan:3000`. The app reaches MongoDB at `mongodb://mongodb:27017/wekan`.
No extra firewall script is part of this install.

## Prerequisites

Docker Engine and the Compose plugin, from Docker's Ubuntu repository:

```sh
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
```

Log out and back in so the `docker` group applies. Until then, run the
compose commands with `sudo`.

`docker --version` and `docker compose version` should both print a version.

## Clone

```sh
git clone https://github.com/mehrabzn/wekan.git
cd wekan
```

## Key and environment

The signing key stays outside the repository. It is 32 bytes, written as 64
hex characters.

```sh
sudo mkdir -p /etc/enterprise
sudo openssl rand -hex 32 | sudo tee /etc/enterprise/kek >/dev/null
sudo chmod 600 /etc/enterprise/kek
sudo cp deploy/env.example /etc/enterprise/wekan.env
sudo chown "$USER" /etc/enterprise/wekan.env
sudo chmod 600 /etc/enterprise/wekan.env
```

The env file is read by the account that runs `docker compose`, so that
account has to own it. The key file stays root-owned; the container reads
it.

Edit `/etc/enterprise/wekan.env`. Set `ROOT_URL` to the address users type
in the browser, including the port if it is not 80. For a machine you open
as `http://127.0.0.1`:

```sh
ROOT_URL=http://127.0.0.1
HTTP_PORT=80
HTTPS_PORT=443
ENTERPRISE_KEK_FILE=/etc/enterprise/kek
```

`MAIL_URL` can stay empty. Mail links use `ROOT_URL`, so a localhost value
only works on that machine.

## Start

From the repository root:

```sh
docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d --build
```

The first build compiles Meteor and downloads the ClamAV signature database,
LibreOffice, and Chromium. It needs outbound network access and several
gigabytes of disk. Later builds reuse Docker's cache when the source has
not changed.

Watch the app until it is healthy:

```sh
docker compose -p enterprise ps
curl -fsS http://127.0.0.1/enterprise-api/health
```

A healthy process returns `{"ok":true,"service":"enterprise"}`. The first
boot can take a few minutes after the image exists.

## First administrator

Open `ROOT_URL` in a browser. The first account created at `/sign-up` is
the WeKan administrator. Use a long password. Site administrators pass every
enterprise permission check.

Then open `/enterprise`.

## Ports

| Port | What it is |
| --- | --- |
| `HTTP_PORT` (80) | nginx, proxied to the app |
| `HTTPS_PORT` (443) | reserved; the HTTPS server block ships commented out |
| 3000 | app, not published on the host |
| 27017 | MongoDB, not published on the host |

## Optional demo data

Leave this unset for a normal install. Setting `ENTERPRISE_SEED_DEMO=1` in
the env file creates a user named `admin` when that username does not exist,
and Persian sample projects when the database has none. The password used
for a user this flag creates is `ENTERPRISE_DEMO_PASSWORD`, or
`Demo-Admin-1405!` when that variable is empty. It does not reset a password
you already chose at sign-up.

## Backup

```sh
sudo mkdir -p /var/backups/enterprise
deploy/scripts/backup.sh /var/backups/enterprise
```

Restore stops the app, loads the dump, copies the files back, and starts
the app again:

```sh
deploy/scripts/restore.sh /var/backups/enterprise/<stamp>
```

Keep `/etc/enterprise/kek` with the backup, outside the dump.

## Common problems

**Health check does not answer yet.** `docker compose -p enterprise ps` shows
the app as `health: starting` while Meteor opens MongoDB. Wait, then read
`docker compose -p enterprise logs wekan`.

**`/enterprise` redirects to sign-in.** Sign in, then open it again.

**Every enterprise action says not authorized.** The account is not a site
admin. The first registered account is the administrator. Later accounts
need a role.

**Signing says the key is not configured.** `ENTERPRISE_KEK_FILE` must be a
file of 64 hex characters, mounted by the compose file. The process does not
print the key.

**Containers resolve each other's names but TCP times out.** On a normal
Ubuntu Server this stack reaches MongoDB and nginx across the Compose
bridge with no extra rules. A host that still has an old `iptables-legacy`
filter table whose `FORWARD` policy is `DROP`, while Docker 29 writes its
rules with nftables, drops that traffic. That is a broken host firewall, not
a step in this install. See Troubleshooting.

**Build fails downloading ClamAV signatures or Meteor.** The build needs
outbound HTTPS. Run the same compose command again; finished layers are
cached.

WeKan's own release `Dockerfile` does not contain this layer. Use
`deploy/Dockerfile`.
