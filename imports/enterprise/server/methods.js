import { Meteor } from 'meteor/meteor';
import { check, Match } from 'meteor/check';
import { Accounts } from 'meteor/accounts-base';
import { enterpriseService, enterpriseAuth, startEnterprise } from '/imports/enterprise/server/runtime';
import {
  EnterpriseNotifications,
  EnterpriseConversations,
  EnterpriseMessages,
} from '/imports/enterprise/collections';

const OPS = {
  'settings.get': (service, auth) => service.settingsGet(auth),
  'settings.admin': (service, auth) => service.settingsAdmin(auth),
  'gantt.export': async (service, auth, args) => encodeBuffer(await service.exportSchedule(auth, args)),
  'settings.update': (service, auth, args) => service.settingsUpdate(auth, args),
  'rbac.list': (service, auth) => service.rbacList(auth),
  'rbac.upsert': (service, auth, args) => service.rbacUpsert(auth, args),
  'rbac.assign': (service, auth, args) => service.rbacAssign(auth, args),
  'rbac.me': (service, auth) => service.myPermissions(auth),
  'org.department': (service, auth, args) => service.upsertDepartment(auth, args),
  'org.department.remove': (service, auth, args) => service.removeDepartment(auth, args.id),
  'org.position': (service, auth, args) => service.upsertPosition(auth, args),
  'org.tree': (service, auth) => service.orgTree(auth),
  'users.profile': (service, auth, args) => service.upsertProfile(auth, args),
  'users.disable': (service, auth, args) => service.setDisabled(auth, args),
  'users.logout': (service, auth, args) => service.forceLogout(auth, args.userId),
  'users.password': (service, auth, args) => service.setPassword(auth, args),
  'users.import': (service, auth, args) => service.importUsers(auth, args),
  'users.directory': (service, auth) => service.directoryList(auth),
  'projects.create': (service, auth, args) => service.createProject(auth, args),
  'projects.update': (service, auth, args) => service.updateProject(auth, args),
  'projects.milestone': (service, auth, args) => service.addMilestone(auth, args),
  'projects.archive': (service, auth, args) => service.archiveProject(auth, args.id),
  'projects.remove': (service, auth, args) => service.removeProject(auth, args.id),
  'projects.copy': (service, auth, args) => service.copyProject(auth, args.id),
  'projects.linkBoard': (service, auth, args) => service.linkBoard(auth, args),
  'projects.addMember': (service, auth, args) => service.addMember(auth, args),
  'projects.list': (service, auth) => service.visibleProjects(auth),
  'tasks.upsert': (service, auth, args) => service.upsertTask(auth, args),
  'tasks.status': (service, auth, args) => service.setTaskStatus(auth, args),
  'tasks.comment': (service, auth, args) => service.addTaskComment(auth, args),
  'tasks.list': (service, auth, args) => service.listTasks(auth, args.projectId),
  'gantt.dependency': (service, auth, args) => service.setDependency(auth, args),
  'gantt.schedule': (service, auth, args) => service.scheduleProject(auth, args.projectId),
  'gantt.reschedule': (service, auth, args) => service.reschedule(auth, args),
  'gantt.baseline': (service, auth, args) => service.saveBaseline(auth, args.projectId),
  'gantt.reconcile': (service, auth, args) => service.reconcileCards(auth, args.projectId),
  'chat.create': (service, auth, args) => service.createConversation(auth, args),
  'chat.list': (service, auth) => service.listConversations(auth),
  'chat.messages': (service, auth, args) => service.listMessages(auth, args.conversationId),
  'chat.send': (service, auth, args) => service.sendMessage(auth, args),
  'chat.reply': (service, auth, args) => service.replyMessage(auth, args),
  'chat.forward': (service, auth, args) => service.forwardMessage(auth, args),
  'chat.edit': (service, auth, args) => service.editMessage(auth, args),
  'chat.delete': (service, auth, args) => service.deleteMessage(auth, args.messageId),
  'chat.react': (service, auth, args) => service.reactMessage(auth, args),
  'chat.pin': (service, auth, args) => service.pinMessage(auth, args.messageId),
  'chat.read': (service, auth, args) => service.markRead(auth, args),
  'chat.search': (service, auth, args) => service.searchMessages(auth, args),
  'letters.create': (service, auth, args) => service.createLetter(auth, args),
  'letters.update': (service, auth, args) => service.updateDraft(auth, args),
  'letters.transition': (service, auth, args) => service.transitionLetter(auth, args),
  'letters.refer': (service, auth, args) => service.referLetter(auth, args),
  'letters.reply': (service, auth, args) => service.replyLetter(auth, args),
  'letters.key': (service, auth) => service.ensureSigningKey(auth),
  'letters.sign': (service, auth, args) => service.signLetter(auth, args.letterId),
  'letters.verify': (service, auth, args) => service.verifyLetter(auth, args.letterId),
  'letters.list': (service, auth) => service.listLetters(auth),
  'letters.history': (service, auth, args) => service.letterHistory(auth, args.letterId),
  'lom.create': (service, auth, args) => service.createLomList(auth, args),
  'lom.fromTemplate': (service, auth, args) => service.createLomFromTemplate(auth, args),
  'lom.template': (service, auth, args) => service.saveLomTemplate(auth, args),
  'lom.item': (service, auth, args) => service.upsertLomItem(auth, args),
  'lom.remove': (service, auth, args) => service.removeLomItem(auth, args.id),
  'lom.duplicate': (service, auth, args) => service.duplicateLomItem(auth, args.id),
  'lom.totals': (service, auth, args) => service.lomTotals(auth, args.listId),
  'lom.snapshot': (service, auth, args) => service.snapshotLom(auth, args.listId),
  'lom.compare': (service, auth, args) => service.compareLom(auth, args),
  'lom.inspect': (service, auth, args) => service.inspectLomImport(auth, args),
  'lom.preview': (service, auth, args) => service.importLomPreview(auth, args),
  'lom.commit': (service, auth, args) => service.importLomCommit(auth, args.token),
  'lom.export': (service, auth, args) => service.exportLom(auth, args),
  'lom.list': (service, auth, args) => service.listLom(auth, args.projectId),
  'files.save': (service, auth, args) => service.saveFile(auth, { ...args, buffer: Buffer.from(args.dataBase64 || '', 'base64') }),
  'files.preview': (service, auth, args) => service.previewFile(auth, args.fileId),
  'boards.titles': (service, auth, args) => service.boardTitles(auth, args),
  'files.read': async (service, auth, args) => {
    const file = await service.readFile(auth, args.fileId);
    return { fileId: file.fileId, name: file.name, mime: file.mime, size: file.size, dataBase64: file.buffer.toString('base64') };
  },
  'documents.create': (service, auth, args) => service.createDocument(auth, { ...args, buffer: Buffer.from(args.dataBase64 || '', 'base64') }),
  'documents.version': (service, auth, args) => service.addDocumentVersion(auth, { ...args, buffer: Buffer.from(args.dataBase64 || '', 'base64') }),
  'documents.list': (service, auth) => service.listDocuments(auth),
  'dashboard': (service, auth) => service.dashboard(auth),
  'reports.run': (service, auth, args) => service.report(auth, args.kind, args),
  'reports.export': async (service, auth, args) => encodeBuffer(await service.exportReport(auth, args)),
  'notifications.list': (service, auth) => service.listNotifications(auth),
  'notifications.read': (service, auth, args) => service.markNotification(auth, args.id),
  'notifications.prefs': (service, auth, args) => service.setNotificationPrefs(auth, args),
  'admin.monitor': (service, auth) => service.monitoring(auth),
  'admin.tls.install': (service, auth, args) => service.installTls(auth, args),
  'admin.tls.rollback': (service, auth) => service.rollbackTls(auth),
  'admin.tls.status': (service, auth) => service.tlsStatus(auth),
  'admin.backup': async (service, auth) => encodeBuffer(await service.backup(auth)),
  'admin.restore': (service, auth, args) => service.restore(auth, { confirm: args.confirm, buffer: Buffer.from(args.dataBase64 || '', 'base64') }),
  'admin.webhook': (service, auth, args) => service.saveWebhook(auth, args),
  'admin.webhook.test': (service, auth, args) => service.deliverWebhook(auth, args),
  'admin.deadlines': (service, auth) => service.scanDeadlines(auth),
};

function encodeBuffer(result) {
  if (!result || !result.buffer) return result;
  return {
    format: result.format,
    mime: result.mime,
    extension: result.extension,
    filename: result.filename,
    _id: result._id,
    dataBase64: Buffer.from(result.buffer).toString('base64'),
  };
}

Meteor.startup(() => {
  startEnterprise().catch(error => {
    console.error('[enterprise] failed to start', error);
  });
});

Meteor.methods({
  async 'enterprise.invoke'(op, args) {
    check(op, String);
    check(args, Match.Maybe(Object));
    const service = enterpriseService();
    if (!service) throw new Meteor.Error('not-ready', 'Enterprise services are still starting');
    const auth = await enterpriseAuth(this.userId);
    const ip = this.connection && (this.connection.clientAddress || '');
    const decision = await service.checkIp(String(ip).replace(/^::ffff:/, ''));
    if (!decision.ok) throw new Meteor.Error('ip-rejected', 'This address is not allowed to use the enterprise module');
    const fn = OPS[op];
    if (!fn) throw new Meteor.Error('bad-request', 'Unknown operation');
    try {
      const result = await fn(service, auth, args || {});
      return encodeBuffer(result);
    } catch (error) {
      if (error instanceof Meteor.Error) throw error;
      if (error.code) throw new Meteor.Error(error.code, error.message);
      throw error;
    }
  },
});

Meteor.publish('enterprise.notifications', function enterpriseNotifications() {
  if (!this.userId) return this.ready();
  return EnterpriseNotifications.find({ userId: this.userId }, { sort: { createdAt: -1 }, limit: 50 });
});

Meteor.publish('enterprise.conversations', function enterpriseConversations() {
  if (!this.userId) return this.ready();
  return EnterpriseConversations.find({ participantIds: this.userId });
});

Meteor.publish('enterprise.messages', async function enterpriseMessages(conversationId) {
  check(conversationId, String);
  if (!this.userId) return this.ready();
  const conversation = await EnterpriseConversations.findOneAsync({ _id: conversationId, participantIds: this.userId });
  if (!conversation) return this.ready();
  return EnterpriseMessages.find({ conversationId }, { sort: { createdAt: 1 }, limit: 300 });
});

Accounts.validateLoginAttempt(async attempt => {
  if (!attempt.allowed || !attempt.user) return !!attempt.allowed;
  const service = enterpriseService();
  if (!service) return true;
  const auth = await service.authFor(attempt.user);
  if (auth.disabled || attempt.user.loginDisabled) return false;
  const ip = attempt.connection && (attempt.connection.clientAddress || '');
  const decision = await service.checkIp(String(ip).replace(/^::ffff:/, ''));
  return decision.ok;
});
