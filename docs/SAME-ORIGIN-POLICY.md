# The Same-Origin Policy and why DNS rebinding slips past it

## What an "origin" is

An **origin** is the triple:

```
(scheme, host, port)
```

For example `http://rebind.lab:8080`:

- scheme = `http`
- host = `rebind.lab`   ← a **name**, not an IP address
- port = `8080`

Two URLs are "same-origin" only if all three match.

## What the Same-Origin Policy (SOP) does

SOP is the browser's foundational isolation rule. Broadly, a document from one
origin may **send** requests to another origin, but it may **not read** the
responses, nor poke into another origin's DOM, cookies, or storage. This is why
a random page can't silently read your webmail or your bank's pages in other
tabs.

For `fetch`/XHR specifically:

- **Same-origin request** → the script can read the full response.
- **Cross-origin request** → blocked from reading unless the target explicitly
  opts in with **CORS** (`Access-Control-Allow-Origin`).

In this lab, `internal-service` deliberately sends **no CORS headers**. So a
normal cross-origin page (`http://evil.com` → `http://internal.lab`) could never
read its data. That's SOP working correctly.

## The gap DNS rebinding exploits

SOP compares the **host string**. It does **not** re-check that the host still
maps to the same IP address it did a moment ago. But the actual TCP connection
goes to whatever IP **DNS** currently resolves the host to.

So there are two different notions of "who am I talking to":

| Layer | Identity it uses |
|---|---|
| Same-Origin Policy | the hostname `rebind.lab` |
| The network / TCP   | the IP that DNS returned |

The attacker **owns the DNS** for `rebind.lab`, so they can keep the *name*
constant (SOP stays happy) while swapping the *IP* from their own server to an
internal one. The browser reads the internal server's response believing it is
"same-origin as the page" — because, by hostname, it is.

```
Page origin:     http://rebind.lab:8080     (never changes)
                         │
                         │  SOP: "same host? yes → allow read"
                         ▼
DNS for rebind.lab:  10.88.0.10  →  10.88.0.20   (silently rebinds)
                     attacker        internal
```

## Why CORS doesn't save you

CORS protects a server from having *cross-origin* pages read its responses. But
after a rebind, the request is **same-origin** as far as the browser is
concerned, so the CORS check isn't even the relevant gate — the browser already
decided this is the page's own origin. A server that relied only on "I don't set
permissive CORS" is still exposed.

That's the crucial lesson: **DNS rebinding converts a cross-origin problem into
a same-origin one**, stepping around the entire CORS mechanism.

## What actually stops it

Because the hostname is the attacker's and the IP/port is yours, the reliable
fixes check the thing the attacker *cannot* forge for your server — namely, that
the request was addressed to **your** hostname:

- **Host-header validation** (demonstrated here): reject requests whose `Host`
  isn't one you recognize.
- **Authentication** that isn't just "you reached me on the network."
- **DNS pinning / TLS**, which bind the connection to an identity the attacker
  can't rebind.

See [`DEFENSE.md`](DEFENSE.md).
