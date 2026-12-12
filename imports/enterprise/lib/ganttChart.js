'use strict';

const { addDays } = require('./cpm');

const CRITICAL = '#c0392b';
const NORMAL = '#1f6feb';
const LINK = '#667085';

function buildGanttChart(tasks, links, projectStart, formatDate) {
  const rows = tasks || [];
  if (!rows.length) return null;
  const min = Math.min(...rows.map(task => task.earlyStart));
  const max = Math.max(...rows.map(task => task.earlyStart + Math.max(Number(task.duration) || 0, 1)));
  const span = Math.max(1, max - min);
  const dayWidth = span > 60 ? 10 : 18;
  const rowHeight = 32;
  const nameWidth = 168;
  const axisHeight = 52;
  const step = span > 40 ? 7 : (span > 16 ? 2 : 1);
  const origin = projectStart ? new Date(projectStart) : null;
  const ticks = [];
  for (let day = 0; day <= span; day += step) {
    let label = String(min + day);
    if (origin && !Number.isNaN(origin.getTime()) && formatDate) {
      label = formatDate(addDays(origin, min + day));
    }
    ticks.push({ day, label, x: nameWidth + day * dayWidth });
  }
  const bars = rows.map((task, index) => {
    const milestone = !!task.milestone || Number(task.duration) === 0;
    const start = task.earlyStart - min;
    const duration = Number(task.duration) || 0;
    return {
      id: task.id,
      name: task.name || '',
      start,
      duration,
      critical: !!task.critical,
      milestone,
      x: nameWidth + start * dayWidth,
      y: axisHeight + index * rowHeight + 8,
      w: milestone ? 12 : Math.max(8, duration * dayWidth - 6),
      h: 16,
    };
  });
  const index = new Map(rows.map((task, position) => [String(task.id), position]));
  const dependencies = [];
  for (const link of links || []) {
    const from = index.get(String(link.predecessorId));
    const to = index.get(String(link.successorId));
    if (from == null || to == null) continue;
    const startBar = bars[from];
    const endBar = bars[to];
    dependencies.push({
      x1: startBar.milestone ? startBar.x + 6 : startBar.x + startBar.w,
      y1: startBar.y + startBar.h / 2,
      x2: endBar.x,
      y2: endBar.y + endBar.h / 2,
      critical: !!(rows[from].critical && rows[to].critical),
    });
  }
  return {
    span,
    dayWidth,
    rowHeight,
    nameWidth,
    axisHeight,
    width: nameWidth + (span + 1) * dayWidth + 28,
    height: axisHeight + rows.length * rowHeight + 10,
    ticks,
    bars,
    dependencies,
  };
}

function xml(value) {
  return String(value ?? '').replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[char]));
}

function ganttSvg(chart) {
  if (!chart || !(chart.bars || []).length) return '';
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${chart.width}" height="${chart.height}" viewBox="0 0 ${chart.width} ${chart.height}" direction="ltr">`,
    `<line x1="${chart.nameWidth}" y1="${chart.axisHeight - 8}" x2="${chart.width - 12}" y2="${chart.axisHeight - 8}" stroke="#888" stroke-width="1"/>`,
  ];
  for (const tick of chart.ticks) {
    parts.push(`<line x1="${tick.x}" y1="${chart.axisHeight - 8}" x2="${tick.x}" y2="${chart.height}" stroke="#eceff3" stroke-width="1"/>`);
    parts.push(`<text x="${tick.x + 2}" y="14" font-size="9" fill="#333" transform="rotate(40 ${tick.x + 2} 14)">${xml(tick.label)}</text>`);
  }
  for (const bar of chart.bars) {
    const fill = bar.critical ? CRITICAL : NORMAL;
    parts.push(`<text x="6" y="${bar.y + 12}" font-size="11" fill="#111">${xml(bar.name)}</text>`);
    if (bar.milestone) {
      const cx = bar.x + 6;
      const cy = bar.y + 8;
      const d = 7;
      parts.push(`<polygon points="${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}" fill="${fill}"/>`);
    } else {
      parts.push(`<rect x="${bar.x}" y="${bar.y}" width="${bar.w}" height="${bar.h}" rx="4" fill="${fill}"/>`);
    }
  }
  for (const dep of chart.dependencies) {
    const color = dep.critical ? CRITICAL : LINK;
    const mid = dep.x1 + Math.max(14, (dep.x2 - dep.x1) / 2);
    parts.push(`<path d="M ${dep.x1} ${dep.y1} C ${mid} ${dep.y1}, ${mid} ${dep.y2}, ${dep.x2} ${dep.y2}" fill="none" stroke="${color}" stroke-width="1.4"/>`);
  }
  parts.push('</svg>');
  return parts.join('');
}

function ganttHtml(table, chart, options = {}) {
  const font = options.fontFile;
  const rtl = options.rtl ? 'rtl' : 'ltr';
  const face = font ? `@font-face { font-family: ExportFont; src: url("file://${font}"); }` : '';
  const columns = table.columns || [];
  const head = columns.map(column => `<th>${xml(column.label || column.key)}</th>`).join('');
  const body = (table.rows || []).map(row => `<tr>${columns.map(column => `<td>${xml(row[column.key])}</td>`).join('')}</tr>`).join('');
  const preamble = (table.preamble || []).map(line => `<p>${xml(line)}</p>`).join('');
  return `<!doctype html><html lang="${xml(options.lang || 'en')}" dir="${rtl}"><meta charset="utf-8"><style>
    ${face}
    body { font-family: ExportFont, Vazirmatn, Tahoma, sans-serif; font-size: 13px; margin: 24px; color: #111; }
    h1 { font-size: 18px; }
    table { border-collapse: collapse; width: 100%; margin-top: 18px; }
    td, th { border: 1px solid #ccc; padding: 4px 8px; text-align: start; }
    svg { max-width: 100%; height: auto; }
  </style><body><h1>${xml(table.title || '')}</h1>${preamble}<div class="chart">${ganttSvg(chart)}</div><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
}

function drawGantt(doc, chart, top) {
  if (!chart || !(chart.bars || []).length) return top;
  const scale = Math.min(1, 500 / chart.width);
  const ox = 48;
  doc.save();
  doc.lineWidth(0.6);
  for (const tick of chart.ticks) {
    const x = ox + tick.x * scale;
    doc.strokeColor('#d0d5dd').moveTo(x, top + (chart.axisHeight - 8) * scale)
      .lineTo(x, top + chart.height * scale).stroke();
    doc.fillColor('#333333').fontSize(7).text(String(tick.label), x, top, { width: 48, lineBreak: false });
  }
  doc.strokeColor('#888888').moveTo(ox + chart.nameWidth * scale, top + (chart.axisHeight - 8) * scale)
    .lineTo(ox + (chart.width - 12) * scale, top + (chart.axisHeight - 8) * scale).stroke();
  for (const bar of chart.bars) {
    const color = bar.critical ? CRITICAL : NORMAL;
    doc.fillColor('#111111').fontSize(8).text(String(bar.name), ox, top + bar.y * scale, {
      width: Math.max(20, chart.nameWidth * scale - 8),
      lineBreak: false,
    });
    if (bar.milestone) {
      const cx = ox + (bar.x + 6) * scale;
      const cy = top + (bar.y + 8) * scale;
      const d = 5;
      doc.save();
      doc.translate(cx, cy).rotate(45).rect(-d, -d, d * 2, d * 2).fill(color);
      doc.restore();
    } else {
      doc.fillColor(color).rect(
        ox + bar.x * scale,
        top + bar.y * scale,
        Math.max(2, bar.w * scale),
        Math.max(2, bar.h * scale),
      ).fill();
    }
  }
  for (const dep of chart.dependencies) {
    doc.strokeColor(dep.critical ? CRITICAL : LINK).lineWidth(1.1)
      .moveTo(ox + dep.x1 * scale, top + dep.y1 * scale)
      .bezierCurveTo(
        ox + dep.x1 * scale + 12,
        top + dep.y1 * scale,
        ox + dep.x2 * scale - 12,
        top + dep.y2 * scale,
        ox + dep.x2 * scale,
        top + dep.y2 * scale,
      ).stroke();
  }
  doc.restore();
  return top + chart.height * scale + 16;
}

module.exports = {
  buildGanttChart, ganttSvg, ganttHtml, drawGantt, CRITICAL, NORMAL,
};
