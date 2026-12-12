'use strict';

const { unzipStore } = require('./zip');
const { readXlsxRows } = require('./tabular');

function xmlText(value) {
  return String(value || '')
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function previewOffice(name, buffer) {
  const lower = String(name || '').toLowerCase();
  if (lower.endsWith('.xlsx')) {
    return { kind: 'table', rows: readXlsxRows(buffer) };
  }
  if (lower.endsWith('.docx')) {
    const parts = unzipStore(buffer);
    const document = parts.find(part => part.name === 'word/document.xml');
    return { kind: 'text', text: document ? xmlText(document.data.toString('utf8')) : '' };
  }
  return null;
}

module.exports = { previewOffice, xmlText };
