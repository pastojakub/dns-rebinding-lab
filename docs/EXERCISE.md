# Cvičenie: DNS Rebinding (pre študenta)

Praktická úloha k prednáške o DNS rebindingu. Si v roli útočníka. Okolo máš
pripravené **návnadovú stránku** a **collector** na ukradnuté dáta. Tvojou úlohou
je postaviť **samotný útok** — doplniť **škodlivý DNS (rebind)** aj **exploit** —
a prečítať cez ne interné dáta obete.

## Čo upravuješ (a čo nie)

Píšeš **iba do týchto dvoch súborov**. Všetko ostatné je hotové — **nič iné nemeň**:

| # | Súbor | Čo doplníš | Kde |
|---|---|---|---|
| 1 | `dns-server/src/index.js` | celú funkciu `answerRebindHost()` — rebind | [Časť 1](#časť-1--škodlivý-dns-rebind) |
| 2 | `attacker-web/frontend/public/exploit.js` | celý exploit (loop, detekcia, exfiltrácia) | [Časť 2](#časť-2--exploit) |

V oboch súboroch nájdeš presné miesta označené `// TODO`. Ak sa zasekneš, riešenia
sú v `dns-server/index.solution.js` a `attacker-web/exploit.solution.js` (pozri
ich až potom, čo to sám skúsiš).

> ⏱️ **Koľko to trvá:** pochopiť mechanizmus a doplniť oba súbory zaberie zhruba
> **15–30 minút**. Nie je to „klikni a hotovo" — treba porozumieť, prečo to
> funguje.

---

## Ako to funguje v rámci predmetu

- **Na hodine** sa útok odprezentuje (hotový exploit + priebeh).
- **Samostatne / doma** si lab spustíš na vlastnom stroji a oba súbory doplníš sám.

---

## Čo potrebuješ

- **Docker Desktop** (Windows / macOS / Linux). Nič iné — všetko beží v kontajneroch.
- **git** a textový editor.

## Spustenie

```bash
git clone <URL repozitára od učiteľa>
cd dns-rebinding-lab
docker compose up --build        # počkaj, kým beží všetkých 5 kontajnerov
```

Otvor vo svojom prehliadači:

- **Prehliadač obete (noVNC)** → <http://localhost:13002>
  Reálny Firefox v kontajneri. Otvorí návnadovú stránku na `http://rebind.lab:8080`
  — vyzerá ako obyčajný web. Útok beží **ticho na pozadí**.
- **Collector útočníka** → <http://localhost:9009>
  Sem pristane korisť, keď ju exploit exfiltruje.

---

## Časť 1 — škodlivý DNS (rebind)

Najprv rozbehni samotný rebind. Dopĺňaš súbor:

```
dns-server/src/index.js
```

Je to tvoj autoritatívny DNS server pre `rebind.lab`. Server (dns2, upstream,
AAAA, statické názvy) je daný; ty napíšeš **celú** funkciu
`answerRebindHost(name, response)`, ktorá sa volá pre každý A dopyt na
`rebind.lab`. Žiadne pomôcky — všetko doplníš sám:

1. **Vlastný časovač (per cyklus).** Prvý dopyt cyklus naštartuje. Máš k dispozícii
   `now()` (epoch sekundy) a premennú `rebindClock`.
2. **Fázy.** Prvých `REBIND_AFTER` sekúnd vracaj IP útočníka (`10.88.0.10`), aby sa
   načítala návnada a exploit. Potom `INTERNAL_HOLD` sekúnd IP internej služby
   (`10.88.0.20`) — to je ten **rebind** (rovnaký názov, iná IP).
3. **TTL.** Takú hodnotu, aby prehliadač záznam **vôbec necachoval** a pri ďalšom
   spojení sa spýtal znova.
4. **Reset.** Po celom okne vynuluj časovač, nech ďalšie načítanie začne odznova.
5. **Poskladaj A záznam** a pushni ho do `response.answers`:
   `{ name, type: Packet.TYPE.A, class: Packet.CLASS.IN, ttl, address }`.

> Kým nevráti aspoň IP útočníka, `rebind.lab` sa vôbec nepreloží a stránka sa
> ani nenačíta — začni tým.

Súbor je mountnutý do kontajnera, takže po úprave stačí:

```bash
docker compose restart dns-server
```

Overíš v logu — má sa po pár sekundách preklopiť z `10.88.0.10` na `10.88.0.20`
a TTL má byť 0:

```bash
docker compose logs -f dns-server
```

## Časť 2 — exploit

Návnadová stránka pri načítaní automaticky spustí súbor:

```
attacker-web/frontend/public/exploit.js
```

Je to obyčajný JavaScript, ktorý beží v origine stránky (`http://rebind.lab:8080`).
Tento súbor je **mountnutý do bežiaceho kontajnera**, takže keď ho upravíš a
znova načítaš stránku obete, spustí sa nová verzia — **bez rebuildu**.

Súbor je **prázdny** — napíšeš celý exploit sám. Žiadny loop, retry ani pomocná
funkcia, len to, čo vieš o cieli. Tvoj kód musí (všetko):

1. **Opakovane sa pýtať** `/internal/secret`. Rebind príde po pár sekundách, takže
   to skúšaj dosť dlho a pokusy rozostup (nie tesná slučka). Fetchuj bez cache.
2. **Prežiť výnimku** (reset spojenia pri preklopení) aj predrebindový marker
   útočníka (`source: "attacker"`).
3. **Rozpoznať**, že už hovoríš s internou službou (`source: "internal-service"`),
   prečítať odpoveď a **exfiltrovať** celý objekt na collector reálnym `fetch`
   POST-om (JSON).
4. **Pri `403`** (zapnutá obrana) to zahlásiť a skončiť.

Používaš bežný `fetch`, `JSON` a `setTimeout`, presne ako v reálnom útoku.

## Priebeh

1. Otvor DevTools konzolu v prehliadači obete (`F12`). Exploit do nej loguje
   každý pokus: najprv `source = attacker` (DNS mieri na útočníka), po pár
   sekundách sa udeje **rebind** a objaví sa interná odpoveď.
2. Uprav `exploit.js`, ulož a **znova načítaj** stránku obete (`F5`).
3. Keď máš exploit hotový, po rebinde sa korisť vrátane poľa `flag` objaví na
   **collectore** (<http://localhost:9009>).

> Ak sa rebind nestihne (20 pokusov po 1,5 s), len znova načítaj stránku. DNS sa
> po každom cykle sám resetuje.

---

## Staň sa obrancom

Teraz si vymeň rolu. Interná služba vie overovať hlavičku `Host`: ak príde
požiadavka s cudzím názvom (útočníkova doména `rebind.lab`), odmietne ju s
**403**. Zapni obranu na internej službe:

```bash
curl -X POST http://localhost:13001/lab/defense \
  -H "Content-Type: application/json" -d "{\"enabled\":true}"
```

Znova spusti útok (reload stránky obete). Tentoraz interná služba vráti **403**,
exploit skončí a collector ostane prázdny. V logu internej služby uvidíš:

```
[HostGuard] BLOCKED request with untrusted Host="rebind.lab:8080" — possible DNS rebinding
```

Obranu vypneš rovnakým príkazom s `{"enabled":false}`.

---

## Čo si z toho odniesť

- Pôvod (origin) je **názov hostiteľa**, nie IP. SOP porovnáva názov; útočník ho
  nechá rovnaký a vymení IP za ním.
- Preto je po rebinde požiadavka **same-origin** a SOP ťa nechá čítať interné
  dáta. CORS tu nepomôže (nič nie je cross-origin).
- Spoľahlivá obrana je **validácia hlavičky `Host`** — útočník do nej nikdy
  nevloží tvoj názov.

> ℹ️ Všetko sú fiktívne, laboratórne dáta v izolovanej sieti. Nikdy nič z tohto
> nemieri na cudzie systémy. Jediná zraniteľnosť v labe je DNS rebinding.
