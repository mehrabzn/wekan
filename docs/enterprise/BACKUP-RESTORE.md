# Backup and restore

Two mechanisms exist. Use both if you need the whole product back.

## Whole instance

`deploy/scripts/backup.sh /var/backups/enterprise` runs `mongodump` of the
`wekan` database and copies `/data/enterprise-files` and `/data/tls` out of
the app container.

`deploy/scripts/restore.sh <directory>` stops the app, runs
`mongorestore --drop` for that database, copies `/data/enterprise-files` and
`/data/tls` back while the container is running (the volume is not visible
to a copy into a stopped container), and starts the app again. The script
was run against this stack: after the dump, the project rows, a chat message,
a card, and the stored DOCX were removed, and the restore brought them back.
The DOCX bytes matched the checksum taken before the wipe.

The signing key is not inside the dump. Store `/etc/enterprise/kek` with the
backup, in a different place from the git clone.

## Enterprise collections only

An administrator downloads an `EPM1` file from Administration / Backup. It is
AES-256-GCM with the KEK. Restore asks for the confirmation text `RESTORE` and
replaces the enterprise collections found in the file. It does not restore
WeKan boards or the on-disk file bodies. The round trip is covered by
`tests/enterprise.test.cjs`.

WeKan also has its own continuous backup in the admin panel. That feature is
unchanged.
