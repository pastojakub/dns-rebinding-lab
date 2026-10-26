// Custom Next.js server for the attacker site.
//
// The ONLY reason this exists (instead of `next start`) is to control HTTP
// keep-alive. By closing idle connections almost immediately, we force the
// victim's browser to open a brand-new TCP connection for every poll — and a
// new connection means a fresh DNS resolution. That is what makes the rebind
// become visible within a second or two instead of being hidden behind a
// reused, pinned connection to the attacker.
const { createServer } = require('http');
const next = require('next');

const port = parseInt(process.env.PORT || '8080', 10);
const app = next({ dev: false, hostname: '0.0.0.0', port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => handle(req, res));
  // Close (keep-alive) connections ~immediately after each response so the
  // browser cannot reuse a pinned socket across the rebind.
  server.keepAliveTimeout = 1;
  server.headersTimeout = 2000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`[attacker-web] custom server on :${port} (keepAliveTimeout=1ms)`);
  });
});
