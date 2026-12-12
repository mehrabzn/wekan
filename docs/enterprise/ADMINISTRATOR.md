# Administrator guide

Sign in as a WeKan site administrator. The header grid icon opens `/enterprise`.
Administration is the last section.

## General

Organization name, system name, default language and calendar are stored in
`enterprise_settings`. Language in the shell (Persian or English) is a
per-browser choice. WeKan's own language pack is separate and already includes
Persian.

## People and departments

Organization creates departments. CSV import uses a header
`username,fullname,email,department,position`. New accounts get a random
password that the server discards. Set a password on the same form before
telling the person to sign in. Disable sets WeKan `loginDisabled` and clears
resume tokens. Logout clears tokens and closes server sessions when Meteor
exposes them.

## Roles

`rbac.upsert` and `rbac.assign` are the API. The presets are super-admin,
system-admin, organization-manager, project-manager, project-member,
department-manager, auditor and read-only. Assignments are global or limited
to one project or department. The super-admin preset cannot be rewritten.
There is no separate role-editor screen yet; use the method or grant access by
adding a project member (project-member or project-manager on that project).

## Security

Password length and character classes apply when an admin sets a password
through the enterprise form. IP allow and deny lists are checked on WeKan
login attempts and on `enterprise.invoke`. A rate limit applies per user to
that method. Upload size and extension lists apply to enterprise files.
SVG and HTML are not in the default extension list.

TOTP, LDAP, OIDC and SAML are configured in WeKan's admin panel. This page
does not copy those settings.

## Certificate

Paste a PEM certificate and its private key. The server checks that the key
matches the certificate, stores the key encrypted, and writes
`/data/tls/current/fullchain.pem` and `privkey.pem`. The key is not shown
again. Rollback swaps `current` and `previous`. Then enable the HTTPS server
in `deploy/nginx/nginx.conf` and run `deploy/scripts/apply-tls.sh`.
Until that reload, TLS is stored and not yet serving traffic.

Let's Encrypt is not requested by the application. Use certbot on the host
and paste the resulting full chain, or mount those files yourself.

## Backup

The in-app backup is an encrypted zip of the `enterprise_*` collections. It
needs `ENTERPRISE_KEK`. It does not replace a MongoDB dump of the whole WeKan
database. Use `deploy/scripts/backup.sh` for mongodump plus the file and TLS
directories. Restore of the in-app file requires the confirmation text
`RESTORE`.

## Monitoring

Refresh shows load average, memory, process memory, disk free on the file
volume, a Mongo ping, and the number of enterprise WebSocket clients.
