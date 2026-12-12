'use strict';

const { allows, assertAllowed, expandGrants, knownPermission, presetRoles } = require('../lib/rbac');
const { schedule, dayIndex, addDays, baselineVariance } = require('../lib/cpm');
const { appendEvent, verifyChain, assertTransition } = require('../lib/letterChain');
const { canonical, newId } = require('../lib/text');
const {
  generateSigningKey, sealPrivateKey, openPrivateKey, signBytes, verifyBytes, sha256,
  encryptBuffer, decryptBuffer,
} = require('../lib/cryptoBox');
const { assessPassword } = require('../lib/passwordPolicy');
const { LOM_TEMPLATES } = require('../lib/templates');
const {
  previewImport, totals, diffVersions, coerceItem, validateItem, STANDARD_FIELDS, fieldCatalog,
} = require('../lib/lom');
const { parseCsv, exportTable, readXlsxRows, toDocx } = require('../lib/tabular');
const { buildPdf } = require('../lib/pdf');
const { previewOffice } = require('../lib/preview');
const { formatExportDate, looksLikeInstant } = require('../lib/dates');
const { text, resolveLocale } = require('../lib/labels');
const { buildGanttChart } = require('../lib/ganttChart');
const { summarize } = require('../lib/dashboard');
const { ipDecision, assertSafeWebhookUrl, isPrivateAddress } = require('../lib/netPolicy');
const { inspectCertificate, publicKeyMatches, publicTlsView } = require('../lib/tlsCert');
const { zipStore, unzipStore } = require('../lib/zip');

const PROJECT_STATUSES = ['planning', 'active', 'on_hold', 'completed', 'cancelled'];
const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'testing', 'done'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const CONFIDENTIALITY = ['public', 'internal', 'confidential', 'secret'];

const DEFAULT_SETTINGS = {
  _id: 'singleton',
  orgName: '',
  systemName: 'Enterprise PM',
  defaultLanguage: 'fa',
  activeLanguages: ['fa', 'en'],
  calendar: 'jalali',
  timezone: 'Asia/Tehran',
  dateFormat: 'YYYY-MM-DD',
  letterPrefix: 'LTR',
  letterSeq: 0,
  passwordMinLength: 12,
  passwordMinClasses: 3,
  ipAllow: [],
  ipDeny: [],
  rateLimitPerMinute: 120,
  uploadMaxMb: 25,
  uploadExtensions: ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'csv', 'xlsx', 'xls', 'ods', 'docx', 'zip', 'webm', 'ogg', 'mp3', 'wav'],
  sessionMinutes: 480,
  maxSessions: 5,
  backupRetention: 7,
  cspEnabled: false,
  csp: '',
  httpsRedirect: false,
  hsts: false,
};

function fail(code, message) {
  const error = new Error(message || code);
  error.code = code;
  throw error;
}

function iso(date) {
  const value = date instanceof Date ? date : new Date(date || Date.now());
  return value.toISOString();
}

function memoryFiles() {
  const files = new Map();
  return {
    async save(file) {
      const fileId = file.fileId || newId();
      files.set(fileId, {
        fileId,
        name: file.name,
        mime: file.mime,
        buffer: Buffer.from(file.buffer),
        size: file.buffer.length,
      });
      return files.get(fileId);
    },
    async read(fileId) {
      return files.get(fileId) || null;
    },
  };
}

function createEnterpriseService(options = {}) {
  const db = options.db;
  const deps = {
    now: options.now || (() => new Date()),
    kek: options.kek || null,
    files: options.files || memoryFiles(),
    directory: options.directory || null,
    cards: options.cards || null,
    boards: options.boards || null,
    mail: options.mail || null,
    fetch: options.fetch || null,
    resolveHost: options.resolveHost || null,
    tls: options.tls || { async write() {}, async rollback() { return { rolledBack: false }; }, async current() { return null; } },
    stats: options.stats || (async () => ({})),
    fontPath: options.fontPath || null,
    PDFDocument: options.PDFDocument || null,
    renderPdf: options.renderPdf || null,
    scan: options.scan || null,
    convertOffice: options.convertOffice || null,
  };

  async function audit(actorId, action, entity, entityId, meta) {
    await db.insert('audit', {
      at: iso(deps.now()), actorId, action, entity, entityId: entityId || null, meta: meta || {},
    });
  }

  async function settings() {
    const found = await db.findOne('settings', { _id: 'singleton' });
    if (found) return found;
    await db.insert('settings', { ...DEFAULT_SETTINGS });
    return db.findOne('settings', { _id: 'singleton' });
  }

  async function seed() {
    if (!(await db.find('roles', {})).length) {
      for (const role of presetRoles()) await db.insert('roles', role);
    }
    if (!(await db.find('lomTemplates', { system: true })).length) {
      for (const template of LOM_TEMPLATES) await db.insert('lomTemplates', { ...template });
    }
    await settings();
  }

  async function authFor(user) {
    if (!user || !user._id) fail('not-authorized', 'Sign in required');
    const roles = await db.find('roles', {});
    const assignments = await db.find('assignments', { userId: user._id });
    const profile = await db.findOne('profiles', { userId: user._id });
    return {
      userId: user._id,
      isAdmin: !!user.isAdmin,
      disabled: !!(user.loginDisabled || (profile && profile.disabled)),
      grants: expandGrants(roles, assignments),
      profile,
    };
  }

  function gate(auth, permission, resource) {
    if (auth.disabled) fail('not-authorized', 'Account is disabled');
    assertAllowed(auth, permission, resource);
  }

  async function projectOf(id) {
    const project = await db.findOne('projects', { _id: id });
    if (!project) fail('not-found', 'Project not found');
    return project;
  }

  async function notify(userIds, note) {
    const prefs = await db.find('notificationPrefs', {});
    const byUser = new Map(prefs.map(row => [row.userId, row]));
    const unique = [...new Set((userIds || []).filter(Boolean))];
    for (const userId of unique) {
      const pref = byUser.get(userId);
      const inapp = !pref || !pref.types || pref.types[note.type] !== false;
      if (!inapp) continue;
      const createdAt = iso(deps.now());
      const wantEmail = pref && pref.email && pref.email[note.type];
      let email = 'not-requested';
      if (wantEmail && deps.mail) {
        await deps.mail({ toUserId: userId, subject: note.title, text: note.body || note.title });
        email = 'sent';
      } else if (wantEmail) email = 'skipped-no-mailer';
      await db.insert('notifications', {
        userId,
        type: note.type,
        title: note.title,
        body: note.body || '',
        entity: note.entity || null,
        entityId: note.entityId || null,
        readAt: null,
        createdAt,
        email,
      });
    }
  }

  async function roleId(key) {
    const role = await db.findOne('roles', { key });
    if (!role) fail('not-found', `Role ${key} is not defined`);
    return role._id;
  }

  async function grant(userId, key, scope, scopeId) {
    const id = await roleId(key);
    const existing = await db.findOne('assignments', { userId, roleId: id, scope, scopeId: scopeId || null });
    if (!existing) {
      await db.insert('assignments', { userId, roleId: id, scope, scopeId: scopeId || null });
    }
  }

  function taskView(rows, links, project) {
    return schedule(rows.map(task => ({
      id: task._id,
      name: task.title,
      duration: task.milestone ? 0 : (task.durationDays || 1),
      pinnedStart: task.startAt && project.startAt ? dayIndex(new Date(project.startAt), new Date(task.startAt)) : null,
      milestone: !!task.milestone,
    })), links.map(link => ({
      predecessorId: link.predecessorId,
      successorId: link.successorId,
      type: link.type,
      lagDays: link.lagDays || 0,
    })), { projectStart: project.startAt });
  }

  async function writeSchedule(project, computed) {
    for (const row of computed.tasks) {
      const startAt = row.startAt || addDays(new Date(project.startAt), row.earlyStart).toISOString();
      const dueAt = row.finishAt || addDays(new Date(project.startAt), row.earlyFinish).toISOString();
      await db.update('tasks', { _id: row.id }, { $set: { startAt, dueAt, critical: row.critical, totalFloat: row.totalFloat } });
    }
  }

  const api = {
    seed,
    authFor,
    async settingsAdmin(auth) {
      gate(auth, 'security.manage');
      return settings();
    },
    async settingsGet(auth) {
      gate(auth, 'dashboard.view');
      const current = await settings();
      return {
        orgName: current.orgName,
        systemName: current.systemName,
        defaultLanguage: current.defaultLanguage,
        activeLanguages: current.activeLanguages,
        calendar: current.calendar,
        timezone: current.timezone,
        dateFormat: current.dateFormat,
      };
    },
    async settingsUpdate(auth, patch) {
      const securityKeys = ['ipAllow', 'ipDeny', 'passwordMinLength', 'passwordMinClasses', 'rateLimitPerMinute', 'uploadMaxMb', 'uploadExtensions', 'sessionMinutes', 'maxSessions', 'cspEnabled', 'csp', 'httpsRedirect', 'hsts'];
      const touchesSecurity = securityKeys.some(key => Object.prototype.hasOwnProperty.call(patch, key));
      if (touchesSecurity) gate(auth, 'security.manage');
      else gate(auth, 'settings.manage');
      for (const listName of ['ipAllow', 'ipDeny']) {
        if (!patch[listName]) continue;
        for (const rule of patch[listName]) {
          if (rule.includes('/') && !/^\d{1,3}(\.\d{1,3}){3}\/\d{1,2}$/.test(rule)) fail('bad-request', `Invalid IP rule ${rule}`);
        }
      }
      const allowed = [...securityKeys, 'orgName', 'systemName', 'defaultLanguage', 'activeLanguages', 'calendar', 'timezone', 'dateFormat', 'letterPrefix', 'backupRetention', 'backupIntervalHours'];
      const $set = {};
      for (const key of allowed) if (patch[key] !== undefined) $set[key] = patch[key];
      await db.update('settings', { _id: 'singleton' }, { $set });
      await audit(auth.userId, 'settings.update', 'settings', 'singleton', { keys: Object.keys($set) });
      return settings();
    },
    async rbacList(auth) {
      gate(auth, 'rbac.manage');
      return { roles: await db.find('roles', {}), assignments: await db.find('assignments', {}) };
    },
    async rbacUpsert(auth, input) {
      gate(auth, 'rbac.manage');
      const permissions = (input.permissions || []).filter(knownPermission);
      if (!permissions.length) fail('bad-request', 'A role needs at least one known permission');
      if (input._id) {
        const current = await db.findOne('roles', { _id: input._id });
        if (!current) fail('not-found', 'Role not found');
        if (current.system && current.key === 'super-admin') fail('bad-request', 'The super-admin role cannot be rewritten');
        await db.update('roles', { _id: input._id }, { $set: { name: input.name || current.name, permissions } });
        await audit(auth.userId, 'rbac.update', 'role', input._id, {});
        return db.findOne('roles', { _id: input._id });
      }
      const _id = await db.insert('roles', { key: input.key || `custom-${newId(4)}`, name: input.name, permissions, system: false });
      await audit(auth.userId, 'rbac.create', 'role', _id, {});
      return db.findOne('roles', { _id });
    },
    async rbacAssign(auth, input) {
      gate(auth, 'rbac.manage');
      const role = await db.findOne('roles', { _id: input.roleId }) || await db.findOne('roles', { key: input.roleKey });
      if (!role) fail('not-found', 'Role not found');
      const scope = input.scope || 'global';
      if (!['global', 'project', 'department'].includes(scope)) fail('bad-request', 'Unknown scope');
      if (scope !== 'global' && !input.scopeId) fail('bad-request', 'Scoped assignments need a scope id');
      await grant(input.userId, role.key, scope, input.scopeId || null);
      await audit(auth.userId, 'rbac.assign', 'assignment', input.userId, { role: role.key, scope });
      return { ok: true };
    },
    async myPermissions(auth) {
      return { userId: auth.userId, isAdmin: auth.isAdmin, grants: auth.grants };
    },
    async upsertDepartment(auth, input) {
      gate(auth, 'org.manage');
      if (!input.name) fail('bad-request', 'Department name is required');
      if (input._id) {
        await db.update('departments', { _id: input._id }, { $set: {
          name: input.name, code: input.code || '', parentId: input.parentId || null, managerId: input.managerId || null,
        } });
        return db.findOne('departments', { _id: input._id });
      }
      const _id = await db.insert('departments', {
        name: input.name, code: input.code || '', parentId: input.parentId || null, managerId: input.managerId || null,
      });
      await audit(auth.userId, 'org.department', 'department', _id, {});
      return db.findOne('departments', { _id });
    },
    async removeDepartment(auth, id) {
      gate(auth, 'org.manage');
      const children = await db.find('departments', { parentId: id });
      if (children.length) fail('bad-request', 'Remove child departments first');
      await db.remove('departments', { _id: id });
      await audit(auth.userId, 'org.department.remove', 'department', id, {});
      return { ok: true };
    },
    async upsertPosition(auth, input) {
      gate(auth, 'org.manage');
      if (!input.name) fail('bad-request', 'Position name is required');
      if (input._id) {
        await db.update('positions', { _id: input._id }, { $set: { name: input.name, departmentId: input.departmentId || null } });
        return db.findOne('positions', { _id: input._id });
      }
      const _id = await db.insert('positions', { name: input.name, departmentId: input.departmentId || null });
      return db.findOne('positions', { _id });
    },
    async directoryList(auth) {
      if (!allows(auth, 'dashboard.view') && !auth.isAdmin) fail('not-authorized', 'Missing permission dashboard.view');
      if (!deps.directory || !deps.directory.list) return [];
      return deps.directory.list();
    },
    async orgTree(auth) {
      gate(auth, 'users.read');
      return {
        departments: await db.find('departments', {}),
        positions: await db.find('positions', {}),
        profiles: await db.find('profiles', {}),
      };
    },
    async upsertProfile(auth, input) {
      gate(auth, 'users.manage');
      const userId = input.userId;
      if (!userId) fail('bad-request', 'userId is required');
      const current = await db.findOne('profiles', { userId });
      const next = {
        userId,
        departmentId: input.departmentId || null,
        positionId: input.positionId || null,
        managerId: input.managerId || null,
        locale: input.locale || 'fa',
        calendar: input.calendar || 'jalali',
        theme: input.theme || 'light',
        disabled: current ? current.disabled : false,
        sessionsRevokedAt: current ? current.sessionsRevokedAt : null,
      };
      if (current) await db.update('profiles', { userId }, { $set: next });
      else await db.insert('profiles', next);
      await audit(auth.userId, 'users.profile', 'user', userId, {});
      return db.findOne('profiles', { userId });
    },
    async setDisabled(auth, input) {
      gate(auth, 'users.manage');
      if (input.userId === auth.userId) fail('bad-request', 'You cannot disable your own account');
      const current = await db.findOne('profiles', { userId: input.userId });
      const base = current || { userId: input.userId, disabled: false, sessionsRevokedAt: null };
      base.disabled = !!input.disabled;
      if (input.disabled) base.sessionsRevokedAt = iso(deps.now());
      if (current) await db.update('profiles', { userId: input.userId }, { $set: base });
      else await db.insert('profiles', base);
      if (deps.directory && deps.directory.setDisabled) await deps.directory.setDisabled(input.userId, !!input.disabled);
      if (input.disabled && deps.directory && deps.directory.revokeSessions) await deps.directory.revokeSessions(input.userId);
      await audit(auth.userId, input.disabled ? 'users.disable' : 'users.enable', 'user', input.userId, {});
      return db.findOne('profiles', { userId: input.userId });
    },
    async forceLogout(auth, userId) {
      gate(auth, 'users.manage');
      const at = iso(deps.now());
      const current = await db.findOne('profiles', { userId });
      if (current) await db.update('profiles', { userId }, { $set: { sessionsRevokedAt: at } });
      else await db.insert('profiles', { userId, disabled: false, sessionsRevokedAt: at });
      if (deps.directory && deps.directory.revokeSessions) await deps.directory.revokeSessions(userId);
      await audit(auth.userId, 'users.forceLogout', 'user', userId, {});
      return { userId, sessionsRevokedAt: at };
    },
    async setPassword(auth, input) {
      gate(auth, 'users.manage');
      const current = await settings();
      const assessed = assessPassword(input.password, { minLength: current.passwordMinLength, minClasses: current.passwordMinClasses });
      if (!assessed.ok) fail('bad-password', assessed.errors.join(','));
      if (!deps.directory || !deps.directory.setPassword) fail('not-configured', 'Password changes are not connected');
      await deps.directory.setPassword(input.userId, input.password);
      await audit(auth.userId, 'users.password', 'user', input.userId, {});
      return { ok: true };
    },
    async importUsers(auth, source) {
      gate(auth, 'users.manage');
      const input = typeof source === 'string' ? { csv: source } : (source || {});
      let matrix = input.rows;
      if (!matrix && input.csv) matrix = parseCsv(input.csv);
      if (!matrix && input.xlsx) matrix = readXlsxRows(Buffer.from(input.xlsx, 'base64'));
      if (!matrix || matrix.length < 2) fail('bad-request', 'The file needs a header and one row');
      const rows = matrix;
      const header = rows[0].map(cell => String(cell || '').trim().toLowerCase());
      const idx = name => header.indexOf(name);
      const created = [];
      const errors = [];
      for (let i = 1; i < rows.length; i += 1) {
        const row = rows[i];
        const username = row[idx('username')] || '';
        if (!username) {
          errors.push({ row: i + 1, code: 'username' });
          continue;
        }
        let user = null;
        if (deps.directory && deps.directory.create) {
          user = await deps.directory.create({
            username,
            fullname: row[idx('fullname')] || username,
            email: row[idx('email')] || '',
          });
        }
        const profile = {
          userId: user ? user._id : null,
          username,
          fullname: row[idx('fullname')] || username,
          departmentName: row[idx('department')] || '',
          positionName: row[idx('position')] || '',
          disabled: false,
        };
        await db.insert('profiles', profile);
        created.push(profile);
      }
      await audit(auth.userId, 'users.import', 'user', null, { created: created.length, errors: errors.length });
      return { created, errors };
    },
    async createProject(auth, input) {
      gate(auth, 'projects.create');
      if (!input.name || !input.code) fail('bad-request', 'Name and code are required');
      if (input.status && !PROJECT_STATUSES.includes(input.status)) fail('bad-request', 'Unknown project status');
      const now = iso(deps.now());
      const _id = await db.insert('projects', {
        name: input.name,
        code: input.code,
        description: input.description || '',
        managerId: input.managerId || auth.userId,
        memberIds: [auth.userId],
        orgUnitId: input.orgUnitId || null,
        startAt: input.startAt || now,
        endAt: input.endAt || null,
        priority: PRIORITIES.includes(input.priority) ? input.priority : 'normal',
        status: input.status || 'planning',
        progress: Number(input.progress) || 0,
        budget: Number(input.budget) || 0,
        actualCost: Number(input.actualCost) || 0,
        goals: input.goals || [],
        milestones: [],
        boardIds: [],
        confidentiality: CONFIDENTIALITY.includes(input.confidentiality) ? input.confidentiality : 'internal',
        archived: false,
        createdBy: auth.userId,
        createdAt: now,
        updatedAt: now,
      });
      await grant(auth.userId, 'project-manager', 'project', _id);
      if (input.managerId && input.managerId !== auth.userId) {
        await db.update('projects', { _id }, { $push: { memberIds: input.managerId } });
        await grant(input.managerId, 'project-manager', 'project', _id);
      }
      await audit(auth.userId, 'projects.create', 'project', _id, {});
      return projectOf(_id);
    },
    async updateProject(auth, input) {
      const project = await projectOf(input._id);
      gate(auth, 'projects.update', { projectId: project._id });
      const $set = { updatedAt: iso(deps.now()) };
      for (const key of ['name', 'code', 'description', 'managerId', 'orgUnitId', 'startAt', 'endAt', 'priority', 'status', 'progress', 'budget', 'actualCost', 'goals', 'confidentiality']) {
        if (input[key] !== undefined) $set[key] = input[key];
      }
      if ($set.status && !PROJECT_STATUSES.includes($set.status)) fail('bad-request', 'Unknown project status');
      await db.update('projects', { _id: project._id }, { $set });
      await audit(auth.userId, 'projects.update', 'project', project._id, { keys: Object.keys($set) });
      return projectOf(project._id);
    },
    async addMilestone(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'projects.update', { projectId: project._id });
      const milestone = {
        _id: input._id || newId(6),
        name: input.name,
        dueAt: input.dueAt || null,
        done: !!input.done,
      };
      const milestones = (project.milestones || []).filter(row => row._id !== milestone._id).concat([milestone]);
      await db.update('projects', { _id: project._id }, { $set: { milestones, updatedAt: iso(deps.now()) } });
      return projectOf(project._id);
    },
    async archiveProject(auth, id) {
      const project = await projectOf(id);
      gate(auth, 'projects.archive', { projectId: project._id });
      await db.update('projects', { _id: id }, { $set: { archived: true, updatedAt: iso(deps.now()) } });
      await audit(auth.userId, 'projects.archive', 'project', id, {});
      return projectOf(id);
    },
    async removeProject(auth, id) {
      const project = await projectOf(id);
      gate(auth, 'projects.delete', { projectId: project._id });
      if (project.status !== 'planning') fail('bad-request', 'Only a planning project can be deleted');
      await db.remove('projects', { _id: id });
      await db.remove('tasks', { projectId: id });
      await db.remove('taskDeps', { projectId: id });
      await audit(auth.userId, 'projects.delete', 'project', id, {});
      return { ok: true, boardsKept: project.boardIds || [] };
    },
    async copyProject(auth, id) {
      const project = await projectOf(id);
      gate(auth, 'projects.create');
      const boardMap = new Map();
      for (const boardId of project.boardIds || []) {
        if (!deps.boards || typeof deps.boards.copy !== 'function') {
          fail('not-configured', 'Board copying is not connected');
        }
        const copiedId = await deps.boards.copy(boardId, auth.userId);
        if (!copiedId) fail('not-found', `Board ${boardId} was not copied`);
        boardMap.set(boardId, copiedId);
      }
      const copy = await api.createProject(auth, {
        ...project,
        name: `${project.name} copy`,
        code: `${project.code}-COPY`,
        status: 'planning',
      });
      const tasks = await db.find('tasks', { projectId: id });
      const map = new Map();
      for (const task of tasks) {
        const newTaskId = await db.insert('tasks', {
          ...task,
          _id: undefined,
          projectId: copy._id,
          cardId: null,
          boardId: task.boardId && boardMap.get(task.boardId) ? boardMap.get(task.boardId) : null,
        });
        map.set(task._id, newTaskId);
      }
      for (const link of await db.find('taskDeps', { projectId: id })) {
        await db.insert('taskDeps', {
          projectId: copy._id,
          predecessorId: map.get(link.predecessorId),
          successorId: map.get(link.successorId),
          type: link.type,
          lagDays: link.lagDays || 0,
        });
      }
      const lists = await db.find('lomLists', { projectId: id });
      for (const list of lists) {
        const listId = await db.insert('lomLists', { ...list, _id: undefined, projectId: copy._id });
        for (const item of await db.find('lomItems', { listId: list._id })) {
          await db.insert('lomItems', { ...item, _id: undefined, listId, projectId: copy._id });
        }
      }
      const boardIds = [...boardMap.values()];
      await db.update('projects', { _id: copy._id }, { $set: { milestones: project.milestones || [], boardIds } });
      await audit(auth.userId, 'projects.copy', 'project', copy._id, { source: id, boardsCopied: boardIds.length });
      return { project: await projectOf(copy._id), boardsCopied: true, boardIds };
    },
    async linkBoard(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'projects.update', { projectId: project._id });
      if (!(project.boardIds || []).includes(input.boardId)) {
        await db.update('projects', { _id: project._id }, { $push: { boardIds: input.boardId } });
      }
      return projectOf(project._id);
    },
    async addMember(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'projects.update', { projectId: project._id });
      if (!(project.memberIds || []).includes(input.userId)) {
        await db.update('projects', { _id: project._id }, { $push: { memberIds: input.userId } });
      }
      await grant(input.userId, input.manager ? 'project-manager' : 'project-member', 'project', project._id);
      await notify([input.userId], { type: 'project', title: project.name, body: 'You were added to a project', entity: 'project', entityId: project._id });
      return projectOf(project._id);
    },
    async visibleProjects(auth) {
      const all = await db.find('projects', {});
      return all.filter(project => allows(auth, 'projects.read', { projectId: project._id }));
    },
    async listTasks(auth, projectId) {
      await projectOf(projectId);
      gate(auth, 'tasks.read', { projectId });
      const tasks = (await db.find('tasks', { projectId })).filter(task => !task.deletedAt);
      const ids = new Set(tasks.map(task => task._id));
      return {
        tasks,
        links: await db.find('taskDeps', { projectId }),
        comments: (await db.find('taskComments', {})).filter(comment => ids.has(comment.taskId)),
      };
    },
    async listConversations(auth) {
      const rows = await db.find('conversations', {});
      return rows.filter(row => (row.participantIds || []).includes(auth.userId) || allows(auth, 'chat.manage'));
    },
    async listMessages(auth, conversationId) {
      await api.assertConversation(auth, conversationId);
      return db.find('messages', { conversationId }, { sort: { createdAt: 1 }, limit: 300 });
    },
    async listLetters(auth) {
      const rows = await db.find('letters', {});
      return rows.filter(letter => [letter.senderId, ...(letter.recipients || []), ...(letter.cc || [])].includes(auth.userId) || allows(auth, 'letters.read'));
    },
    async letterHistory(auth, letterId) {
      await api.verifyLetter(auth, letterId);
      return db.find('letterEvents', { letterId }, { sort: { seq: 1 } });
    },
    async listLom(auth, projectId) {
      await projectOf(projectId);
      gate(auth, 'lom.read', { projectId });
      const lists = await db.find('lomLists', { projectId });
      const items = (await db.find('lomItems', { projectId })).filter(item => !item.deletedAt);
      return { lists, items, templates: await db.find('lomTemplates', {}) };
    },
    async listDocuments(auth) {
      const rows = await db.find('documents', {});
      return rows.filter(document => document.ownerId === auth.userId
        || (document.acl || []).some(row => row.userId === auth.userId)
        || allows(auth, 'documents.admin')
        || (document.projectId && allows(auth, 'documents.read', { projectId: document.projectId })));
    },
    async listNotifications(auth) {
      return db.find('notifications', { userId: auth.userId }, { sort: { createdAt: -1 }, limit: 50 });
    },
    async upsertTask(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'tasks.write', { projectId: project._id });
      if (input.status && !TASK_STATUSES.includes(input.status)) fail('bad-request', 'Unknown task status');
      const now = iso(deps.now());
      const doc = {
        projectId: project._id,
        title: input.title,
        description: input.description || '',
        assigneeIds: input.assigneeIds || [],
        priority: PRIORITIES.includes(input.priority) ? input.priority : 'normal',
        status: input.status || 'todo',
        startAt: input.startAt || project.startAt,
        dueAt: input.dueAt || null,
        durationDays: input.milestone ? 0 : Math.max(0, Number(input.durationDays == null ? 1 : input.durationDays)),
        progress: Math.min(100, Math.max(0, Number(input.progress) || 0)),
        milestone: !!input.milestone,
        milestoneId: input.milestoneId || null,
        cardId: input.cardId || null,
        boardId: input.boardId || null,
        spentMinutes: Number(input.spentMinutes) || 0,
        parentTaskId: input.parentTaskId || null,
        labels: input.labels || [],
        checklist: input.checklist || [],
        deletedAt: null,
        updatedAt: now,
      };
      if (!doc.title) fail('bad-request', 'Task title is required');
      let id = input._id;
      if (id) {
        const current = await db.findOne('tasks', { _id: id, projectId: project._id });
        if (!current) fail('not-found', 'Task not found');
        await db.update('tasks', { _id: id }, { $set: doc });
      } else {
        doc.createdAt = now;
        doc.createdBy = auth.userId;
        id = await db.insert('tasks', doc);
      }
      if (doc.cardId && deps.cards && deps.cards.update) {
        await deps.cards.update(doc.cardId, { startAt: doc.startAt, dueAt: doc.dueAt, title: doc.title });
      }
      await notify(doc.assigneeIds, { type: 'task', title: doc.title, entity: 'task', entityId: id });
      await audit(auth.userId, 'tasks.upsert', 'task', id, {});
      return db.findOne('tasks', { _id: id });
    },
    async setTaskStatus(auth, input) {
      const task = await db.findOne('tasks', { _id: input.taskId });
      if (!task) fail('not-found', 'Task not found');
      gate(auth, 'tasks.write', { projectId: task.projectId });
      if (!TASK_STATUSES.includes(input.status)) fail('bad-request', 'Unknown task status');
      const progress = input.status === 'done' ? 100 : task.progress;
      await db.update('tasks', { _id: task._id }, { $set: { status: input.status, progress, updatedAt: iso(deps.now()) } });
      await audit(auth.userId, 'tasks.status', 'task', task._id, { status: input.status });
      return db.findOne('tasks', { _id: task._id });
    },
    async addTaskComment(auth, input) {
      const task = await db.findOne('tasks', { _id: input.taskId });
      if (!task) fail('not-found', 'Task not found');
      gate(auth, 'tasks.write', { projectId: task.projectId });
      const _id = await db.insert('taskComments', {
        taskId: task._id, authorId: auth.userId, text: String(input.text || ''), createdAt: iso(deps.now()),
      });
      return db.findOne('taskComments', { _id });
    },
    async setDependency(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'gantt.write', { projectId: project._id });
      const type = String(input.type || 'FS').toUpperCase();
      const tasks = await db.find('tasks', { projectId: project._id });
      const links = (await db.find('taskDeps', { projectId: project._id })).filter(link => link._id !== input._id);
      links.push({ predecessorId: input.predecessorId, successorId: input.successorId, type, lagDays: Number(input.lagDays) || 0 });
      schedule(tasks.map(task => ({ id: task._id, duration: task.durationDays || 0, name: task.title })), links);
      const _id = await db.insert('taskDeps', {
        projectId: project._id, predecessorId: input.predecessorId, successorId: input.successorId, type, lagDays: Number(input.lagDays) || 0,
      });
      await audit(auth.userId, 'gantt.link', 'dependency', _id, { type });
      return db.findOne('taskDeps', { _id });
    },
    async scheduleProject(auth, projectId) {
      const project = await projectOf(projectId);
      gate(auth, 'gantt.read', { projectId });
      const tasks = (await db.find('tasks', { projectId })).filter(task => !task.deletedAt);
      const links = await db.find('taskDeps', { projectId });
      const computed = taskView(tasks, links, project);
      const baseline = await db.findOne('baselines', { projectId, active: true });
      return {
        schedule: computed,
        variance: baseline ? baselineVariance(computed.tasks, baseline.tasks) : [],
        baselineId: baseline ? baseline._id : null,
      };
    },
    async reschedule(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'gantt.write', { projectId: project._id });
      const task = await db.findOne('tasks', { _id: input.taskId, projectId: project._id });
      if (!task) fail('not-found', 'Task not found');
      const startAt = input.startAt;
      const durationDays = input.durationDays == null ? task.durationDays : Number(input.durationDays);
      await db.update('tasks', { _id: task._id }, { $set: { startAt, durationDays, updatedAt: iso(deps.now()) } });
      const tasks = (await db.find('tasks', { projectId: project._id })).filter(row => !row.deletedAt);
      const links = await db.find('taskDeps', { projectId: project._id });
      const computed = taskView(tasks, links, project);
      await writeSchedule(project, computed);
      if (deps.cards && deps.cards.update) {
        for (const row of tasks) {
          if (!row.cardId) continue;
          const fresh = await db.findOne('tasks', { _id: row._id });
          await deps.cards.update(row.cardId, { startAt: fresh.startAt, dueAt: fresh.dueAt });
        }
      }
      await audit(auth.userId, 'gantt.reschedule', 'task', task._id, {});
      return api.scheduleProject(auth, project._id);
    },
    async exportSchedule(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'gantt.export', { projectId: project._id });
      const current = await api.scheduleProject(auth, project._id);
      const locale = resolveLocale(input, await settings());
      const lang = locale.lang;
      const startLabel = await formatExportDate(project.startAt, locale);
      const rows = [];
      for (const task of current.schedule.tasks) {
        rows.push({
          name: task.name,
          startAt: await formatExportDate(task.startAt, locale),
          finishAt: await formatExportDate(task.finishAt, locale),
          duration: task.milestone || task.duration === 0 ? text(lang, 'milestone') : String(task.duration),
          critical: text(lang, task.critical ? 'yes' : 'no'),
          totalFloat: task.totalFloat,
        });
      }
      const table = {
        title: lang === 'fa' ? `گانت ${project.code}` : `${project.code} Gantt`,
        lang,
        rtl: lang === 'fa',
        preamble: lang === 'fa'
          ? [`پروژه: ${project.name}`, `کد: ${project.code}`, `تاریخ شروع: ${startLabel}`, 'نمودار گانت؛ میله قرمز مسیر بحرانی است.']
          : [project.name, `Code ${project.code}`, `Start ${startLabel}`],
        columns: [
          { key: 'name', label: text(lang, 'task') },
          { key: 'startAt', label: text(lang, 'start') },
          { key: 'finishAt', label: text(lang, 'finish') },
          { key: 'duration', label: text(lang, 'duration') },
          { key: 'critical', label: text(lang, 'critical') },
          { key: 'totalFloat', label: text(lang, 'float') },
        ],
        rows,
      };
      if (String(input.format || 'xlsx') === 'pdf') {
        const links = await db.find('taskDeps', { projectId: project._id });
        table.chart = buildGanttChart(current.schedule.tasks, links, project.startAt, value => {
          const parts = value instanceof Date ? value.toISOString() : String(value);
          return parts;
        });
        if (table.chart) {
          const formattedTicks = [];
          for (const tick of table.chart.ticks) {
            formattedTicks.push({ ...tick, label: await formatExportDate(tick.label, locale) });
          }
          table.chart.ticks = formattedTicks;
        }
        const buffer = deps.renderPdf ? await deps.renderPdf(table) : await buildPdf(table, { fontPath: deps.fontPath, PDFDocument: deps.PDFDocument });
        return { format: 'pdf', mime: 'application/pdf', extension: 'pdf', buffer };
      }
      return exportTable(input.format || 'xlsx', table);
    },
    async saveBaseline(auth, projectId) {
      const project = await projectOf(projectId);
      gate(auth, 'gantt.baseline', { projectId });
      const current = await api.scheduleProject(auth, projectId);
      await db.update('baselines', { projectId, active: true }, { $set: { active: false } }, { multi: true });
      const _id = await db.insert('baselines', {
        projectId, active: true, tasks: current.schedule.tasks, savedAt: iso(deps.now()), savedBy: auth.userId,
      });
      await audit(auth.userId, 'gantt.baseline', 'baseline', _id, {});
      return db.findOne('baselines', { _id });
    },
    async reconcileCards(auth, projectId) {
      const project = await projectOf(projectId);
      gate(auth, 'gantt.write', { projectId });
      if (!deps.cards || !deps.cards.get) return { updated: 0 };
      const tasks = await db.find('tasks', { projectId });
      let updated = 0;
      for (const task of tasks) {
        if (!task.cardId) continue;
        const card = await deps.cards.get(task.cardId);
        if (!card) continue;
        const $set = {};
        if (card.startAt) $set.startAt = card.startAt;
        if (card.dueAt) $set.dueAt = card.dueAt;
        if (card.listName) {
          const map = { backlog: 'backlog', 'to do': 'todo', 'in progress': 'in_progress', 'in review': 'in_review', testing: 'testing', done: 'done' };
          const status = map[String(card.listName).toLowerCase()];
          if (status) $set.status = status;
        }
        if (Object.keys($set).length) {
          $set.updatedAt = iso(deps.now());
          await db.update('tasks', { _id: task._id }, { $set });
          updated += 1;
        }
      }
      return { updated };
    },
    async createConversation(auth, input) {
      gate(auth, input.kind === 'org' || input.kind === 'project' ? 'chat.manage' : 'chat.write');
      const participants = [...new Set([auth.userId, ...(input.participantIds || [])])];
      if (input.kind === 'direct') {
        const existing = (await db.find('conversations', { kind: 'direct' })).find(row => {
          const mine = [...row.participantIds].sort().join(',');
          return mine === participants.slice().sort().join(',');
        });
        if (existing) return existing;
      }
      const _id = await db.insert('conversations', {
        kind: input.kind || (participants.length > 2 ? 'group' : 'direct'),
        title: input.title || '',
        participantIds: participants,
        projectId: input.projectId || null,
        departmentId: input.departmentId || null,
        createdBy: auth.userId,
        createdAt: iso(deps.now()),
        updatedAt: iso(deps.now()),
      });
      return db.findOne('conversations', { _id });
    },
    async assertConversation(auth, conversationId) {
      const conversation = await db.findOne('conversations', { _id: conversationId });
      if (!conversation) fail('not-found', 'Conversation not found');
      const member = (conversation.participantIds || []).includes(auth.userId);
      if (!member && !allows(auth, 'chat.manage')) fail('not-authorized', 'Not a participant');
      return conversation;
    },
    async sendMessage(auth, input) {
      const conversation = await api.assertConversation(auth, input.conversationId);
      const text = String(input.text || '');
      if (!text.trim() && !(input.attachments || []).length && !input.forwardedFrom) fail('bad-request', 'Empty message');
      let replySnapshot = null;
      if (input.replyTo) {
        const original = await db.findOne('messages', { _id: input.replyTo, conversationId: conversation._id });
        if (!original) fail('not-found', 'The message you are replying to is not in this conversation');
        replySnapshot = { messageId: original._id, senderId: original.senderId, text: original.text || '' };
      }
      let forwardSnapshot = null;
      if (input.forwardedFrom) {
        const original = await db.findOne('messages', { _id: input.forwardedFrom });
        if (!original) fail('not-found', 'The message you are forwarding was not found');
        await api.assertConversation(auth, original.conversationId);
        forwardSnapshot = { messageId: original._id, senderId: original.senderId, text: original.text || '', conversationId: original.conversationId };
      }
      const now = iso(deps.now());
      const _id = await db.insert('messages', {
        conversationId: conversation._id,
        senderId: auth.userId,
        text,
        attachments: input.attachments || [],
        replyTo: input.replyTo || null,
        replySnapshot,
        forwardedFrom: input.forwardedFrom || null,
        forwardSnapshot,
        mentions: input.mentions || [],
        reactions: [],
        pinned: false,
        history: [],
        deletedAt: null,
        deliveredTo: [auth.userId],
        readBy: [{ userId: auth.userId, at: now }],
        createdAt: now,
      });
      await db.update('conversations', { _id: conversation._id }, { $set: { updatedAt: now } });
      const others = conversation.participantIds.filter(id => id !== auth.userId);
      await notify(others.concat(input.mentions || []), {
        type: 'chat', title: conversation.title || 'Chat', body: text.slice(0, 140), entity: 'conversation', entityId: conversation._id,
      });
      return db.findOne('messages', { _id });
    },
    async replyMessage(auth, input) {
      const original = await db.findOne('messages', { _id: input.messageId });
      if (!original) fail('not-found', 'Message not found');
      if (!String(input.text || '').trim()) fail('bad-request', 'A reply needs text');
      return api.sendMessage(auth, {
        conversationId: original.conversationId,
        text: input.text,
        replyTo: original._id,
      });
    },
    async forwardMessage(auth, input) {
      const original = await db.findOne('messages', { _id: input.messageId });
      if (!original) fail('not-found', 'Message not found');
      if (!input.conversationId) fail('bad-request', 'Choose a conversation to forward to');
      if (original.deletedAt) fail('bad-request', 'A deleted message is not forwarded');
      return api.sendMessage(auth, {
        conversationId: input.conversationId,
        text: input.text || original.text || '',
        attachments: original.attachments || [],
        forwardedFrom: original._id,
      });
    },
    async editMessage(auth, input) {
      const message = await db.findOne('messages', { _id: input.messageId });
      if (!message || message.deletedAt) fail('not-found', 'Message not found');
      if (message.senderId !== auth.userId) fail('not-authorized', 'Only the sender can edit');
      await api.assertConversation(auth, message.conversationId);
      await db.update('messages', { _id: message._id }, {
        $push: { history: { text: message.text, at: message.createdAt } },
        $set: { text: String(input.text || ''), editedAt: iso(deps.now()) },
      });
      return db.findOne('messages', { _id: message._id });
    },
    async deleteMessage(auth, messageId) {
      const message = await db.findOne('messages', { _id: messageId });
      if (!message) fail('not-found', 'Message not found');
      if (message.senderId !== auth.userId && !allows(auth, 'chat.manage')) fail('not-authorized');
      await db.update('messages', { _id: messageId }, {
        $push: { history: { text: message.text, at: iso(deps.now()), deleted: true } },
        $set: { deletedAt: iso(deps.now()), text: '' },
      });
      const kept = await db.findOne('messages', { _id: messageId });
      if (!kept) fail('retention', 'Deleted messages must be retained');
      return kept;
    },
    async reactMessage(auth, input) {
      const message = await db.findOne('messages', { _id: input.messageId });
      if (!message) fail('not-found', 'Message not found');
      await api.assertConversation(auth, message.conversationId);
      const reactions = (message.reactions || []).filter(row => !(row.userId === auth.userId && row.emoji === input.emoji));
      if (!input.remove) reactions.push({ userId: auth.userId, emoji: input.emoji });
      await db.update('messages', { _id: message._id }, { $set: { reactions } });
      return db.findOne('messages', { _id: message._id });
    },
    async pinMessage(auth, messageId) {
      const message = await db.findOne('messages', { _id: messageId });
      if (!message) fail('not-found', 'Message not found');
      await api.assertConversation(auth, message.conversationId);
      await db.update('messages', { _id: messageId }, { $set: { pinned: !message.pinned } });
      return db.findOne('messages', { _id: messageId });
    },
    async markRead(auth, input) {
      const message = await db.findOne('messages', { _id: input.messageId });
      if (!message) fail('not-found', 'Message not found');
      await api.assertConversation(auth, message.conversationId);
      const readBy = message.readBy || [];
      if (!readBy.some(row => row.userId === auth.userId)) readBy.push({ userId: auth.userId, at: iso(deps.now()) });
      const deliveredTo = message.deliveredTo || [];
      if (!deliveredTo.includes(auth.userId)) deliveredTo.push(auth.userId);
      await db.update('messages', { _id: message._id }, { $set: { readBy, deliveredTo } });
      return db.findOne('messages', { _id: message._id });
    },
    async searchMessages(auth, input) {
      gate(auth, 'chat.read');
      const conversations = await db.find('conversations', {});
      const allowed = new Set(conversations.filter(row => row.participantIds.includes(auth.userId) || allows(auth, 'chat.manage')).map(row => row._id));
      const q = String(input.query || '').toLowerCase();
      const messages = await db.find('messages', {});
      return messages.filter(message => allowed.has(message.conversationId) && String(message.text || '').toLowerCase().includes(q) && !message.deletedAt);
    },
    async ensureSigningKey(auth) {
      gate(auth, 'letters.sign');
      if (!deps.kek) fail('signing-key-not-configured', 'Set ENTERPRISE_KEK before signing');
      const existing = await db.findOne('signingKeys', { userId: auth.userId });
      if (existing) return { userId: auth.userId, publicKeyPem: existing.publicKeyPem, algorithm: 'Ed25519' };
      const pair = generateSigningKey();
      await db.insert('signingKeys', {
        userId: auth.userId,
        publicKeyPem: pair.publicKeyPem,
        privateKey: sealPrivateKey(pair.privateKeyPem, deps.kek),
        algorithm: 'Ed25519',
        createdAt: iso(deps.now()),
      });
      await audit(auth.userId, 'letters.key', 'signingKey', auth.userId, {});
      return { userId: auth.userId, publicKeyPem: pair.publicKeyPem, algorithm: 'Ed25519' };
    },
    async appendLetterEvent(letterId, input) {
      const events = await db.find('letterEvents', { letterId }, { sort: { seq: 1 } });
      const checked = verifyChain(events);
      if (!checked.ok) fail('chain-broken', `Letter history failed verification at ${checked.seq}`);
      const next = appendEvent(events, { ...input, at: input.at || iso(deps.now()) });
      const event = { ...next[next.length - 1], letterId };
      await db.insert('letterEvents', event);
      await db.update('letters', { _id: letterId }, { $set: { chainHead: event.hash, updatedAt: event.at } });
      return event;
    },
    async createLetter(auth, input) {
      gate(auth, 'letters.create');
      if (!input.subject || !input.body) fail('bad-request', 'Subject and body are required');
      const now = iso(deps.now());
      const direction = input.direction === 'incoming' ? 'incoming' : 'outgoing';
      if (direction === 'incoming' && !String(input.externalSender || '').trim()) {
        fail('bad-request', 'An incoming letter needs the external sender');
      }
      const number = direction === 'incoming' ? await api.nextLetterNumber() : null;
      const _id = await db.insert('letters', {
        direction,
        number,
        externalSender: input.externalSender || '',
        externalNumber: input.externalNumber || '',
        receivedAt: input.receivedAt || (direction === 'incoming' ? now : null),
        subject: input.subject,
        body: input.body,
        senderId: auth.userId,
        recipients: input.recipients || [],
        cc: input.cc || [],
        orgUnitId: input.orgUnitId || null,
        confidentiality: CONFIDENTIALITY.includes(input.confidentiality) ? input.confidentiality : 'internal',
        priority: PRIORITIES.includes(input.priority) ? input.priority : 'normal',
        status: direction === 'incoming' ? 'received' : 'draft',
        dueAt: input.dueAt || null,
        instruction: '',
        parentId: input.parentId || null,
        attachments: input.attachments || [],
        chainHead: null,
        createdAt: now,
        updatedAt: now,
      });
      await api.appendLetterEvent(_id, {
        action: direction === 'incoming' ? 'registered-incoming' : 'created',
        actorId: auth.userId,
        payload: { subject: input.subject, externalSender: input.externalSender || '', attachments: (input.attachments || []).length },
      });
      return db.findOne('letters', { _id });
    },
    async updateDraft(auth, input) {
      const letter = await db.findOne('letters', { _id: input._id });
      if (!letter) fail('not-found', 'Letter not found');
      if (letter.status !== 'draft') fail('bad-request', 'Only a draft can be edited');
      if (letter.senderId !== auth.userId && !allows(auth, 'letters.approve')) fail('not-authorized');
      await db.update('letters', { _id: letter._id }, { $set: {
        subject: input.subject == null ? letter.subject : input.subject,
        body: input.body == null ? letter.body : input.body,
        recipients: input.recipients || letter.recipients,
        cc: input.cc || letter.cc,
        updatedAt: iso(deps.now()),
      } });
      await api.appendLetterEvent(letter._id, { action: 'edited', actorId: auth.userId, payload: {} });
      return db.findOne('letters', { _id: letter._id });
    },
    async nextLetterNumber() {
      const current = await settings();
      const seq = (current.letterSeq || 0) + 1;
      const updated = await db.update('settings', { _id: 'singleton', letterSeq: current.letterSeq || 0 }, { $set: { letterSeq: seq } });
      if (!updated) return api.nextLetterNumber();
      const year = deps.now().getUTCFullYear();
      return `${current.letterPrefix || 'LTR'}-${year}-${String(seq).padStart(4, '0')}`;
    },
    async transitionLetter(auth, input) {
      const letter = await db.findOne('letters', { _id: input.letterId });
      if (!letter) fail('not-found', 'Letter not found');
      assertTransition(letter.status, input.status);
      const party = [letter.senderId, ...(letter.recipients || []), ...(letter.cc || [])];
      if (input.status === 'sent' && letter.status === 'pending_approval') gate(auth, 'letters.approve');
      else if (!party.includes(auth.userId) && !allows(auth, 'letters.approve')) fail('not-authorized');
      const $set = { status: input.status, updatedAt: iso(deps.now()) };
      if (!letter.number && letter.status === 'draft') $set.number = await api.nextLetterNumber();
      if (input.instruction) $set.instruction = input.instruction;
      await db.update('letters', { _id: letter._id }, { $set });
      await api.appendLetterEvent(letter._id, { action: `status:${input.status}`, actorId: auth.userId, payload: { from: letter.status } });
      await notify(letter.recipients, { type: 'letter', title: letter.subject, body: input.status, entity: 'letter', entityId: letter._id });
      return db.findOne('letters', { _id: letter._id });
    },
    async referLetter(auth, input) {
      const letter = await db.findOne('letters', { _id: input.letterId });
      if (!letter) fail('not-found', 'Letter not found');
      gate(auth, 'letters.refer');
      assertTransition(letter.status, 'referred');
      const recipients = [...new Set([...(letter.recipients || []), input.toUserId])];
      await db.update('letters', { _id: letter._id }, { $set: {
        status: 'referred', recipients, dueAt: input.dueAt || letter.dueAt, instruction: input.instruction || letter.instruction, updatedAt: iso(deps.now()),
      } });
      await api.appendLetterEvent(letter._id, {
        action: 'referred', actorId: auth.userId, payload: { toUserId: input.toUserId, instruction: input.instruction || '' },
      });
      await notify([input.toUserId], { type: 'letter', title: letter.subject, body: 'Referred', entity: 'letter', entityId: letter._id });
      return db.findOne('letters', { _id: letter._id });
    },
    async replyLetter(auth, input) {
      const parent = await db.findOne('letters', { _id: input.letterId });
      if (!parent) fail('not-found', 'Letter not found');
      const reply = await api.createLetter(auth, {
        subject: input.subject || `Re: ${parent.subject}`,
        body: input.body,
        recipients: [parent.senderId],
        parentId: parent._id,
        direction: 'outgoing',
      });
      const steps = { received: ['in_progress', 'answered'], in_progress: ['answered'], referred: ['answered'] };
      let current = parent;
      for (const status of steps[parent.status] || []) {
        current = await api.transitionLetter(auth, { letterId: parent._id, status });
      }
      return { reply, parent: current };
    },
    async signLetter(auth, letterId) {
      gate(auth, 'letters.sign');
      const letter = await db.findOne('letters', { _id: letterId });
      if (!letter) fail('not-found', 'Letter not found');
      if (letter.status === 'draft') fail('bad-request', 'Send the letter before signing');
      const key = await db.findOne('signingKeys', { userId: auth.userId });
      if (!key) fail('signing-key-not-configured', 'Create a signing key first');
      const privateKey = openPrivateKey(key.privateKey, deps.kek);
      const snapshot = {
        letterId: letter._id,
        number: letter.number,
        subject: letter.subject,
        body: letter.body,
        recipients: letter.recipients,
        cc: letter.cc || [],
        chainHead: letter.chainHead,
      };
      const signature = signBytes(privateKey, canonical(snapshot));
      const _id = await db.insert('signatures', {
        letterId, signerId: auth.userId, algorithm: 'Ed25519', publicKeyPem: key.publicKeyPem,
        snapshot, signature, signedAt: iso(deps.now()),
      });
      await api.appendLetterEvent(letterId, { action: 'signed', actorId: auth.userId, payload: { signatureId: _id } });
      return { signatureId: _id, algorithm: 'Ed25519' };
    },
    async verifyLetter(auth, letterId) {
      const letter = await db.findOne('letters', { _id: letterId });
      if (!letter) fail('not-found', 'Letter not found');
      const party = [letter.senderId, ...(letter.recipients || [])];
      if (!party.includes(auth.userId)) gate(auth, 'letters.read');
      const events = await db.find('letterEvents', { letterId }, { sort: { seq: 1 } });
      const chain = verifyChain(events);
      const signatures = await db.find('signatures', { letterId });
      const checks = signatures.map(row => {
        const cryptoOk = verifyBytes(row.publicKeyPem, canonical(row.snapshot), row.signature);
        const contentOk = row.snapshot.subject === letter.subject
          && row.snapshot.body === letter.body
          && JSON.stringify(row.snapshot.recipients) === JSON.stringify(letter.recipients)
          && row.snapshot.number === letter.number;
        return { signatureId: row._id, signerId: row.signerId, algorithm: row.algorithm, cryptoOk, contentOk, ok: cryptoOk && contentOk && chain.ok };
      });
      return { chain, signatures: checks, intact: chain.ok && checks.every(row => row.ok) };
    },
    async createLomList(auth, input) {
      const project = await projectOf(input.projectId);
      gate(auth, 'lom.write', { projectId: project._id });
      const _id = await db.insert('lomLists', {
        projectId: project._id,
        name: input.name || 'Equipment',
        templateKey: input.templateKey || null,
        customFields: input.customFields || [],
        columns: input.columns || STANDARD_FIELDS.map(field => field.key),
        createdBy: auth.userId,
        createdAt: iso(deps.now()),
      });
      return db.findOne('lomLists', { _id });
    },
    async createLomFromTemplate(auth, input) {
      const template = await db.findOne('lomTemplates', { key: input.templateKey }) || await db.findOne('lomTemplates', { _id: input.templateId });
      if (!template) fail('not-found', 'Template not found');
      return api.createLomList(auth, {
        projectId: input.projectId,
        name: input.name || template.name,
        templateKey: template.key,
        columns: template.columns,
        customFields: template.customFields || [],
      });
    },
    async saveLomTemplate(auth, input) {
      gate(auth, 'lom.templates');
      const _id = await db.insert('lomTemplates', {
        key: input.key || `custom-${newId(4)}`,
        name: input.name,
        description: input.description || '',
        category: input.category || 'General',
        columns: input.columns || [],
        requiredFields: input.requiredFields || ['itemNumber', 'equipmentName', 'quantity'],
        optionalFields: input.optionalFields || [],
        units: input.units || ['ea'],
        categories: input.categories || [],
        defaultExport: input.defaultExport || 'xlsx',
        system: false,
        customFields: input.customFields || [],
      });
      return db.findOne('lomTemplates', { _id });
    },
    async upsertLomItem(auth, input) {
      const list = await db.findOne('lomLists', { _id: input.listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.write', { projectId: list.projectId });
      const siblings = await db.find('lomItems', { listId: list._id });
      const item = coerceItem(input, list.customFields);
      const errors = validateItem(item, list.customFields, siblings.filter(row => row._id !== input._id));
      if (errors.length) fail('validation', JSON.stringify(errors));
      item.listId = list._id;
      item.projectId = list.projectId;
      item.taskId = input.taskId || null;
      item.milestoneId = input.milestoneId || null;
      item.updatedAt = iso(deps.now());
      item.deletedAt = null;
      if (input._id) {
        await db.update('lomItems', { _id: input._id }, { $set: item });
        await audit(auth.userId, 'lom.update', 'lomItem', input._id, {});
        return db.findOne('lomItems', { _id: input._id });
      }
      item.createdAt = item.updatedAt;
      const _id = await db.insert('lomItems', item);
      await audit(auth.userId, 'lom.create', 'lomItem', _id, {});
      return db.findOne('lomItems', { _id });
    },
    async removeLomItem(auth, id) {
      const item = await db.findOne('lomItems', { _id: id });
      if (!item) fail('not-found', 'Item not found');
      gate(auth, 'lom.write', { projectId: item.projectId });
      await db.update('lomItems', { _id: id }, { $set: { deletedAt: iso(deps.now()) } });
      await audit(auth.userId, 'lom.delete', 'lomItem', id, {});
      return db.findOne('lomItems', { _id: id });
    },
    async duplicateLomItem(auth, id) {
      const item = await db.findOne('lomItems', { _id: id });
      if (!item) fail('not-found', 'Item not found');
      const copy = { ...item, _id: undefined, itemNumber: `${item.itemNumber}-COPY` };
      return api.upsertLomItem(auth, copy);
    },
    async lomTotals(auth, listId) {
      const list = await db.findOne('lomLists', { _id: listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.read', { projectId: list.projectId });
      return totals(await db.find('lomItems', { listId }));
    },
    async snapshotLom(auth, listId) {
      const list = await db.findOne('lomLists', { _id: listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.write', { projectId: list.projectId });
      const items = await db.find('lomItems', { listId });
      const _id = await db.insert('lomVersions', { listId, items, savedAt: iso(deps.now()), savedBy: auth.userId });
      return { _id, count: items.length };
    },
    async compareLom(auth, input) {
      const list = await db.findOne('lomLists', { _id: input.listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.read', { projectId: list.projectId });
      const left = await db.findOne('lomVersions', { _id: input.leftId });
      const right = await db.findOne('lomVersions', { _id: input.rightId });
      if (!left || !right) fail('not-found', 'Version not found');
      return diffVersions(left.items, right.items);
    },
    async inspectLomImport(auth, input) {
      const list = await db.findOne('lomLists', { _id: input.listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.import', { projectId: list.projectId });
      let matrix = [];
      if (input.csv) matrix = parseCsv(input.csv);
      else if (input.xlsx) matrix = readXlsxRows(Buffer.from(input.xlsx, 'base64'));
      if (!matrix.length) fail('bad-request', 'The file has no rows');
      const columns = (matrix[0] || []).map((name, index) => ({
        index,
        name: String(name || '').trim() || `column ${index + 1}`,
      }));
      return {
        columns,
        fields: fieldCatalog(list.customFields).map(field => ({ key: field.key, label: field.label, required: !!field.required })),
        sample: matrix.slice(1, 4),
        rowCount: Math.max(0, matrix.length - 1),
      };
    },
    async importLomPreview(auth, input) {
      const list = await db.findOne('lomLists', { _id: input.listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.import', { projectId: list.projectId });
      let fileRows = input.rows;
      if (!fileRows && input.csv) {
        const parsed = parseCsv(input.csv);
        const header = parsed[0];
        fileRows = parsed.slice(1).map(row => Object.fromEntries(header.map((key, index) => [key, row[index]])));
      }
      if (!fileRows && input.xlsx) {
        const matrix = readXlsxRows(Buffer.from(input.xlsx, 'base64'));
        const header = matrix[0] || [];
        fileRows = matrix.slice(1).map(row => Object.fromEntries(header.map((key, index) => [key, row[index]])));
      }
      const existing = (await db.find('lomItems', { listId: list._id })).filter(item => !item.deletedAt);
      const preview = previewImport(fileRows || [], input.mapping || {}, list.customFields, existing);
      const token = sha256(canonical({ listId: list._id, rows: preview.rows.filter(row => !row.errors.length).map(row => row.item) }));
      await db.insert('importPreviews', { token, listId: list._id, userId: auth.userId, preview, createdAt: iso(deps.now()) });
      return { token, ...preview };
    },
    async importLomCommit(auth, token) {
      const preview = await db.findOne('importPreviews', { token, userId: auth.userId });
      if (!preview) fail('not-found', 'Import preview expired');
      const list = await db.findOne('lomLists', { _id: preview.listId });
      gate(auth, 'lom.import', { projectId: list.projectId });
      const ids = [];
      for (const row of preview.preview.rows) {
        if (row.errors.length) continue;
        const saved = await api.upsertLomItem(auth, { ...row.item, listId: list._id });
        ids.push(saved._id);
      }
      await audit(auth.userId, 'lom.import', 'lomList', list._id, { count: ids.length, errors: preview.preview.errorCount });
      return { inserted: ids.length, errors: preview.preview.errorCount, ids };
    },
    async exportLom(auth, input) {
      const list = await db.findOne('lomLists', { _id: input.listId });
      if (!list) fail('not-found', 'LOM not found');
      gate(auth, 'lom.export', { projectId: list.projectId });
      const project = await projectOf(list.projectId);
      const current = await settings();
      const items = (await db.find('lomItems', { listId: list._id })).filter(item => !item.deletedAt);
      const columns = (input.columns || list.columns || STANDARD_FIELDS.map(field => field.key)).map(key => {
        const standard = STANDARD_FIELDS.find(field => field.key === key);
        return standard || { key, label: key };
      });
      const rows = items.map(item => {
        const row = {};
        for (const column of columns) {
          row[column.key] = String(column.key).startsWith('custom:') ? (item.custom || {})[column.key.slice(7)] : item[column.key];
        }
        return row;
      });
      const table = {
        title: list.name,
        preamble: [
          current.orgName || current.systemName,
          `Project ${project.code} ${project.name}`,
          `Exported ${iso(deps.now())}`,
        ],
        columns,
        rows,
      };
      if (String(input.format).toLowerCase() === 'pdf') {
        const buffer = deps.renderPdf ? await deps.renderPdf(table) : await buildPdf(table, { fontPath: deps.fontPath, PDFDocument: deps.PDFDocument });
        return { format: 'pdf', mime: 'application/pdf', extension: 'pdf', buffer };
      }
      return exportTable(input.format, table);
    },
    async saveFile(auth, input) {
      if (input.purpose === 'chat') await api.assertConversation(auth, input.conversationId);
      else if (input.purpose === 'letter') gate(auth, 'letters.create');
      else gate(auth, 'documents.write');
      const current = await settings();
      const name = String(input.name || 'file').replace(/[/\\]/g, '');
      const extension = (name.match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
      if (!current.uploadExtensions.includes(extension)) fail('bad-file', 'File type is not allowed');
      const buffer = Buffer.isBuffer(input.buffer) ? input.buffer : Buffer.from(input.buffer || '', 'base64');
      if (buffer.length > current.uploadMaxMb * 1024 * 1024) fail('bad-file', 'File is too large');
      const scan = deps.scan ? await deps.scan(buffer, name) : { scanned: false, clean: null, engine: null };
      if (scan && scan.clean === false) {
        fail('bad-file', 'The malware scanner rejected this file. فایل توسط ضدویروس رد شد.');
      }
      const saved = await deps.files.save({ name, mime: input.mime || 'application/octet-stream', buffer, scan });
      await audit(auth.userId, 'files.save', 'file', saved.fileId, { name, size: saved.size, scanned: !!(scan && scan.scanned) });
      return { fileId: saved.fileId, name, mime: saved.mime, size: saved.size, scan: scan || { scanned: false } };
    },
    async readFile(auth, fileId) {
      const document = (await db.find('documents', {})).find(doc => (doc.versions || []).some(version => version.fileId === fileId));
      if (document) {
        const allowed = document.ownerId === auth.userId
          || (document.acl || []).some(row => row.userId === auth.userId)
          || allows(auth, 'documents.admin')
          || (document.projectId && allows(auth, 'documents.read', { projectId: document.projectId }));
        if (!allowed) fail('not-authorized');
      } else if (!allows(auth, 'documents.read') && !allows(auth, 'chat.read') && !allows(auth, 'letters.read')) {
        gate(auth, 'documents.read');
      }
      const file = await deps.files.read(fileId);
      if (!file) fail('not-found', 'File not found');
      await audit(auth.userId, 'files.read', 'file', fileId, {});
      return file;
    },
    async previewFile(auth, fileId) {
      const file = await api.readFile(auth, fileId);
      const preview = previewOffice(file.name, file.buffer, { convert: deps.convertOffice });
      if (!preview) fail('bad-file', 'This file has no spreadsheet or document preview');
      return preview;
    },
    async boardTitles(auth, input) {
      const ids = (input && input.ids) || [];
      if (!deps.boards || typeof deps.boards.titles !== 'function') {
        return ids.map(id => ({ _id: id, title: id }));
      }
      const found = await deps.boards.titles(ids, auth.userId);
      const byId = new Map((found || []).map(row => [row._id, row.title]));
      return ids.map(id => ({ _id: id, title: byId.get(id) || id }));
    },
    async createDocument(auth, input) {
      const file = await api.saveFile(auth, input);
      const _id = await db.insert('documents', {
        name: file.name,
        projectId: input.projectId || null,
        taskId: input.taskId || null,
        cardId: input.cardId || null,
        letterId: input.letterId || null,
        lomItemId: input.lomItemId || null,
        ownerId: auth.userId,
        acl: input.acl || [],
        versions: [{ n: 1, fileId: file.fileId, name: file.name, size: file.size, mime: file.mime, by: auth.userId, at: iso(deps.now()), note: input.note || '', scan: file.scan || { scanned: false } }],
        createdAt: iso(deps.now()),
      });
      return db.findOne('documents', { _id });
    },
    async addDocumentVersion(auth, input) {
      const document = await db.findOne('documents', { _id: input.documentId });
      if (!document) fail('not-found', 'Document not found');
      const canEdit = document.ownerId === auth.userId || (document.acl || []).some(row => row.userId === auth.userId && row.access === 'edit') || allows(auth, 'documents.admin');
      if (!canEdit) fail('not-authorized');
      const file = await api.saveFile(auth, input);
      const version = { n: document.versions.length + 1, fileId: file.fileId, name: file.name, size: file.size, mime: file.mime, by: auth.userId, at: iso(deps.now()), note: input.note || '', scan: file.scan || { scanned: false } };
      await db.update('documents', { _id: document._id }, { $push: { versions: version }, $set: { name: file.name } });
      return db.findOne('documents', { _id: document._id });
    },
    async dashboard(auth) {
      gate(auth, 'dashboard.view');
      const projects = await api.visibleProjects(auth);
      const projectIds = new Set(projects.map(project => project._id));
      const tasks = (await db.find('tasks', {})).filter(task => projectIds.has(task.projectId));
      const letters = await db.find('letters', {});
      const visibleLetters = letters.filter(letter => [letter.senderId, ...(letter.recipients || [])].includes(auth.userId) || allows(auth, 'letters.read'));
      const conversations = await db.find('conversations', {});
      const allowedConversations = new Set(conversations.filter(row => (row.participantIds || []).includes(auth.userId) || allows(auth, 'chat.manage')).map(row => row._id));
      const messages = (await db.find('messages', {})).filter(message => allowedConversations.has(message.conversationId));
      const notifications = await db.find('notifications', { userId: auth.userId });
      const auditRows = await db.find('audit', {});
      const audit = allows(auth, 'audit.read') ? auditRows : auditRows.filter(row => row.actorId === auth.userId);
      return summarize({
        projects, tasks, letters: visibleLetters, messages, notifications, audit, userId: auth.userId, now: deps.now(),
      });
    },
    async report(auth, kind, input) {
      gate(auth, 'reports.read');
      const locale = resolveLocale(input, await settings());
      const lang = locale.lang;
      const projects = await api.visibleProjects(auth);
      const tasks = await db.find('tasks', {});
      const cell = async (key, value) => {
        if (key === 'status' && value) return text(lang, `status-${value}`);
        if (looksLikeInstant(value) || value instanceof Date) return formatExportDate(value, locale);
        return value == null ? '' : value;
      };
      const present = async (columns, rows) => {
        const out = [];
        for (const row of rows) {
          const next = {};
          for (const column of columns) next[column.key] = await cell(column.key, row[column.key]);
          out.push(next);
        }
        return {
          lang,
          rtl: lang === 'fa',
          columns: columns.map(column => ({ ...column, label: text(lang, column.labelKey) })),
          rows: out,
        };
      };
      if (kind === 'project-status' || kind === 'project-progress') {
        return present([
          { key: 'code', labelKey: 'code' }, { key: 'name', labelKey: 'name' }, { key: 'status', labelKey: 'status' },
          { key: 'progress', labelKey: 'progress' }, { key: 'budget', labelKey: 'budget' },
        ], projects.map(project => ({ code: project.code, name: project.name, status: project.status, progress: project.progress, budget: project.budget })));
      }
      if (kind === 'overdue-tasks') {
        const now = iso(deps.now());
        return present([
          { key: 'title', labelKey: 'task' }, { key: 'dueAt', labelKey: 'due' }, { key: 'status', labelKey: 'status' },
        ], tasks.filter(task => task.dueAt && task.dueAt < now && task.status !== 'done').map(task => ({ title: task.title, dueAt: task.dueAt, status: task.status })));
      }
      if (kind === 'time-spent' || kind === 'user-performance') {
        const byUser = new Map();
        for (const task of tasks) {
          for (const userId of task.assigneeIds || []) {
            const row = byUser.get(userId) || { userId, tasks: 0, done: 0, minutes: 0 };
            row.tasks += 1;
            if (task.status === 'done') row.done += 1;
            row.minutes += Number(task.spentMinutes) || 0;
            byUser.set(userId, row);
          }
        }
        return present([
          { key: 'userId', labelKey: 'user' }, { key: 'tasks', labelKey: 'tasks' }, { key: 'done', labelKey: 'done' }, { key: 'minutes', labelKey: 'minutes' },
        ], [...byUser.values()]);
      }
      if (kind === 'lom-cost' || kind === 'procurement') {
        const items = (await db.find('lomItems', {})).filter(item => !item.deletedAt);
        return present([
          { key: 'equipmentName', labelKey: 'equipment' }, { key: 'quantity', labelKey: 'quantity' },
          { key: 'totalPrice', labelKey: 'total' }, { key: 'procurementStatus', labelKey: 'procurement' },
        ], items.map(item => ({ equipmentName: item.equipmentName, quantity: item.quantity, totalPrice: item.totalPrice, procurementStatus: item.procurementStatus || '' })));
      }
      if (kind === 'letters' || kind === 'letter-flow') {
        gate(auth, 'letters.read');
        const letters = await db.find('letters', {});
        return present([
          { key: 'number', labelKey: 'number' }, { key: 'subject', labelKey: 'subject' }, { key: 'status', labelKey: 'status' },
        ], letters.map(letter => ({ number: letter.number, subject: letter.subject, status: letter.status })));
      }
      if (kind === 'activity' || kind === 'security') {
        gate(auth, 'audit.read');
        const rows = await db.find('audit', {});
        const filtered = kind === 'security' ? rows.filter(row => /security|users\.|rbac|files/.test(row.action)) : rows;
        return present([
          { key: 'at', labelKey: 'when' }, { key: 'actorId', labelKey: 'actor' }, { key: 'action', labelKey: 'action' }, { key: 'entity', labelKey: 'entity' },
        ], filtered);
      }
      fail('bad-request', 'Unknown report');
    },
    async exportReport(auth, input) {
      gate(auth, 'reports.export');
      const locale = resolveLocale(input, await settings());
      const table = await api.report(auth, input.kind, input);
      const stamped = await formatExportDate(deps.now(), locale);
      table.title = text(locale.lang, `report-${input.kind}`);
      table.preamble = locale.lang === 'fa'
        ? [table.title, 'گزارش سامانه سازمانی', `تاریخ گزارش: ${stamped}`]
        : [table.title, 'Enterprise report', `Report date ${stamped}`];
      if (input.format === 'pdf') {
        const buffer = deps.renderPdf ? await deps.renderPdf(table) : await buildPdf(table, { fontPath: deps.fontPath, PDFDocument: deps.PDFDocument });
        return { format: 'pdf', mime: 'application/pdf', extension: 'pdf', buffer };
      }
      return exportTable(input.format || 'xlsx', table);
    },
    async markNotification(auth, id) {
      const note = await db.findOne('notifications', { _id: id, userId: auth.userId });
      if (!note) fail('not-found', 'Notification not found');
      await db.update('notifications', { _id: id }, { $set: { readAt: iso(deps.now()) } });
      return db.findOne('notifications', { _id: id });
    },
    async setNotificationPrefs(auth, prefs) {
      const current = await db.findOne('notificationPrefs', { userId: auth.userId });
      const doc = { userId: auth.userId, types: prefs.types || {}, email: prefs.email || {} };
      if (current) await db.update('notificationPrefs', { userId: auth.userId }, { $set: doc });
      else await db.insert('notificationPrefs', doc);
      return db.findOne('notificationPrefs', { userId: auth.userId });
    },
    async scanDeadlines(auth) {
      if (auth) gate(auth, 'settings.manage');
      const now = deps.now().getTime();
      const soon = now + 86400000;
      const tasks = await db.find('tasks', {});
      let created = 0;
      for (const task of tasks) {
        if (!task.dueAt || task.status === 'done' || task.deadlineNotified) continue;
        const due = new Date(task.dueAt).getTime();
        if (due <= soon) {
          await notify(task.assigneeIds || [], { type: 'deadline', title: task.title, body: 'Deadline is near', entity: 'task', entityId: task._id });
          await db.update('tasks', { _id: task._id }, { $set: { deadlineNotified: true } });
          created += 1;
        }
      }
      return { created };
    },
    async monitoring(auth) {
      gate(auth, 'monitoring.view');
      const stats = await deps.stats();
      return {
        ...stats,
        projects: (await db.find('projects', {})).length,
        tasks: (await db.find('tasks', {})).length,
        letters: (await db.find('letters', {})).length,
        collectedAt: iso(deps.now()),
      };
    },
    async installTls(auth, input) {
      gate(auth, 'security.manage');
      const info = inspectCertificate(input.certPem);
      if (!publicKeyMatches(input.certPem, input.keyPem)) fail('bad-certificate', 'Private key does not match the certificate');
      if (!deps.kek) fail('signing-key-not-configured', 'Set ENTERPRISE_KEK before storing a private key');
      const previous = await db.find('tlsRecords', { active: true });
      await db.update('tlsRecords', { active: true }, { $set: { active: false } }, { multi: true });
      const _id = await db.insert('tlsRecords', {
        active: true,
        certPem: input.certPem,
        chainPem: input.chainPem || '',
        key: sealPrivateKey(input.keyPem, deps.kek),
        ...info,
        installedAt: iso(deps.now()),
        installedBy: auth.userId,
        previousId: previous[0] ? previous[0]._id : null,
      });
      await deps.tls.write({ certPem: input.certPem, keyPem: input.keyPem, chainPem: input.chainPem || '' });
      await audit(auth.userId, 'security.tls', 'tls', _id, { subject: info.subject });
      return publicTlsView(await db.findOne('tlsRecords', { _id }));
    },
    async rollbackTls(auth) {
      gate(auth, 'security.manage');
      const active = await db.findOne('tlsRecords', { active: true });
      if (!active || !active.previousId) fail('bad-request', 'There is no previous certificate');
      const previous = await db.findOne('tlsRecords', { _id: active.previousId });
      await db.update('tlsRecords', { _id: active._id }, { $set: { active: false } });
      await db.update('tlsRecords', { _id: previous._id }, { $set: { active: true } });
      const result = await deps.tls.rollback();
      await audit(auth.userId, 'security.tls.rollback', 'tls', previous._id, {});
      return { record: publicTlsView(previous), files: result };
    },
    async tlsStatus(auth) {
      gate(auth, 'security.manage');
      const active = await db.findOne('tlsRecords', { active: true });
      return { record: publicTlsView(active), files: await deps.tls.current() };
    },
    async backup(auth) {
      gate(auth, 'backup.manage');
      if (!deps.kek) fail('signing-key-not-configured', 'Set ENTERPRISE_KEK so the backup can be encrypted');
      const names = ['roles', 'assignments', 'departments', 'positions', 'profiles', 'projects', 'tasks', 'taskDeps', 'baselines', 'conversations', 'messages', 'letters', 'letterEvents', 'signatures', 'signingKeys', 'lomLists', 'lomItems', 'lomTemplates', 'lomVersions', 'documents', 'notifications', 'settings', 'audit', 'tlsRecords'];
      const dump = {};
      for (const name of names) dump[name] = await db.find(name, {});
      const zip = zipStore([{ name: 'dump.json', data: JSON.stringify(dump) }]);
      const encrypted = encryptBuffer(zip, deps.kek);
      const _id = await db.insert('backups', { at: iso(deps.now()), by: auth.userId, bytes: encrypted.length });
      await audit(auth.userId, 'backup.create', 'backup', _id, { bytes: encrypted.length });
      return { _id, filename: `enterprise-backup-${_id}.bin`, buffer: encrypted };
    },
    async restore(auth, input) {
      gate(auth, 'backup.manage');
      if (input.confirm !== 'RESTORE') fail('bad-request', 'Confirm with RESTORE');
      const zip = decryptBuffer(Buffer.from(input.buffer), deps.kek);
      const files = unzipStore(zip);
      const dumpFile = files.find(file => file.name === 'dump.json');
      if (!dumpFile) fail('bad-backup', 'Backup has no dump');
      const dump = JSON.parse(dumpFile.data.toString('utf8'));
      for (const [name, rows] of Object.entries(dump)) {
        await db.remove(name, {});
        for (const row of rows) await db.insert(name, row);
      }
      await audit(auth.userId, 'backup.restore', 'backup', null, { collections: Object.keys(dump) });
      return { restored: Object.keys(dump) };
    },
    async saveWebhook(auth, input) {
      gate(auth, 'settings.manage');
      const url = assertSafeWebhookUrl(input.url);
      if (deps.resolveHost) {
        const addresses = await deps.resolveHost(new URL(url).hostname);
        if (addresses.some(address => isPrivateAddress(address))) fail('bad-webhook', 'Webhook DNS resolved to a private address');
      }
      const _id = await db.insert('webhooks', { url, events: input.events || ['project'], createdBy: auth.userId });
      return { _id, url };
    },
    async deliverWebhook(auth, input) {
      gate(auth, 'settings.manage');
      const hook = await db.findOne('webhooks', { _id: input.webhookId });
      if (!hook) fail('not-found', 'Webhook not found');
      if (deps.resolveHost) {
        const addresses = await deps.resolveHost(new URL(hook.url).hostname);
        if (addresses.some(address => isPrivateAddress(address))) fail('bad-webhook', 'Webhook DNS resolved to a private address');
      }
      if (!deps.fetch) fail('not-configured', 'HTTP delivery is not configured');
      const response = await deps.fetch(hook.url, { method: 'POST', body: JSON.stringify(input.payload || {}), headers: { 'content-type': 'application/json' } });
      await audit(auth.userId, 'integrations.webhook', 'webhook', hook._id, { status: response.status });
      return { status: response.status };
    },
    async seedDemo(auth) {
      const existing = await db.find('projects', {});
      if (existing.length) return { seeded: false, projectId: existing[0]._id };
      const project = await api.createProject(auth, {
        name: 'شبکه فیبر نوری',
        code: 'FIBER-1',
        status: 'active',
        budget: 2500000000,
        startAt: '2026-03-21T00:00:00.000Z',
      });
      await api.updateProject(auth, { _id: project._id, progress: 55 });
      const quiet = await api.createProject(auth, {
        name: 'طرح پایلوت مخابرات',
        code: 'PILOT-0',
        status: 'planning',
        budget: 0,
        startAt: '2026-04-01T00:00:00.000Z',
      });
      await api.updateProject(auth, { _id: quiet._id, progress: 0 });
      const cable = await api.upsertTask(auth, {
        projectId: project._id, title: 'کابل‌کشی', durationDays: 5, startAt: '2026-03-21T00:00:00.000Z', status: 'in_progress',
      });
      const install = await api.upsertTask(auth, {
        projectId: project._id, title: 'نصب تجهیزات', durationDays: 4, startAt: '2026-03-26T00:00:00.000Z', status: 'todo',
      });
      const docs = await api.upsertTask(auth, {
        projectId: project._id, title: 'مستندسازی', durationDays: 2, startAt: '2026-03-21T00:00:00.000Z', status: 'todo',
      });
      const handover = await api.upsertTask(auth, {
        projectId: project._id, title: 'تحویل', milestone: true, durationDays: 0, startAt: '2026-03-30T00:00:00.000Z', status: 'todo',
      });
      await api.setDependency(auth, { projectId: project._id, predecessorId: cable._id, successorId: install._id, type: 'FS' });
      await api.setDependency(auth, { projectId: project._id, predecessorId: install._id, successorId: handover._id, type: 'FS' });
      void docs;
      const room = await api.createConversation(auth, { kind: 'group', title: 'اتاق پروژه فیبر', participantIds: [] });
      await api.sendMessage(auth, { conversationId: room._id, text: 'کابل‌کشی از ایستگاه شمال شروع شد.' });
      await api.createLetter(auth, {
        direction: 'incoming',
        subject: 'دریافت تأیید حفاری',
        body: 'مجوز حفاری مسیر شمالی ابلاغ شد.',
        externalSender: 'شهرداری',
        recipients: [auth.userId],
      });
      const list = await api.createLomList(auth, { projectId: project._id, name: 'تجهیزات فیبر' });
      await api.upsertLomItem(auth, {
        listId: list._id, itemNumber: '1', equipmentName: 'کابل فیبر ۲۴ کر', quantity: 12, unitPrice: 4500000,
      });
      const docx = toDocx({
        title: 'شرح کار',
        preamble: ['پروژه شبکه فیبر نوری'],
        columns: [{ key: 'text', label: 'متن' }],
        rows: [{ text: 'نصب تجهیزات در ایستگاه مرکزی و آزمایش OTDR.' }],
      });
      await api.createDocument(auth, {
        name: 'شرح-کار.docx',
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        buffer: docx,
        projectId: project._id,
      });
      return { seeded: true, projectId: project._id };
    },
    async checkIp(ip) {
      const current = await settings();
      return ipDecision(ip, { allow: current.ipAllow || [], deny: current.ipDeny || [] });
    },
    allows,
  };

  return api;
}

module.exports = {
  createEnterpriseService,
  DEFAULT_SETTINGS,
  PROJECT_STATUSES,
  TASK_STATUSES,
  memoryFiles,
};
