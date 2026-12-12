'use strict';

// Regenerates the Spacebars registrations at the top of ui.js from templates.html.
// Meteor does not compile that html file on its own; the shell registers these functions.

const fs = require('fs');
const path = require('path');
const loadMeteorPackages = require('../../../npm-packages/meteor-jade-loader/lib/meteor-packages');

const root = path.join(__dirname);
const html = fs.readFileSync(path.join(root, 'templates.html'), 'utf8');
const uiPath = path.join(root, 'ui.js');
const { SpacebarsCompiler } = loadMeteorPackages();
const blocks = [];
const re = /<template name="([^"]+)">([\s\S]*?)<\/template>/g;
let match;
while ((match = re.exec(html))) {
  const name = match[1];
  const body = match[2].trim();
  const compiled = String(SpacebarsCompiler.compile(body, { isTemplate: true }));
  blocks.push(
    `Template.__checkName("${name}");\n` +
    `Template["${name}"] = new Template("Template.${name}", ${compiled});`,
  );
}
const ui = fs.readFileSync(uiPath, 'utf8');
const start = ui.indexOf('/* Generated from templates.html. Do not edit by hand. */');
const end = ui.indexOf('\nconst SECTIONS');
if (start < 0 || end < 0) throw new Error('ui.js markers missing');
const header = ui.slice(0, start);
const tail = ui.slice(end + 1);
const generated = `/* Generated from templates.html. Do not edit by hand. */\n` +
  'var Template = Package["templating-runtime"].Template;\n' +
  'var HTML = Package.htmljs.HTML;\n' +
  'var Blaze = Package.blaze.Blaze;\n' +
  'var Spacebars = Package.spacebars.Spacebars;\n\n' +
  `${blocks.join('\n\n')}\n\n`;
fs.writeFileSync(uiPath, header + generated + tail);
console.log(`compiled ${blocks.length} templates`);
