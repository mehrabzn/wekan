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

function extractOffice(name, buffer) {
  const lower = String(name || '').toLowerCase();
  if (lower.endsWith('.xlsx')) {
    const rows = readXlsxRows(buffer);
    const text = rows.map(row => row.join('\t')).join('\n');
    return { kind: 'table', rows, text };
  }
  if (lower.endsWith('.docx')) {
    const parts = unzipStore(buffer);
    const document = parts.find(part => part.name === 'word/document.xml');
    return { kind: 'text', text: document ? xmlText(document.data.toString('utf8')) : '', rows: [] };
  }
  return null;
}

function previewOffice(name, buffer, options = {}) {
  const extracted = extractOffice(name, buffer);
  if (!extracted) return null;
  let pdf = null;
  if (typeof options.convert === 'function') {
    try { pdf = options.convert(buffer, name); } catch (error) { pdf = null; }
  }
  if (pdf && Buffer.isBuffer(pdf) && pdf.length > 500 && pdf.slice(0, 5).toString() === '%PDF-') {
    return {
      kind: 'pdf',
      pdfBase64: pdf.toString('base64'),
      text: extracted.text || '',
      rows: extracted.rows || [],
      fallback: extracted.kind,
    };
  }
  return extracted;
}

module.exports = { previewOffice, extractOffice, xmlText };
