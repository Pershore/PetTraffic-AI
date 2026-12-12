# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-12T12:52:00+00:00
- Būsena: **REIKIA DĖMESIO**
- Control Center run: 48975799997 (success)
- Control Center artefaktas: 16617785756
- Worker diagnostics run: 48975890111 (success)
- Worker diagnostics artefaktas: 16617441569
- Šaltinio commit: 203a8a41d079ced00d07687fbf4573638dbd9cec

## Patvirtinti procesai

- Worker AI ciklas **PATIKRINTA**: run_date=2026-12-12; started_at=2026-12-12T11:20:24.310Z (13:20:24 LT); status=completed; ai_calls=5; error_code=null; report_json_status=valid_object.
- D1 memory **PATIKRINTA**: present=true; last_run_date=2026-12-12; last_status=needs_evidence.
- Control Center #48975799997: success; reportas 2026-12-12T12:45:18Z (14:45:18 LT), po 13:20; Worker API/D1 success; heartbeat site success prieš 0 min.
- Google API connectivity #48903908000: schedule success, 18 s.
- Site-check paskutinis schedule #48888069997: success, 18 s (2026-12-11).
- Daily-suite fallback #48964099668: success, 37 s; analytics, topic-radar, live-check success; tai workflow_dispatch, ne schedule.

## Problemos

- **Daily-suite schedule šiandien nepatvirtintas:** 2026-12-12 sąraše nėra Daily-suite event=schedule. Naujausias #48896615296 (2026-12-11T23:17:48Z, 50 s). Fallback nėra cron įrodymas.
- **Control Core:** present=true, status=needs_evidence, 5 evidence gaps, 1 recommendation; recovery_confirmed=false.
- **Specialistai:** analytics needs_evidence (1 insufficient_evidence); topics reviewed (1 insufficient_evidence); technical-seo reviewed (1 other); content-review needs_evidence (1 other).
- **content-review JSON:** šio ciklo diagnostikoje klaida content-review_model_output_invalid_json neužfiksuota; degraded_specialist_count=0, invalid_event_payload_count=0, bendras JSON valid_object. Raw model output nerinktas.
- **D1 schema:** atskiras schema status laukas diagnostikos artefaktuose nepateiktas, todėl schema atskirai NEPATVIRTINTA.
- **Duomenų aktualumas:** šiandienos analytics/topic snapshot'ai iš fallback #48964099668; CC/recommendation snapshot'ai iš #48964209219 (iki 13:20), galimas evidence spragų šaltinis.

## Kitas veiksmas

Atkurti Daily-suite event=schedule; po tikro schedule patikrinti automatinį Control Center / sync-control-api workflow_run ir šviežius snapshot'us. Toliau stebėti Control Core evidence spragas ir patvirtinti D1 schema status, kai bus pateiktas atskiras sveikatos laukas. Issue #145 neuždaryti, kol schedule, post-schedule Control Center/D1, Worker AI/memory ir recovery_confirmed=true nepatvirtinti.

## Nekeičiamos saugumo ribos

- ARO Vet svetainės, kodo ir infrastruktūros nekeisti be atskiro leidimo.
- Svetainės turinio automatiškai nepublikuoti; būtinas vartotojo patvirtinimas.
- Jokių mokamų API ar paslaugų.
- Nekeisti DNS, Cloudflare teisių, secrets ar produkcinės infrastruktūros.
- AI rekomendacijos yra patariamosios; modelio išvestys nesuteikia vykdymo teisių.

> Tik agreguotos procesų būsenos ir rekomendacijų santrauka; be lankytojų lygmens duomenų, žalių paieškos užklausų ar paslapčių.
