# Roadmap

The phase numbers are the ones in the Persian specification, section 21.
Work stays on the WeKan Meteor/MongoDB architecture described in
`ARCHITECTURE.md`.

| Phase | Spec | Mapping onto WeKan | State |
| --- | --- | --- | --- |
| 1 | Requirements and architecture | This document and `ARCHITECTURE.md` | Done |
| 2 | Data model | `enterprise_*` Mongo collections. No second database. | Done for the enterprise documents. WeKan collections are unchanged. |
| 3 | UI system | Enterprise shell: RTL, Persian/English, Jalali/Gregorian entry, light/dark. WeKan's own screens keep their current UI, with the fork's dark colors available as an opt-in class. | Partial |
| 4 | Authentication and RBAC | New dynamic grants enforced in the service and in `enterprise.invoke`. Login still uses WeKan accounts, 2FA, LDAP, OIDC and SAML. | Enterprise RBAC done. Authentication providers are WeKan's, not a new stack. |
| 5 | Users and organization | Departments, positions, profiles, disable, session revoke, CSV import, password set. | Partial. No Excel user import. Imported users have no known password until an admin sets one. |
| 6 | Projects and Kanban | Enterprise projects link to existing boards. Enterprise tasks have their own status columns. Full card UI remains WeKan. | Partial. Checklist, subtask and time fields are accepted by `tasks.upsert` and are not all on the project form. |
| 7 | Gantt | CPM with FS/SS/FF/SF, critical path, baseline, variance, drag reschedule, card date write-back, XLSX and PDF. | Algorithm and API tested. The chart UI was not exercised in a browser. |
| 8 | Chat | Mongo plus `/enterprise-ws`, with DDP fallback. | Core path implemented. Voice is a 5 second MediaRecorder clip, not a call. Browser not exercised. |
| 9 | Correspondence | Workflow, numbers, referral, reply, hash chain, Ed25519. | Core path tested. The form does not upload letter files or split incoming/outgoing into two wizards (`direction` exists on the API). |
| 10 | LOM | Templates, items, validation, CSV and simple XLSX import, ten export formats, versions. | API tested. Import mapping in the UI is automatic for four English headers, not a full column picker. |
| 11 | Documents | Versions and ACL, private disk storage, authenticated download. | API tested. No in-browser preview (PDF.js is not wired to these files). |
| 12 | Security administration | Password policy for enterprise password changes, IP allow/deny on login and enterprise calls, rate limit, TLS store/validate/rollback, monitoring snapshot, encrypted backup. | Partial. CSP, HSTS and HTTPS redirect are nginx settings, not applied by saving a checkbox. No antivirus scan of uploads. No in-app Let's Encrypt. |
| 13 | Dashboard and reports | Counts from real collections. Report tables export to XLSX and PDF. | Dashboard and the listed reports exist. Charts are CSS bars of stored progress, not a separate analytics warehouse. |
| 14 | Tests | `node tests/enterprise.test.cjs` covers the domain. The full WeKan Meteor suite was not run. | Partial |
| 15 | Docker | `deploy/docker-compose.yml` and `deploy/Dockerfile`. | Files written. The image was not built here. |
| 16 | Documentation | `docs/enterprise/` | Done for the behavior that exists, including the gaps above. |
