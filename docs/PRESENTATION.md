# Live demo script (DNS Rebinding)

A suggested flow for presenting the lab. Total time: ~5–7 minutes.

## Before you start

```bash
docker compose up --build        # wait until all 5 containers are "Up"
```

Open these tabs in your own browser:

- **Victim browser (noVNC):** <http://localhost:13002>
- **Attacker collector:** <http://localhost:9000>
- (optional) a terminal running `docker compose logs -f dns-server`

Make sure `internal-service` has `DEFENSE_ENABLED: "false"` in
`docker-compose.yml` for the first part.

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

## Part 2 — Run the attack (2 min)

1. Switch to the **victim browser** tab (<http://localhost:13002>). Firefox is
   already open on the attacker's page `http://rebind.lab:8080`.
   - Point out the **origin never changes**: it stays `http://rebind.lab:8080`.
   - The on-screen log shows the stages: *delivering → waiting for rebind →
     rebind detected → secret captured*.

2. Within ~10–15 seconds the page shows **SECRET CAPTURED** and prints the stolen
   internal data (admin password, API key, employee salaries…).

3. Switch to the **collector** tab (<http://localhost:9000>). The same data is
   now sitting on the attacker's server, tagged with
   `origin: http://rebind.lab:8080`.
   - Drive the point home: "The browser handed internal data to the attacker
     because, by hostname, it still looked like the same origin."

4. (Optional) Show the `dns-server` logs: the same name `rebind.lab` first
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

## Part 4 — Turn on the defense (2 min)

1. In `docker-compose.yml`, set on `internal-service`:

   ```yaml
       DEFENSE_ENABLED: "true"
   ```

2. Apply it:

   ```bash
   docker compose up -d internal-service
   ```

3. Back in the **victim browser**, reload `http://rebind.lab:8080`.
   - This time the page ends in **ATTACK BLOCKED BY DEFENSE**.
   - The collector stays empty.

4. Show *why*: `docker compose logs internal-service` prints

   ```
   [HostGuard] BLOCKED request with untrusted Host="rebind.lab:8080" — possible DNS rebinding
   ```

   Explain Host-header validation: "The browser always tells the server which
   hostname it thinks it's talking to. That's the attacker's domain, which the
   internal service doesn't recognize, so it refuses with 403. The attacker can
   never put *your* hostname in that header."

5. Close with the other layers (auth, TLS, resolver anti-rebind, segmentation)
   from `docs/DEFENSE.md`.

---

## Reset between runs

- The DNS auto-resets a few seconds after each capture — just **reload** the
  victim page to run again.
- To restart everything clean: `docker compose restart victim-browser`.
- Remember to set `DEFENSE_ENABLED` back to `"false"` to demo the attack again.
