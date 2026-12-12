# Progress

Updated after separating Gantt and equipment onto their own pages and opening the Persian PDF in a viewer.
Source WeKan commit remains `e1f5738257fbfcc09916978752d254c849fafe57`.

A feature is "done" only when the server stores it and a test or a browser
action showed the real result. Screenshots are under the run artifacts.

## Build

- `meteor run --port 3000` compiled and served `http://127.0.0.1:3000`.
  The first load failed because `.html` templates are not a Meteor module.
  Templates are now compiled Spacebars and registered before the shell uses them.
- `deploy-wekan:latest` (`d8b772cbd8b1`, about 8 GB) was booted with
  `PORT=3010` on the host network. From inside the container,
  `curl http://127.0.0.1:3010/enterprise-api/health` returned
  `{"ok":true,"service":"enterprise"}`. Container-to-container TCP on the
  Docker bridge timed out in this VM, so Mongo was reached at its bridge
  address from the host network. This image was built before the latest UI
  edits, so the health check does not include those edits. The browser pass
  used the dev server.

## Browser

Signed in as `admin`. Persian RTL light and English LTR dark were both opened
after the layout and translation pass. Vazirmatn is the enterprise font.

| Screen | What happened |
| --- | --- |
| Dashboard | Persian titles. Active project shows a 55% bar. A project at 0% shows «پیشرفتی ثبت نشده است» instead of an empty track. Status pills are Persian (فعال، برنامه‌ریزی، پیش‌نویس، دریافت‌شده). English dark shows Active, Planning, Draft, Received, and 55%. |
| Project | Board links show the title Enterprise linked board. The task form is a labeled grid: name, duration, start, type, status. |
| Task board | Dragging کابل‌کشی onto the done column stored `status: done`. |
| Gantt | Its own page: day axis, two critical bars, an FS curve, and a milestone diamond for تحویل. |
| Chat | Bubbles, avatars, timestamps, and a played voice clip. The word ddp is no longer shown. |
| Letters | Create form includes subject, sender, recipients, CC, confidentiality, priority, department, due date, received date, body, and a Persian file button. |
| Equipment | Its own page. The items are a spreadsheet with columns #, name, quantity, unit price, and total. |
| Documents | DOCX preview showed the extracted paragraph. XLSX preview showed the sheet rows. PDF preview remains the viewer. |
| Admin | English dark and Persian light screenshots taken. Monitoring was not clicked again in this pass. |

Project copy: a real board was created with `createBoardWithInitialSwimlanes`,
linked, and Copy produced project `eWDhpHisL6XmeB6YS` whose `boardIds` are new
WeKan boards (`32QbxBSZDvudbgaxD` and two others), not the source ids.
Excel import of `users.xlsx` stored profile `excel.user` / کاربر اکسل.

## Modules

| Module | Status | Notes |
| --- | --- | --- |
| Dynamic RBAC | Done | Unchanged. Server checks. Tested. |
| Projects | Done for enterprise records | Create, update, archive, members, milestones, board link. Browser-created `FIBER-1`. |
| Project copy of boards | Done in the browser | Linked a real WeKan board and copied the project. Mongo shows new board ids on the copy. |
| Enterprise task board | Done including drag | Pointer drag of کابل‌کشی onto the done column stored `status: done`. |
| Gantt CPM | Done | Unit tests. Browser showed bars and an FS link. |
| Gantt PDF/XLSX | Done for the Persian export that was opened | Chrome prints the schedule with Vazirmatn. The viewer showed شبکه فیبر, کابل‌کشی, نصب تجهیزات, and تحویل as readable words. |
| Chat | Done for forward and a recorded clip | Forward remains stored. The voice button records with MediaRecorder, saves the clip, and the thread plays it. The check used a fake microphone, so the clip is a short tone, not a spoken message. |
| Letters | Done for attachment and signing | File stored and shown. With `ENTERPRISE_KEK` set, Ed25519 verify returned `intact: true`. Incoming registration remains as previously checked. |
| LOM | Done for column mapping | Browser upload of a CSV, mapping form, and commit. The row is on the equipment table. |
| User Excel import | Done in the browser | `users.xlsx` created `excel.user`. |
| Documents | Partial | Text, PDF, and extracted DOCX text / XLSX cells were shown. Word and Excel layout, images, and formulas are not rendered. |
| Dashboard | Done for counts and progress | 55% renders as a bar and a percent. Zero progress is an empty-state sentence, not a grey line. |
| Reports | API tested | Not opened in this browser pass. |
| Security settings | Partial | Password policy, IP lists, rate limit, upload limits. Uploads call clamdscan or clamscan when one of those binaries exists and reject a positive result. Neither binary is installed here, so files are stored with `scanned: false` and the document list says they were not scanned. |
| Backup | Partial | Encrypted collection backup is unit-tested. `deploy/scripts/backup.sh` was not run. |
| Docker image | Booted with this UI | `deploy-wekan:latest` was rebuilt and started on port 3010. Health returned `{"ok":true,"service":"enterprise"}`. A new account signed in and `/enterprise` showed the Persian shell, including separate Gantt and equipment entries. Container-to-container TCP on the Docker bridge still times out here, so Mongo was reached by its bridge address from the host network. |
| LDAP / OIDC / SAML / TOTP | Already in WeKan | Not reimplemented. |

## Tests

`node tests/enterprise.test.cjs` — 7 tests, all passed (board clone adapter,
reply and forward, incoming letter, checklist/labels/spent/subtask, xlsx user
import, Persian code points in the PDF).

The six suites this layer had broken were re-run and are still green:
`clientBundleImports`, `docsLinksResolve`, `envVarCoverage`,
`passwordPolicy`, `instrumentationAreas`, `noViewportSpacing`.

The other nine failures from the 16 were re-run and still fail. None of them
import the enterprise modules. They are pre-existing upstream WeKan suites:

| Suite | Why it fails |
| --- | --- |
| `importsResolve` | Upstream `node:sqlite` imports (`server/lib/sandstormGrain.js`, continuous backup) are not declared in `package.json`. The pinned list only allows `mime-types`. |
| `mobileModeConsistency` | List-header markup, not the enterprise header. |
| `bundleArchiveVfs` | The assertions passed, then Node's `fs.rmSync` threw on cleanup (`list[2]` was the string `data`). |
| `fossilExport` | Fixture warning text does not match the expected regular expression. |
| `notionapiApiImport` | Notion import assertions. |
| `pr6695PullPushProtection` | Translation pull refuses without a merge-capable Node. |
| `releaseTelemetry` | Telemetry inventory assertion. |
| `tagStrippingFixedPoint` | Tag-stripping assertion. |
| `transifexPullRollback` | `pull-translations.sh` bad substitution under this shell. |

The full Meteor `meteor test` suite was not run.

## Still not done

- Let's Encrypt was not issued. `deploy/scripts/issue-cert.sh` refuses to run unless `CERTBOT_DOMAIN` and `CERTBOT_EMAIL` are set, and this machine has no public name
- Malware scanning is wired but inactive until clamdscan or clamscan is installed
- DOCX/XLSX preview is extracted text and cells, not a layout-faithful render
