# Live demo script (DNS Rebinding)

A suggested flow for presenting the lab as an **interactive exercise**: the
student writes the exploit, captures a flag, then becomes the defender. Total
time: ~8–12 minutes.

## Before you start

```bash
docker compose up --build        # wait until all 5 containers are "Up"
```

Open these tabs in your own browser:

- **Victim browser (noVNC):** <http://localhost:13002> (opens the exercise)
- **Attacker collector:** <http://localhost:9009>
- (optional) a terminal running `docker compose logs -f dns-server`

The exercise starts with the defense **off** (its default); task 4 turns it on
from the page itself — no `docker-compose.yml` edit or restart needed.

---

## Part 1 — Set the scene (1 min)

1. Show the **internal service** at <http://localhost:13001/internal/secret>.
   Explain: "This is an internal API with **no authentication**. It assumes
   anyone who can reach it on the network is trusted. On a real network your
   browser could never read this from a random website — the Same-Origin Policy
   forbids it."

2. Explain the goal: "An attacker website is going to read this internal data
   out of the victim's browser, without any credentials, using **DNS rebinding**."

---

## Part 2 — Write and run the exploit (4 min)

1. Switch to the **victim browser** tab (<http://localhost:13002>). Firefox is
   open on the exercise at `http://rebind.lab:8080`.
   - Point out the **origin never changes**: it stays `http://rebind.lab:8080`.
   - Show the four-task mission panel and the exploit editor.

2. Fill in the three `// TODO`s in the editor (or press *Zobraz riešenie* for a
   passive audience):
   - the same-origin request to `/internal/secret`,
   - the rebind-detection condition `data.source === 'internal-service'`,
   - the capture: `exfiltrate(data)` + `submitFlag(data.flag)`.

3. Click **▶ Spusti exploit**. The console logs each poll: `source=attacker`
   while DNS still points at the attacker, then — after the rebind — the loot
   appears, the **FLAG** verifies (🏁), and tasks 1–3 tick green.

4. Switch to the **collector** tab (<http://localhost:9009>). The same data is
   now sitting on the attacker's server, tagged with
   `origin: http://rebind.lab:8080`.
   - Drive the point home: "The browser handed internal data to the attacker
     because, by hostname, it still looked like the same origin."

5. (Optional) Show the `dns-server` logs: the same name `rebind.lab` first
   resolved to the attacker IP, then flipped to the internal IP.

---

## Part 3 — Why SOP didn't help (1 min)

Draw the two-identities idea:

- **Same-Origin Policy** trusts the **hostname** `rebind.lab`.
- The **network** connects to whatever **IP** DNS returns.
- The attacker owns the DNS, so they keep the name constant and swap the IP.

Mention that CORS is irrelevant here: after the rebind the request is
*same-origin*, so there's nothing for CORS to block.

---

## Part 4 — Become the defender (2 min)

1. On the attacker page, scroll to **"Krok 4 — Staň sa obrancom"** and click
   **Zapni obranu (validácia Host)**. (No restart — this flips the defense at
   runtime via the internal service's `/lab/defense` control endpoint.)

2. Click **▶ Spusti exploit** again.
   - The rebind still happens, but the internal service now returns **403**.
   - The console shows the 403, the **defender task ticks green**, and the
     collector stays empty.

3. Show *why*: `docker compose logs internal-service` prints

   ```
   [HostGuard] BLOCKED request with untrusted Host="rebind.lab:8080" — possible DNS rebinding
   ```

   Explain Host-header validation: "The browser always tells the server which
   hostname it thinks it's talking to. That's the attacker's domain, which the
   internal service doesn't recognize, so it refuses with 403. The attacker can
   never put *your* hostname in that header."

4. Close with the other layers (auth, TLS, resolver anti-rebind, segmentation)
   from `docs/DEFENSE.md`.

---

## Reset between runs

- The DNS auto-resets a few seconds after each run — just click **▶ Spusti
  exploit** again.
- To demo the attack succeeding again, toggle the defense back **off** on the
  page (the button turns the Host validation off at runtime).
- Task progress persists across reloads; to start fresh, clear the browser's
  storage for the page, or run `docker compose restart internal-service` to
  reset the runtime defense flag to its default (off).
