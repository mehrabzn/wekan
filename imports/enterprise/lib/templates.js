'use strict';

const { STANDARD_FIELDS } = require('./lom');

function columns(keys) {
  return STANDARD_FIELDS.filter(field => keys.includes(field.key)).map(field => field.key);
}

const LOM_TEMPLATES = [
  ['network-equipment', 'Network Equipment LOM', 'Network', ['itemNumber', 'equipmentName', 'manufacturer', 'model', 'partNumber', 'quantity', 'unit', 'unitPrice', 'supplier', 'location']],
  ['data-center', 'Data Center Equipment LOM', 'Data center', ['itemNumber', 'equipmentTag', 'equipmentName', 'manufacturer', 'model', 'quantity', 'unit', 'unitPrice', 'location', 'installationStatus']],
  ['electrical', 'Electrical Equipment LOM', 'Electrical', ['itemNumber', 'equipmentTag', 'equipmentName', 'technicalSpecification', 'quantity', 'unit', 'unitPrice', 'supplier']],
  ['industrial', 'Industrial Equipment LOM', 'Industrial', ['itemNumber', 'equipmentTag', 'equipmentName', 'manufacturer', 'model', 'quantity', 'unit', 'priority', 'requiredDate']],
  ['cctv', 'CCTV Equipment LOM', 'CCTV', ['itemNumber', 'equipmentName', 'manufacturer', 'model', 'quantity', 'unit', 'location', 'installationStatus']],
  ['server-room', 'Server Room Equipment LOM', 'Server room', ['itemNumber', 'equipmentTag', 'equipmentName', 'manufacturer', 'model', 'partNumber', 'quantity', 'unit', 'location']],
  ['wireless', 'Wireless Network Equipment LOM', 'Wireless', ['itemNumber', 'equipmentName', 'manufacturer', 'model', 'quantity', 'unit', 'location', 'technicalSpecification']],
  ['fiber', 'Fiber Optic Equipment LOM', 'Fiber', ['itemNumber', 'equipmentName', 'category', 'quantity', 'unit', 'unitPrice', 'supplier', 'technicalSpecification']],
  ['general', 'General Equipment LOM', 'General', STANDARD_FIELDS.filter(field => field.required).map(field => field.key)],
].map(([key, name, category, fields]) => ({
  key,
  name,
  description: `${name} default columns`,
  category,
  columns: columns(fields.length ? fields : ['itemNumber', 'equipmentName', 'quantity']),
  requiredFields: ['itemNumber', 'equipmentName', 'quantity'],
  optionalFields: fields.filter(field => !['itemNumber', 'equipmentName', 'quantity'].includes(field)),
  units: ['ea', 'set', 'm', 'pcs'],
  categories: [category],
  defaultExport: 'xlsx',
  system: true,
}));

module.exports = { LOM_TEMPLATES };
