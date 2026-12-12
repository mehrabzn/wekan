# Database

MongoDB database named by `MONGO_URL` (Compose uses `wekan`). Enterprise data
is a set of collections beside WeKan's own. Client writes are denied; methods
are the only writers.

| Collection | Contents |
| --- | --- |
| enterprise_roles | Preset and custom roles, permission names |
| enterprise_assignments | userId, roleId, scope (`global`, `project`, `department`), scopeId |
| enterprise_departments | name, code, parentId, managerId |
| enterprise_positions | name, departmentId |
| enterprise_profiles | department, position, locale, calendar, theme, disabled, sessionsRevokedAt |
| enterprise_projects | code, status, dates, budget, members, milestones, boardIds, confidentiality |
| enterprise_tasks | schedule fields, status, cardId, checklist, spentMinutes, parentTaskId |
| enterprise_task_deps | predecessorId, successorId, type FS/SS/FF/SF, lagDays |
| enterprise_task_comments | task comments |
| enterprise_baselines | saved CPM rows |
| enterprise_conversations | direct, group, org, project |
| enterprise_messages | text, history, deletedAt, reactions, readBy, attachments |
| enterprise_letters | workflow status, number, body, parties |
| enterprise_letter_events | append-only hash chain |
| enterprise_signatures | Ed25519 signature and the snapshot that was signed |
| enterprise_signing_keys | public PEM and AES-GCM sealed private key |
| enterprise_lom_lists | per-project lists and custom fields |
| enterprise_lom_items | equipment rows, deletedAt for history |
| enterprise_lom_templates | system and custom templates |
| enterprise_lom_versions | snapshots for compare |
| enterprise_import_previews | validated import waiting for commit |
| enterprise_documents | versions and ACL |
| enterprise_notifications | per-user notices |
| enterprise_notification_prefs | in-app and email switches |
| enterprise_audit | actor, action, entity |
| enterprise_settings | singleton `_id: singleton` |
| enterprise_tls | certificate metadata and sealed key |
| enterprise_backups | metadata only; the ciphertext is downloaded |
| enterprise_webhooks | URL and event names |

File bytes are not in Mongo. They live on disk under `ENTERPRISE_FILES_PATH`
as `<root>/<id[0:2]>/<id>` plus a sidecar JSON name and type.

Dates are ISO-8601 strings in the enterprise collections. WeKan card dates
written by the gantt sync are JavaScript dates in the `cards` collection.
