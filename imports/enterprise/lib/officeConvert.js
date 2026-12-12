'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

function sofficeBin() {
  return ['/usr/bin/soffice', '/usr/bin/libreoffice'].find(file => fs.existsSync(file)) || null;
}

function convertOfficeToPdf(buffer, name) {
  const bin = sofficeBin();
  if (!bin) return null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'epm-office-'));
  const safe = String(name || 'file.docx').replace(/[^\w.\u0600-\u06FF-]+/g, '_');
  const input = path.join(dir, safe);
  try {
    fs.writeFileSync(input, buffer);
    spawnSync(bin, [
      '--headless', '--norestore', '--nolockcheck', '--convert-to', 'pdf', '--outdir', dir, input,
    ], { timeout: 90000, encoding: 'utf8' });
    const produced = fs.readdirSync(dir).find(file => file.toLowerCase().endsWith('.pdf'));
    if (!produced) return null;
    const pdf = fs.readFileSync(path.join(dir, produced));
    return pdf.length > 500 ? pdf : null;
  } catch (error) {
    return null;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { sofficeBin, convertOfficeToPdf };
