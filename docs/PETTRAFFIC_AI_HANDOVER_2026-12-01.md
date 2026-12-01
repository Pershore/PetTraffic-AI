# Pet traffic – perdavimas 2026-12-01 (tęstinė patikra)

## Pirmas neužbaigtas veiksmas – PR #323

**Owner-bridge / D1 child-sync ciklinės priklausomybės pataisa.**

- PR: https://github.com/Pershore/PetTraffic-AI/pull/323
- Galutinis testuotas head: `b400cf64ccce3b4249541f6bde8c90a5b555e72f`; tuo metu base `main` buvo `d3019eae87c13881c650c34eb027d91dc30128ca`.
- Diff: tik 4 failai (2 workflow + 2 regresijos testai); 0 commitų behind; PR DRAFT/open, mergeable=true.
- CI: Worker sync 27/27 + owner-bridge/snapshot-sync regresijos 13/13; site-check success; Cloudflare Pages PR preview success. Tai nėra production deploy.
- Pataisa leidžia child sync validuoti tikslų savininko bridge, kai jis dar `in_progress` (laukiantis child sync) arba jau `completed/success`; išsaugoti workflow ID, owner, issue #145, tikslus komentaras, main ref, laiko seka ir Vilniaus dienos vartai.
- PR nesujungtas. Ankstesnis leidimas apėmė atnaujinimą ir testus, ne merge. Reikia atskiro konkretaus leidimo.

## Schedule vėlavimų auditas

- Daily-suite workflow #418322987 aktyvus, failas yra default `main`; cron: `10 6,8,10,11 * * *` UTC.
- 2026-11-15–30 užfiksuota 15 tikrų `event=schedule` run'ų; 2026-12-01 tokio run nėra.
- Kiekvieno istorinio run `created_at` sutampa su `run_started_at`: ilgos runner eilės požymių nėra. Palyginus su paskutiniu dienos cron slotu 11:10 UTC, run sukūrimo vėlavimas buvo 2 val. 41 min. – 7 val. 49 min.; mediana apie 4 val. 24 min.
- Kitų workflow schedule taip pat atėjo pavėluotai: Lighthouse #46505542604 apie 6 val. 56 min. po paskutinio 13:27 UTC slot; Google API connectivity #46500834307 apie 13 val. po 06:57 UTC; weekly review #46609290910 apie 14 val. 11 min. po pirmadienio 18:30 UTC.
- GitHub oficiali dokumentacija nurodo, kad `schedule` įvykiai gali vėluoti arba būti praleisti esant Actions apkrovai: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- Išvada: duomenys labiau rodo schedule įvykių pristatymo vėlavimą GitHub pusėje, o ne runner eilę ar šio workflow YAML klaidą. Tiksli platformos/backend priežastis nepatvirtinta. Manual/push/PR paleidimai nėra schedule įrodymas.

## Worker AI / D1 tikroji blokavimo grandinė

- Worker cron: `20 10,11 * * *` UTC; tikslinis AI laikas – 13:20 Europe/Vilnius. Papildomas heartbeat: kas 15 min.; po 13:20 jis kartoja readiness patikrą.
- `worker/src/agents.mjs` `shouldRunAgentOrchestration` reikalauja visų keturių tos pačios Vilniaus dienos patikimų snapshot'ų: `analytics_snapshot`, `topic_snapshot`, `control_center_snapshot`, `recommendation_snapshot`. Taip pat tikrina šaltinių kilmę ir tarpusavio run ID sutapimą. Tai fail-closed apsauga nuo AI ciklo be įrodymų.
- D1 diagnostika #46646402790 (7 SELECT, 0 writes): 2026-12-01 nėra analytics/topic snapshot'ų; Control Center ir recommendation snapshot'ai yra.
- Owner-approved Daily-suite fallback #46620184347 (workflow_dispatch) surinko duomenis, 3/3 data jobs success, bet child sync #46620331582 ir pakartotinis #46620768508 sustojo provenance validacijoje. OIDC publish, D1 write ir readback neįvyko. Tai paaiškina, kodėl du reikalingi snapshot'ai D1 neatsirado.
- Worker `/health` 2026-12-01T14:15:13Z: DB ir Control Core schema connected; heartbeat site HTTP 200; paskutinis AI run 2026-11-30, completed, 5 calls, `error_code=null`, bet Control Core `needs_evidence` su 4 spragomis. 2026-12-01 AI run nėra.
- AI ciklas šiandien neįvyko dėl trūkstamų D1 įrodymų; tai nėra įrodymas, kad Workers AI modelio kvietimai šiandien nepavyko. Nenaudoti rankinio AI paleidimo ir neviršyti 1 ciklo / dieną.

## Tolimesnė tvarka

1. Gauti atskirą savininko leidimą sujungti patikrintą PR #323.
2. Po merge patikrinti CI ir production Worker /health; jokio teiginio apie veikimą vien pagal merge.
3. Jei šiandienos duomenų sync vis dar neatsistatė, tik su leidimu atlikti vieną owner-approved Daily-suite fallback (naujas bridge lifecycle), kad būtų sukurti tos pačios dienos analytics/topic snapshot'ai.
4. Patikrinti konkretaus source run OIDC, D1 write ir readback; turi sutapti run ID, event kind ir provenance.
5. Leisti Worker 15 min. heartbeat catch-up automatiškai įvykdyti vieną dienos AI ciklą, kai visi keturi snapshot'ai tinkami. Patikrinti 4 specialistus, 5 AI kvietimus, Control Core sprendimą/evidence gaps, memory_updated_at ir readback.
6. Issue #145 uždaryti tik po to, kai tas pats ciklas įrodo visą grandinę.

## Saugumo ir biudžeto ribos

- Jokio ARO Vet svetainės, kodo, DNS, paskyrų ar infrastruktūros keitimo.
- Nekeisti production Worker/D1, DNS, Cloudflare konfigūracijos, secrets, permissions, billing ar paskyrų be atskiro konkretaus leidimo.
- Jokio mokamo plano / paslaugos; papildomas biudžetas 0 €/mėn.
- Jokio savavališko shell / sugeneruoto kodo vykdymo, viešo turinio publikavimo ar nesaugaus viešo API.
- Dashboard ir Control lieka vieši READ-ONLY; `noindex` nėra autentifikacija.
- automation-history `latest.md/json` automatiškai generuojamus failus palikti nepakeistus.

## 2026-12-01 16:33 LT – PR #323 sujungtas, po-merge patikra

- **ATLIKTA:** savininkui aiškiai leidus, PR #323 sujungtas į `main` 2026-12-01T14:32:34Z. Merge commit: `b65b6ed0483cb82f0c32ff83f045759da8f71051`. PR uždarytas kaip merged.
- **PATIKRINTA:** tikslus merge SHA `b65b6ed...` turi sėkmingus pagrindinės šakos workflow: site-check #46668593287, central Control Center #46668593323 ir automatic work-log #46668593339.
- **PATIKRINTA:** Cloudflare Pages check ant merge SHA #142717399628 success, tačiau check pateikė hash preview URL `https://2f9b75bc.pettraffic-ai.pages.dev`. Production homepage ir `/control/` atsako; vien ši patikra neįrodo, kad konkretus merge SHA jau aptarnaujamas production URL. PR nepakeitė statinio svetainės turinio failų.
- **PATIKRINTA:** post-merge Control Center report #46668593323 success; automation-history latest.md sugeneruotas 2026-12-01T14:32:46Z. Jo rankiniu būdu nekeisti.
- **PATIKRINTA:** Worker `/health` HTTP 200, D1 ir Control Core schema connected; heartbeat 14:30:12Z / site HTTP 200.
- **NEPATVIRTINTA:** AI ciklas po merge neatsistatė: paskutinis `run_date=2026-11-30`, 5 AI calls, `error_code=null`, Control Core `needs_evidence`, 4 evidence gaps, memory_updated_at 2026-11-30. 2026-12-01 AI ciklo nėra. Issue #145 paliktas open.
- **NEATLIKTA tyčia:** po merge nepaleistas owner-bridge fallback, nes jis sukelia D1 produkcinius įrašymus. Leidimas sujungti PR nėra atskiras leidimas D1 write / workflow_dispatch / issue_comment veiksmui. D1 readback iš naujo nepatikrintas, nes nebuvo naujo write.
- **Kitas veiksmas:** gauti konkretų savininko leidimą vienam owner-only Daily-suite fallback per Issue #145, kuris vykdys fiksuotą Daily-suite → child sync → Control Center → Control Center sync grandinę. Po to tikrinti to paties source run provenance, OIDC, D1 write ir readback. Worker 15 min. heartbeat turi automatiškai catch-up atlikti vienintelį tos dienos AI ciklą, kai visi keturi tos pačios Vilniaus dienos snapshot'ai patikimi. Tikrinti 4 specialistus, 5 AI calls, Control Core, evidence gaps ir memory readback. Jei dienos run_date jau yra – nekartoti. Issue #145 neuždaryti, kol visa grandinė neįrodyta.

## 2026-12-01 16:35 LT – automatinis post-merge D1 readback patikslinimas

- Po PR merge Control Center push run #46668593323 (event=push, workflow ID 416336983, source run ID 46668593323) automatiškai sukėlė sync run #46668714655 (event=workflow_run, sync workflow ID 416372705).
- **PATIKRINTA:** sync parsisiuntė pettraffic-control-center artifact #15499815514, paruošė 2 privacy-filtered events, GitHub OIDC autentifikacija pavyko, abi D1 snapshot rašymo operacijos patvirtintos „OK: D1 snapshot write/read verified.“. Tai patvirtina tik Control Center ir recommendation snapshot'us iš to paties Control Center push run, ne analytics/topic snapshot'us.
- Po sync automatiškai paleista read-only diagnostika #46668771174 (event=workflow_run); 7 SELECT, rows_written=0; artifact #15499302328.
- **PATIKRINTA pagal diagnostikos artifact #15499302328, 2026-12-01T14:33:42Z:**
  - control_center_snapshot: 2 įrašai, latest run ID 46668593323;
  - recommendation_snapshot: 2 įrašai, latest run ID 46668593323;
  - analytics_snapshot: 0;
  - topic_snapshot: 0;
  - AI run missing, 0 AI calls, visi 4 specialistai missing, Control Core missing šiai dienai;
  - memory present, paskutinį kartą atnaujinta 2026-11-30T19:15:37.477Z.
- Tai yra realus, automatinis D1 write/readback įrodymas tik dviem duomenų rūšims. Owner-bridge fallback dar nepaleistas; Daily-suite analytics/topic recovery nepatvirtinta. AI ciklas saugiai liko uždarytas dėl dviejų trūkstamų privalomų snapshot'ų.
- Kitas žingsnis: sulaukti tikro 2026-12-01 Daily-suite event=schedule, jei GitHub jį pristatys pavėluotai. Jei schedule neatsiras, reikės atskiro konkretaus leidimo vienam owner-only fallback per Issue #145, nes jis sukelia papildomus D1 produkcinius įrašymus. Po fallback tikrinti to paties source run provenance ir visų 4 snapshot'ų readback; neviršyti 1 AI ciklo / dieną.


## 2026-12-01 16:43 LT – PR #323 recovery, D1 readback ir AI įrodymų patikra

- **PR #323 – ATLIKTA / PATIKRINTA:** sujungtas į `main`; merge commit `b65b6ed0483cb82f0c32ff83f045759da8f71051`. Dabartinis patikrintas `main` SHA per po-merge workflow – `b4b84caef9ec07a6124d1a5cab9ab970ae7d4af1`.
- **Owner-bridge – PATIKRINTA:** savininko tikslus komentaras #7314620981 `/pettraffic-run-daily-suite`; bridge #46669961697 completed/success. Daily-suite #46669993141 yra `workflow_dispatch`, ne `schedule`; `analytics`, `topic-radar`, `live-check` visi success.
- **D1 – PATIKRINTA:** daily-suite sync #46670166816 ir Control Center sync #46670408899 sėkmingi. Kiekvienas naudojo trumpalaikį GitHub OIDC, paruošė 2 privacy-filtered įvykius ir loguose patvirtino po 2 kartus `OK: D1 snapshot write/read verified.`. Bridge #46669961697 užbaigė fiksuotą grandinę: Daily-suite → D1 sync → Control Center #46670254010 → Control Center D1 sync.
- **Read-only D1 diagnostika – PATIKRINTA:** run #46670625627, artifact #15501462410, 7 SELECT, `rows_written=0`. 2026-12-01 D1 turi analytics_snapshot=1 (source run #46669993141), topic_snapshot=1 (tas pats run), control_center_snapshot=3 ir recommendation_snapshot=3 (latest source run #46670254010). Visi keturi būtini snapshot tipai dabar yra.
- **AI / atmintis – NEPATVIRTINTA:** diagnostikos laiku 2026-12-01T14:43:25Z agent_run missing, 0 AI calls, visi 4 specialistai missing, coordinator ir Control Core missing. Memory present, bet paskutinis atnaujinimas 2026-11-30T19:15:37.477Z; ankstesnis Control Core `needs_evidence`. Worker /health paskutinis tiesiogiai gautas 14:30:12Z (HTTP 200, D1 connected); po 14:43 diagnostikos naujas heartbeat / AI catch-up šiame audite nepatvirtintas. AI rankiniu būdu nepaleisti, laikytis 1 ciklo per Vilniaus dieną.
- **Daily-suite schedule – NEPATVIRTINTA / ĮSPĖJIMAS:** 2026-12-01 tikras `event=schedule` run nerastas; #46669993141 yra tik owner-approved `workflow_dispatch` fallback ir nėra schedule įrodymas. Paskutinis rastas scheduled run #46490289170 (2026-11-30T18:59:29Z).
- **Svetainė – PATIKRINTA:** Daily-suite live-check #46669993141 patikrino 12 vidinių URL; core puslapiai, vidinės nuorodos, sitemap, robots.txt, 404 ir visi 20 nuolatinių 301 redirectų PASS. Lighthouse #46505542604 buvo tikras `schedule` run (2026-11-30T20:23Z), success.
- **Analitika:** artifact #15499333489: GA4 2026-11-24–30 aktyvūs/nauji naudotojai, sesijos ir pageviews = 0; kanalų TOTAL nėra, todėl organinės sesijos nepatvirtintos. GSC 2026-11-22–28 parodymai/paspaudimai = 0, CTR 0%, pozicija 0; sitemap pateiktas, apdorojimas laukia, 5 prioritetiniai URL Google nežinomi / dar netikrinti. Tai nėra savaiminis API gedimo įrodymas. RSS artifact #15501431715: 32 unikalios nuorodos, 7 temos, 2 be rezultatų; tai nėra search volume.
- **Automation history:** Control Center #46670254010 sėkmingai archyvavo automation-history commit `3e60c71`; automatinis `latest.md/json` sugeneruotas 14:41:31Z. Failai nekeisti rankiniu būdu; jie sugeneruoti prieš Control Center D1 sync #46670408899, todėl kitame Control Center atnaujinime turi atsispindėti naujausias sync.
- **Saugumas / pakeitimai:** nebuvo Worker kodo/deploy, D1 schemos/migracijos, DNS, Cloudflare konfigūracijos, secrets, billing, ARO Vet ar viešo turinio pakeitimų. D1 įrašyti tik privatumo filtruoti snapshot įvykiai per patvirtintą owner-bridge ir OIDC. Issue #145 lieka open.

**Kitas veiksmas:** leisti Worker 15 min. heartbeat automatiškai catch-up atlikti vienintelį šios dienos AI ciklą, kai keturi snapshot'ai jau yra D1; tada patikrinti tą patį `run_date`, 5 AI calls, 4 specialistų įrodymus, Control Core `status/evidence_gaps`, memory_updated_at ir D1 readback. Jei naujo run nėra, nustatyti Worker cron/heartbeat priežastį read-only diagnostika. Daily-suite tikrą `schedule` stebėti atskirai. Issue #145 neuždaryti iki pilnos tos pačios dienos grandinės įrodymo.
