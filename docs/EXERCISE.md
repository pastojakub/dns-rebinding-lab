# Cvičenie: DNS Rebinding (pre študenta)

Toto je praktická úloha k prednáške o DNS rebindingu. Sám napíšeš exploit, ulove
**FLAG** z internej služby a nakoniec si vymeníš rolu za obrancu a útok zastavíš.

> ⏱️ **Koľko to trvá:** pochopiť mechanizmus a doplniť exploit zaberie zhruba
> **15–30 minút**. Nie je to „klikni a hotovo" — treba porozumieť, prečo to
> funguje. Keď sa zasekneš, na stránke je tlačidlo **„Zobraz riešenie"**.

---

## Ako to funguje v rámci predmetu

- **Na hodine** učiteľ útok **odprezentuje** (ukáže hotové riešenie a priebeh).
  Celé riešiť naživo v triede sa nedá stihnúť — preto je to demonštrácia.
- **Samostatne / doma** si lab spustíš **na vlastnom stroji** a prejdeš si všetky
  4 úlohy sám. Toto je tá časť, kde si to reálne vyskúšaš.

---

## Čo potrebuješ

- **Docker Desktop** (Windows / macOS / Linux). Nič iné — všetko beží v kontajneroch.
- **git** (na stiahnutie repozitára).

## Spustenie

```bash
git clone <URL repozitára od učiteľa>
cd dns-rebinding-lab
docker compose up --build        # počkaj, kým beží všetkých 5 kontajnerov
```

Potom otvor vo svojom prehliadači:

- **Obeťin prehliadač (cvičenie)** → <http://localhost:13002>
  Reálny Firefox v kontajneri (noVNC). Otvorí `http://rebind.lab:8080`.
  Ak vidíš starú stránku, znova načítaj `http://rebind.lab:8080` (F5).
- **Collector útočníka** (kam pristane korisť) → <http://localhost:9009>

---

## Úlohy (4)

### 1 · Napíš a spusti exploit
V editore je šablóna s miestami `// TODO`. Doplň:
- **same-origin** request na internú cestu `/internal/secret`,
- podmienku, ktorá rozpozná, že už hovoríš s internou službou
  (porovnaj pole `data.source`),
- zachytenie koristi.

Klikni **▶ Spusti exploit**. V konzole uvidíš pokusy: najprv `source=attacker`
(DNS ešte mieri na útočníka), po pár sekundách sa udeje **rebind** a objaví sa
interná odpoveď.

K dispozícii máš funkcie: `arm()`, `sleep(ms)`, `log(msg)`, `fetch(url)`,
`exfiltrate(obj)`, `submitFlag(str)`.

### 2 · Ulove a over FLAG
Z internej odpovede vytiahni `data.flag` a odovzdaj ho cez
`submitFlag(data.flag)` (alebo ho vlož do políčka a klikni **Over**). Flag sa
overuje na serveri — nedá sa uhádnuť, musíš ho naozaj prečítať po rebinde.

### 3 · Exfiltruj korisť
Pošli ukradnuté dáta na collector útočníka cez `exfiltrate(data)` a skontroluj
dashboard na <http://localhost:9009>.

### 4 · Staň sa obrancom
V sekcii **„Staň sa obrancom"** zapni validáciu hlavičky `Host` (jeden klik, bez
reštartu) a spusti svoj exploit **znova**. Tentoraz interná služba vráti **403**
— rebind sa síce udeje, ale server odmietne útočníkovu doménu v hlavičke `Host`.
Úloha sa zafarbí nazeleno a collector ostane prázdny.

---

## Čo si z toho odniesť

- Pôvod (origin) je **názov hostiteľa**, nie IP. SOP porovnáva názov; útočník ho
  nechá rovnaký a vymení IP za ním.
- Preto po rebinde je požiadavka **same-origin** a SOP ťa nechá čítať interné
  dáta. CORS tu nepomôže (nič nie je cross-origin).
- Spoľahlivá obrana je **validácia hlavičky `Host`** — útočník do nej nikdy
  nevloží tvoj názov.

> ℹ️ Všetko sú fiktívne, laboratórne dáta v izolovanej sieti. Nikdy nič z tohto
> nemieri na cudzie systémy.
