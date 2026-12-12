'use strict';

const crypto = require('crypto');

function inspectCertificate(pem) {
  let cert;
  try {
    cert = new crypto.X509Certificate(pem);
  } catch (error) {
    const err = new Error('Certificate could not be parsed');
    err.code = 'bad-certificate';
    throw err;
  }
  return {
    subject: cert.subject,
    issuer: cert.issuer,
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    serialNumber: cert.serialNumber,
    subjectAltName: cert.subjectAltName || '',
    fingerprint256: cert.fingerprint256,
    daysRemaining: Math.floor((new Date(cert.validTo).getTime() - Date.now()) / 86400000),
  };
}

function publicKeyMatches(certPem, privateKeyPem) {
  const cert = new crypto.X509Certificate(certPem);
  return cert.checkPrivateKey(crypto.createPrivateKey(privateKeyPem));
}

function publicTlsView(record) {
  if (!record) return null;
  return {
    _id: record._id,
    installedAt: record.installedAt,
    subject: record.subject,
    issuer: record.issuer,
    validFrom: record.validFrom,
    validTo: record.validTo,
    subjectAltName: record.subjectAltName,
    fingerprint256: record.fingerprint256,
    daysRemaining: record.daysRemaining,
  };
}

module.exports = { inspectCertificate, publicKeyMatches, publicTlsView };
