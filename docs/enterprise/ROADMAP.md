# Roadmap

The phase numbers are section 21 of the Persian specification.
The status matches `PROGRESS.md` after round 6. A phase is not done
while a row there is still partial or missing.

| Phase | Spec | What is in the tree | State |
| --- | --- | --- | --- |
| 1 | Requirements and architecture | `ARCHITECTURE.md` and this file | Done |
| 2 | Data model | `enterprise_*` collections in the same MongoDB database | Done for those collections |
| 3 | UI system | Enterprise shell: RTL, Persian/English, Jalali, light/dark | Partial. No collapsible sidebar or global search. |
| 4 | Authentication and RBAC | Enterprise grants on `enterprise.invoke`. Login is WeKan, including its LDAP, OIDC, SAML and TOTP. | Enterprise RBAC done. Providers are WeKan's. |
| 5 | Users and organization | Departments, disable, logout, CSV and Excel import, password set | Partial. Excel import is implemented and was not repeated in the browser this round. |
| 6 | Projects and Kanban | Projects, board link, status columns, drag, checklist, spent minutes, subtask | Partial. No project dependency and no card detail page. Drag, checklist and subtask were stored in the browser this round. |
| 7 | Gantt | CPM, critical path, baseline, Jalali PDF chart, Excel | Done for the chart and the exports that were opened. |
| 8 | Chat | Messages, reply, forward, pin, react, voice file | Partial. Voice was stored and a player was shown. The clip length was 0:00 on a fake microphone. |
| 9 | Correspondence | Incoming/outgoing form, attachment field, refer, reply, Ed25519, hash chain | Partial. Signing was verified. A new letter with a file was not created this round. |
| 10 | LOM | Templates, items, column-mapping form, ten export formats | Partial. Mapping UI exists and was not used with a new file this round. |
| 11 | Documents | Versions, DOCX and XLSX preview through LibreOffice, text fallback | Partial. XLSX preview returned a PDF plus the extracted row. |
| 12 | Security administration | Password policy, IP lists, rate limit, certificate install and rollback, ClamAV, monitoring, encrypted backup | Partial. Let's Encrypt was not issued. |
| 13 | Dashboard and reports | Counts, progress, letters, activity, member performance, notifications, report export | Partial. The new dashboard blocks ship in this round. Not every report kind was clicked. |
| 14 | Tests | `tests/enterprise.test.cjs` (11 tests) | Partial. `meteor test` was not run. |
| 15 | Docker | Compose app, MongoDB, nginx. Proxy waits for the app health check. | Done for the stack that was booted. |
| 16 | Documentation | `docs/enterprise/`, including install, upgrade, and this roadmap | Done for the behavior this round records, including the gaps. |
