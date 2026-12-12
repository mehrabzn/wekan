'use strict';

function assessPassword(password, policy = {}) {
  const minLength = Number(policy.minLength || 12);
  const minClasses = Number(policy.minClasses || 3);
  const value = String(password || '');
  const errors = [];
  if (value.length < minLength) errors.push('min-length');
  let classes = 0;
  if (/[a-z]/.test(value)) classes += 1;
  if (/[A-Z]/.test(value)) classes += 1;
  if (/[0-9]/.test(value)) classes += 1;
  if (/[^A-Za-z0-9]/.test(value)) classes += 1;
  if (classes < minClasses) errors.push('complexity');
  return { ok: errors.length === 0, errors, classes, minLength, minClasses };
}

module.exports = { assessPassword };
