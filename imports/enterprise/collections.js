import { Mongo } from 'meteor/mongo';

function collection(name) {
  const rows = new Mongo.Collection(name);
  if (rows.deny) {
    rows.deny({
      insert() { return true; },
      update() { return true; },
      remove() { return true; },
    });
  }
  return rows;
}

export const EnterpriseRoles = collection('enterprise_roles');
export const EnterpriseAssignments = collection('enterprise_assignments');
export const EnterpriseDepartments = collection('enterprise_departments');
export const EnterprisePositions = collection('enterprise_positions');
export const EnterpriseProfiles = collection('enterprise_profiles');
export const EnterpriseProjects = collection('enterprise_projects');
export const EnterpriseTasks = collection('enterprise_tasks');
export const EnterpriseTaskDeps = collection('enterprise_task_deps');
export const EnterpriseTaskComments = collection('enterprise_task_comments');
export const EnterpriseBaselines = collection('enterprise_baselines');
export const EnterpriseConversations = collection('enterprise_conversations');
export const EnterpriseMessages = collection('enterprise_messages');
export const EnterpriseLetters = collection('enterprise_letters');
export const EnterpriseLetterEvents = collection('enterprise_letter_events');
export const EnterpriseSignatures = collection('enterprise_signatures');
export const EnterpriseSigningKeys = collection('enterprise_signing_keys');
export const EnterpriseLomLists = collection('enterprise_lom_lists');
export const EnterpriseLomItems = collection('enterprise_lom_items');
export const EnterpriseLomTemplates = collection('enterprise_lom_templates');
export const EnterpriseLomVersions = collection('enterprise_lom_versions');
export const EnterpriseImportPreviews = collection('enterprise_import_previews');
export const EnterpriseDocuments = collection('enterprise_documents');
export const EnterpriseNotifications = collection('enterprise_notifications');
export const EnterpriseNotificationPrefs = collection('enterprise_notification_prefs');
export const EnterpriseAudit = collection('enterprise_audit');
export const EnterpriseSettings = collection('enterprise_settings');
export const EnterpriseTls = collection('enterprise_tls');
export const EnterpriseBackups = collection('enterprise_backups');
export const EnterpriseWebhooks = collection('enterprise_webhooks');

export const enterpriseCollections = {
  roles: EnterpriseRoles,
  assignments: EnterpriseAssignments,
  departments: EnterpriseDepartments,
  positions: EnterprisePositions,
  profiles: EnterpriseProfiles,
  projects: EnterpriseProjects,
  tasks: EnterpriseTasks,
  taskDeps: EnterpriseTaskDeps,
  taskComments: EnterpriseTaskComments,
  baselines: EnterpriseBaselines,
  conversations: EnterpriseConversations,
  messages: EnterpriseMessages,
  letters: EnterpriseLetters,
  letterEvents: EnterpriseLetterEvents,
  signatures: EnterpriseSignatures,
  signingKeys: EnterpriseSigningKeys,
  lomLists: EnterpriseLomLists,
  lomItems: EnterpriseLomItems,
  lomTemplates: EnterpriseLomTemplates,
  lomVersions: EnterpriseLomVersions,
  importPreviews: EnterpriseImportPreviews,
  documents: EnterpriseDocuments,
  notifications: EnterpriseNotifications,
  notificationPrefs: EnterpriseNotificationPrefs,
  audit: EnterpriseAudit,
  settings: EnterpriseSettings,
  tlsRecords: EnterpriseTls,
  backups: EnterpriseBackups,
  webhooks: EnterpriseWebhooks,
};

export function meteorEnterpriseDb(cols = enterpriseCollections) {
  return {
    async find(name, query, options = {}) {
      const mongoOptions = {};
      if (options.sort) mongoOptions.sort = options.sort;
      if (options.limit) mongoOptions.limit = options.limit;
      if (options.skip) mongoOptions.skip = options.skip;
      return cols[name].find(query || {}, mongoOptions).fetchAsync();
    },
    async findOne(name, query) {
      return cols[name].findOneAsync(query || {});
    },
    async insert(name, doc) {
      const _id = doc._id || cols[name]._makeNewID();
      await cols[name].insertAsync({ ...doc, _id });
      return _id;
    },
    async update(name, query, modifier, options = {}) {
      const result = await cols[name].updateAsync(query || {}, modifier, { multi: !!options.multi });
      if (typeof result === 'number') return result;
      return (result && (result.modifiedCount || result.matchedCount)) || 0;
    },
    async remove(name, query) {
      const result = await cols[name].removeAsync(query || {});
      return typeof result === 'number' ? result : (result && result.deletedCount) || 0;
    },
  };
}
