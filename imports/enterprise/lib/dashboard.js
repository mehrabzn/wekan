'use strict';

function performanceRows(tasks, doneTask) {
  const byUser = new Map();
  for (const task of tasks) {
    if (task.deletedAt) continue;
    for (const userId of task.assigneeIds || []) {
      const row = byUser.get(userId) || { userId, tasks: 0, done: 0 };
      row.tasks += 1;
      if (doneTask.has(task.status)) row.done += 1;
      byUser.set(userId, row);
    }
  }
  return [...byUser.values()].slice(0, 8);
}

function summarize(input) {
  const now = input.now instanceof Date ? input.now : new Date(input.now || Date.now());
  const projects = input.projects || [];
  const tasks = input.tasks || [];
  const letters = input.letters || [];
  const messages = input.messages || [];
  const notifications = input.notifications || [];
  const userId = input.userId;
  const doneTask = new Set(['done', 'completed']);
  const countStatus = status => projects.filter(project => project.status === status && !project.archived).length;
  const mine = tasks.filter(task => (task.assigneeIds || []).includes(userId) && !task.deletedAt);
  const overdue = tasks.filter(task => task.dueAt && new Date(task.dueAt) < now && !doneTask.has(task.status) && !task.deletedAt);
  return {
    projects: projects.filter(project => !project.archived).length,
    projectsActive: countStatus('active'),
    projectsCompleted: countStatus('completed'),
    projectsOnHold: countStatus('on_hold'),
    projectsPlanning: countStatus('planning'),
    projectsCancelled: countStatus('cancelled'),
    tasksWaiting: tasks.filter(task => task.status === 'todo' || task.status === 'backlog').length,
    tasksInProgress: tasks.filter(task => task.status === 'in_progress' || task.status === 'in_review' || task.status === 'testing').length,
    tasksDone: tasks.filter(task => doneTask.has(task.status)).length,
    tasksOverdue: overdue.length,
    myTasks: mine.length,
    unreadMessages: messages.filter(message => message.senderId !== userId && !(message.readBy || []).some(row => row.userId === userId) && !message.deletedAt).length,
    unreadNotifications: notifications.filter(note => note.userId === userId && !note.readAt).length,
    recentLetters: letters.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5)
      .map(letter => ({ _id: letter._id, number: letter.number, subject: letter.subject, status: letter.status })),
    recentActivity: (input.audit || []).slice().sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8)
      .map(row => ({ at: row.at, actorId: row.actorId, action: row.action, entity: row.entity || '' })),
    memberPerformance: performanceRows(tasks, doneTask),
    notificationItems: notifications.filter(note => note.userId === userId)
      .slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8)
      .map(note => ({ _id: note._id, title: note.title, body: note.body || '', read: !!note.readAt, at: note.createdAt })),
    projectProgress: projects.filter(project => !project.archived).map(project => ({
      _id: project._id,
      name: project.name,
      progress: Number(project.progress) || 0,
      status: project.status,
    })),
  };
}

module.exports = { summarize, performanceRows };
