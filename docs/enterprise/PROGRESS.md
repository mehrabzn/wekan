# Progress

Round 6, compared with the Persian specification section by section.
A line is done only when the server stores it and a test or a browser
action showed the result. Screenshots are in the run artifacts.

## Spec comparison

| Spec | Status | Evidence |
| --- | --- | --- |
| 1 Principles | Partial | Persian/English, RTL, Jalali, on-prem Docker, RBAC on enterprise methods, audit rows. Not every button in WeKan's own UI was retested. No Redis, Postgres, or a separate public API product. |
| 2 Dashboard | Partial | Counts, progress bars, recent letters were already shown. Round 6 adds recent audit activity, member performance (done/assigned), and the notification list with mark-read. Unit test covers the numbers. The new blocks are on the page after this image is running. |
| 3 Projects | Partial | Create, status, progress, budget, archive, copy, board link, members. No project-to-project dependency. Confidentiality and goals are accepted by the update API and are not a full form. |
| 4 Kanban | Partial | Columns, drag onto Done stored `status: done` for کابل‌کشی (screenshot `task-drag`). Checklist, 45 minutes, and subtask آزمایش فیبر are stored on نصب تجهیزات (`task-checklist`). No per-card detail route, no multi-assignee picker, no card file upload, no advanced filter. |
| 5 Gantt | Done for the chart that was opened | Bars, critical path, FS links, baseline API, Jalali PDF with the drawn chart, Excel. Zoom buttons change the scale. Drag-to-reschedule on the chart was not repeated this round. |
| 6 Chat | Partial | Text, reply, forward, react, pin are in the UI. A voice clip `voice.webm` was stored and the thread shows a player (`chat-voice`). The player reads 0:00 because the browser used a fake microphone. Online presence and typing are not a full directory. |
| 7 Letters | Partial | Incoming letter, number, refer, reply, hash chain. Ed25519 sign returned `intact: true` and a signature row (`letter-signed`). The create form has direction and a file field. A new letter with an attachment was not created in this browser pass. |
| 8 LOM | Partial | Templates, one equipment row, ten export formats in the API test. The column-mapping form exists after inspect. It was not exercised with a new file this round. No logo or page numbers on the Excel export. |
| 9 Users and org | Partial | Department, disable, force logout, password set, CSV and Excel import on the organization form and in `importUsers`. Excel import was not repeated in the browser this round. LDAP/OIDC/SAML stay in WeKan. |
| 10 RBAC | Done for enterprise calls | Preset roles and `enterprise.invoke` checks. Unit test still passes. Not every WeKan method is behind these grants. |
| 11 Admin | Partial | Org name, password length, IP lists, rate limit, certificate install/rollback, monitoring JSON, encrypted collection backup. ClamAV scan is in the image. Let's Encrypt was not issued. CSP, HSTS, and HTTPS redirect are not applied by a checkbox. No scheduled backup. |
| 12 Files | Partial | Upload, download, versions, DOCX and XLSX layout preview. `preview.xlsx` shows a PDF object plus the extracted row کابل فیبر / 12 (`xlsx-layout-preview`). The PDF pane was dark in the headless shot; the extracted sheet was readable. No file search. |
| 13 Notifications | Partial | Stored on send, deadline scan, and letter status. The dashboard lists them and mark-read calls `notifications.read`. Email is sent only when `MAIL_URL` is set. No separate notification preferences screen. |
| 14 Reports | Partial | The eight kinds exist. Project status was opened and exported to Excel and PDF in round 5. The other kinds were not each clicked this round. |
| 15 UI | Partial | RTL, Persian, light/dark, Jalali. Not a collapsible sidebar, global search, breadcrumbs, or pagination. |
| 16 Architecture | Done as a choice | Stays on WeKan (Meteor, MongoDB, Blaze) plus nginx. The spec's React/Nest/Postgres suggestion was not adopted. |
| 17 Security | Partial | Password policy on enterprise password changes, IP check, rate limit, upload type and size, malware scan, webhook SSRF check, audit. No separate CORS admin. |
| 18 Tests | Partial | `node --test tests/enterprise.test.cjs` — 11 passed, including the new dashboard summary. `meteor test` was not run. |
| 19 Deploy | Partial | Compose, health check, backup, restore, upgrade guide. Log rotation and a scheduled backup are not in the image. |
| 20 Docs | Partial | The enterprise doc set exists. This file and the roadmap match this round. |
| 21 Phases | See roadmap | Roadmap states match this table. |
| 22 Delivery bar | Not met | Several modules are still partial. They are not marked done. |

## Round 6 code

- Dashboard summary now includes `recentActivity`, `memberPerformance`, and `notificationItems`. Mark-read is a button on the dashboard. After upgrading the running stack, `/enterprise` showed فعالیت‌های اخیر with `tasks.upsert` and `letters.key`. Member performance and the notification list were empty because no task has an assignee and no notification row exists. The counts are covered by the unit test.
- The upgrade kept `شبکه فیبر نوری`, 5 tasks, 2 documents, the Ed25519 signature, and the voice message. Health returned `{"ok":true,"service":"enterprise"}`. nginx started only after the app was healthy.
- ClamAV is started in the background so a foreground `clamd` cannot keep Node from listening.
- nginx waits until the app health check passes.
- The image build accepts `HTTP_PROXY` and `HTTPS_PROXY`.
- Install and upgrade docs say `docker compose build` does not start containers, and that a 502 while `health: starting` means port 3000 is not open yet.

## Still missing

- Let's Encrypt was not issued. There is no public name on this machine.
- Project-to-project dependencies, a card detail page, scheduled backups, and a notification preference screen.
- `meteor test` was not run. The Meteor CLI is not installed here.
