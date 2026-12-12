'use strict';

const fs = require('fs');
const { drawGantt } = require('./ganttChart');

function pdfEscape(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(line, width) {
  const text = String(line == null ? '' : line);
  if (text.length <= width) return [text];
  const parts = [];
  for (let i = 0; i < text.length; i += width) parts.push(text.slice(i, i + width));
  return parts;
}

function buildSimplePdf(lines, options = {}) {
  const title = options.title || 'Export';
  const wrapped = [];
  wrapLine(title, 90).forEach(line => wrapped.push(line));
  wrapped.push('');
  for (const line of lines || []) wrapLine(line, 95).forEach(part => wrapped.push(part));
  const pageSize = 48;
  const pages = [];
  for (let i = 0; i < wrapped.length; i += pageSize) pages.push(wrapped.slice(i, i + pageSize));
  if (!pages.length) pages.push(['']);

  const objects = [];
  const pageIds = [];
  pages.forEach((page, index) => {
    const contentId = 3 + (index * 2);
    const pageId = contentId + 1;
    pageIds.push(pageId);
    const commands = [`BT /F1 11 Tf 48 800 Td`];
    page.forEach((line, lineNo) => {
      if (lineNo) commands.push('0 -14 Td');
      commands.push(`(${pdfEscape(line)}) Tj`);
    });
    commands.push('ET');
    commands.push(`BT /F1 9 Tf 48 36 Td (${pdfEscape(`${title}  ${index + 1}/${pages.length}`)}) Tj ET`);
    const stream = commands.join('\n');
    objects.push({ id: contentId, body: `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream` });
    objects.push({ id: pageId, body:
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentId} 0 R /Resources << /Font << /F1 5 0 R >> >> >>` });
  });
  const fontId = 5;
  const catalog = `<< /Type /Catalog /Pages 2 0 R >>`;
  const pagesBody = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const font = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;
  const all = [
    { id: 1, body: catalog },
    { id: 2, body: pagesBody },
    ...objects,
    { id: fontId, body: font },
  ].sort((a, b) => a.id - b.id);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const object of all) {
    offsets[object.id] = Buffer.byteLength(pdf);
    pdf += `${object.id} 0 obj\n${object.body}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${all.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let id = 1; id <= all.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${all.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'binary');
}

function tableLines(table) {
  const columns = table.columns || [];
  const lines = [...(table.preamble || [])];
  lines.push(columns.map(column => column.label || column.key).join(' | '));
  for (const row of table.rows || []) {
    lines.push(columns.map(column => row[column.key] == null ? '' : row[column.key]).join(' | '));
  }
  return lines;
}

function needsUnicodeFont(lines) {
  return lines.some(line => /[^\u0000-\u00ff]/.test(String(line)));
}

async function buildPdf(table, options = {}) {
  const lines = tableLines(table);
  const unicode = needsUnicodeFont([table.title || '', ...lines]);
  if (options.fontPath && fs.existsSync(options.fontPath)) {
    let PDFDocument;
    try {
      PDFDocument = options.PDFDocument || require('pdfkit');
    } catch (error) {
      PDFDocument = null;
    }
    if (!PDFDocument && unicode) {
      const error = new Error('Persian and other non-Latin text needs pdfkit and a Unicode font');
      error.code = 'pdf-font-missing';
      throw error;
    }
    if (PDFDocument) {
      const doc = new PDFDocument({ margin: 48, size: 'A4' });
      const chunks = [];
      const done = new Promise((resolve, reject) => {
        doc.on('data', chunk => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
      });
      const rtl = !!table.rtl;
      const align = rtl ? 'right' : 'left';
      doc.font(options.fontPath);
      doc.fontSize(16).text(table.title || 'Export', { align, width: 500 });
      doc.moveDown(0.4);
      doc.fontSize(10);
      for (const line of table.preamble || []) doc.text(String(line), { align, width: 500 });
      if (table.chart) {
        doc.moveDown(0.4);
        const next = drawGantt(doc, table.chart, doc.y);
        doc.x = doc.page.margins.left;
        doc.y = next;
        doc.font(options.fontPath);
      }
      const columns = table.columns || [];
      if (columns.length) {
        doc.fontSize(10).text(columns.map(column => column.label || column.key).join('  |  '), { align, width: 500 });
      }
      for (const row of table.rows || []) {
        doc.text(columns.map(column => (row[column.key] == null ? '' : row[column.key])).join('  |  '), { align, width: 500 });
      }
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i += 1) {
        doc.switchToPage(i);
        doc.fontSize(9).text(`${i + 1} / ${range.count}`, 48, 800, { width: 500, align: 'end' });
      }
      doc.end();
      return done;
    }
  } else if (unicode) {
    const error = new Error('Persian and other non-Latin text needs a Unicode font');
    error.code = 'pdf-font-missing';
    throw error;
  }
  return buildSimplePdf(lines, { title: table.title || 'Export' });
}

function pdfStreams(buffer) {
  const zlib = require('zlib');
  const source = buffer.toString('latin1');
  const streams = [];
  let from = 0;
  for (let guard = 0; guard < 80; guard += 1) {
    const start = source.indexOf('stream\n', from);
    if (start < 0) break;
    const end = source.indexOf('endstream', start);
    if (end < 0) break;
    const raw = Buffer.from(source.slice(start + 7, end), 'latin1');
    try { streams.push(zlib.inflateSync(raw).toString('latin1')); } catch (error) { streams.push(''); }
    from = end + 9;
  }
  return streams.join('\n');
}

function unicodePointsInPdf(buffer) {
  const points = new Set();
  const text = pdfStreams(buffer);
  for (const token of text.match(/<([0-9A-Fa-f]{4})>/g) || []) points.add(token.slice(1, 5).toLowerCase());
  return points;
}

module.exports = { buildSimplePdf, buildPdf, tableLines, unicodePointsInPdf, pdfStreams };
