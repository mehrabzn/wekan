'use strict';

// Critical path method for finish-start, start-start, finish-finish and
// start-finish links. Day numbers are integers. Duration is in calendar days.
// A milestone has duration 0.

const TYPES = new Set(['FS', 'SS', 'FF', 'SF']);

function addDays(date, days) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function dayIndex(projectStart, date) {
  const start = Date.UTC(projectStart.getUTCFullYear(), projectStart.getUTCMonth(), projectStart.getUTCDate());
  const value = date instanceof Date ? date : new Date(date);
  const end = Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  return Math.round((end - start) / 86400000);
}

function schedule(tasks, links, options = {}) {
  const list = (tasks || []).map(task => ({
    id: String(task.id),
    name: task.name || task.title || String(task.id),
    duration: Math.max(0, Math.round(Number(task.duration) || 0)),
    pinnedStart: task.pinnedStart == null || task.pinnedStart === '' ? null : Math.round(Number(task.pinnedStart)),
    milestone: !!task.milestone || Number(task.duration) === 0 && !!task.milestone,
  }));
  const ids = new Set(list.map(task => task.id));
  const edges = [];
  for (const link of links || []) {
    const type = String(link.type || 'FS').toUpperCase();
    if (!TYPES.has(type)) {
      const error = new Error(`Unknown dependency type ${type}`);
      error.code = 'bad-dependency';
      throw error;
    }
    if (!ids.has(String(link.predecessorId)) || !ids.has(String(link.successorId))) {
      const error = new Error('Dependency endpoints must be tasks in this schedule');
      error.code = 'bad-dependency';
      throw error;
    }
    if (String(link.predecessorId) === String(link.successorId)) {
      const error = new Error('A task cannot depend on itself');
      error.code = 'bad-dependency';
      throw error;
    }
    edges.push({
      pred: String(link.predecessorId),
      succ: String(link.successorId),
      type,
      lag: Math.round(Number(link.lagDays) || 0),
    });
  }

  const incoming = new Map(list.map(task => [task.id, []]));
  const outgoing = new Map(list.map(task => [task.id, []]));
  const indegree = new Map(list.map(task => [task.id, 0]));
  for (const edge of edges) {
    incoming.get(edge.succ).push(edge);
    outgoing.get(edge.pred).push(edge);
    indegree.set(edge.succ, indegree.get(edge.succ) + 1);
  }
  const queue = list.filter(task => indegree.get(task.id) === 0).map(task => task.id);
  const topo = [];
  while (queue.length) {
    const id = queue.shift();
    topo.push(id);
    for (const edge of outgoing.get(id)) {
      indegree.set(edge.succ, indegree.get(edge.succ) - 1);
      if (indegree.get(edge.succ) === 0) queue.push(edge.succ);
    }
  }
  if (topo.length !== list.length) {
    const error = new Error('Schedule dependencies contain a cycle');
    error.code = 'cycle';
    throw error;
  }

  const byId = new Map(list.map(task => [task.id, task]));
  const es = {};
  const ef = {};
  for (const id of topo) {
    const task = byId.get(id);
    let start = task.pinnedStart == null ? 0 : task.pinnedStart;
    for (const edge of incoming.get(id)) {
      if (edge.type === 'FS') start = Math.max(start, ef[edge.pred] + edge.lag);
      else if (edge.type === 'SS') start = Math.max(start, es[edge.pred] + edge.lag);
      else if (edge.type === 'FF') start = Math.max(start, ef[edge.pred] + edge.lag - task.duration);
      else start = Math.max(start, es[edge.pred] + edge.lag - task.duration);
    }
    es[id] = start;
    ef[id] = start + task.duration;
  }
  const projectEnd = list.length ? Math.max(...list.map(task => ef[task.id])) : 0;
  const lf = {};
  const ls = {};
  for (const id of topo.slice().reverse()) {
    const task = byId.get(id);
    let finish = projectEnd;
    for (const edge of outgoing.get(id)) {
      if (edge.type === 'FS') finish = Math.min(finish, ls[edge.succ] - edge.lag);
      else if (edge.type === 'SS') finish = Math.min(finish, ls[edge.succ] - edge.lag + task.duration);
      else if (edge.type === 'FF') finish = Math.min(finish, lf[edge.succ] - edge.lag);
      else finish = Math.min(finish, lf[edge.succ] - edge.lag + task.duration);
    }
    lf[id] = finish;
    ls[id] = finish - task.duration;
  }

  const projectStart = options.projectStart ? new Date(options.projectStart) : null;
  const rows = list.map(task => {
    const float = ls[task.id] - es[task.id];
    const row = {
      id: task.id,
      name: task.name,
      duration: task.duration,
      earlyStart: es[task.id],
      earlyFinish: ef[task.id],
      lateStart: ls[task.id],
      lateFinish: lf[task.id],
      totalFloat: float,
      critical: float === 0,
      milestone: task.duration === 0,
    };
    if (projectStart && !Number.isNaN(projectStart.getTime())) {
      row.startAt = addDays(projectStart, row.earlyStart).toISOString();
      row.finishAt = addDays(projectStart, row.earlyFinish).toISOString();
    }
    return row;
  });
  return { projectEnd, tasks: rows };
}

function baselineVariance(current, baseline) {
  const base = new Map((baseline || []).map(row => [String(row.id), row]));
  return (current || []).map(row => {
    const was = base.get(String(row.id));
    if (!was) return { id: row.id, startVariance: null, finishVariance: null, missingBaseline: true };
    return {
      id: row.id,
      startVariance: row.earlyStart - was.earlyStart,
      finishVariance: row.earlyFinish - was.earlyFinish,
      missingBaseline: false,
    };
  });
}

module.exports = {
  TYPES, addDays, dayIndex, schedule, baselineVariance,
};
