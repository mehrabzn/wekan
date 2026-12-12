'use strict';

function ipv4ToInt(ip) {
  if (typeof ip !== 'string' || !/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return null;
  const parts = ip.split('.').map(n => Number(n));
  if (parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

function matchRule(ip, rule) {
  const text = String(rule || '').trim();
  if (!text) return false;
  if (!text.includes('/')) return ip === text;
  const [base, bitsText] = text.split('/');
  const bits = Number(bitsText);
  const ipi = ipv4ToInt(ip);
  const basei = ipv4ToInt(base);
  if (ipi == null || basei == null || !Number.isInteger(bits) || bits < 0 || bits > 32) return false;
  if (bits === 0) return true;
  const mask = bits === 32 ? 0xffffffff : ((0xffffffff << (32 - bits)) >>> 0);
  return (ipi & mask) === (basei & mask);
}

function isPrivateAddress(ip) {
  return ['10.0.0.0/8', '127.0.0.0/8', '0.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '192.168.0.0/16', '100.64.0.0/10']
    .some(rule => matchRule(ip, rule));
}

function ipDecision(ip, policy = {}) {
  const deny = policy.deny || [];
  const allow = policy.allow || [];
  if (deny.some(rule => matchRule(ip, rule))) return { ok: false, reason: 'denied' };
  if (allow.length && !allow.some(rule => matchRule(ip, rule))) return { ok: false, reason: 'not-allowed' };
  return { ok: true };
}

function assertSafeWebhookUrl(url) {
  let parsed;
  try { parsed = new URL(url); } catch (error) {
    const err = new Error('Webhook URL is not a URL');
    err.code = 'bad-webhook';
    throw err;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    const err = new Error('Webhook URL must be http or https');
    err.code = 'bad-webhook';
    throw err;
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    const err = new Error('Webhook host is not allowed');
    err.code = 'bad-webhook';
    throw err;
  }
  if (ipv4ToInt(host) != null && isPrivateAddress(host)) {
    const err = new Error('Webhook address is private');
    err.code = 'bad-webhook';
    throw err;
  }
  if (host === '169.254.169.254' || host === 'metadata.google.internal') {
    const err = new Error('Webhook address is private');
    err.code = 'bad-webhook';
    throw err;
  }
  return parsed.toString();
}

module.exports = {
  ipv4ToInt, matchRule, isPrivateAddress, ipDecision, assertSafeWebhookUrl,
};
