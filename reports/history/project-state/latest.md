# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-07T12:42:00Z (14:42 LT)
- Būsena: **REIKIA DĖMESIO**
- Naujausias Control Center reportas: #47822724270
- Šio reporto artefaktas: #16059938292
- Šaltinio commit: a438408180c544fa54f081a5eea52d8e5ca95e50

## Paskutinis patikrintas etapas

2026-12-07 14:42 LT patikrintas Daily-suite cron, savininko bridge fallback, Control Center, Worker /health, AI ciklas, D1 schema/memory, PR ir JSON parserio testų aprėptis.

## Patvirtinti procesai

- Daily-suite fallback #47797899519: workflow_dispatch, success, 39 s; analytics, topic-radar ir live-check job'ai success. Tai nėra schedule įrodymas.
- Control Center #47822724270: workflow_dispatch, success, 28 s; report artefaktas #16059938292.
- Bridge #47822695341: issue_comment, success, 14 s.
- Ankstesnis Control Center D1 sync #47798194171: success, 18 s. Po naujausio #47822724270 reporto D1 sync nepatvirtintas.
- Worker /health: ok=true; D1 database connected; control_core_schema connected; heartbeat 2026-12-07T12:30:13Z site HTTP 200.
- Worker AI: run_date=2026-12-07; started_at=2026-12-07T11:20:25.572Z (13:20:25 LT); completed; ai_calls=5; error_code=null.
- D1 memory: present; memory_updated_at=2026-12-07T11:21:06.683Z.
- PR #348 documentation CI: site-check ir Termux bridge checks success; PR DRAFT, nesujungtas.

## Likusios problemos

- Daily-suite workflow ID 418322987 active, tačiau 2026-12-07 nėra tikro event=schedule run. Fallback sėkmingas, bet cron neatstoja.
- Lighthouse paskutinis tikras schedule #46505542604 (2026-11-30); 2026-12-07 suplanuotas run nepatvirtintas.
- Control Core needs_evidence, 4 spragos, 1 rekomendacija; recovery_confirmed=false.
- Specialistai: analytics ir content-review needs_evidence; topics ir technical-seo reviewed.
- content-review JSON parserio apsaugos ir testai yra main, tačiau gyvas /health neatskleidžia raw invalid_json kategorijos. Ar konkreti content-review_model_output_invalid_json klaida kartojasi – nepatvirtinta.
- GA4 no_data; GSC ankstesni duomenys rodė nulinius parodymus/paspaudimus, sitemap processing / URL inspection dar reikalauja stebėjimo.
- Naujausio Control Center reporto D1 sync po #47822724270 nepatvirtintas.

## Greičio matavimai

- Daily-suite fallback 2026-12-07: 39 s.
- Ankstesnis Daily-suite schedule 2026-12-06: 42 s; event tipai skirtingi, greičio pagerėjimas neįrodomas.
- Control Center 2026-12-07 #47798094087: 26 s; #47822724270: 28 s.
- D1 sync #47798194171: 18 s.
- Bridge #47822695341: 14 s.
- Nėra patikimų palyginamų step-level matavimų; optimizacijos PR šiam ciklui nerengtas.

## PR ir įspėjimai

- PR #348 DRAFT/open; dokumentacijos auditas, CI success.
- PR #346 DRAFT/open, workflow pakeitimai; base SHA pasenęs, review/atnaujinimas reikalingas.
- PR #312 DRAFT/open, topic-radar bounded concurrency; senas, nepatvirtintas dabartiniam main.
- Issue #145 open; neuždaryti, kol cron, Control Center/D1, AI/memory ir recovery_confirmed=true visi įrodyti.

## Kitas veiksmas

Kito ciklo metu tikrinti Daily-suite tikrą schedule, Lighthouse schedule ir po AI ciklo diagnostikos artefakte atskleisti content-review parse klaidų kategorijas. Nenaudoti antro AI paleidimo tą pačią Vilniaus dieną.

## Nekeičiamos saugumo ribos

- ARO Vet svetainės, kodo ir infrastruktūros nekeisti be atskiro leidimo.
- Svetainės turinio automatiškai nepublikuoti; būtinas vartotojo patvirtinimas.
- Jokių mokamų API ar paslaugų be atskiro biudžeto patvirtinimo.
- Nekeisti DNS, Cloudflare teisių ar produkcinės infrastruktūros be atskiro patvirtinimo.
- AI rekomendacijos yra patariamosios; modelio išvestys nesuteikia vykdymo teisių.

> Tik agreguotos procesų būsenos ir rekomendacijų santrauka; be lankytojų lygmens duomenų, žalių paieškos užklausų ar paslapčių.
