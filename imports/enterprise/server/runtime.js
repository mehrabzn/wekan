import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import dns from 'dns';
import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { Email } from 'meteor/email';
import { WebApp } from 'meteor/webapp';
import Cards from '/models/cards';
import Lists from '/models/lists';
import Boards from '/models/boards';
import Swimlanes from '/models/swimlanes';
import { activeUserByToken } from '/server/lib/activeUser';
import { createEnterpriseService } from '/imports/enterprise/domain/service';
import { meteorEnterpriseDb, EnterpriseProfiles, EnterpriseSettings } from '/imports/enterprise/collections';
import { attachEnterpriseWebSocket, enterprisePresence } from '/imports/enterprise/server/websocket';
import { registerEnterpriseHttp } from '/imports/enterprise/server/http';
import { rateLimit } from '/imports/enterprise/lib/rateLimit';
import PDFDocument from 'pdfkit';

const buckets = new Map();
let service = null;

function readKek() {
  try {
    if (process.env.ENTERPRISE_KEK_FILE && fs.existsSync(process.env.ENTERPRISE_KEK_FILE)) {
      const raw = fs.readFileSync(process.env.ENTERPRISE_KEK_FILE);
      const text = raw.toString('utf8').trim();
      if (/^[0-9a-f]{64}$/i.test(text)) return Buffer.from(text, 'hex');
      if (raw.length === 32) return raw;
    }
    if (process.env.ENTERPRISE_KEK && /^[0-9a-f]{64}$/i.test(process.env.ENTERPRISE_KEK.trim())) {
      return Buffer.from(process.env.ENTERPRISE_KEK.trim(), 'hex');
    }
  } catch (error) {
    console.error('[enterprise] signing key file could not be read');
  }
  console.warn('[enterprise] ENTERPRISE_KEK is not set. Letter signing, TLS private keys and encrypted backups stay disabled until it is.');
  return null;
}

function filesRoot() {
  return process.env.ENTERPRISE_FILES_PATH
    || path.join(process.env.WRITABLE_PATH || path.join(process.cwd(), 'data'), 'enterprise-files');
}

function diskFiles() {
  const root = filesRoot();
  return {
    async save(file) {
      const fileId = file.fileId || `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
      if (!/^[a-f0-9]+$/.test(fileId)) throw new Error('bad-file');
      const dir = path.join(root, fileId.slice(0, 2));
      fs.mkdirSync(dir, { recursive: true });
      const full = path.resolve(dir, fileId);
      if (!full.startsWith(path.resolve(root))) throw new Error('bad-file');
      fs.writeFileSync(full, file.buffer);
      fs.writeFileSync(`${full}.json`, JSON.stringify({
        name: file.name, mime: file.mime, size: file.buffer.length, scan: file.scan || null,
      }));
      return { fileId, name: file.name, mime: file.mime, size: file.buffer.length, buffer: file.buffer };
    },
    async read(fileId) {
      if (!/^[a-f0-9]{16,64}$/.test(fileId)) return null;
      const full = path.resolve(root, fileId.slice(0, 2), fileId);
      if (!full.startsWith(path.resolve(root)) || !fs.existsSync(full)) return null;
      const meta = JSON.parse(fs.readFileSync(`${full}.json`, 'utf8'));
      return { fileId, ...meta, buffer: fs.readFileSync(full) };
    },
  };
}

function tlsDir() {
  return process.env.ENTERPRISE_TLS_DIR
    || path.join(process.env.WRITABLE_PATH || path.join(process.cwd(), 'data'), 'tls');
}

function tlsStore() {
  const root = tlsDir();
  const current = path.join(root, 'current');
  const previous = path.join(root, 'previous');
  return {
    async write(files) {
      fs.mkdirSync(root, { recursive: true });
      if (fs.existsSync(current)) {
        fs.rmSync(previous, { recursive: true, force: true });
        fs.renameSync(current, previous);
      }
      fs.mkdirSync(current, { recursive: true });
      const chain = files.chainPem ? `${files.certPem}\n${files.chainPem}` : files.certPem;
      fs.writeFileSync(path.join(current, 'fullchain.pem'), chain, { mode: 0o644 });
      fs.writeFileSync(path.join(current, 'privkey.pem'), files.keyPem, { mode: 0o600 });
    },
    async rollback() {
      if (!fs.existsSync(previous)) return { rolledBack: false };
      const holding = path.join(root, 'holding');
      fs.rmSync(holding, { recursive: true, force: true });
      if (fs.existsSync(current)) fs.renameSync(current, holding);
      fs.renameSync(previous, current);
      if (fs.existsSync(holding)) fs.renameSync(holding, previous);
      return { rolledBack: true };
    },
    async current() {
      const cert = path.join(current, 'fullchain.pem');
      return { present: fs.existsSync(cert), path: current };
    },
  };
}

async function directory() {
  return {
    async list() {
      const users = await Meteor.users.find({}, { fields: { username: 1, 'profile.fullname': 1 } }).fetchAsync();
      return users.map(user => ({ _id: user._id, username: user.username, fullname: user.profile && user.profile.fullname }));
    },
    async create(user) {
      const existing = await Accounts.findUserByUsername(user.username);
      if (existing) return { _id: existing._id, username: existing.username };
      const password = `${Date.now().toString(36)}-Aa1-Must-Change`;
      await require('/server/lib/passwordPolicy').assertNewPassword(password, { username: user.username, email: user.email });
      const _id = await Accounts.createUserAsync({
        username: user.username,
        email: user.email || undefined,
        password,
        profile: { fullname: user.fullname || user.username },
      });
      return { _id, username: user.username, passwordResetRequired: true };
    },
    async setDisabled(userId, disabled) {
      await Meteor.users.updateAsync(userId, {
        $set: { loginDisabled: !!disabled, 'services.resume.loginTokens': [] },
      });
      closeSessions(userId);
    },
    async revokeSessions(userId) {
      await Meteor.users.updateAsync(userId, { $set: { 'services.resume.loginTokens': [] } });
      closeSessions(userId);
    },
    async setPassword(userId, password) {
      const user = await Meteor.users.findOneAsync(userId);
      await require('/server/lib/passwordPolicy').assertNewPassword(password, {
        username: user && user.username,
        email: user && user.emails && user.emails[0] && user.emails[0].address,
      });
      await Accounts.setPasswordAsync(userId, password, { logout: true });
      closeSessions(userId);
    },
  };
}

function closeSessions(userId) {
  try {
    const sessions = Meteor.server && Meteor.server.sessions;
    if (!sessions) return;
    const values = typeof sessions.values === 'function' ? sessions.values() : Object.values(sessions);
    for (const session of values) {
      if (session && session.userId === userId && typeof session.close === 'function') session.close();
    }
  } catch (error) {
    console.warn('[enterprise] session close failed');
  }
}

async function stats() {
  const root = filesRoot();
  fs.mkdirSync(root, { recursive: true });
  let disk = null;
  if (typeof fs.statfsSync === 'function') {
    const info = fs.statfsSync(root);
    disk = { freeBytes: info.bavail * info.bsize, totalBytes: info.blocks * info.bsize };
  }
  let mongo = 'unknown';
  try {
    await EnterpriseProfiles.findOneAsync({}, { fields: { _id: 1 } });
    mongo = 'up';
  } catch (error) {
    mongo = 'down';
  }
  return {
    load: os.loadavg(),
    memory: { free: os.freemem(), total: os.totalmem() },
    process: process.memoryUsage(),
    disk,
    mongo,
    websocketClients: enterprisePresence.size,
    onlineUsers: [...enterprisePresence.keys()],
  };
}

export function enterpriseService() {
  return service;
}

function chromeBin() {
  return ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    .find(file => fs.existsSync(file)) || null;
}

function shapingFont() {
  try {
    const asset = Assets.absoluteFilePath('fonts/vazirmatn/Vazirmatn-Regular.ttf');
    if (asset && fs.existsSync(asset)) return asset;
  } catch (error) { /* the font is copied into the bundle on the next build */ }
  const local = path.join(process.cwd(), 'private/fonts/vazirmatn/Vazirmatn-Regular.ttf');
  return fs.existsSync(local) ? local : null;
}

function htmlEscape(value) {
  return String(value ?? '').replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
}

function tableHtml(table, font) {
  const columns = table.columns || [];
  const head = columns.map(column => `<th>${htmlEscape(column.label || column.key)}</th>`).join('');
  const body = (table.rows || []).map(row => `<tr>${columns.map(column => `<td>${htmlEscape(row[column.key])}</td>`).join('')}</tr>`).join('');
  const preamble = (table.preamble || []).map(line => `<p>${htmlEscape(line)}</p>`).join('');
  const dir = table.rtl ? 'rtl' : 'ltr';
  return `<!doctype html><html lang="${htmlEscape(table.lang || 'en')}" dir="${dir}"><meta charset="utf-8"><style>
    @font-face { font-family: Vazirmatn; src: url("file://${font}"); }
    body { font-family: Vazirmatn, Tahoma, sans-serif; font-size: 14px; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #ccc; padding: 4px 8px; text-align: start; }
  </style><body><h1>${htmlEscape(table.title || '')}</h1>${preamble}<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
}

function printHtml(html) {
  const bin = chromeBin();
  if (!bin) return Promise.resolve(null);
  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const htmlPath = path.join(os.tmpdir(), `epm-${id}.html`);
  const pdfPath = path.join(os.tmpdir(), `epm-${id}.pdf`);
  fs.writeFileSync(htmlPath, html);
  return new Promise(resolve => {
    const child = spawn(bin, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`, htmlPath,
    ], { stdio: 'ignore' });
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const ready = fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 500;
      const buffer = ready ? fs.readFileSync(pdfPath) : null;
      fs.rmSync(htmlPath, { force: true });
      fs.rmSync(pdfPath, { force: true });
      resolve(buffer);
    };
    const timer = setTimeout(() => { child.kill('SIGKILL'); finish(); }, 15000);
    child.on('error', finish);
    child.on('exit', finish);
  });
}

function scanBuffer(buffer, name) {
  return require('/imports/enterprise/lib/malwareScan').scanBuffer(buffer, name);
}

function convertOffice(buffer, name) {
  return require('/imports/enterprise/lib/officeConvert').convertOfficeToPdf(buffer, name);
}

async function enterprisePdf(table) {
  const font = shapingFont();
  const { ganttHtml } = require('/imports/enterprise/lib/ganttChart');
  const { buildPdf } = require('/imports/enterprise/lib/pdf');
  if (font) {
    const html = table.chart
      ? ganttHtml(table, table.chart, { fontFile: font, rtl: table.rtl, lang: table.lang })
      : tableHtml(table, font);
    const printed = await printHtml(html);
    if (printed) return printed;
  }
  let fontFile = font;
  if (!fontFile) {
    const main = await Assets.getBinaryAsync('fonts/unifont/unifont-17.0.05.otf');
    fontFile = path.join(os.tmpdir(), 'enterprise-unifont.otf');
    fs.writeFileSync(fontFile, main);
  }
  return buildPdf(table, { fontPath: fontFile, PDFDocument });
}

async function ensureDemoBoard(userId, projectId, demoService) {
  const title = 'برد شبکه فیبر';
  let board = await Boards.findOneAsync({ title });
  if (!board) {
    const handler = Meteor.server && Meteor.server.method_handlers && Meteor.server.method_handlers.createBoardWithInitialSwimlanes;
    if (!handler) return null;
    const boardId = await handler.apply({ userId }, [{
      title,
      slug: 'fiber-board',
      permission: 'private',
      swimlanes: [{ title: 'پیش‌فرض', sort: 0 }],
    }]);
    const swimlane = await Swimlanes.findOneAsync({ boardId });
    const listId = await Lists.insertAsync({
      title: 'در حال انجام',
      boardId,
      swimlaneId: swimlane ? swimlane._id : null,
      sort: 0,
    });
    await Cards.insertAsync({
      title: 'کابل‌کشی ایستگاه شمال',
      description: 'شروع از حوضچه ۱',
      userId,
      boardId,
      listId,
      swimlaneId: swimlane ? swimlane._id : null,
      sort: 0,
      type: 'card',
    });
    board = await Boards.findOneAsync(boardId);
  }
  if (!board) return null;
  const auth = await demoService.authFor({ _id: userId, isAdmin: true });
  await demoService.linkBoard(auth, { projectId, boardId: board._id });
  return board._id;
}

async function ensureDemo(demoService) {
  if (process.env.ENTERPRISE_SEED_DEMO !== '1') return;
  const username = process.env.ENTERPRISE_DEMO_USER || 'admin';
  const password = process.env.ENTERPRISE_DEMO_PASSWORD || 'Demo-Admin-1405!';
  let user = await Accounts.findUserByUsername(username);
  if (!user) {
    const _id = await Accounts.createUserAsync({
      username,
      email: 'admin@localhost',
      password,
    });
    await Meteor.users.updateAsync(_id, { $set: { isAdmin: true } });
    user = await Meteor.users.findOneAsync(_id);
    console.log(`[enterprise] demo account created: ${username}`);
  } else if (!user.isAdmin) {
    await Meteor.users.updateAsync(user._id, { $set: { isAdmin: true } });
  }
  const auth = await demoService.authFor(user);
  const seeded = await demoService.seedDemo(auth);
  if (seeded && seeded.projectId) {
    try {
      await ensureDemoBoard(user._id, seeded.projectId, demoService);
    } catch (error) {
      console.error('[enterprise] demo board failed', error && error.message);
    }
  }
}

export async function startEnterprise() {
  let fontPath = null;
  try { fontPath = Assets.absoluteFilePath('fonts/unifont/unifont-17.0.05.otf'); } catch (error) { fontPath = null; }
  service = createEnterpriseService({
    db: meteorEnterpriseDb(),
    kek: readKek(),
    files: diskFiles(),
    scan: scanBuffer,
    convertOffice,
    directory: await directory(),
    boards: {
      async copy(boardId, userId) {
        const board = await Boards.findOneAsync(boardId);
        if (!board || typeof board.copy !== 'function') {
          const error = new Error('Board cannot be copied');
          error.code = 'not-found';
          throw error;
        }
        if (userId && typeof board.hasAdmin === 'function' && !board.hasAdmin(userId)) {
          const user = await Meteor.users.findOneAsync(userId);
          if (!user || !user.isAdmin) {
            const error = new Error('Only a board admin can copy this board');
            error.code = 'not-authorized';
            throw error;
          }
        }
        return board.copy();
      },
      async titles(ids) {
        const rows = await Boards.find({ _id: { $in: ids || [] } }, { fields: { title: 1 } }).fetchAsync();
        return rows.map(board => ({ _id: board._id, title: board.title || board._id }));
      },
    },
    cards: {
      async get(id) {
        const card = await Cards.findOneAsync(id);
        if (!card) return null;
        const list = card.listId ? await Lists.findOneAsync(card.listId) : null;
        return {
          startAt: card.startAt ? new Date(card.startAt).toISOString() : null,
          dueAt: card.dueAt ? new Date(card.dueAt).toISOString() : null,
          listName: list ? list.title : null,
          title: card.title,
        };
      },
      async update(id, patch) {
        const $set = {};
        if (patch.startAt) $set.startAt = new Date(patch.startAt);
        if (patch.dueAt) $set.dueAt = new Date(patch.dueAt);
        if (Object.keys($set).length) await Cards.updateAsync(id, { $set });
      },
    },
    mail: process.env.MAIL_URL ? async ({ toUserId, subject, text }) => {
      const user = await Meteor.users.findOneAsync(toUserId);
      const address = user && user.emails && user.emails[0] && user.emails[0].address;
      if (!address) return;
      await Email.sendAsync({
        to: address,
        from: process.env.MAIL_FROM || 'noreply@localhost',
        subject,
        text,
      });
    } : null,
    fetch: async (url, options) => {
      const response = await global.fetch(url, options);
      return { status: response.status };
    },
    resolveHost: async hostname => {
      const looked = await dns.promises.lookup(hostname, { all: true });
      return looked.map(row => row.address);
    },
    tls: tlsStore(),
    stats,
    fontPath: fs.existsSync(fontPath) ? fontPath : null,
    renderPdf: enterprisePdf,
    now: () => new Date(),
  });
  await service.seed();
  try {
    await ensureDemo(service);
  } catch (error) {
    console.error('[enterprise] demo seed failed', error && error.message);
  }
  attachEnterpriseWebSocket(WebApp.httpServer, {
    service: () => service,
    authenticate: token => activeUserByToken(token, 'enterprise-ws'),
    authFor: user => service.authFor(user),
  });
  registerEnterpriseHttp({
    service: () => service,
    authenticate: token => activeUserByToken(token, 'enterprise-http'),
    authFor: user => service.authFor(user),
  });
  Meteor.setInterval(() => {
    service.scanDeadlines(null).catch(error => console.error('[enterprise] deadline scan', error.message));
  }, 60 * 60 * 1000);
}

export async function enterpriseAuth(userId) {
  if (!userId || !service) throw new Meteor.Error('not-authorized', 'Sign in required');
  const user = await Meteor.users.findOneAsync(userId);
  if (!user) throw new Meteor.Error('not-authorized', 'Sign in required');
  const auth = await service.authFor(user);
  if (auth.disabled || user.loginDisabled) throw new Meteor.Error('not-authorized', 'Account is disabled');
  const settings = await EnterpriseSettings.findOneAsync({ _id: 'singleton' });
  const limit = (settings && settings.rateLimitPerMinute) || 120;
  const decision = rateLimit(buckets, userId, limit, Date.now(), 60000);
  if (!decision.ok) throw new Meteor.Error('rate-limited', 'Too many requests');
  return auth;
}
