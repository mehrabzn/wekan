# User guide

Open `/enterprise` after signing in to WeKan.

The shell language, light or dark theme, and Jalali or Gregorian calendar are
in the side column. Jalali dates can be typed as `1405-01-01`. The server
stores Gregorian instants. Dark mode also restyles WeKan boards with the fork's
dark palette.

## Dashboard

Counts of projects, tasks, overdue work, unread chat messages and
notifications you are allowed to see. Project bars use the progress value
stored on the project.

## Projects

Create a project with a name and a code. Open it to link an existing WeKan
board by its id (the board itself is still the WeKan board at `/b/<id>`), add
members, and add tasks. Drag a task onto another status column to update it.
Archive keeps the record. Copy creates a new project with tasks and equipment
lists. It does not duplicate WeKan boards.

## Gantt

Add a dependency as FS, SS, FF or SF plus a lag in days. The red bars are the
critical path. Dragging a bar horizontally reschedules that task and pushes
successors that the dependency requires. Save baseline, then later changes
show day variance. Sync cards reads linked WeKan card dates and list titles
when the list name is backlog, to do, in progress, in review, testing or done.
Excel and PDF export the computed schedule.

## Chat

Start a direct conversation, type, and send. The status line says `websocket`
when `/enterprise-ws` accepted the login token, otherwise `ddp`. Reply and
Forward apply to the next message you send. A voice message records about
five seconds from the microphone and uploads the audio. Files go through the
private file store.

## Letters

Create a draft, move it through the allowed statuses, refer it, reply, create
a signing key, sign, and verify. Signing needs `ENTERPRISE_KEK` on the server.
The number is assigned when the letter leaves draft. History rows are hashes.
If a stored event is edited in the database, verification fails and the letter
cannot advance.

## Equipment

Pick a template, add rows, import a CSV whose headers include Item Number,
Equipment Name, Quantity and Unit Price, and export. Invalid rows are counted
before insert. Only valid rows are stored.

## Documents

Upload a file and download a version. Another user's file without an ACL entry
is rejected.

## Reports

Choose a report, run it, and export Excel or PDF.
