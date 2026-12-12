'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { createMemoryDb } = require('../imports/enterprise/domain/memory');
const { createEnterpriseService } = require('../imports/enterprise/domain/service');
const { schedule } = require('../imports/enterprise/lib/cpm');
const { rateLimit } = require('../imports/enterprise/lib/rateLimit');
const { ipDecision, assertSafeWebhookUrl } = require('../imports/enterprise/lib/netPolicy');
const { assessPassword } = require('../imports/enterprise/lib/passwordPolicy');
const { acceptKey, encodeClientFrame, decodeClientFrame, encodeServerFrame } = require('../imports/enterprise/lib/wsFrame');
const { readXlsxRows } = require('../imports/enterprise/lib/tabular');
const { buildSimplePdf } = require('../imports/enterprise/lib/pdf');
const { openPrivateKey } = require('../imports/enterprise/lib/cryptoBox');

const KEK = Buffer.alloc(32, 7);
const FONT = path.join(__dirname, '../private/fonts/unifont/unifont-17.0.05.otf');

function clock(start) {
  let at = start.getTime();
  return () => new Date(at);
}

async function world(extra = {}) {
  const db = createMemoryDb();
  const users = new Map();
  const passwords = new Map();
  const disabled = new Set();
  const revoked = [];
  const cards = new Map();
  const service = createEnterpriseService({
    db,
    kek: KEK,
    now: extra.now || (() => new Date('2026-12-09T08:00:00Z')),
    fontPath: FONT,
    PDFDocument: extra.PDFDocument,
    scan: extra.scan || null,
    convertOffice: extra.convertOffice || null,
    directory: {
      async create(user) {
        const _id = `user-${user.username}`;
        users.set(_id, user);
        return { _id, username: user.username };
      },
      async setDisabled(userId, value) { if (value) disabled.add(userId); else disabled.delete(userId); },
      async revokeSessions(userId) { revoked.push(userId); },
      async setPassword(userId, password) { passwords.set(userId, password); },
    },
    cards: {
      async get(id) { return cards.get(id) || null; },
      async update(id, patch) { cards.set(id, { ...(cards.get(id) || { _id: id }), ...patch }); },
    },
    boards: {
      async copy(boardId) { return `copy-${boardId}`; },
    },
    mail: extra.mail || null,
    fetch: extra.fetch || null,
    resolveHost: extra.resolveHost || null,
    tls: extra.tls || {
      written: null,
      async write(files) { this.written = files; },
      async rollback() { return { rolledBack: true }; },
      async current() { return { present: true }; },
    },
    stats: async () => ({ cpu: 0.1, memory: { free: 1, total: 2 }, disk: { free: 3 }, mongo: 'up', websocketClients: 1 }),
  });
  await service.seed();
  const admin = { _id: 'admin', isAdmin: true };
  const adminAuth = await service.authFor(admin);
  return { db, service, admin, adminAuth, users, passwords, disabled, revoked, cards };
}

test('critical path distinguishes FS, SS, FF and SF and reports float', () => {
  const result = schedule([
    { id: 'A', name: 'A', duration: 3 },
    { id: 'B', name: 'B', duration: 4 },
    { id: 'C', name: 'C', duration: 2 },
    { id: 'D', name: 'D', duration: 5 },
  ], [
    { predecessorId: 'A', successorId: 'B', type: 'FS' },
    { predecessorId: 'A', successorId: 'C', type: 'FS' },
    { predecessorId: 'B', successorId: 'D', type: 'FS' },
    { predecessorId: 'C', successorId: 'D', type: 'FS' },
  ]);
  const byId = Object.fromEntries(result.tasks.map(task => [task.id, task]));
  assert.equal(result.projectEnd, 12);
  assert.equal(byId.A.critical, true);
  assert.equal(byId.B.critical, true);
  assert.equal(byId.D.critical, true);
  assert.equal(byId.C.critical, false);
  assert.equal(byId.C.totalFloat, 2);

  const ss = schedule([
    { id: 'A', duration: 5 },
    { id: 'B', duration: 4 },
  ], [{ predecessorId: 'A', successorId: 'B', type: 'SS', lagDays: 2 }]);
  assert.equal(ss.tasks.find(task => task.id === 'B').earlyStart, 2);

  const ff = schedule([
    { id: 'A', duration: 4 },
    { id: 'B', duration: 3 },
  ], [{ predecessorId: 'A', successorId: 'B', type: 'FF', lagDays: 0 }]);
  assert.equal(ff.tasks.find(task => task.id === 'B').earlyFinish, 4);

  const sf = schedule([
    { id: 'A', duration: 10 },
    { id: 'B', duration: 2 },
  ], [{ predecessorId: 'A', successorId: 'B', type: 'SF', lagDays: 8 }]);
  // B must finish on or after A's start plus the lag, so a 2-day task starts on day 6.
  assert.equal(sf.tasks.find(task => task.id === 'B').earlyStart, 6);
  assert.equal(sf.tasks.find(task => task.id === 'B').earlyFinish, 8);
  assert.throws(() => schedule([{ id: 'A', duration: 1 }, { id: 'B', duration: 1 }], [
    { predecessorId: 'A', successorId: 'B', type: 'FS' },
    { predecessorId: 'B', successorId: 'A', type: 'FS' },
  ]), error => error.code === 'cycle');
});

test('enterprise projects, RBAC, gantt cascade, baseline and card sync', async () => {
  const { service, adminAuth, cards } = await world();
  const outsider = await service.authFor({ _id: 'outsider' });
  await assert.rejects(() => service.createProject(outsider, { name: 'Nope', code: 'N' }), error => error.code === 'not-authorized');

  const project = await service.createProject(adminAuth, {
    name: 'Fiber ring', code: 'NET-1', status: 'active', budget: 1000, startAt: '2026-12-01T00:00:00.000Z', orgUnitId: 'net',
  });
  assert.equal(project.status, 'active');
  await service.addMilestone(adminAuth, { projectId: project._id, name: 'Survey', dueAt: '2026-12-15T00:00:00.000Z' });
  await service.linkBoard(adminAuth, { projectId: project._id, boardId: 'board-1' });
  const member = await service.authFor({ _id: 'member' });
  await service.addMember(adminAuth, { projectId: project._id, userId: 'member' });
  await assert.rejects(() => service.removeProject(member, project._id), error => error.code === 'not-authorized');

  const detailed = await service.upsertTask(adminAuth, {
    projectId: project._id, title: 'Pull fiber', durationDays: 2, startAt: '2026-12-01T00:00:00.000Z',
    checklist: [{ text: 'OTDR', done: true }], labels: ['osp'], spentMinutes: 90,
  });
  const child = await service.upsertTask(adminAuth, {
    projectId: project._id, title: 'Splice', parentTaskId: detailed._id, durationDays: 1, startAt: '2026-12-01T00:00:00.000Z',
  });
  assert.equal(detailed.checklist[0].text, 'OTDR');
  assert.equal(detailed.labels[0], 'osp');
  assert.equal(detailed.spentMinutes, 90);
  assert.equal(child.parentTaskId, detailed._id);
  const a = await service.upsertTask(adminAuth, {
    projectId: project._id, title: 'Design', durationDays: 3, cardId: 'card-a', startAt: '2026-12-01T00:00:00.000Z',
  });
  const b = await service.upsertTask(adminAuth, {
    projectId: project._id, title: 'Install', durationDays: 4, startAt: '2026-12-04T00:00:00.000Z',
  });
  await service.setDependency(adminAuth, { projectId: project._id, predecessorId: a._id, successorId: b._id, type: 'FS' });
  await service.saveBaseline(adminAuth, project._id);
  const moved = await service.reschedule(adminAuth, { projectId: project._id, taskId: a._id, startAt: '2026-12-05T00:00:00.000Z' });
  const install = moved.schedule.tasks.find(task => task.id === b._id);
  assert.ok(install.earlyStart >= 3);
  assert.equal(cards.get('card-a').startAt != null, true);
  const variance = moved.variance.find(row => row.id === a._id);
  assert.ok(variance.startVariance > 0);

  const ganttXlsx = await service.exportSchedule(adminAuth, { projectId: project._id, format: 'xlsx' });
  assert.equal(ganttXlsx.buffer.slice(0, 2).toString(), 'PK');
  const ganttPdf = await service.exportSchedule(adminAuth, { projectId: project._id, format: 'pdf' });
  assert.equal(ganttPdf.buffer.slice(0, 5).toString(), '%PDF-');

  const copy = await service.copyProject(adminAuth, project._id);
  assert.equal(copy.boardsCopied, true);
  assert.deepEqual(copy.project.boardIds, ['copy-board-1']);
  const copiedTasks = await service.scheduleProject(adminAuth, copy.project._id);
  assert.equal(copiedTasks.schedule.tasks.length, 4);
});

test('chat retains edits and deletions and stays inside the conversation', async () => {
  const { service, adminAuth } = await world();
  const other = await service.authFor({ _id: 'other' });
  await service.rbacAssign(adminAuth, { userId: 'other', roleKey: 'project-member', scope: 'global' });
  const otherAuth = await service.authFor({ _id: 'other' });
  const room = await service.createConversation(otherAuth, { kind: 'direct', participantIds: ['admin'], title: 'Ops' });
  const message = await service.sendMessage(otherAuth, { conversationId: room._id, text: 'hello', mentions: ['admin'] });
  const edited = await service.editMessage(otherAuth, { messageId: message._id, text: 'hello edited' });
  assert.equal(edited.history.length, 1);
  assert.equal(edited.history[0].text, 'hello');
  const reply = await service.replyMessage(adminAuth, { messageId: message._id, text: 'reply text' });
  assert.equal(reply.replyTo, message._id);
  assert.equal(reply.replySnapshot.text, 'hello edited');
  const otherRoom = await service.createConversation(adminAuth, { kind: 'group', title: 'Forward', participantIds: ['other'] });
  const forwarded = await service.forwardMessage(adminAuth, { messageId: reply._id, conversationId: otherRoom._id });
  assert.equal(forwarded.forwardedFrom, reply._id);
  assert.equal(forwarded.forwardSnapshot.text, 'reply text');
  assert.equal(forwarded.conversationId, otherRoom._id);
  const removed = await service.deleteMessage(otherAuth, message._id);
  assert.ok(removed.deletedAt);
  assert.equal(removed.history.length, 2);
  const found = await service.searchMessages(adminAuth, { query: 'edited' });
  assert.equal(found.length, 0);
  const stranger = await service.authFor({ _id: 'stranger' });
  await assert.rejects(() => service.sendMessage(stranger, { conversationId: room._id, text: 'nope' }), error => error.code === 'not-authorized');
  await assert.rejects(() => service.forwardMessage(adminAuth, { messageId: message._id, conversationId: otherRoom._id }), error => error.code === 'bad-request');
  const reacted = await service.reactMessage(adminAuth, { messageId: message._id, emoji: '✅' });
  assert.equal(reacted.reactions.length, 1);
});

test('letters keep a hash chain and a real Ed25519 signature', async () => {
  const { service, adminAuth, db } = await world();
  await service.rbacAssign(adminAuth, { userId: 'clerk', roleKey: 'organization-manager', scope: 'global' });
  const clerk = await service.authFor({ _id: 'clerk' });
  const incoming = await service.createLetter(clerk, {
    direction: 'incoming', subject: 'وارده', body: 'متن نامه', externalSender: 'شرکت الف',
    externalNumber: '1405/12', attachments: [{ fileId: 'file-1', name: 'scan.pdf', mime: 'application/pdf' }],
    recipients: ['admin'],
  });
  assert.equal(incoming.direction, 'incoming');
  assert.equal(incoming.status, 'received');
  assert.match(incoming.number, /^LTR-2026-/);
  assert.equal(incoming.attachments[0].name, 'scan.pdf');
  const letter = await service.createLetter(clerk, {
    subject: 'درخواست تجهیزات', body: 'لطفاً سه سوئیچ ارسال شود', recipients: ['admin'], priority: 'high',
  });
  const pending = await service.transitionLetter(clerk, { letterId: letter._id, status: 'pending_approval' });
  assert.match(pending.number, /^LTR-2026-/);
  const sent = await service.transitionLetter(adminAuth, { letterId: letter._id, status: 'sent' });
  assert.equal(sent.status, 'sent');
  await service.ensureSigningKey(clerk);
  const signed = await service.signLetter(clerk, letter._id);
  assert.equal(signed.algorithm, 'Ed25519');
  const storedKey = await db.findOne('signingKeys', { userId: 'clerk' });
  assert.equal(String(storedKey.privateKey.data).includes('PRIVATE'), false);
  openPrivateKey(storedKey.privateKey, KEK);
  const verified = await service.verifyLetter(adminAuth, letter._id);
  assert.equal(verified.intact, true);

  const events = await db.find('letterEvents', { letterId: letter._id });
  events[0].payload.subject = 'changed underneath';
  await db.update('letterEvents', { _id: events[0]._id }, { $set: { payload: events[0].payload } });
  const broken = await service.verifyLetter(adminAuth, letter._id);
  assert.equal(broken.chain.ok, false);
  await assert.rejects(() => service.transitionLetter(adminAuth, { letterId: letter._id, status: 'received' }), error => error.code === 'chain-broken');
});

test('LOM import validates rows and every requested export format is a real file', async () => {
  let PDFDocument = null;
  try { PDFDocument = require('pdfkit'); } catch (error) { PDFDocument = null; }
  const { service, adminAuth } = await world({ PDFDocument });
  const project = await service.createProject(adminAuth, { name: 'CCTV', code: 'CCTV-1', startAt: '2026-12-01T00:00:00.000Z' });
  const list = await service.createLomFromTemplate(adminAuth, { projectId: project._id, templateKey: 'cctv' });
  const csv = 'Item Number,Equipment Name,Quantity,Unit Price\n1,Camera,2,10\n,Missing,1,5\n1,Duplicate,1,5\n';
  const preview = await service.importLomPreview(adminAuth, {
    listId: list._id,
    csv,
    mapping: { 'Item Number': 'itemNumber', 'Equipment Name': 'equipmentName', Quantity: 'quantity', 'Unit Price': 'unitPrice' },
  });
  assert.equal(preview.validCount, 1);
  assert.equal(preview.errorCount, 2);
  const committed = await service.importLomCommit(adminAuth, preview.token);
  assert.equal(committed.inserted, 1);
  const sum = await service.lomTotals(adminAuth, list._id);
  assert.equal(sum.cost, 20);
  const left = await service.snapshotLom(adminAuth, list._id);
  await service.upsertLomItem(adminAuth, { listId: list._id, itemNumber: '2', equipmentName: 'NVR', quantity: 1, unitPrice: 50 });
  const right = await service.snapshotLom(adminAuth, list._id);
  const diff = await service.compareLom(adminAuth, { listId: list._id, leftId: left._id, rightId: right._id });
  assert.ok(diff.some(row => row.change === 'added'));

  for (const format of ['xlsx', 'xls', 'csv', 'docx', 'ods', 'json', 'xml', 'html', 'txt', 'pdf']) {
    const file = await service.exportLom(adminAuth, { listId: list._id, format, columns: ['itemNumber', 'equipmentName', 'quantity', 'totalPrice'] });
    assert.ok(file.buffer.length > 20, format);
    if (format === 'xlsx' || format === 'docx' || format === 'ods') assert.equal(file.buffer.slice(0, 2).toString(), 'PK');
    if (format === 'pdf') assert.equal(file.buffer.slice(0, 5).toString(), '%PDF-');
    if (format === 'json') assert.equal(JSON.parse(file.buffer.toString()).rows.length, 2);
    if (format === 'csv') assert.match(file.buffer.toString(), /Camera/);
  }
  const xlsx = await service.exportLom(adminAuth, { listId: list._id, format: 'xlsx' });
  const rows = readXlsxRows(xlsx.buffer);
  assert.ok(rows.some(row => row.includes('Camera')));
  const { zipStore } = require('../imports/enterprise/lib/zip');
  const deflated = zipStore([
    { name: 'xl/sharedStrings.xml', method: 8, data: '<sst><si><t>Switch</t></si></sst>' },
    { name: 'xl/worksheets/sheet1.xml', method: 8, data: '<sheetData><row><c t="s"><v>0</v></c></row></sheetData>' },
  ]);
  assert.deepEqual(readXlsxRows(deflated), [['Switch']]);
  if (PDFDocument && fs.existsSync(FONT)) {
    const pdf = await service.exportLom(adminAuth, { listId: list._id, format: 'pdf' });
    assert.ok(pdf.buffer.includes(Buffer.from('دوربین')) || pdf.buffer.length > 2000);
  }
});

test('documents are access controlled, backups round-trip, and TLS keys are not returned', async () => {
  const tls = {
    written: null,
    async write(files) { this.written = files; },
    async rollback() { return { rolledBack: true }; },
    async current() { return { present: true }; },
  };
  const { service, adminAuth } = await world({ tls });
  const outsider = await service.authFor({ _id: 'outsider' });
  const doc = await service.createDocument(adminAuth, {
    name: 'spec.pdf', mime: 'application/pdf', buffer: Buffer.from('%PDF-1.4 demo'), note: 'v1',
  });
  assert.equal(doc.versions.length, 1);
  await assert.rejects(() => service.readFile(outsider, doc.versions[0].fileId), error => error.code === 'not-authorized');
  const file = await service.readFile(adminAuth, doc.versions[0].fileId);
  assert.equal(file.buffer.toString(), '%PDF-1.4 demo');
  const next = await service.addDocumentVersion(adminAuth, { documentId: doc._id, name: 'spec.pdf', mime: 'application/pdf', buffer: Buffer.from('%PDF-1.4 v2') });
  assert.equal(next.versions.length, 2);

  const openssl = spawnSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-keyout', '/tmp/epm-key.pem', '-out', '/tmp/epm-cert.pem', '-days', '2', '-nodes', '-subj', '/CN=epm.example'], { encoding: 'utf8' });
  assert.equal(openssl.status, 0, openssl.stderr);
  const installed = await service.installTls(adminAuth, {
    certPem: fs.readFileSync('/tmp/epm-cert.pem', 'utf8'),
    keyPem: fs.readFileSync('/tmp/epm-key.pem', 'utf8'),
  });
  assert.equal(JSON.stringify(installed).includes('PRIVATE KEY'), false);
  assert.equal(tls.written.keyPem.includes('PRIVATE KEY'), true);
  assert.match(installed.subject, /epm\.example/);

  const backup = await service.backup(adminAuth);
  assert.equal(backup.buffer.slice(0, 4).toString(), 'EPM1');
  await service.createProject(adminAuth, { name: 'After', code: 'AFTER' });
  const restored = await service.restore(adminAuth, { confirm: 'RESTORE', buffer: backup.buffer });
  assert.ok(restored.restored.includes('projects'));
  const projects = await service.visibleProjects(adminAuth);
  assert.equal(projects.some(project => project.code === 'AFTER'), false);
});

test('security helpers reject weak passwords, private webhooks and abusive rates', async () => {
  assert.equal(assessPassword('short', { minLength: 12, minClasses: 3 }).ok, false);
  assert.equal(assessPassword('A-long-password-1', { minLength: 12, minClasses: 3 }).ok, true);
  assert.equal(ipDecision('10.1.1.5', { allow: [], deny: ['10.0.0.0/8'] }).ok, false);
  assert.equal(ipDecision('203.0.113.9', { allow: ['203.0.113.0/24'], deny: [] }).ok, true);
  assert.throws(() => assertSafeWebhookUrl('http://127.0.0.1/hook'), error => error.code === 'bad-webhook');
  assert.throws(() => assertSafeWebhookUrl('http://169.254.169.254/latest'), error => error.code === 'bad-webhook');
  const store = new Map();
  assert.equal(rateLimit(store, 'u', 2, 1000).ok, true);
  assert.equal(rateLimit(store, 'u', 2, 1001).ok, true);
  assert.equal(rateLimit(store, 'u', 2, 1002).ok, false);
  const accept = acceptKey('dGhlIHNhbXBsZSBub25jZQ==');
  assert.equal(accept, 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=');
  const frame = encodeClientFrame(1, '{"t":"ping"}');
  const decoded = decodeClientFrame(frame);
  assert.equal(decoded.payload.toString(), '{"t":"ping"}');
  const back = decodeClientFrame(Buffer.concat([encodeServerFrame(1, 'pong'), Buffer.from([0])]));
  assert.equal(back.payload.toString(), 'pong');
  const wiredClient = fs.readFileSync(path.join(__dirname, '../client/imports.js'), 'utf8');
  const wiredServer = fs.readFileSync(path.join(__dirname, '../server/imports.js'), 'utf8');
  assert.match(wiredClient, /imports\/enterprise\/client\/ui/);
  assert.match(wiredServer, /imports\/enterprise\/server\/methods/);
  assert.match(fs.readFileSync(path.join(__dirname, '../config/router.js'), 'utf8'), /name: 'enterprise'/);
  const { exportTable } = require('../imports/enterprise/lib/tabular');
  const { buildPdf, unicodePointsInPdf } = require('../imports/enterprise/lib/pdf');
  const sheet = exportTable('xlsx', {
    title: 'users',
    columns: ['username', 'fullname', 'email', 'department', 'position'].map(key => ({ key, label: key })),
    rows: [{ username: 'sara', fullname: 'Sara N', email: 'sara@example.com', department: 'Net', position: 'Eng' }],
  });
  const { service: userService, adminAuth: userAdmin } = await world();
  const imported = await userService.importUsers(userAdmin, { xlsx: sheet.buffer.toString('base64') });
  assert.equal(imported.created[0].username, 'sara');
  assert.equal(imported.created[0].departmentName, 'Net');
  let PDFDocument = null;
  try { PDFDocument = require('pdfkit'); } catch (error) { PDFDocument = null; }
  assert.ok(PDFDocument, 'pdfkit is required to prove Persian text in PDF');
  const persianPdf = await buildPdf({
    title: 'فهرست تجهیزات',
    preamble: ['پروژه نمونه'],
    columns: [{ key: 'name', label: 'نام' }],
    rows: [{ name: 'دوربین' }],
  }, { fontPath: FONT, PDFDocument });
  const points = unicodePointsInPdf(persianPdf);
  for (const character of 'دوربین') {
    assert.ok(points.has(character.codePointAt(0).toString(16).padStart(4, '0')), `missing ${character}`);
  }
  const pdf = buildSimplePdf(['page one'], { title: 'Report' });
  assert.equal(pdf.slice(0, 5).toString(), '%PDF-');
  assert.match(pdf.toString('binary'), /1\/1/);
});

test('Persian Gantt export uses Jalali dates, localized headers, and draws the chart', async () => {
  const { service, adminAuth } = await world();
  const { readXlsxRows } = require('../imports/enterprise/lib/tabular');
  const { pdfStreams } = require('../imports/enterprise/lib/pdf');
  const { ganttSvg } = require('../imports/enterprise/lib/ganttChart');
  const seeded = await service.seedDemo(adminAuth);
  assert.equal(seeded.seeded, true);
  const locale = { lang: 'fa', calendar: 'jalali' };
  const xlsx = await service.exportSchedule(adminAuth, { projectId: seeded.projectId, format: 'xlsx', ...locale });
  const rows = readXlsxRows(xlsx.buffer);
  const flat = rows.flat().join('\n');
  assert.match(flat, /وظیفه/);
  assert.match(flat, /بحرانی/);
  assert.match(flat, /بله/);
  assert.match(flat, /خیر/);
  assert.match(flat, /پروژه: شبکه فیبر نوری/);
  assert.match(flat, /1405-\d{2}-\d{2}/);
  assert.doesNotMatch(flat, /Task/);
  assert.doesNotMatch(flat, /\byes\b/);
  assert.doesNotMatch(flat, /T\d{2}:\d{2}/);
  assert.doesNotMatch(flat, /Z/);

  const english = await service.exportSchedule(adminAuth, {
    projectId: seeded.projectId, format: 'xlsx', lang: 'en', calendar: 'gregorian',
  });
  const englishRows = readXlsxRows(english.buffer).flat().join('\n');
  assert.match(englishRows, /Task/);
  assert.match(englishRows, /\byes\n|\byes\b/);
  assert.match(englishRows, /2026-03-21/);
  assert.doesNotMatch(englishRows, /بله/);
  assert.doesNotMatch(englishRows, /1405-/);

  const pdf = await service.exportSchedule(adminAuth, { projectId: seeded.projectId, format: 'pdf', ...locale });
  assert.equal(pdf.buffer.slice(0, 5).toString(), '%PDF-');
  const drawn = pdfStreams(pdf.buffer);
  assert.match(drawn, /0\.7529411764705882 0\.2235294117647059 0\.16862745098039217 scn[\s\S]* re[\s\S]*\nf/);
  assert.match(drawn, / c\n/);
  const schedule = await service.scheduleProject(adminAuth, seeded.projectId);
  const { buildGanttChart } = require('../imports/enterprise/lib/ganttChart');
  const chart = buildGanttChart(schedule.schedule.tasks, [], '2026-03-21T00:00:00.000Z', value => value.toISOString().slice(0, 10));
  const svg = ganttSvg(chart);
  assert.match(svg, /fill="#c0392b"/);
  assert.match(svg, /<polygon /);
  assert.match(svg, /<rect /);
  assert.doesNotMatch(svg, /<table/);

  const report = await service.exportReport(adminAuth, { kind: 'project-status', format: 'xlsx', ...locale });
  const reportRows = readXlsxRows(report.buffer).flat().join('\n');
  assert.match(reportRows, /وضعیت پروژه‌ها/);
  assert.match(reportRows, /فعال/);
  assert.match(reportRows, /شبکه فیبر نوری/);
  assert.doesNotMatch(reportRows, /T\d{2}:\d{2}/);
});

test('office preview keeps extracted text when layout conversion is absent, and a PDF when it is present', async () => {
  const { previewOffice } = require('../imports/enterprise/lib/preview');
  const { toDocx } = require('../imports/enterprise/lib/tabular');
  const docx = toDocx({
    title: 'شرح',
    columns: [{ key: 'text', label: 'متن' }],
    rows: [{ text: 'نصب تجهیزات در ایستگاه مرکزی' }],
  });
  const textOnly = previewOffice('شرح.docx', docx);
  assert.equal(textOnly.kind, 'text');
  assert.match(textOnly.text, /نصب تجهیزات/);
  const layout = previewOffice('شرح.docx', docx, {
    convert: () => Buffer.from('%PDF-1.4\n' + 'x'.repeat(600)),
  });
  assert.equal(layout.kind, 'pdf');
  assert.match(layout.text, /نصب تجهیزات/);
  assert.equal(layout.fallback, 'text');
});

test('dashboard lists recent activity, member performance and notifications', async () => {
  const { summarize } = require('../imports/enterprise/lib/dashboard');
  const summary = summarize({
    now: new Date('2026-12-12T08:00:00Z'),
    userId: 'admin',
    projects: [{ _id: 'p', name: 'شبکه', status: 'active', progress: 40, archived: false }],
    tasks: [
      { projectId: 'p', status: 'done', assigneeIds: ['sara'], deletedAt: null },
      { projectId: 'p', status: 'todo', assigneeIds: ['sara'], deletedAt: null },
    ],
    letters: [],
    messages: [],
    notifications: [
      { _id: 'n1', userId: 'admin', title: 'مهلت', body: 'نزدیک است', readAt: null, createdAt: '2026-12-12T07:00:00Z' },
    ],
    audit: [
      { at: '2026-12-12T07:30:00Z', actorId: 'admin', action: 'projects.update', entity: 'project' },
    ],
  });
  assert.equal(summary.recentActivity[0].action, 'projects.update');
  assert.equal(summary.memberPerformance[0].userId, 'sara');
  assert.equal(summary.memberPerformance[0].done, 1);
  assert.equal(summary.memberPerformance[0].tasks, 2);
  assert.equal(summary.notificationItems[0].title, 'مهلت');
  assert.equal(summary.notificationItems[0].read, false);
  assert.equal(summary.unreadNotifications, 1);
});

test('a positive malware scan is refused and a clean scan is stored', async () => {
  const { verdictFromStatus } = require('../imports/enterprise/lib/malwareScan');
  assert.equal(verdictFromStatus(1, '/usr/bin/clamscan').clean, false);
  assert.equal(verdictFromStatus(0, '/usr/bin/clamscan').clean, true);
  assert.equal(verdictFromStatus(2, '/usr/bin/clamscan'), null);
  const infected = await world({
    scan: async () => ({ scanned: true, clean: false, engine: 'test' }),
  });
  await assert.rejects(
    () => infected.service.saveFile(infected.adminAuth, { name: 'eicar.txt', mime: 'text/plain', buffer: Buffer.from('EICAR') }),
    error => error.code === 'bad-file' && /rejected/.test(error.message),
  );
  const clean = await world({
    scan: async () => ({ scanned: true, clean: true, engine: 'test' }),
  });
  const saved = await clean.service.saveFile(clean.adminAuth, { name: 'note.txt', mime: 'text/plain', buffer: Buffer.from('hello') });
  assert.equal(saved.scan.clean, true);
  assert.equal(saved.scan.scanned, true);
});
