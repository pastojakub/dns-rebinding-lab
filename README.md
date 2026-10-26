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
| `attacker-web` | **Next.js** | The malicious site the victim visits; serves the exploit | `8081 → 8080` |
| `attacker-collector` | **NestJS** | Receives the stolen data, live dashboard | `9000` |
| `internal-service` | **NestJS** | Simulated internal API, no auth; holds the "secret". Has the **defense toggle** | `13001 → 8080` |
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

Wait until all five containers are up, then open two tabs in **your own** browser:

1. **Victim browser** → <http://localhost:13002>
   This is a real Firefox running inside a container (noVNC). It automatically
   opens `http://rebind.lab:8080` — the attacker page. Watch the exploit run.
2. **Attacker collector** → <http://localhost:9000>
   The stolen data shows up here within ~15 seconds.

That's the whole attack: the victim only ever visited the attacker's site, yet
the attacker walked away with data from the internal service.

> If the victim Firefox doesn't auto-open the page, click the address bar inside
> the noVNC window and go to `http://rebind.lab:8080` manually.

---

## Run the DEFENSE and see the attack fail

Open `docker-compose.yml`, find the `internal-service` service, and flip:

```yaml
    environment:
      DEFENSE_ENABLED: "true"
```

Then restart just that service and re-run the attack:

```bash
docker compose up -d --build internal-service
```

Reload the attacker page in the victim browser. This time the rebind still
happens, but the internal service inspects the `Host` header, sees the
attacker's domain (`rebind.lab`) instead of its own, and returns **403**. The
exploit log shows **ATTACK BLOCKED BY DEFENSE** and nothing reaches the
collector.

---

## How it works (short version)

1. The victim opens `http://rebind.lab:8080`. The lab DNS answers with the
   **attacker's** IP, so the attacker's page + exploit JS load.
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

- Attacker page from the host (won't rebind — host DNS isn't the lab DNS, but you
  can read the UI): <http://localhost:8081>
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
├─ attacker-web/             # attacker site + exploit (Next.js)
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
- The attacker page **arms** the rebind when it loads (`/api/arm`), so the DNS
  flips to the internal IP a few seconds later and then auto-resets. Just reload
  the page to run the demo again.

The mechanism (SOP sees an unchanged hostname while the IP is swapped) is exactly
the real attack; only the timing is tightened.
