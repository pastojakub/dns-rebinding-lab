# Defending against DNS rebinding

DNS rebinding works because a service trusts a connection based on **network
position** while the browser trusts it based on **hostname** — and the attacker
controls the hostname→IP mapping. Good defenses close that gap by checking
something the attacker **cannot** control for *your* server.

## 1. Host-header validation — the defense demonstrated in this lab

The browser always puts the hostname the user navigated to into the HTTP `Host`
header. During a rebinding attack that value is the **attacker's** domain
(`rebind.lab`), never a name your service legitimately answers to.

So the server simply refuses any request whose `Host` isn't on an allowlist:

```ts
// internal-service/src/host-guard.middleware.ts  (simplified)
const host = (req.headers.host || '').toLowerCase();      // e.g. "rebind.lab:8080"
const allowed = ['internal.lab', 'internal.lab:8080', 'localhost', '127.0.0.1'];
if (!allowed.includes(host) && !allowed.includes(host.split(':')[0])) {
  return res.status(403).json({ error: 'Host header not allowed' });
}
```

**Try it in the lab:** set `DEFENSE_ENABLED: "true"` on `internal-service` in
`docker-compose.yml`, rebuild that service, and re-run the attack. The rebind
still happens, but every rebound request is answered with **403**, so the
exploit reads nothing. The attacker's domain can never appear in your allowlist,
so the attack is structurally defeated.

This is exactly what mature software does. For example, many dev servers and
dashboards ship an "allowed hosts" list for this reason (Spring's
`server.forward-headers`, Django's `ALLOWED_HOSTS`, Grafana, the Jupyter/Ruby
`webrick` advisories, Vite/webpack-dev-server `allowedHosts`, etc.).

## 2. Authenticate the request, don't trust the network

The root cause in the lab is that `internal-service` has **no authentication**:
it serves its secret to anyone who can open a TCP connection. If it required a
credential the attacker's page doesn't have (a session cookie bound to the real
origin, a bearer token, mutual TLS, an API key), reading the body would be
useless.

Note that **cookies alone are not enough** against all variants, and SameSite
cookies help but don't fully cover rebinding — combine auth with Host validation.

## 3. Use HTTPS / TLS everywhere

If the internal service is reachable only over HTTPS with a valid certificate
for its real hostname, the rebound request to `https://rebind.lab:8080` presents
a certificate for the *wrong* name and the browser aborts the connection. TLS
binds the connection to an identity the attacker can't rebind to.

## 4. Block "rebinding-shaped" DNS answers at the resolver (defense in depth)

A local/enterprise DNS resolver can reject answers that map a **public** name to
a **private/internal** IP range (RFC 1918, loopback, link-local, etc.) — the
signature of a rebinding payload. This is **DNS rebinding protection**, offered
by resolvers like `dnsmasq --stop-dns-rebind`, Unbound (`private-address`),
Pi-hole, and many routers. It helps broadly but shouldn't be your only layer
(it doesn't cover attacks that rebind to other public-but-sensitive hosts, or
internal names).

## 5. Network segmentation / least privilege

Keep internal services off any path a browser on a user network can reach, bind
them to specific interfaces, and firewall them. This reduces what a rebinding
attack can even attempt.

## Putting it together

| Layer | Stops rebinding because… | In this lab |
|---|---|---|
| **Host-header validation** | the attacker's hostname is never allowlisted | ✅ `DEFENSE_ENABLED` |
| **Authentication** | reaching the port ≠ being authorized | service is intentionally unauth'd |
| **TLS / HTTPS** | cert won't match the rebound hostname | not used (plain HTTP demo) |
| **Resolver anti-rebind** | public name → private IP is refused | could run on the lab DNS client |
| **Segmentation** | the browser can't route to the service at all | containers simulate the LAN |

The single most direct, in-app fix — and the one this lab proves — is
**Host-header validation**. It's cheap, local to the service, and turns a full
compromise into a clean `403`.
