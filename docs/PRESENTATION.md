# Live demo script (DNS Rebinding)

A suggested flow for presenting the lab. You play the attacker: the lure page
runs a real `exploit.js`, the stolen data lands on the collector, then you
switch hats and defend. Total time: ~8–12 minutes.

## Before you start

```bash
docker compose up --build        # wait until all 5 containers are "Up"

# The shipped DNS and exploit have TODOs (students complete them). Use the
# finished versions for the demo:
cp dns-server/index.solution.js dns-server/src/index.js
cp attacker-web/exploit.solution.js attacker-web/frontend/public/exploit.js
docker compose restart dns-server
```

Both files are volume-mounted, so the copies take effect on `restart dns-server`
and the next page reload — no rebuild.

Open these tabs in your own browser:

- **Victim browser (noVNC):** <http://localhost:13002> (the innocent-looking lure)
- **Attacker collector:** <http://localhost:9009>
- (optional) a terminal running `docker compose logs -f dns-server`

The defense starts **off** (its default).

---

## Part 1 — Set the scene (1 min)

1. Show the **internal service** at <http://localhost:13001/internal/secret>.
   "This is an internal API with **no authentication**. It trusts anyone who can
   reach it on the network. From a random website your browser could never read
   this — the Same-Origin Policy forbids it."

2. State the goal: "An attacker website is going to read this internal data out
   of the victim's browser, with no credentials, using **DNS rebinding**."

---

## Part 2 — The attack (4 min)

1. Switch to the **victim browser** (<http://localhost:13002>). Firefox shows an
   ordinary reading-list page at `http://rebind.lab:8080`. Nothing looks wrong —
   that is the point. The origin stays `http://rebind.lab:8080` the whole time.

2. Open the exploit: `attacker-web/frontend/public/exploit.js`. Walk through the
   two things it does (and what a student completes):
   - the rebind check `data.source === 'internal-service'`,
   - the exfiltration POST to the collector.

3. Open the victim's DevTools console (`F12`) and reload the page. The console
   logs each poll: `source = attacker` while DNS still points at the attacker,
   then — after the rebind — `rebind complete` and `exfiltrated to collector`.

4. Switch to the **collector** (<http://localhost:9009>). The internal data,
   including the `flag`, is now on the attacker's server, tagged
   `origin: http://rebind.lab:8080`.
   "The browser handed internal data to the attacker because, by hostname, it
   still looked like the same origin."

5. (Optional) Show the `dns-server` logs: the same name `rebind.lab` first
   resolved to the attacker IP, then flipped to the internal IP.

---

## Part 3 — Why SOP didn't help (1 min)

- **Same-Origin Policy** trusts the **hostname** `rebind.lab`.
- The **network** connects to whatever **IP** DNS returns.
- The attacker owns the DNS, so they keep the name constant and swap the IP.

CORS is irrelevant: after the rebind the request is *same-origin*, so there is
nothing for CORS to block.

---

## Part 4 — Become the defender (2 min)

1. Enable Host-header validation on the internal service (no restart):

   ```bash
   curl -X POST http://localhost:13001/lab/defense \
     -H "Content-Type: application/json" -d "{\"enabled\":true}"
   ```

2. Reload the victim page to run the attack again.
   - The rebind still happens, but the internal service now returns **403**.
   - The console shows the 403 and the collector stays empty.

3. Show *why*: `docker compose logs internal-service` prints

   ```
   [HostGuard] BLOCKED request with untrusted Host="rebind.lab:8080" — possible DNS rebinding
   ```

   "The browser always tells the server which hostname it thinks it's talking
   to. That's the attacker's domain, which the internal service doesn't
   recognize, so it refuses. The attacker can never put *your* hostname there."

4. Close with the other layers (auth, TLS, resolver anti-rebind, segmentation)
   from `docs/DEFENSE.md`.

---

## Reset between runs

- The DNS auto-resets a few seconds after each run — just reload the page.
- Turn the defense back off with the same curl and `{"enabled":false}` (or
  `docker compose restart internal-service` to reset it to its default).
- Clear the collector with the **clear** button on the dashboard.
