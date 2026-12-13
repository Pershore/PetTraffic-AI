# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-13T10:44:15.247812+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 49099827664
- Šaltinio commit: b63979b0f9d1c124202f08985d0f32aba230ca52

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: GA4, temų radaras ir svetainės stebėjimas (warning). Suplanuotas ciklas nuo 2026-12-13 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-12T21:59:02Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia.

## Patvirtinti procesai

- Centrinės API sinchronizavimas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 14 min.

## Problemos

- **GA4, temų radaras ir svetainės stebėjimas** (warning): Suplanuotas ciklas nuo 2026-12-13 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-12T21:59:02Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia. – https://github.com/Pershore/PetTraffic-AI/actions/runs/49099736547

## Laukiančios patikros

- Lighthouse auditas: Workflow atnaujintas 2026-12-08 10:03 UTC po paskutinio suplanuoto laiko; laukiama kito ciklo.
- AI agentai + control-core atmintis: Paskutinis AI agentų ciklas dar neįvyko 13:20 Lietuvos laiku lange; laukiama šiandienos suplanuoto ciklo.

## AI agentų ir atminties patikra

- Būsena: **waiting** – Paskutinis AI agentų ciklas dar neįvyko 13:20 Lietuvos laiku lange; laukiama šiandienos suplanuoto ciklo.
- Patikros šaltinis: https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Rekomendacijos

- **[high] Patikrinti GA4 duomenų prieigą** – Patikrinti GA4 paslaugos paskyros skaitymo prieigą ir API atsakymą.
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


## 2026-12-13 14:10 LT – tęstinės patikros papildymas

- **PATIKRINTA:** Daily-suite fallback #49099736547 success, 37 s; analytics/topic-radar/live-check jobs success. Control Center #49099827664 success, 35 s; snapshot sync #49099889144 14 s; Daily-suite sync #49099796657 16 s. Site-check schedule #49025573614 19 s; Google connectivity schedule #49037135220 15 s.
- **NEPATVIRTINTA:** 2026-12-13 Daily-suite event=schedule nėra; paskutinis tikras schedule #49031533586 2026-12-12T21:59:02Z (7 s, schedule gate). Cron YAML main: 10 6,8,10,11 UTC; fallback nepakeičia schedule įrodymo.
- **LAUKIA:** šiandienos 13:20 LT post-cycle CC reportas. Issue #145 pridėtas tikslus `/pettraffic-run-control-center` komentaras ID 7671939912; bridge #49107865790 success; CC #49107879461 pradėtas ir buvo queued. Todėl šiandienos Worker run_date/started_at/status/5 AI calls/error_code/memory, Control Core ir evidence spragos dar nepatvirtintos.
- **JSON:** 12-12 diagnostikoje valid_object, degraded specialists 0, invalid event payloads 0; šiandienos `content-review_model_output_invalid_json` būsena LAUKIA diagnostikos artefakto.
- **Klaida / rizika:** senesnis sync #49031548349 failure provenance patikroje, tačiau vėlesnis #49031587877 success; pasikartojantis gedimas neįrodytas. Greičio pagerėjimo neskaičiuoti, nes event/job apimtys skiriasi.
- **Kitas veiksmas:** perskaityti #49107879461 artefaktą; jei jame nėra griežtų orchestration/memory laukų, naudoti tik read-only agent diagnostics bridge. Issue #145 palikti open.


## 2026-12-13 14:12 LT – post-cycle Control Center papildymas

- **Control Center PATIKRINTA:** #49107879461 success, 36 s; artefaktas #16673393548 sugeneruotas 14:11 LT, po 13:20. Worker API/D1 success, heartbeat site success prieš 11 min. Control Core warning, 3 evidence gaps, 1 recommendation, recovery_confirmed=false; GA4 no_data, GSC 0 parodymų/paspaudimų, sitemap pending, RSS tuščių užklausų 3/7.
- **Worker AI LAUKIA griežto patvirtinimo:** CC artefaktas nepateikia run_date, started_at, status, ai_calls, error_code ir memory_status laukų; agreguotas „baigta“ nepakanka. D1 schema atskirai nepateikta.
- **Diagnostika inicijuota:** #145 komentaras `/pettraffic-run-agent-diagnostics`, ID 7671956129; laukiama read-only diagnostikos. JSON klaidos šiandieninė būsena dar nepatvirtinta.
- **Site-check:** #49107926722 push success, 18 s; tai nėra schedule įrodymas.
