# DNS Rebinding Lab

An isolated, fully dockerized teaching environment that demonstrates the **DNS
rebinding** attack, its relationship to the **Same-Origin Policy (SOP)**, and a
practical **defense**. Built for a semester project / live presentation.

> ⚠️ **For education only.** Everything runs on a private Docker network and
> uses fake, lab-only data. Do not point any of this at systems you don't own.

---

## What's inside

| Container | Stack | Role | Host port |
|---|---|---|---|
| `dns-server` | Node + `dns2` | Malicious authoritative DNS. Answers `rebind.lab` with TTL 0 — attacker IP first, then **rebinds** to the internal IP | `5355/udp` |
| `attacker-web` | **NestJS** serving a static **React (Next.js)** site | The innocent-looking lure the victim visits; delivers the exploit | `8081 → 8080` |
| `attacker-collector` | **NestJS** | Receives the stolen data, live dashboard | `9000` |
| `internal-service` | **NestJS** | Simulated internal API, no auth; holds the "secret". Has the runtime **defense toggle** | `13001 → 8080` |
| `victim-browser` | Firefox + noVNC | The web client, in a container, resolving through the lab DNS | `13002 → 3000` |

Private network: `10.88.0.0/24` — `dns=.53`, `attacker-web=.10`, `collector=.11`, `internal=.20`.

---

## Requirements

- **Docker Desktop** (Windows/macOS/Linux). That's it — everything else runs in containers.

---

## Quick start

```bash
docker compose up --build
```

Wait until all five containers are up, then open the **victim browser** in your
own browser:

- **Victim browser** → <http://localhost:13002>
  This is a real Firefox running inside a container (noVNC). It opens
  `http://rebind.lab:8080` — an **ordinary-looking page**. The attack runs
  silently in the background.
- (optional) **Attacker collector** → <http://localhost:9009>
  The exfiltrated loot shows up here once the exploit captures it.

### The exercise (you are the attacker)

The lure site and the collector are already set up. You build **both sides of
the attack** yourself, from scratch — no scaffolding. You edit **only these two
files** (nothing else needs changing):

| File | What you write |
|---|---|
| `dns-server/src/index.js` | the whole `answerRebindHost()` — the rebind |
| `attacker-web/frontend/public/exploit.js` | the whole exploit (loop, detection, exfiltration) |

**1 — the malicious DNS (the rebind):** `dns-server/src/index.js`

The dns2 server, AAAA handling and upstream forwarding are given; you write the
entire `answerRebindHost(name, response)` that answers A queries for
`rebind.lab`: keep your own timer, serve the attacker IP for the first
`REBIND_AFTER` seconds then the internal IP (the rebind), pick a TTL that stops
the browser from caching, reset after the window, and push a proper A record.
Until it returns at least the attacker IP, `rebind.lab` will not resolve and the
page will not even load — start there. Mounted as a volume:

```bash
docker compose restart dns-server    # apply your change, no rebuild
docker compose logs -f dns-server    # watch it flip .10 -> .20 with ttl 0
```

**2 — the exploit:** `attacker-web/frontend/public/exploit.js`

It runs automatically in the victim's browser, in the page's real origin
(`http://rebind.lab:8080`). The file is **empty** — you write the whole thing:
poll `/internal/secret` long enough (spacing attempts out, no caching), tolerate
a thrown fetch when the socket resets, detect when the response finally comes
from the internal service (`source === 'internal-service'`), exfiltrate the whole
object to the collector with a cross-origin JSON `POST`, and stop on a `403`
(defense on). No helper functions — just real `fetch`, `JSON` and `setTimeout`.
Watch it in the victim's **DevTools console** (`F12`) and on the **collector**
(<http://localhost:9009>).

> **Run the finished attack** (demo): copy both reference solutions, then restart
> the DNS and reload the page.
>
> ```bash
> cp dns-server/index.solution.js dns-server/src/index.js && docker compose restart dns-server
> cp attacker-web/exploit.solution.js attacker-web/frontend/public/exploit.js
> ```
>
> A student-facing walkthrough is in [`docs/EXERCISE.md`](docs/EXERCISE.md).

> If the victim Firefox doesn't auto-open the page, click the address bar inside
> the noVNC window and go to `http://rebind.lab:8080` manually.

---

## Run the DEFENSE and see the attack fail

Enable Host-header validation on the internal service at runtime (no restart):

```bash
curl -X POST http://localhost:13001/lab/defense \
  -H "Content-Type: application/json" -d "{\"enabled\":true}"
```

Reload the victim page. The rebind still happens, but the internal service
inspects the `Host` header, sees the attacker's domain (`rebind.lab`) instead of
its own, and returns **403** — nothing reaches the collector. Turn it back off
with `{"enabled":false}`.

> The defense can also be pre-set at startup via `DEFENSE_ENABLED: "true"` in
> `docker-compose.yml` (it seeds the initial state).

---

## How it works (short version)

1. The victim opens `http://rebind.lab:8080`. The lab DNS answers with the
   **attacker's** IP, so the attacker's lure page + exploit JS load.
2. The exploit repeatedly fetches the **same-origin** URL `/internal/secret`.
3. After a few seconds the DNS **rebinds**: `rebind.lab` now resolves to the
   **internal service's** IP (TTL 0 means the browser re-asks and believes the
   new answer).
4. The browser sends the next `/internal/secret` request to the internal
   service — but the origin string (`rebind.lab:8080`) hasn't changed, so the
   **Same-Origin Policy lets the JavaScript read the response**.
5. The exploit reads the secret and POSTs it to the attacker's collector.

See [`docs/ATTACK.md`](docs/ATTACK.md), [`docs/SAME-ORIGIN-POLICY.md`](docs/SAME-ORIGIN-POLICY.md)
and [`docs/DEFENSE.md`](docs/DEFENSE.md) for the full write-up, and
[`docs/PRESENTATION.md`](docs/PRESENTATION.md) for a live-demo script.

---

## Inspecting the pieces individually

- Lure page from the host (won't rebind — host DNS isn't the lab DNS, but you
  can read the page): <http://localhost:8081>
- Internal service directly: <http://localhost:13001> and
  <http://localhost:13001/internal/secret>
- Watch the DNS decisions live: `docker compose logs -f dns-server`
- Watch the defense trigger: `docker compose logs -f internal-service`

---

## Useful commands

```bash
docker compose up --build          # build + start everything
docker compose logs -f dns-server  # watch the rebind happen
docker compose down                # stop and remove containers
docker compose down -v             # ...and remove the network
```

---

## Project layout

```
.
├─ docker-compose.yml        # the whole lab, one file
├─ dns-server/               # malicious authoritative DNS (Node + dns2)
│   ├─ src/index.js          #   you write answerRebindHost() (the rebind)
│   └─ index.solution.js     #   reference solution (instructor/demo)
├─ attacker-web/             # lure site (NestJS backend + static React frontend)
│   ├─ backend/              #   NestJS: serves the site + /internal/secret marker
│   ├─ frontend/             #   Next.js (static export): the lure page + public/exploit.js
│   └─ exploit.solution.js   #   reference solution (instructor/demo)
├─ attacker-collector/       # exfil collector + dashboard (NestJS)
├─ internal-service/         # simulated internal target + defense (NestJS)
├─ victim-browser/profile/   # Firefox profile (user.js: short DNS cache, no cache)
└─ docs/                     # theory & presentation notes
```

---

## What makes the demo fast & deterministic

Real browsers resist rebinding by caching DNS (~60s) and reusing connections.
This lab accelerates — but does not fake — the attack so it fits a live demo:

- **`victim-browser/profile/user.js`** sets Firefox's DNS cache to ~1s.
- The attacker and internal servers use **`Connection: close`** (a 1 ms
  keep-alive timeout), so the browser must open a new connection — and
  re-resolve DNS — on every poll.
- The malicious DNS **auto-arms** on the first query for `rebind.lab`: it serves
  the attacker IP for a few seconds (so the lure + exploit load), then flips to
  the internal IP, then auto-resets. Just reload the page to run the demo again.

The mechanism (SOP sees an unchanged hostname while the IP is swapped) is exactly
the real attack; only the timing is tightened.
