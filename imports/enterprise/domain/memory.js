'use strict';

const { newId } = require('../lib/text');

function isOperator(value) {
  return value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)
    && Object.keys(value).some(key => key.startsWith('$'));
}

function compare(operator, left, right) {
  if (operator === '$in') return Array.isArray(right) && right.includes(left);
  if (operator === '$nin') return Array.isArray(right) && !right.includes(left);
  if (operator === '$ne') return left !== right;
  if (operator === '$lt') return left < right;
  if (operator === '$lte') return left <= right;
  if (operator === '$gt') return left > right;
  if (operator === '$gte') return left >= right;
  if (operator === '$exists') return right ? left !== undefined : left === undefined;
  return false;
}

function getPath(doc, path) {
  return path.split('.').reduce((current, key) => (current == null ? undefined : current[key]), doc);
}

function matches(doc, query) {
  if (!query) return true;
  const entries = Object.entries(query);
  if (!entries.length) return true;
  if (query.$or && !query.$or.some(part => matches(doc, part))) return false;
  for (const [key, expected] of entries) {
    if (key === '$or' || key === '$and') continue;
    const actual = getPath(doc, key);
    if (isOperator(expected)) {
      for (const [operator, value] of Object.entries(expected)) {
        if (!compare(operator, actual, value)) return false;
      }
    } else if (Array.isArray(actual)) {
      if (!actual.includes(expected)) return false;
    } else if (actual !== expected) return false;
  }
  if (query.$and && !query.$and.every(part => matches(doc, part))) return false;
  return true;
}

function applyModifier(doc, modifier) {
  if (modifier.$set) Object.assign(doc, modifier.$set);
  if (modifier.$unset) {
    for (const key of Object.keys(modifier.$unset)) delete doc[key];
  }
  if (modifier.$inc) {
    for (const [key, value] of Object.entries(modifier.$inc)) doc[key] = (doc[key] || 0) + value;
  }
  if (modifier.$push) {
    for (const [key, value] of Object.entries(modifier.$push)) {
      if (!Array.isArray(doc[key])) doc[key] = [];
      if (value && value.$each) doc[key].push(...value.$each);
      else doc[key].push(value);
    }
  }
  if (modifier.$pull) {
    for (const [key, value] of Object.entries(modifier.$pull)) {
      doc[key] = (doc[key] || []).filter(item => item !== value && JSON.stringify(item) !== JSON.stringify(value));
    }
  }
}

function createMemoryDb() {
  const tables = new Map();
  function rows(name) {
    if (!tables.has(name)) tables.set(name, []);
    return tables.get(name);
  }
  return {
    async find(name, query, options = {}) {
      let found = rows(name).filter(doc => matches(doc, query));
      if (options.sort) {
        const [field, direction] = Object.entries(options.sort)[0];
        found = found.slice().sort((a, b) => {
          if (a[field] === b[field]) return 0;
          return a[field] > b[field] ? direction : -direction;
        });
      }
      if (options.skip) found = found.slice(options.skip);
      if (options.limit) found = found.slice(0, options.limit);
      return found.map(doc => structuredClone(doc));
    },
    async findOne(name, query) {
      const found = rows(name).find(doc => matches(doc, query));
      return found ? structuredClone(found) : null;
    },
    async insert(name, doc) {
      const stored = structuredClone({ ...doc, _id: doc._id || newId() });
      rows(name).push(stored);
      return stored._id;
    },
    async update(name, query, modifier, options = {}) {
      const hits = rows(name).filter(doc => matches(doc, query));
      const targets = options.multi ? hits : hits.slice(0, 1);
      targets.forEach(doc => applyModifier(doc, modifier));
      return targets.length;
    },
    async remove(name, query) {
      const all = rows(name);
      const keep = all.filter(doc => !matches(doc, query));
      const removed = all.length - keep.length;
      tables.set(name, keep);
      return removed;
    },
  };
}

module.exports = { createMemoryDb, matches };
