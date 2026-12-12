# API

Authenticated Meteor method:

```
Meteor.call('enterprise.invoke', operation, arguments, callback)
```

The connection must be a signed-in user. Disabled users are rejected. The
client IP is checked against the allow and deny lists. Calls are rate limited.

Binary results (exports, backups, file reads) come back as
`{ dataBase64, mime, extension, filename }`.

HTTP:

- `GET /enterprise-api/health` — no authentication, body `{ok:true,service}`
- `GET /enterprise-api/files/:fileId` — header `X-Login-Token`, attachment download
- `GET /enterprise-ws` — WebSocket. First text frame `{t:'auth', token}`. Then `{t:'send', conversationId, text}`, `{t:'typing', conversationId, on}`, `{t:'read', messageId}`.

Operations:

- settings.get, settings.admin, settings.update
- rbac.list, rbac.upsert, rbac.assign, rbac.me
- org.department, org.department.remove, org.position, org.tree
- users.profile, users.disable, users.logout, users.password, users.import, users.directory
- projects.create, projects.update, projects.milestone, projects.archive, projects.remove, projects.copy, projects.linkBoard, projects.addMember, projects.list
- tasks.upsert, tasks.status, tasks.comment, tasks.list
- gantt.dependency, gantt.schedule, gantt.reschedule, gantt.baseline, gantt.reconcile, gantt.export
- chat.create, chat.list, chat.messages, chat.send, chat.edit, chat.delete, chat.react, chat.pin, chat.read, chat.search
- letters.create, letters.update, letters.transition, letters.refer, letters.reply, letters.key, letters.sign, letters.verify, letters.list, letters.history
- lom.create, lom.fromTemplate, lom.template, lom.item, lom.remove, lom.duplicate, lom.totals, lom.snapshot, lom.compare, lom.preview, lom.commit, lom.export, lom.list
- files.save, files.read, documents.create, documents.version, documents.list
- dashboard
- reports.run, reports.export
- notifications.list, notifications.read, notifications.prefs
- admin.monitor, admin.tls.install, admin.tls.rollback, admin.tls.status, admin.backup, admin.restore, admin.webhook, admin.webhook.test, admin.deadlines

Publications: `enterprise.notifications`, `enterprise.conversations`,
`enterprise.messages` (participant check).

Errors use Meteor.Error codes such as `not-authorized`, `not-found`,
`bad-transition`, `chain-broken`, `bad-certificate`, `bad-webhook`,
`rate-limited`, `ip-rejected`, `signing-key-not-configured`.
