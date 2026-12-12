'use strict';

// Dynamic role permissions. A grant is global or limited to one project or
// department. WeKan site administrators are treated as super-admins so the
// first operator is never locked out of the module they have to configure.

const PERMISSIONS = [
  'dashboard.view',
  'projects.read', 'projects.create', 'projects.update', 'projects.delete', 'projects.archive',
  'tasks.read', 'tasks.write',
  'gantt.read', 'gantt.write', 'gantt.baseline', 'gantt.export',
  'chat.read', 'chat.write', 'chat.manage',
  'letters.read', 'letters.create', 'letters.approve', 'letters.refer', 'letters.sign', 'letters.archive',
  'lom.read', 'lom.write', 'lom.import', 'lom.export', 'lom.templates',
  'documents.read', 'documents.write', 'documents.admin',
  'reports.read', 'reports.export',
  'users.read', 'users.manage',
  'org.manage',
  'rbac.manage',
  'settings.manage',
  'security.manage',
  'backup.manage',
  'monitoring.view',
  'audit.read',
  'notifications.read',
];

const READS = PERMISSIONS.filter(p => p.endsWith('.read') || p.endsWith('.view'));

const PRESETS = {
  'super-admin': PERMISSIONS.slice(),
  'system-admin': PERMISSIONS.slice(),
  'organization-manager': [
    'dashboard.view', 'projects.read', 'projects.create', 'projects.update', 'projects.archive',
    'tasks.read', 'tasks.write', 'gantt.read', 'gantt.write', 'gantt.baseline', 'gantt.export',
    'chat.read', 'chat.write', 'chat.manage',
    'letters.read', 'letters.create', 'letters.approve', 'letters.refer', 'letters.sign', 'letters.archive',
    'lom.read', 'lom.write', 'lom.import', 'lom.export', 'lom.templates',
    'documents.read', 'documents.write',
    'reports.read', 'reports.export', 'users.read', 'users.manage', 'org.manage',
    'notifications.read', 'audit.read',
  ],
  'project-manager': [
    'dashboard.view', 'projects.read', 'projects.update',
    'tasks.read', 'tasks.write', 'gantt.read', 'gantt.write', 'gantt.baseline', 'gantt.export',
    'chat.read', 'chat.write',
    'letters.read', 'letters.create', 'letters.refer', 'letters.sign',
    'lom.read', 'lom.write', 'lom.import', 'lom.export',
    'documents.read', 'documents.write', 'reports.read', 'reports.export', 'notifications.read',
  ],
  'project-member': [
    'dashboard.view', 'projects.read', 'tasks.read', 'tasks.write', 'gantt.read',
    'chat.read', 'chat.write', 'letters.read', 'letters.create',
    'lom.read', 'documents.read', 'documents.write', 'notifications.read',
  ],
  'department-manager': [
    'dashboard.view', 'projects.read', 'tasks.read', 'users.read',
    'letters.read', 'letters.approve', 'letters.refer', 'chat.read', 'chat.write',
    'reports.read', 'notifications.read',
  ],
  'auditor': [...READS, 'reports.export', 'audit.read', 'letters.read', 'monitoring.view'],
  'read-only': [...READS, 'notifications.read'],
};

function knownPermission(permission) {
  return PERMISSIONS.includes(permission);
}

function expandGrants(roles, assignments) {
  const byId = new Map(roles.map(role => [role._id, role]));
  const grants = [];
  for (const assignment of assignments) {
    const role = byId.get(assignment.roleId);
    if (!role || !Array.isArray(role.permissions)) continue;
    const scope = assignment.scope || 'global';
    for (const permission of role.permissions) {
      if (!knownPermission(permission)) continue;
      grants.push({
        permission,
        scope,
        scopeId: assignment.scopeId || null,
      });
    }
  }
  return grants;
}

function allows(auth, permission, resource) {
  if (!auth || !auth.userId || auth.disabled) return false;
  if (!knownPermission(permission)) return false;
  if (auth.isAdmin) return true;
  const grants = auth.grants || [];
  const projectId = resource && (resource.projectId || (resource.project && resource.project._id));
  const departmentId = resource && (resource.departmentId || (resource.department && resource.department._id));
  return grants.some(grant => {
    if (grant.permission !== permission) return false;
    if (grant.scope === 'global' || !grant.scope) return true;
    if (grant.scope === 'project' && projectId && grant.scopeId === projectId) return true;
    if (grant.scope === 'department' && departmentId && grant.scopeId === departmentId) return true;
    return false;
  });
}

function assertAllowed(auth, permission, resource) {
  if (!allows(auth, permission, resource)) {
    const error = new Error(`Missing permission ${permission}`);
    error.code = 'not-authorized';
    throw error;
  }
}

function presetRoles() {
  return Object.entries(PRESETS).map(([key, permissions]) => ({
    key,
    name: key,
    permissions,
    system: true,
  }));
}

module.exports = {
  PERMISSIONS,
  PRESETS,
  knownPermission,
  expandGrants,
  allows,
  assertAllowed,
  presetRoles,
};
