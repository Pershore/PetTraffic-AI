# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-24T12:11:44.990789+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 51582313786
- Šaltinio commit: fece1bf9c98dcd1213f352860699459c24d3079d

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: GA4, temų radaras ir svetainės stebėjimas (warning). Suplanuotas ciklas nuo 2026-12-24 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-23T13:36:26Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia.

## Patvirtinti procesai

- Centrinės API sinchronizavimas: Paskutinis paleidimas sėkmingas.
- Lighthouse auditas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 11 min.

## Problemos

- **GA4, temų radaras ir svetainės stebėjimas** (warning): Suplanuotas ciklas nuo 2026-12-24 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-23T13:36:26Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia. – https://github.com/Pershore/PetTraffic-AI/actions/runs/51345544604
- **AI agentai + control-core atmintis** (stale): Po 13:20 Lietuvos laiku nėra šiandienos AI agentų ciklo; paskutinis įrašas: 2026-12-23. – https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Laukiančios patikros

- Nėra.

## AI agentų ir atminties patikra

- Būsena: **stale** – Po 13:20 Lietuvos laiku nėra šiandienos AI agentų ciklo; paskutinis įrašas: 2026-12-23.
- Patikros šaltinis: https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Rekomendacijos

- **[medium] Patikrinti GA4 įvykių rinkimą** – Patikrinti, ar po analitikos sutikimo siunčiami GA4 įvykiai ir ar matavimo ID susietas su property; tuščio atsakymo nelaikyti nuliu ar prieigos klaida.
- **[medium] Patikrinti Google paieškos matomumą** – Patikrinti URL indeksavimo būseną, sitemap apdorojimą ir ar svarbiausi puslapiai prieinami Googlebot.
- **[info] Stebėti Google sitemap apdorojimą** – Pakartotinai patikrinti kitame cikle; sitemap pakartotinai neteikti, jei jis jau pateiktas.
- **[low] Stebėti tuščias temų RSS užklausas** – Patikrinti, ar tai laikinas Google News RSS rezultatų nebuvimas; nekurti temų paklausos išvadų iš šių skaičių.
- **[high] Pašalinti automatizacijų būklės problemas** – Atidaryti centrinio valdymo GitHub įspėjimą ir taisyti konkretaus proceso klaidą.

## Nekeičiamos saugumo ribos

- ARO Vet svetainės, kodo ir infrastruktūros nekeisti be atskiro leidimo.
- Svetainės turinio automatiškai nepublikuoti; būtinas vartotojo patvirtinimas.
- Jokių mokamų API ar paslaugų be atskiro biudžeto patvirtinimo.
- Nekeisti DNS, Cloudflare teisių ar produkcinės infrastruktūros be atskiro patvirtinimo.
- AI rekomendacijos yra patariamosios; modelio išvestys nesuteikia vykdymo teisių.

> Tik agreguotos procesų būsenos ir rekomendacijų santrauka; be lankytojų lygmens duomenų, žalių paieškos užklausų ar paslapčių.


## 2026-12-24 14:10 LT – tęstinės patikros papildymas

- Daily-suite workflow aktyvus, bet 2026-12-24 nėra `event=schedule` vykdymo; cron 06:10/08:10/10:10/11:10 UTC. Paskutinis schedule #51345544604 2026-12-23 truko 52 s; 2026-12-22 schedule #51074471491 truko 50 s.
- Site-check paskutinis schedule #51334179769 success, 21 s (2026-12-23); šiandienos schedule nerastas. Lighthouse paskutinis schedule #50852166813 success, 206 s (2026-12-21).
- 2026-12-23 daily suite #51345544604 success (52 s), sync #51345732540 success (22 s), Worker diagnostics #51345812049 success (20 s), Control Center #51345883425 success (30 s).
- Šiandien po 13:20 LT Control Center ataskaitos nebuvo; per issue #145 pridėtas tikslus `/pettraffic-run-control-center` komentaras #8032437485. Bridge #51582231956 success; Control Center #51582313786 workflow_dispatch success (32 s), artefaktas #17766810825.
- Dabartinis Control Center: Worker API + D1 agreguota būsena success, heartbeat buvo prieš 11 min.; Daily-suite grafikas šiandien neįvyko; AI būsena stale, paskutinis ciklas 2026-12-23. Todėl šiandienos AI kriterijai LAUKIA.
- Paskutinis Worker diagnostikos artefaktas #17668880698 (2026-12-23): started_at 13:20:24 LT; completed; 5 AI calls; error_code null; JSON valid_object; D1 schema 4/4; Control Core needs_evidence / 3 gaps / 1 recommendation; memory present. Content-review reviewed, 0 gaps, invalid event payloads 0. Tai vakarykštis, ne šiandienos įrodymas.
- Control Center #51337318336 turėjo vieną patvirtintą archive failure: concurrent push ref-lock rejection, tada rebase konfliktas `reports/history/project-state/latest.md`. Vėlesni archyvai #51345883425 ir #51582313786 success. Spręsti bendrą history-writer konkurenciją testais; šį ciklą kodas nekeistas.
- Atviri PR: 23; #369/#368 DRAFT, #367/#366 OPEN. Jokio merge / kodo / production pakeitimo.
- Issue #145 lieka OPEN; `recovery_confirmed=false`. Kitas veiksmas: Daily-suite schedule ir post-schedule sync → diagnostics → Control Center grandinės patvirtinimas; tik tada tikrinti AI/D1 recovery.
