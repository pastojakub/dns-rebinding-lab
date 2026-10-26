# The DNS Rebinding Attack

## The problem it solves (for the attacker)

A web page can freely make requests to its **own** origin. The browser's
Same-Origin Policy (SOP) stops that page from **reading** responses from a
*different* origin. So if an attacker's page at `http://evil.com` tries to
`fetch('http://192.168.1.1/admin')`, the request may be sent, but the attacker's
JavaScript cannot read the reply.

DNS rebinding is a trick to make the attacker's code talk to a victim-internal
server **while the browser still thinks it is same-origin**. The attacker never
needs to defeat SOP directly — they make the *origin stay the same* while the
*IP behind it changes*.

The key insight: **an origin is `(scheme, host, port)` — a hostname string, not
an IP address.** The browser's SOP check compares hostnames. DNS is what maps a
hostname to an IP, and the attacker controls DNS for their own domain.

## Step by step (as implemented in this lab)

```
            ┌─────────────┐        DNS: rebind.lab = ?         ┌───────────────┐
            │   Victim    │ ─────────────────────────────────► │  Attacker DNS │
            │   browser   │ ◄───────────────────────────────── │ (dns-server)  │
            └─────────────┘   phase 1: 10.88.0.10 (attacker)   └───────────────┘
                   │          phase 2: 10.88.0.20 (internal)
                   │
   phase 1  http://rebind.lab:8080   ┌────────────────┐
   ───────────────────────────────► │  attacker-web  │   serves exploit JS
                                     └────────────────┘
                   │
   phase 2  http://rebind.lab:8080   ┌──────────────────┐
   ───────────────────────────────► │ internal-service │   returns the secret
                                     └──────────────────┘   (browser thinks: same origin!)
                   │
   exfil    POST http://collector.lab:9000/collect  ──►  attacker-collector
```

1. **Lure.** The victim is tricked into opening `http://rebind.lab:8080`
   (phishing link, ad, QR code…). In the lab, the victim container opens it
   automatically.

2. **Deliver.** The attacker's DNS answers `rebind.lab` with the **attacker**
   server's IP (`10.88.0.10`) and a **TTL of 0** (“never cache this”). The
   browser loads the attacker's page and its exploit JavaScript.

3. **Poll.** The exploit repeatedly does a **same-origin** request:
   `fetch('/internal/secret')`. Because the page's origin is
   `http://rebind.lab:8080`, the browser is happy to let the script read these
   responses. Right now they come from the attacker server (a harmless marker).

4. **Rebind.** Because the TTL was 0, the browser re-queries DNS. The attacker's
   DNS now answers `rebind.lab` with the **internal service** IP (`10.88.0.20`).
   This is the "rebinding".

5. **Cross the boundary.** The next `fetch('/internal/secret')` is sent to the
   internal service. The HTTP request's `Host` header and the page origin are
   still `rebind.lab:8080`, so **SOP sees “same origin” and lets the JavaScript
   read the body** — which contains the internal service's secret.

6. **Exfiltrate.** The exploit sends the stolen data to the attacker's collector
   (`collector.lab:9000`), which the attacker fully controls.

## Why the browser cooperates

The browser is behaving *exactly as designed*. SOP compares the textual origin.
Nothing in SOP says "and also verify the IP didn't change between requests." The
attacker abuses the gap between:

- **what the browser trusts** — the hostname, and
- **what actually answers** — whatever IP DNS currently returns for it.

## Real-world targets

DNS rebinding has historically been used to reach things that assume "if you can
reach me on the network, you're trusted":

- home routers / IoT admin panels (`192.168.x.x`)
- cloud metadata endpoints (`169.254.169.254`)
- internal dashboards, databases, message queues, `localhost`-only dev servers
- Kubernetes API servers, Docker APIs, etc.

The common thread is **services with no authentication that rely on network
position alone** — exactly what `internal-service` simulates here.

## The caching reality (why the lab tweaks Firefox)

Real browsers don't honor a DNS TTL of 0 perfectly; they keep their own DNS
cache (Firefox: ~60s by default) and pool TCP connections. Real attack tools
work around this (short pinning windows, forcing connection failures so the
browser retries against a second A record, waiting out the cache, etc.).

To keep the classroom demo fast and deterministic, this lab does two things:

- The victim Firefox profile (`victim-browser/profile/user.js`) expires its DNS
  cache after ~1 second.
- The attacker and internal web servers close each connection immediately
  (`Connection: close` / a 1 ms keep-alive timeout), so the browser cannot reuse
  a pinned socket to the attacker and must re-resolve DNS on every poll.

The *mechanism* is identical to the real attack (same hostname, swapped IP); only
the timing is accelerated. Real-world tools instead wait out the browser's DNS
pin or force connection failures to achieve the same re-resolution.
