'use strict';

const { canonical } = require('./text');
const { sha256 } = require('./cryptoBox');

const GENESIS = 'GENESIS';

const TRANSITIONS = {
  draft: ['pending_approval', 'archived'],
  pending_approval: ['sent', 'draft'],
  sent: ['received'],
  received: ['in_progress', 'referred'],
  in_progress: ['referred', 'answered', 'archived'],
  referred: ['in_progress', 'answered', 'archived'],
  answered: ['archived'],
  archived: [],
};

function eventCore(event) {
  return {
    seq: event.seq,
    action: event.action,
    actorId: event.actorId,
    at: event.at instanceof Date ? event.at.toISOString() : event.at,
    prevHash: event.prevHash,
    payload: event.payload || {},
  };
}

function hashEvent(event) {
  return sha256(`${event.prevHash}\n${canonical(eventCore(event))}`);
}

function appendEvent(events, input) {
  const prev = events.length ? events[events.length - 1].hash : GENESIS;
  const event = {
    seq: events.length + 1,
    action: input.action,
    actorId: input.actorId,
    at: input.at instanceof Date ? input.at.toISOString() : input.at,
    prevHash: prev,
    payload: input.payload || {},
  };
  event.hash = hashEvent(event);
  return events.concat([event]);
}

function verifyChain(events) {
  let prev = GENESIS;
  for (const event of events || []) {
    if (event.prevHash !== prev) {
      return { ok: false, seq: event.seq, reason: 'prev-hash' };
    }
    if (event.hash !== hashEvent(event)) {
      return { ok: false, seq: event.seq, reason: 'hash' };
    }
    prev = event.hash;
  }
  return { ok: true, head: prev, length: (events || []).length };
}

function assertTransition(from, to) {
  const allowed = TRANSITIONS[from] || [];
  if (!allowed.includes(to)) {
    const error = new Error(`Cannot move a letter from ${from} to ${to}`);
    error.code = 'bad-transition';
    throw error;
  }
}

module.exports = {
  GENESIS,
  TRANSITIONS,
  appendEvent,
  verifyChain,
  hashEvent,
  assertTransition,
};
