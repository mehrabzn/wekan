'use strict';

// Export dates are calendar dates. Persian uses the Jalali year-month-day
// and never the stored ISO instant (`2026-03-21T00:00:00.000Z`).

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/;
let jalaliModule = null;

async function jalali() {
  if (!jalaliModule) jalaliModule = await import('../../lib/jalaliDate.js');
  return jalaliModule;
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function utcParts(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return { year: value.getUTCFullYear(), month: value.getUTCMonth() + 1, day: value.getUTCDate() };
  }
  const match = String(value == null ? '' : value).match(ISO_DATE);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function useJalali(locale) {
  if (!locale) return false;
  if (locale.calendar === 'gregorian') return false;
  return locale.calendar === 'jalali' || locale.lang === 'fa';
}

async function formatExportDate(value, locale) {
  const parts = utcParts(value);
  if (!parts) return value == null ? '' : String(value);
  if (!useJalali(locale)) return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
  const converted = (await jalali()).gregorianToJalali(parts.year, parts.month, parts.day);
  return `${converted.jy}-${pad(converted.jm)}-${pad(converted.jd)}`;
}

function looksLikeInstant(value) {
  return typeof value === 'string' && ISO_DATE.test(value);
}

module.exports = { formatExportDate, looksLikeInstant, useJalali };
