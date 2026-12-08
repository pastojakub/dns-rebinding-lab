// Sample editorial content for the lure blog. Realistic Slovak articles, not
// lorem ipsum. One source of truth for both the home feed and the reading view.

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'quote'; text: string; cite?: string }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'figure'; caption: string };

export interface Post {
  slug: string;
  category: string;
  title: string;
  dek: string;
  author: string;
  date: string; // ISO
  dateLabel: string;
  readingMin: number;
  body: Block[];
}

export const CATEGORIES = ['Čítanie', 'Pozornosť', 'Nástroje', 'Zápisky'];

export const POSTS: Post[] = [
  {
    slug: 'nudny-archiv',
    category: 'Nástroje',
    title: 'Načo je dobrý nudný archív',
    dek: 'Nič nestarne lepšie ako obyčajný text v priečinku, ktorý sa dá otvoriť aj o desať rokov. O pôvabe formátov, ktoré nikoho neohúria.',
    author: 'Mária Lehotská',
    date: '2025-11-18',
    dateLabel: '18. november 2025',
    readingMin: 6,
    body: [
      {
        kind: 'p',
        text: 'Každý rok si sľúbim, že si konečne upracem poznámky. A každý rok zistím, že problém nie je v neporiadku, ale v tom, v čom ich držím. Aplikácie prichádzajú a odchádzajú, exporty sa kazia, formáty zastarávajú. Ostáva jediné, čo prežilo všetky moje presuny medzi nástrojmi: priečinok s textovými súbormi.',
      },
      {
        kind: 'p',
        text: 'Nudný archív je taký, ktorý sa nesnaží byť chytrý. Žiadna databáza, žiadny cloud, ktorý o rok zmení podmienky. Len súbory s čitateľnými názvami a dátumom na začiatku. Keď ich treba prehľadať, stačí obyčajné vyhľadávanie v texte.',
      },
      {
        kind: 'quote',
        text: 'Trvanlivosť nie je vlastnosť nástroja. Je to vlastnosť formátu, ktorý po ňom ostane.',
      },
      {
        kind: 'h2',
        text: 'Jedno pravidlo: čitateľné bez aplikácie',
      },
      {
        kind: 'p',
        text: 'Keď si ukladám zápisok, pýtam sa jedinú otázku: prečítam ho, aj keď program, v ktorom vznikol, zajtra zmizne? Ak odpoveď znie áno, je to dobrý zápisok. Ak nie, raz oň prídem — len ešte neviem kedy.',
      },
      {
        kind: 'code',
        lang: 'bash',
        code: '# celý môj „systém" na poznámky\nmkdir -p ~/zapisky\n$EDITOR ~/zapisky/2025-11-18-nudny-archiv.md\ngrep -ril "pozornosť" ~/zapisky',
      },
      {
        kind: 'p',
        text: 'Vyzerá to primitívne a presne to je zámer. Čím menej sa archív spolieha na konkrétny program, tým dlhšie vydrží. Nudný archív nie je krok späť. Je to stávka na to, že o desať rokov budem chcieť svoje poznámky čítať a nie migrovať.',
      },
    ],
  },
  {
    slug: 'pomalost-ako-vlastnost',
    category: 'Pozornosť',
    title: 'Pomalosť ako vlastnosť, nie chyba',
    dek: 'Niektoré nástroje sú lepšie práve preto, že vás na chvíľu zdržia. Pauza je miesto, kde býva druhá myšlienka.',
    author: 'Ondrej Varga',
    date: '2025-11-11',
    dateLabel: '11. november 2025',
    readingMin: 5,
    body: [
      {
        kind: 'p',
        text: 'Väčšinu nástrojov hodnotíme podľa toho, ako rýchlo nás dostanú k výsledku. No občas je oneskorenie to najcennejšie, čo nám nástroj ponúka. Chvíľa, počas ktorej sa ešte dá rozmyslieť.',
      },
      {
        kind: 'p',
        text: 'Písací stroj neumožňuje nekonečné prepisovanie, a tak vety vznikajú opatrnejšie. Fotoaparát na film núti počkať, kým sa vôbec oplatí stlačiť spúšť. To nie sú obmedzenia, ktoré treba prekonať. Sú to pozvánky spomaliť.',
      },
      {
        kind: 'quote',
        text: 'Rýchlosť rieši, ako sa niečo spraví. Pauza rozhoduje, či to vôbec treba spraviť.',
        cite: 'z poznámok k prednáške',
      },
      {
        kind: 'p',
        text: 'Nehovorím, že všetko má byť pomalé. Len že si čoraz častejšie vyberám nástroj, ktorý mi dá sekundu navyše. Za tú sekundu sa totiž mením z toho, kto reaguje, na toho, kto sa rozhoduje.',
      },
    ],
  },
  {
    slug: 'mapa-rozhodnuti',
    category: 'Čítanie',
    title: 'Mapa je súbor rozhodnutí, čo vynechať',
    dek: 'Keď čítame mapu ako výber, ľahšie odpustíme, v čom sa mýli — a ťažšie veríme tej, ktorá tvrdí, že nevynecháva nič.',
    author: 'Mária Lehotská',
    date: '2025-11-04',
    dateLabel: '4. november 2025',
    readingMin: 7,
    body: [
      {
        kind: 'p',
        text: 'Každá mapa klame a musí klamať. Keby zobrazila úplne všetko, bola by rovnako veľká ako krajina a rovnako nepoužiteľná. Užitočnou ju robí práve to, čo z nej tvorca vynechal.',
      },
      {
        kind: 'figure',
        caption: 'Rez starým lodným atlasom: čo nie je na mape, bolo pre moreplavca rovnako dôležité ako to, čo tam je.',
      },
      {
        kind: 'p',
        text: 'Preto čítam mapy ako sled rozhodnutí. Čo sa autor rozhodol zdôrazniť? Čo stíšil? Aká otázka ho viedla? Dobrá mapa svoj výber priznáva. Horšia predstiera, že je neutrálnym oknom do sveta.',
      },
      {
        kind: 'quote',
        text: 'Neverte mape, ktorá tvrdí, že nič nevynecháva. Len vám zatajila, čo zamlčala.',
      },
      {
        kind: 'p',
        text: 'To isté platí o textoch, grafoch aj správach. Nie sú to okná, sú to výbery. A keď sa pýtame, čo v nich chýba, čítame ich pozornejšie než ich autori počítali.',
      },
    ],
  },
  {
    slug: 'okraje-knih',
    category: 'Zápisky',
    title: 'Okraje kníh, kam sa vraciame',
    dek: 'Poznámky na okraji nie sú ničením knihy. Sú stopou rozhovoru, ktorý sme s ňou kedysi viedli.',
    author: 'Ondrej Varga',
    date: '2025-10-28',
    dateLabel: '28. október 2025',
    readingMin: 4,
    body: [
      {
        kind: 'p',
        text: 'Dlho som sa bál čokoľvek si do knihy napísať. Pripadalo mi to ako znesvätenie. Potom som si kúpil používanú knihu plnú cudzích poznámok a zistil, že čítam dva texty naraz: ten tlačený a ten ceruzkový.',
      },
      {
        kind: 'p',
        text: 'Okraj je najkratšia vzdialenosť medzi čitateľom a vetou. Otáznik, podčiarknutie, jediné slovo — to všetko je stopa pozornosti, ktorá sa inak stratí. Keď sa po rokoch k textu vrátim, moje staré poznámky mi ukážu, kým som vtedy bol.',
      },
      {
        kind: 'quote',
        text: 'Kniha bez poznámok je prečítaná. Kniha s poznámkami je obývaná.',
      },
      {
        kind: 'p',
        text: 'Odvtedy píšem do kníh bez výčitiek. Nie preto, aby som ich vylepšil, ale aby som si nechal odkaz pre seba budúceho — toho, kto si už nebude pamätať, čo ho tu kedysi zastavilo.',
      },
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}
