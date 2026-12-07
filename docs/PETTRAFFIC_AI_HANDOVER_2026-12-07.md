# Pet traffic – perdavimas 2026-12-07 (atnaujinta 18:58 LT)

## Pagrindinė būsena
- Main HEAD: 685b863431539064f8664d8cdc4737c4d53efd11.
- PR #345 sujungtas; Worker production deploy #47682498785 (event=push) success, versija 17ffe948-b133-409f-8ace-0306b7406bc9. Live /health HTTP 200, D1 ir Control Core schema connected.
- PR #346 DRAFT/open, 12 ahead / 5 behind, diverged, be review. Jis keičia owner-authorized workflow kelią, kuris gali inicijuoti D1 write/readback. Nejungti be atskiro savininko review ir konkretaus merge leidimo.
- PR #348 yra dokumentacijos DRAFT/open PR; šaka atnaujinta su naujausia main per merge commit aa842da291018c629f825654d878c87bd9e07be2; docs-only Cloudflare Pages preview dar vyksta.

## 2026-12-07 Daily-suite ir D1
- Tikro Daily-suite event=schedule šiandien nėra.
- Owner-bridge fallback #47797899519 (workflow_dispatch) success; analytics, topic-radar ir live-check visi success. Tai atsarginis duomenų rinkimas, ne schedule įrodymas.
- Daily-suite D1 sync #47798026453 success; Control Center #47798094087 success; Control Center D1 sync #47798194171 success.
- Read-only agent diagnostics #47866998790 / artifact #16081681508 success. 7 SELECT užklausos, rows_written=0. Visi keturi tos pačios Vilniaus dienos D1 snapshot tipai yra: analytics/topic iš #47797899519; control-center/recommendation iš #47798094087.

## AI / Control Core
- Vienintelis 2026-12-07 AI ciklas: started 11:20:25.572Z (13:20 LT), completed 11:21:07.222Z, 5 AI calls, error_code=null, report JSON valid object.
- Memory present, updated 11:21:06.683Z; last_run_date=2026-12-07, last_status=needs_evidence.
- Specialistai: analytics needs_evidence / search_console_data_missing; topics reviewed, 0 gaps; technical-seo reviewed, 1 other; content-review needs_evidence, 1 other. Coordinator search_console_data_missing. Control Core needs_evidence, 4 gaps, 1 recommendation, recovery_confirmed=false.
- degraded_specialist_count=0, invalid_event_payload_count=0; invalid_json statuso nėra. Todėl ankstesnė content-review_model_output_invalid_json hipotezė nepatvirtinta. Konkreti other priežastis nepatvirtinta, nes privatumo diagnostika sąmoningai neįtraukia raw modelio teksto, promptų ar šaltinių.
- /health evidence_gap_categories yra grubi regex klasifikacija pagal Control Core assembled evidence_gaps tekstą (source_unavailable: 2, other: 2); diagnostikos artefakto specialistų kodai klasifikuojami atskirai ir nėra tiesiogiai palyginami. PR #349 išsaugo model-reported kodus atskirai Control Core decision/memory; viešo /health regex laukas sąmoningai nekeičiamas.
- Issue #145 lieka open; šiandien antro AI ciklo nevykdyti.

## Automatizacijos ir analitika
- Daily-suite 2026-12-07 tikras schedule nerastas; fallback #47797899519 nėra schedule.
- Lighthouse 2026-12-07 schedule nerastas; paskutinis tikras schedule #46505542604 (2026-11-30T20:23:16Z). Patikros metu dar nebuvo praėję 7 dienos, todėl dubliuojantis dispatch neatliktas. Tiksli GitHub scheduler priežastis nepatvirtinta.
- GA4 2026-11-30–12-06: API tuščios eilutės (no_data, ne nulis). GSC 2026-11-28–12-04: 0 parodymų/paspaudimų, query/page eilučių nėra; sitemap pending, Google download data ir 5 URL Inspection nepatvirtinti. Connectivity #47671272263 (event=schedule) success, bet tai neįrodo GA4 event gavimo.
- GA4 svetainės kodas turi griežtą opt-in: GA4 ID G-19VR75D8BG ir gtag.js įkeliami tik kai localStorage raktas pettraffic_analytics_consent yra accepted; atsisakius arba dar nepasirinkus, analitika neįjungiama. Tai gali paaiškinti no_data, bet sutikimų dalis nepatvirtinta. Consent režimo nekeisti be atskiro leidimo.
- Temų radaras: 29 unikalios RSS nuorodos, 2/7 temų be rezultatų; tai nėra search volume.
- Main site-check #47823471282 (event=push) success; patikrinti dashboard JS, HTML/links/SEO/sitemap, Python compile, topic-radar ir analytics-history testai. Push nėra schedule įrodymas.

## Saugumas
- Dashboard ir /control gyvai pasiekiami HTTP 200, abu turi noindex,nofollow; puslapio tekstas patvirtina tik kopijuojamas komandas ir išjungtą Worker task queue. Statinis scrape nerodo dinaminio JS duomenų užpildymo, todėl rodiklių šviežumas NEPATVIRTINTAS; noindex nėra autentifikacija.
- D1 diagnostika tik skaitė; jokio D1 write/migration, Worker deploy, DNS, Cloudflare config, secrets, permissions, billing, ARO Vet ar viešo turinio pakeitimo šiame audite neatlikta.
- Dashboard ir /control lieka vieši READ-ONLY; noindex nėra autentifikacija. Issue #248 open.
- automation-history reports/history/project-state/latest.md/json automatiškai generuojami; rankiniu būdu nekeisti.

## Kiti veiksmai
1. Saugiai išsiaiškinti other evidence spragų kilmę neatskleidžiant raw modelio teksto.
2. Kitą Vilniaus dieną tikrinti tikrus Daily-suite ir Lighthouse event=schedule paleidimus; jų nepakeisti push ar fallback.
3. Tęsti GA4 event ingestion ir GSC sitemap / URL Inspection diagnostiką; sitemap pakartotinai neteikti.
4. PR #346 palikti DRAFT iki atskiro savininko review ir konkretaus merge leidimo; Issue #145 neuždaryti, kol recovery_confirmed=true.


## 18:45 LT – papildoma diagnostika
- PR #349 DRAFT/open, head 49bc71563e9b26b42e52be7c75cea806261d63b7. Typed evidence-gap enum perduodamas į Control Core decision ir D1 memory; Control Core version 1.1.0. Diagnostics atskirai išsaugo model-reported codes ir text-classified codes, ne raw model text; public /health regex klasifikacija palikta atskira.
- CI PATIKRINTA: 94 Node, 28 Worker diagnostics Python, 13 snapshot-sync Python ir 172 site testai; site-check, Cloudflare validation ir Cloudflare Pages preview success. Production Worker deploy ir production sync skipped.
- Daily-suite/Lighthouse workflows active; repository public, not archived, Actions not disabled. 2026-12-07 schedule events absent. Last Daily-suite schedule #47667652647 at 2026-12-06T15:33:32Z; last Lighthouse schedule #46505542604 at 2026-11-30T20:23:16Z. Prior scheduled runs have created_at equal run_started_at, so runner queue delay is not evidenced. Last scheduled runs show actor=Pershore; the same GitHub identity is currently authenticated with repository admin access, so actor deprovisioning is not supported by the evidence. GitHub documents high-load schedule delays/dropped events, but that remains a possible—not confirmed—cause. Cron unchanged.
- Final live health at 2026-12-07T17:00:13.256Z: HTTP 200, D1/control_core connected; AI run 5 calls completed, memory present, Control Core needs_evidence / 4 gaps / recovery_confirmed=false. Production Control Core remains version 1.0.0; PR #349 version 1.1.0 is not deployed.


## 18:51 LT – dashboard analytics atvaizdavimo klaida
- Gyvas /dashboard/ JS renderis rodė 0 aktyvių naudotojų, 0 sesijų ir 0 peržiūrų, nors analytics-history tuščią GA4 rezultatą saugo kaip ga4_status=no_data ir metrikas None.
- Priežastis PATVIRTINTA kode: fmt naudojo Number(value)||0, todėl null reikšmės atrodė kaip tikri nuliai. CTR taip pat buvo rodomas neteisingu masteliu (saugomas fraction, rodoma tiesiogiai kaip procentas).
- PR #350 DRAFT/open, head 40a31409fe4fdb73b7c8c081b3abba94efc40dd1: null/undefined/empty → —; explicit 0 išlieka 0; CTR ×100; statusai išversti. Site-check 173 tests success; dashboard regression test passed; Cloudflare Pages preview HTTP 200 ir trūkstamos GA4 metrikos rodomos —. Nėra production deploy / publikavimo.
- PR #350 preview Worker health CORS ribojamas preview hostui; tai nereiškia production Worker gedimo. Production domeno Worker /health atskirai buvo HTTP 200.


## 19:05 LT – pilnas GitHub schedule auditas
- Penki cron workflow yra active: analytics-connectivity 57 6 * * * UTC; site-check 37 5 * * * UTC; Daily-suite 10 6,8,10,11 * * * UTC; Lighthouse 27 7,9,11,13 * * 1 UTC; weekly-growth-review 30 18 * * 1 UTC.
- 2026-12-07 iki 17:03Z nėra schedule event analytics-connectivity, site-check, Daily-suite ar Lighthouse. Weekly-growth-review 18:30Z (20:30 LT) dar nebuvo due.
- Paskutiniai ankstesni schedule: analytics-connectivity #47671272263 (2026-12-06 16:09:17Z; cron 06:57Z), site-check #47662176413 (2026-12-06 14:39:48Z; cron 05:37Z), Daily-suite #47667652647 (2026-12-06 15:33:32Z; cron paskutinis slotas 11:10Z), Lighthouse #46505542604 (2026-11-30 20:23:16Z; cron paskutinis slotas 13:27Z), weekly-growth-review #46609290910 (2026-12-01 08:41:45Z; Monday cron 18:30Z).
- Ankstesniuose run created_at=run_started_at, todėl runner queue delay neįrodytas; schedule event pats atsirado keliomis valandomis vėliau. Paskutinių schedule actor=Pershore; ta pati tapatybė dabar autentifikuota su repo admin teisėmis.
- GitHub Status 2026-12-07 rodo All Systems Operational ir „No incidents reported today“. Oficialūs GitHub docs nurodo, kad schedule event gali vėluoti ar būti praleistas esant dideliam Actions apkrovimui; šiuo atveju tai galima, bet nepatvirtinta priežastis. Cron nekeistas, manual dispatch nelaikytas schedule pakaitalu.
- Kitas numatytas weekly-growth-review slotas: 2026-12-07 18:30Z (20:30 Europe/Vilnius), dar laukiantis sesijos metu.
