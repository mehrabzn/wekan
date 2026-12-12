'use strict';

const crypto = require('crypto');

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function acceptKey(secWebSocketKey) {
  return crypto.createHash('sha1').update(String(secWebSocketKey) + WS_GUID).digest('base64');
}

function encodeServerFrame(opcode, payload) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload));
  let header;
  if (data.length < 126) {
    header = Buffer.alloc(2);
    header[1] = data.length;
  } else if (data.length < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(data.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(data.length, 6);
  }
  header[0] = 0x80 | (opcode & 0x0f);
  return Buffer.concat([header, data]);
}

function decodeClientFrame(buffer) {
  if (!buffer || buffer.length < 2) return null;
  const opcode = buffer[0] & 0x0f;
  const masked = (buffer[1] & 0x80) !== 0;
  let length = buffer[1] & 0x7f;
  let offset = 2;
  if (length === 126) {
    if (buffer.length < 4) return null;
    length = buffer.readUInt16BE(2);
    offset = 4;
  } else if (length === 127) {
    if (buffer.length < 10) return null;
    const high = buffer.readUInt32BE(2);
    if (high !== 0) {
      const error = new Error('Frame too large');
      error.code = 'ws-frame';
      throw error;
    }
    length = buffer.readUInt32BE(6);
    offset = 10;
  }
  if (length > 1024 * 1024) {
    const error = new Error('Frame too large');
    error.code = 'ws-frame';
    throw error;
  }
  const maskLen = masked ? 4 : 0;
  if (buffer.length < offset + maskLen + length) return null;
  let payload = buffer.slice(offset + maskLen, offset + maskLen + length);
  if (masked) {
    const mask = buffer.slice(offset, offset + 4);
    payload = Buffer.from(payload);
    for (let i = 0; i < payload.length; i += 1) payload[i] ^= mask[i % 4];
  }
  return {
    opcode,
    payload,
    rest: buffer.slice(offset + maskLen + length),
  };
}

function encodeClientFrame(opcode, payload, mask = Buffer.from([1, 2, 3, 4])) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload));
  const masked = Buffer.from(data);
  for (let i = 0; i < masked.length; i += 1) masked[i] ^= mask[i % 4];
  let header;
  if (data.length < 126) {
    header = Buffer.alloc(6);
    header[1] = 0x80 | data.length;
    mask.copy(header, 2);
  } else {
    header = Buffer.alloc(8);
    header[1] = 0x80 | 126;
    header.writeUInt16BE(data.length, 2);
    mask.copy(header, 4);
  }
  header[0] = 0x80 | (opcode & 0x0f);
  return Buffer.concat([header, masked]);
}

module.exports = {
  acceptKey, encodeServerFrame, decodeClientFrame, encodeClientFrame,
};
