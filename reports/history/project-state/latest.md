# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-01T12:24:29.407370+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 46645783093
- Šaltinio commit: ddb1b23b24b991fd24dce5c5ec7d206028450371

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: GA4, temų radaras ir svetainės stebėjimas (warning). Suplanuotas ciklas nuo 2026-12-01 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-11-30T18:59:29Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia.

## Patvirtinti procesai

- Lighthouse auditas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 9 min.

## Problemos

- **GA4, temų radaras ir svetainės stebėjimas** (warning): Suplanuotas ciklas nuo 2026-12-01 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-11-30T18:59:29Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia. – https://github.com/Pershore/PetTraffic-AI/actions/runs/46620184347
- **Centrinės API sinchronizavimas** (failure): Paskutinis paleidimas nepavyko. – https://github.com/Pershore/PetTraffic-AI/actions/runs/46620768508
- **AI agentai + control-core atmintis** (stale): Po 13:20 Lietuvos laiku nėra šiandienos AI agentų ciklo; paskutinis įrašas: 2026-11-30. – https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Laukiančios patikros

- Nėra.

## AI agentų ir atminties patikra

- Būsena: **stale** – Po 13:20 Lietuvos laiku nėra šiandienos AI agentų ciklo; paskutinis įrašas: 2026-11-30.
- Patikros šaltinis: https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Rekomendacijos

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


## 2026-12-01 14:28 LT – papildoma D1 read-only patikra

- **PATIKRINTA:** post-cycle Control Center report #46645783093 (workflow_dispatch, 2026-12-01T12:24:17Z–12:24:49Z) sėkmingas; artefaktas #15488365213. Worker API ir D1 sveiki, svetainės heartbeat sėkmingas prieš maždaug 9 min. /health sėkmė patvirtina D1 ryšį; Worker /health kodas prieš HTTP 200 atlieka SELECT į control_core_runs ir control_core_memory, todėl control-core lentelių schema pasiekiama. Ataskaita rankinė, ne Daily-suite schedule įrodymas.
- **PATIKRINTA:** read-only D1 diagnostika #46646402790, artefaktas #15488065896; visi 7 SELECT, rows_written=0. 2026-12-01 agent run present=false, status=missing, ai_calls=0, started_at=null, completed_at=null, error_code=null; visi 4 specialistai ir šios dienos Control Core įrašas missing. Šiandien D1 yra 0 analytics ir 0 topic snapshot; 1 control-center + 1 recommendation snapshot iš rytinio run #46609341149. Naujas rankinis report #46645783093 į D1 neįrašytas.
- **PATIKRINTA:** memory vis dar present, atnaujinta 2026-11-30T19:15:37.477Z, last_run_date=2026-11-30, last_status=needs_evidence; paskutinio completed run #46506241607 duomenys: 5 AI calls, error_code=null, report_json_status=valid_object, 4 specialistai, 0 degraded / invalid event payload; content-review needs_evidence su other spraga. To run Control Core turėjo 4 evidence gaps ir 1 recommendation. Šiandienos control_core/recommendation_count yra 0, nes šiandienos run nėra.
- **LAUKIA / NEPATVIRTINTA:** šiandienos 13:20 AI ciklas neatliktas; Control Center jį žymi stale, o šiame audite statusas žymimas LAUKIA iki tikro scheduled run. recovery_confirmed=false; Issue #145 lieka open.
- **NEVEIKIA:** Daily-suite owner-bridge child D1 sync #46620331582 ir pakartotinis #46620768508 abu sustojo Validate source run and owner-bridge provenance žingsnyje; artifact download, OIDC publish ir D1 write/readback neįvyko. PR #323 lieka DRAFT ir pasenęs (10 commit ahead / 11 behind main, mergeable=false); jo nekeisti ir nejungti be savininko review.
- **JSON patikimumas:** paskutinė patvirtinta model_content-review_model_output_invalid_json klaida – 2026-11-14. PR #183 su JSON dydžio prompt guard sujungtas 2026-11-14, Worker deploy #45645051740 sėkmingas 2026-11-25; naujausias completed 2026-11-30 run turi valid_object, todėl pasikartojimo įrodymų nėra. Parseris vis dar neturi bounded repair/partial-field salvage ir invalidResult grąžina tuščius findings/recommendations; šį pakeitimą atidėti iki naujo pasikartojimo arba atskiro testuoto PR.
- **Saugumas:** Worker/D1 duomenys ir schema nekeisti; diagnostika tik SELECT; jokio AI ciklo paleidimo, /v1/tasks, produkcijos, DNS, secrets, permissions, ARO Vet ar viešo turinio pakeitimo.
