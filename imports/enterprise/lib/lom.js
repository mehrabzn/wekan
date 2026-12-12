'use strict';

const STANDARD_FIELDS = [
  ['itemNumber', 'Item Number', true],
  ['equipmentTag', 'Equipment Tag', false],
  ['equipmentName', 'Equipment Name', true],
  ['equipmentDescription', 'Equipment Description', false],
  ['category', 'Category', false],
  ['subcategory', 'Subcategory', false],
  ['manufacturer', 'Manufacturer', false],
  ['model', 'Model', false],
  ['partNumber', 'Part Number', false],
  ['technicalSpecification', 'Technical Specification', false],
  ['quantity', 'Quantity', true],
  ['unit', 'Unit', false],
  ['unitPrice', 'Unit Price', false],
  ['totalPrice', 'Total Price', false],
  ['supplier', 'Supplier', false],
  ['countryOfOrigin', 'Country of Origin', false],
  ['procurementStatus', 'Procurement Status', false],
  ['deliveryStatus', 'Delivery Status', false],
  ['installationStatus', 'Installation Status', false],
  ['priority', 'Priority', false],
  ['requiredDate', 'Required Date', false],
  ['deliveryDate', 'Delivery Date', false],
  ['location', 'Location', false],
  ['responsiblePerson', 'Responsible Person', false],
  ['remarks', 'Remarks', false],
].map(([key, label, required]) => ({ key, label, required, type: key.includes('Price') || key === 'quantity' ? 'number' : 'string' }));

const NUMERIC = new Set(['quantity', 'unitPrice', 'totalPrice']);

function fieldCatalog(customFields) {
  return STANDARD_FIELDS.concat((customFields || []).map(field => ({
    key: `custom:${field.key}`,
    label: field.label || field.key,
    required: !!field.required,
    type: field.type || 'string',
    custom: true,
  })));
}

function applyMapping(sourceRow, mapping) {
  const item = { custom: {} };
  for (const [source, target] of Object.entries(mapping || {})) {
    if (!target) continue;
    const value = sourceRow[source];
    if (String(target).startsWith('custom:')) item.custom[target.slice(7)] = value;
    else item[target] = value;
  }
  return item;
}

function coerceItem(raw, customFields) {
  const item = { custom: { ...(raw.custom || {}) } };
  for (const field of STANDARD_FIELDS) {
    if (raw[field.key] != null && raw[field.key] !== '') item[field.key] = raw[field.key];
  }
  for (const key of NUMERIC) {
    if (item[key] == null || item[key] === '') continue;
    const number = Number(String(item[key]).replace(/,/g, ''));
    if (Number.isFinite(number)) item[key] = number;
  }
  if (item.totalPrice == null && item.quantity != null && item.unitPrice != null) {
    item.totalPrice = Math.round(item.quantity * item.unitPrice * 100) / 100;
  }
  for (const field of customFields || []) {
    if (item.custom[field.key] == null && raw[field.key] != null) item.custom[field.key] = raw[field.key];
  }
  return item;
}

function validateItem(item, customFields, siblings) {
  const errors = [];
  const catalog = fieldCatalog(customFields).filter(field => field.required);
  for (const field of catalog) {
    const value = field.custom ? item.custom[field.key.slice(7)] : item[field.key];
    if (value == null || String(value).trim() === '') errors.push({ field: field.key, code: 'required' });
  }
  for (const key of NUMERIC) {
    if (item[key] == null || item[key] === '') continue;
    if (typeof item[key] !== 'number' || Number.isNaN(item[key])) errors.push({ field: key, code: 'number' });
  }
  if (item.itemNumber) {
    const dup = (siblings || []).some(other => other !== item && String(other.itemNumber) === String(item.itemNumber) && !other.deletedAt);
    if (dup) errors.push({ field: 'itemNumber', code: 'duplicate' });
  }
  return errors;
}

function previewImport(fileRows, mapping, customFields, existing) {
  const preview = [];
  const accepted = [];
  fileRows.forEach((sourceRow, index) => {
    const mapped = applyMapping(sourceRow, mapping);
    const item = coerceItem(mapped, customFields);
    const errors = validateItem(item, customFields, existing.concat(accepted));
    preview.push({ row: index + 2, item, errors });
    if (!errors.length) accepted.push(item);
  });
  return {
    rows: preview,
    errorCount: preview.filter(row => row.errors.length).length,
    validCount: accepted.length,
  };
}

function totals(items) {
  const live = (items || []).filter(item => !item.deletedAt);
  const quantity = live.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const cost = live.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);
  return {
    count: live.length,
    quantity: Math.round(quantity * 1000) / 1000,
    cost: Math.round(cost * 100) / 100,
  };
}

function diffVersions(before, after) {
  const map = new Map((before || []).map(item => [String(item.itemNumber || item._id), item]));
  const changes = [];
  const seen = new Set();
  for (const item of after || []) {
    const key = String(item.itemNumber || item._id);
    seen.add(key);
    const prev = map.get(key);
    if (!prev) changes.push({ key, change: 'added' });
    else if (JSON.stringify(prev) !== JSON.stringify(item)) changes.push({ key, change: 'changed' });
  }
  for (const [key] of map) if (!seen.has(key)) changes.push({ key, change: 'removed' });
  return changes;
}

module.exports = {
  STANDARD_FIELDS,
  fieldCatalog,
  applyMapping,
  coerceItem,
  validateItem,
  previewImport,
  totals,
  diffVersions,
};
