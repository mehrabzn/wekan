# Troubleshooting

**`/enterprise` redirects to sign-in.** The route uses the same signed-in
guard as the rest of WeKan. Finish login, then open the URL again.

**Every enterprise action says not authorized.** The account is not a site
admin and has no role assignment. Add the user as a project member, or assign
a role. Imported users also cannot sign in until an administrator sets a
password.

**Signing says the key is not configured.** `ENTERPRISE_KEK` or
`ENTERPRISE_KEK_FILE` is missing or is not 32 bytes (64 hex characters).
The process logs a warning at startup and does not print the key.

**Chat stays on `ddp`.** The browser could not open `/enterprise-ws`. DDP
still sends messages. Check that the proxy forwards `Upgrade` and
`Connection`. The compose nginx config does.

**Excel import fails.** The reader understands the first sheet, shared
strings, and deflated ZIP entries. It does not understand multiple sheets or
workbooks that are not OOXML. Export CSV from Excel and import that.

**PDF has boxes instead of Persian.** The fallback PDF uses Helvetica. Install
the image built from this repo so pdfkit can embed
`private/fonts/unifont/unifont-17.0.05.otf`.

**HTTPS does not turn on after installing a certificate.** The files are in
the volume. The nginx server block for port 443 is commented out until you
enable it and reload. A bad certificate does not replace a running listener
by itself.

**Backup restore did not bring boards back.** The in-app backup is only the
enterprise collections. Use the mongodump script for boards and cards.

**Container DNS works and TCP between containers times out.** Docker's
nftables rules are in place, and `iptables-legacy -L FORWARD` still shows
policy `DROP` with no rule for the Compose bridge. Packets are dropped by
the legacy table. On the host that has that leftover table,
`sudo iptables-legacy -P FORWARD ACCEPT` lets the bridge through. A normal
Ubuntu Server install of Docker Engine does not need that command, and it
is not part of Installation.
