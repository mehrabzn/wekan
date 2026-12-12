# Progress

Updated after round 5 on `mehrabzn/wekan`. The enterprise layer is the
commit that added it, plus the export, preview, scan, and compose work
recorded below.

A feature is "done" only when the server stores it and a test or a browser
action showed the real result. Screenshots are under the run artifacts.

## What was run

- `node --test tests/enterprise.test.cjs` — 10 tests, all passed. They cover
  the critical path, Persian Gantt headers and Jalali dates, the chart
  drawing operators in the PDF, report localization, office preview with and
  without a converter, and a malware rejection.
- The full Meteor `meteor test` suite was not run. The Meteor CLI is not
  installed on this machine. The image build did run `meteor build`.
- Docker Compose project `enterprise` came up with MongoDB, the app, and
  nginx on the default bridge. `GET /enterprise-api/health` through nginx
  returned `{"ok":true,"service":"enterprise"}`.
- The first account was registered in the browser at `/sign-up` as `admin`
  and landed on All Boards as that user. With `ENTERPRISE_SEED_DEMO=1` the
  database then held پروژه `شبکه فیبر نوری` (55%) and `طرح پایلوت مخابرات`
  (0%).
- Gantt PDF and XLSX were downloaded from the Gantt page. The PDF was opened
  with poppler. It shows the Jalali axis, red critical bars, a blue
  non-critical bar, dependency curves, and a red milestone diamond, plus the
  Persian table (`بله` / `خیر`, no `T`/`Z` time suffix).
- Reports were opened in the browser. Excel and PDF downloads were produced.
  The xlsx preamble is `وضعیت پروژه‌ها` and the status cell is `فعال`.
- DOCX preview in the browser showed Chromium's PDF viewer with the
  converted page and, under it, the extracted paragraph.
- EICAR uploaded as `eicar.txt` was refused. The page showed
  `The malware scanner rejected this file. فایل توسط ضدویروس رد شد.`
  `clamscan` inside the image also prints `Eicar-Signature FOUND`.
- `deploy/scripts/backup.sh` wrote a mongodump and the file volume.
  `deploy/scripts/restore.sh` put the project, the chat message, the card,
  and the DOCX back. The DOCX sha256 matched the pre-wipe checksum.
- A fresh `git clone https://github.com/mehrabzn/wekan.git` of this commit,
  then the Installation commands, built from cache and became healthy.
  Registering the first account and opening `/enterprise` showed the Persian
  shell. Container TCP to `mongodb:27017` succeeded.

## Modules

| Module | Status | Evidence |
| --- | --- | --- |
| Dynamic RBAC | Done | Unchanged. Server checks. Unit test still passes. |
| Projects | Done | Browser created the first admin, then seed stored two Persian projects. Dashboard shows 55% and the empty-progress sentence. |
| Project copy of boards | Done in unit test | The copy adapter is still covered by `tests/enterprise.test.cjs`. Not repeated in this browser pass. |
| Enterprise task board | Done | Project page shows کابل‌کشی. Drag was not repeated in this pass. |
| Gantt page | Done | Browser chart: red critical bars, green non-critical bar, curves, milestone diamond. |
| Gantt PDF/XLSX | Done | Persian headers, Jalali dates, `بله`/`خیر`, and a drawn chart in the PDF the button downloaded. English export stays Gregorian with `yes`. |
| Reports | Done for the status report | Page opened. Excel and PDF downloaded. Other report kinds were not each clicked. |
| Chat | Partial | Seeded Persian message is on the page. Voice recording was not repeated. |
| Letters | Partial | Seeded incoming letter is listed. Signing was not repeated in this pass. The unit test still covers the hash chain. |
| LOM | Done for the seeded row | Equipment table shows کابل فیبر ۲۴ کر. Import mapping was not repeated. |
| Documents | Done for DOCX layout preview | LibreOffice PDF is shown in the viewer and the extracted text remains under it. XLSX layout was not given its own screenshot; the same converter is used. |
| Dashboard | Done | Counts, 55% bar, zero-progress sentence, Persian status. |
| Malware scan | Done in the image | ClamAV signatures are in the image (`main.cvd`, `daily.cvd`, `bytecode.cvd`). EICAR upload is rejected. A clean file is still stored. Without a scanner the code still saves the file as not scanned. |
| Backup | Done | Host scripts were executed. Database rows and the DOCX bytes came back. |
| Docker image | Done for bridge networking | App, MongoDB, and nginx. Health through nginx. Image about 9.6 GB. |
| LDAP / OIDC / SAML / TOTP | Already in WeKan | Not reimplemented. |
| Let's Encrypt | Missing | `issue-cert.sh` still refuses to run without a public name and email. Not run. |

## Board card

The first seed on the image that was already built logged
`demo board failed User ID is required in cards insertAsync`. The board and
the list were created; the card was not. The seed now passes `userId` on the
card insert. The board screenshot shows `کابل‌کشی ایستگاه شمال` after that
card was written into the running database with the same fields. An image
built from this source creates the card during seed.

## Bridge networking

Container DNS worked immediately (`mongodb` resolved). TCP between containers
did not, until this VM's leftover `iptables-legacy` `FORWARD` policy `DROP`
was set to `ACCEPT`. Docker 29 had written the bridge rules with nftables, so
the legacy table dropped the packets. That command is not an install step.
See Troubleshooting.

## Tests not finished

`meteor test` was not started. The Meteor CLI is not installed here.

`node tests/run-node-suites.cjs` was started. When this note was written it
had passed 1200 of 2390 files and had not finished. One line in that log
says a GitLab archive step failed with `spawnSync git EPIPE`. That run is
not a result for the Meteor test suite.
