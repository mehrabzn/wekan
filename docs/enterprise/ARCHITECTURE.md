# Architecture

The product stays inside WeKan. Meteor is the client and server runtime, Blaze
renders the UI, and MongoDB is the database. Real-time updates use Meteor's
DDP WebSocket plus a dedicated WebSocket at `/enterprise-ws` for chat.
Replacing this with NestJS, Django or PostgreSQL would throw away the boards,
permissions, LDAP, OIDC, SAML, 2FA, backups and calendars WeKan already runs.

## What WeKan already provides

Verified in this tree, not reimplemented:

- Kanban boards, lists, swimlanes, cards, checklists, comments, attachments, labels, members, due dates, drag and drop
- Several Gantt board views (`board-view-gantt`, Frappe, dhtmlx) and numeric `linkType_gantt` arrays on cards. They are not the enterprise critical-path scheduler.
- Organizations, teams, custom board roles
- Accounts, password policy, account lockout, idle logout, TOTP (`accounts-2fa`), WebAuthn
- LDAP (`wekan-ldap`), OIDC (`wekan-oidc`), SAML (`wekan-accounts-saml`), CAS
- Jalali display conversion (`imports/lib/jalaliDate.js`) and Persian UI strings
- RTL layout when the WeKan language is right-to-left
- Audit chains, continuous backup, attachment storage, monitoring-related admin panels
- Excel and PDF export utilities, Docker packaging of upstream release bundles

## What this layer adds

`imports/enterprise/domain/service.js` is the application service. It talks to a
tiny database port (`find`, `findOne`, `insert`, `update`, `remove`). Tests use
an in-memory port. The Meteor process uses `meteorEnterpriseDb()` over
`enterprise_*` collections. Meteor methods are a thin `enterprise.invoke`
dispatcher. Every operation checks the dynamic grants in `imports/enterprise/lib/rbac.js`.
A WeKan site administrator (`isAdmin`) is treated as a super-admin so the first
operator cannot be locked out.

Chat messages are stored in Mongo and also broadcast on `/enterprise-ws`
(RFC 6455 frames, implemented in `imports/enterprise/lib/wsFrame.js` without the
`ws` package). Other DDP upgrade listeners are preserved.

Letters append events whose SHA-256 hash includes the previous hash. Ed25519
signatures are produced with Node `crypto`. Private keys are sealed with
AES-256-GCM under `ENTERPRISE_KEK` and are not returned to the client. An image
of a signature is not accepted as a signature.

LOM export builds real XLSX, ODS, DOCX (ZIP packages), SpreadsheetML `.xls`,
CSV, JSON, XML, HTML, TXT and PDF. PDF uses pdfkit and the bundled Unifont when
that font file is present, otherwise a Latin-only PDF that is still a valid
PDF. The simple PDF cannot draw Persian glyphs. The Docker image has pdfkit
because it is already a WeKan dependency, and Unifont is in `private/fonts`.

Files are written under `ENTERPRISE_FILES_PATH`, outside Meteor's public
directory. Downloads go through `/enterprise-api/files/:id` after a login token
check and an ACL check, with `X-Content-Type-Options: nosniff`.

## Explicit limits

- The upstream `Dockerfile` does not compile this source tree. `deploy/Dockerfile` does. That image was not built in the environment that added the modules.
- TLS files are validated, stored and rolled back on disk. Nginx does not reload itself from inside Meteor. `deploy/scripts/apply-tls.sh` reloads the proxy after the HTTPS server block is enabled. Let's Encrypt is not an in-app ACME client.
- Enterprise project copy duplicates tasks, dependencies, milestones and LOM. It does not clone WeKan boards. Linked board ids are cleared on the copy so two projects do not share one board by accident.
- CSV user import creates WeKan accounts with a random password that is not returned. An administrator sets a password afterwards.
- XLSX import reads the first worksheet, including deflated sheets and shared strings. It does not understand every Excel feature (pivot tables, multiple sheets, array formulas).
