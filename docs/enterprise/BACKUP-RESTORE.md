# Backup and restore

Two mechanisms exist. Use both if you need the whole product back.

## Whole instance

`deploy/scripts/backup.sh /var/backups/enterprise` runs `mongodump` of the
`wekan` database and copies `/data/enterprise-files` and `/data/tls` out of
the app container.

`deploy/scripts/restore.sh <directory>` runs `mongorestore --drop` for that
database and copies the files back. Stop writers first if you can. The script
was not executed in the environment that added it; it is a thin wrapper around
the MongoDB tools inside the `mongo:7` image.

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
