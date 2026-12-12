import { WebApp } from 'meteor/webapp';

function sendJson(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.socket && req.socket.remoteAddress;
}

export function registerEnterpriseHttp(handlers) {
  WebApp.connectHandlers.use('/enterprise-api/health', (req, res) => {
    sendJson(res, 200, { ok: true, service: 'enterprise' });
  });

  WebApp.connectHandlers.use('/enterprise-api/files/', async (req, res) => {
    try {
      const token = req.headers['x-login-token'];
      const user = await handlers.authenticate(token);
      if (!user) return sendJson(res, 401, { error: 'not-authorized' });
      const auth = await handlers.authFor(user);
      const service = handlers.service();
      const decision = await service.checkIp(String(clientIp(req) || '').replace(/^::ffff:/, ''));
      if (!decision.ok) return sendJson(res, 403, { error: 'ip-rejected' });
      const fileId = decodeURIComponent(String(req.url || '').replace(/^\//, '').split('?')[0]);
      const file = await service.readFile(auth, fileId);
      res.writeHead(200, {
        'content-type': file.mime || 'application/octet-stream',
        'content-disposition': `attachment; filename="${String(file.name || 'file').replace(/"/g, '')}"`,
        'x-content-type-options': 'nosniff',
        'cache-control': 'private, no-store',
      });
      res.end(file.buffer);
    } catch (error) {
      sendJson(res, error.code === 'not-authorized' ? 403 : 400, { error: error.code || 'error', message: error.message });
    }
  });
}
