'use strict';

const { xmlEscape, csvEscape, columnName, parseCsv } = require('./text');
const { zipStore, unzipStore } = require('./zip');

function normalizeTable(table) {
  const columns = (table.columns || []).map(column => (
    typeof column === 'string' ? { key: column, label: column } : column
  ));
  const rows = table.rows || [];
  const preamble = table.preamble || [];
  return { columns, rows, preamble, title: table.title || 'Export' };
}

function matrix(table) {
  const { columns, rows, preamble } = normalizeTable(table);
  const out = preamble.map(line => [line]);
  out.push(columns.map(column => column.label || column.key));
  for (const row of rows) out.push(columns.map(column => row[column.key] == null ? '' : row[column.key]));
  return out;
}

function toCsv(table) {
  return `${matrix(table).map(row => row.map(csvEscape).join(',')).join('\n')}\n`;
}

function toJson(table) {
  const { columns, rows, preamble, title } = normalizeTable(table);
  return JSON.stringify({ title, preamble, columns, rows }, null, 2);
}

function toXml(table) {
  const { columns, rows, title } = normalizeTable(table);
  const body = rows.map(row => `  <row>${columns.map(column =>
    `<${column.key}>${xmlEscape(row[column.key])}</${column.key}>`).join('')}</row>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<table title="${xmlEscape(title)}">\n${body}\n</table>\n`;
}

function toHtml(table) {
  const { columns, rows, title, preamble } = normalizeTable(table);
  const head = columns.map(column => `<th>${xmlEscape(column.label || column.key)}</th>`).join('');
  const body = rows.map(row => `<tr>${columns.map(column => `<td>${xmlEscape(row[column.key])}</td>`).join('')}</tr>`).join('');
  const notes = preamble.map(line => `<p>${xmlEscape(line)}</p>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${xmlEscape(title)}</title></head><body><h1>${xmlEscape(title)}</h1>${notes}<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>\n`;
}

function toTxt(table) {
  return `${matrix(table).map(row => row.map(cell => String(cell == null ? '' : cell)).join('\t')).join('\n')}\n`;
}

function sheetXml(cells) {
  const rows = cells.map((row, r) => {
    const cols = row.map((value, c) => {
      const ref = `${columnName(c)}${r + 1}`;
      const text = xmlEscape(value);
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
    }).join('');
    return `<row r="${r + 1}">${cols}</row>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`;
}

function toXlsx(table) {
  const cells = matrix(table);
  const files = [
    { name: '[Content_Types].xml', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
      `</Types>` },
    { name: '_rels/.rels', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>` },
    { name: 'xl/workbook.xml', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets><sheet name="Export" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
      `</Relationships>` },
    { name: 'xl/worksheets/sheet1.xml', data: sheetXml(cells) },
  ];
  return zipStore(files);
}

function toXls(table) {
  const cells = matrix(table);
  const rows = cells.map(row => `<Row>${row.map(value =>
    `<Cell><Data ss:Type="String">${xmlEscape(value)}</Data></Cell>`).join('')}</Row>`).join('');
  return `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
    `<Worksheet ss:Name="Export"><Table>${rows}</Table></Worksheet></Workbook>\n`;
}

function toOds(table) {
  const cells = matrix(table);
  const rows = cells.map(row => `<table:table-row>${row.map(value =>
    `<table:table-cell office:value-type="string"><text:p>${xmlEscape(value)}</text:p></table:table-cell>`).join('')}</table:table-row>`).join('');
  const content = `<?xml version="1.0" encoding="UTF-8"?>` +
    `<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" ` +
    `xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">` +
    `<office:body><office:spreadsheet><table:table table:name="Export">${rows}</table:table></office:spreadsheet></office:body></office:document-content>`;
  return zipStore([
    { name: 'mimetype', data: 'application/vnd.oasis.opendocument.spreadsheet' },
    { name: 'META-INF/manifest.xml', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0">` +
      `<manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.spreadsheet" manifest:full-path="/"/>` +
      `<manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>` +
      `</manifest:manifest>` },
    { name: 'content.xml', data: content },
  ]);
}

function toDocx(table) {
  const { columns, rows, title, preamble } = normalizeTable(table);
  const paragraphs = [title, ...preamble].map(line => `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r></w:p>`).join('');
  const header = `<w:tr>${columns.map(column => `<w:tc><w:p><w:r><w:t>${xmlEscape(column.label || column.key)}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr>`;
  const bodyRows = rows.map(row => `<w:tr>${columns.map(column =>
    `<w:tc><w:p><w:r><w:t xml:space="preserve">${xmlEscape(row[column.key])}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr>`).join('');
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>` +
    `${paragraphs}<w:tbl>${header}${bodyRows}</w:tbl><w:sectPr/></w:body></w:document>`;
  return zipStore([
    { name: '[Content_Types].xml', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
      `</Types>` },
    { name: '_rels/.rels', data:
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
      `</Relationships>` },
    { name: 'word/document.xml', data: document },
  ]);
}

const EXPORTERS = {
  csv: { mime: 'text/csv; charset=utf-8', ext: 'csv', build: table => Buffer.from(toCsv(table), 'utf8') },
  json: { mime: 'application/json; charset=utf-8', ext: 'json', build: table => Buffer.from(toJson(table), 'utf8') },
  xml: { mime: 'application/xml; charset=utf-8', ext: 'xml', build: table => Buffer.from(toXml(table), 'utf8') },
  html: { mime: 'text/html; charset=utf-8', ext: 'html', build: table => Buffer.from(toHtml(table), 'utf8') },
  txt: { mime: 'text/plain; charset=utf-8', ext: 'txt', build: table => Buffer.from(toTxt(table), 'utf8') },
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ext: 'xlsx', build: toXlsx },
  xls: { mime: 'application/vnd.ms-excel', ext: 'xls', build: table => Buffer.from(toXls(table), 'utf8') },
  ods: { mime: 'application/vnd.oasis.opendocument.spreadsheet', ext: 'ods', build: toOds },
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx', build: toDocx },
};

function exportTable(format, table) {
  const exporter = EXPORTERS[String(format || '').toLowerCase()];
  if (!exporter) {
    const error = new Error(`Unsupported export format ${format}`);
    error.code = 'bad-format';
    throw error;
  }
  return {
    format: String(format).toLowerCase(),
    mime: exporter.mime,
    extension: exporter.ext,
    buffer: exporter.build(table),
  };
}

function xmlText(value) {
  return String(value || '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

function readXlsxRows(buffer) {
  const files = unzipStore(buffer);
  const sheet = files.find(file => /xl\/worksheets\/sheet1\.xml$/.test(file.name));
  if (!sheet) return [];
  const shared = files.find(file => file.name === 'xl/sharedStrings.xml');
  const strings = shared ? [...shared.data.toString('utf8').matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(match => xmlText(match[1])) : [];
  const xml = sheet.data.toString('utf8');
  const rows = [];
  const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch;
  while ((rowMatch = rowRe.exec(xml))) {
    const cells = [];
    const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
    let cellMatch;
    while ((cellMatch = cellRe.exec(rowMatch[1]))) {
      const inline = cellMatch[2].match(/<t[^>]*>([\s\S]*?)<\/t>/);
      if (inline) cells.push(xmlText(inline[1]));
      else if (/\bt="s"/.test(cellMatch[1])) cells.push(strings[Number(cellMatch[2].replace(/<[^>]+>/g, ''))] || '');
      else cells.push(cellMatch[2].replace(/<[^>]+>/g, ''));
    }
    rows.push(cells);
  }
  return rows;
}

module.exports = {
  exportTable, toCsv, toJson, toXml, toHtml, toTxt, toXlsx, toXls, toOds, toDocx,
  readXlsxRows, parseCsv, EXPORTERS,
};
