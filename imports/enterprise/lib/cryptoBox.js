'use strict';

const crypto = require('crypto');

function normalizeKek(kek) {
  const buffer = Buffer.isBuffer(kek) ? kek : Buffer.from(String(kek || ''), 'utf8');
  if (buffer.length !== 32) {
    const error = new Error('ENTERPRISE_KEK must be 32 bytes');
    error.code = 'signing-key-not-configured';
    throw error;
  }
  return buffer;
}

function generateSigningKey() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  return {
    publicKeyPem: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
    privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  };
}

function sealPrivateKey(privateKeyPem, kek) {
  const key = normalizeKek(kek);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(String(privateKeyPem), 'utf8'), cipher.final()]);
  return {
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: data.toString('base64'),
  };
}

function openPrivateKey(sealed, kek) {
  const key = normalizeKek(kek);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(sealed.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(sealed.tag, 'base64'));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(sealed.data, 'base64')),
    decipher.final(),
  ]);
  return plain.toString('utf8');
}

function signBytes(privateKeyPem, payload) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload));
  return crypto.sign(null, data, crypto.createPrivateKey(privateKeyPem)).toString('base64');
}

function verifyBytes(publicKeyPem, payload, signatureB64) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload));
  return crypto.verify(
    null,
    data,
    crypto.createPublicKey(publicKeyPem),
    Buffer.from(signatureB64, 'base64'),
  );
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function encryptBuffer(buffer, kek) {
  const key = normalizeKek(kek);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return Buffer.concat([Buffer.from('EPM1'), iv, cipher.getAuthTag(), data]);
}

function decryptBuffer(blob, kek) {
  const key = normalizeKek(kek);
  if (blob.slice(0, 4).toString() !== 'EPM1') {
    const error = new Error('Not an enterprise backup');
    error.code = 'bad-backup';
    throw error;
  }
  const iv = blob.slice(4, 16);
  const tag = blob.slice(16, 32);
  const data = blob.slice(32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

module.exports = {
  normalizeKek,
  generateSigningKey,
  sealPrivateKey,
  openPrivateKey,
  signBytes,
  verifyBytes,
  sha256,
  encryptBuffer,
  decryptBuffer,
};
