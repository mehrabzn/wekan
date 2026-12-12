import { acceptKey, decodeClientFrame, encodeServerFrame } from '/imports/enterprise/lib/wsFrame';

export const enterprisePresence = new Map();

function send(conn, payload) {
  if (!conn.socket.writable) return;
  conn.socket.write(encodeServerFrame(1, JSON.stringify(payload)));
}

function broadcast(connections, predicate, payload) {
  for (const conn of connections) {
    if (predicate(conn)) send(conn, payload);
  }
}

export function attachEnterpriseWebSocket(httpServer, handlers) {
  const connections = new Set();
  const previous = httpServer.listeners('upgrade').slice();
  httpServer.removeAllListeners('upgrade');
  httpServer.on('upgrade', (req, socket, head) => {
    const url = req.url || '';
    if (!url.startsWith('/enterprise-ws')) {
      previous.forEach(listener => listener.call(httpServer, req, socket, head));
      return;
    }
    const key = req.headers['sec-websocket-key'];
    if (!key) {
      socket.destroy();
      return;
    }
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\nConnection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${acceptKey(key)}\r\n\r\n`,
    );
    const conn = { socket, auth: null, userId: null };
    connections.add(conn);
    let buffer = Buffer.alloc(0);
    socket.on('data', chunk => {
      buffer = Buffer.concat([buffer, chunk]);
      try {
        let frame = decodeClientFrame(buffer);
        while (frame) {
          buffer = frame.rest;
          if (frame.opcode === 8) {
            socket.end();
            return;
          }
          if (frame.opcode === 9) {
            socket.write(encodeServerFrame(10, frame.payload));
          } else if (frame.opcode === 1) {
            handleText(conn, frame.payload.toString('utf8')).catch(error => {
              send(conn, { t: 'error', code: error.error || error.code || 'error', message: error.reason || error.message });
            });
          }
          frame = decodeClientFrame(buffer);
        }
      } catch (error) {
        send(conn, { t: 'error', code: 'ws-frame', message: error.message });
        socket.end();
      }
    });
    const close = () => {
      connections.delete(conn);
      if (conn.userId) {
        enterprisePresence.delete(conn.userId);
        broadcast(connections, () => true, { t: 'presence', userId: conn.userId, online: false });
      }
    };
    socket.on('end', close);
    socket.on('close', close);
    socket.on('error', close);
  });

  async function handleText(conn, text) {
    const message = JSON.parse(text);
    const service = handlers.service();
    if (!service) return;
    if (message.t === 'auth') {
      const user = await handlers.authenticate(message.token);
      if (!user) {
        send(conn, { t: 'auth', ok: false });
        return;
      }
      conn.auth = await handlers.authFor(user);
      conn.userId = user._id;
      enterprisePresence.set(user._id, Date.now());
      send(conn, { t: 'auth', ok: true, userId: user._id });
      broadcast(connections, () => true, { t: 'presence', userId: user._id, online: true });
      return;
    }
    if (!conn.auth) {
      send(conn, { t: 'error', code: 'not-authorized', message: 'Authenticate first' });
      return;
    }
    if (message.t === 'send') {
      const saved = await service.sendMessage(conn.auth, message);
      const conversation = (await service.listConversations(conn.auth)).find(row => row._id === saved.conversationId);
      const participants = new Set(conversation ? conversation.participantIds : [conn.userId]);
      broadcast(connections, row => participants.has(row.userId), { t: 'message', message: saved });
      return;
    }
    if (message.t === 'typing') {
      const conversation = (await service.listConversations(conn.auth)).find(row => row._id === message.conversationId);
      if (!conversation) return;
      broadcast(connections, row => row.userId !== conn.userId && conversation.participantIds.includes(row.userId), {
        t: 'typing', conversationId: message.conversationId, userId: conn.userId, on: !!message.on,
      });
      return;
    }
    if (message.t === 'read') {
      const saved = await service.markRead(conn.auth, { messageId: message.messageId });
      broadcast(connections, row => row.userId, { t: 'read', message: saved });
    }
  }
}
