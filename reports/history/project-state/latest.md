# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-18T12:33:07.880000+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 50296036308
- Šaltinio commit: 71c76328f52e39526525eb5398a5d48164005ee2

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: AI agentai + control-core atmintis (warning). AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 6.

## Patvirtinti procesai

- GA4, temų radaras ir svetainės stebėjimas: Paskutinis paleidimas sėkmingas.
- Lighthouse auditas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 3 min.

## Problemos

- **AI agentai + control-core atmintis** (warning): AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 6. – https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Laukiančios patikros

- Centrinės API sinchronizavimas: Vyksta (in_progress).

## AI agentų ir atminties patikra

- Būsena: **warning** – AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 6.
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


## 2026-12-18 post-cycle read-only diagnostics (14:54 LT)

- **Daily-suite schedule PATIKRINTA:** run #50295861409, `event=schedule`, success; gate, topic-radar, analytics, live-check visi success. Topic job 11 s, analytics 34 s, live-check 17 s (job log intervals; lygiagretūs job'ai). Control Center #50296036308 success (24 s job), snapshot sync #50296036637 success (9 s), read-only diagnostics #50296185862 success (7 s). Šie laikai nėra viso workflow wall-clock matavimai; greičio pagerėjimas nepretenduojamas.
- **Worker AI PATIKRINTA:** `run_date=2026-12-18`, `started_at=2026-12-18T11:20:25.426Z` (po 13:20 LT), `status=completed`, `ai_calls=5`, `error_code=null`, `report_json_status=valid_object`; D1 memory present, atnaujinta 11:20:33.492Z. Control Core `needs_evidence`, 6 evidence gaps, 1 recommendation; `recovery_confirmed=false`.
- **content-review JSON NEVEIKIA:** specialist status `invalid_json`, code `model_output_malformed_json`; problema patvirtinta kaip pasikartojanti. Analytics `needs_evidence/analytics_data_missing`; topics reviewed su `search_volume_not_available`; technical-seo `needs_evidence/other`. Raw model output nerinktas.
- **Worker / D1:** Control Center nurodo Worker API/D1 success ir heartbeat prieš 3 min. Atskiro D1 schema status lauko artefaktuose nėra – schema NEPATVIRTINTA.
- **Bridge:** read-only diagnostics komanda #7840972397; workflow #50296185862 success, artefaktas #17227310803. Issue #145 paliekamas open.
- **Kitas veiksmas:** D1 schema read-only patvirtinimas; content-review JSON parser/one-shot repair projektavimas su partial-result preservation. Jokio kodo, production, Worker/D1 write, DNS, secrets, ARO Vet ar viešo turinio pakeitimo.


## 2026-12-18 issue #145 taisymo būsena (vėlyvas atnaujinimas)

- **Būsena: REIKIA DĖMESIO / issue #145 OPEN.** Naujausias read-only Worker diagnostikos artefaktas #17228231994 iš run #50299670658 patvirtino šiandienos ciklą: `run_date=2026-12-18`, `started_at=2026-12-18T11:20:25.426Z` (13:20:25 LT), `status=completed`, `ai_calls=5`, `error_code=null`, D1 memory present. Content-review vis dar `invalid_json/model_output_malformed_json`; Control Core `needs_evidence`, 6 evidence gaps, 1 recommendation; `recovery_confirmed=false`.
- **PARUOŠTA / CI PATIKRINTA – PR #360:** bounded deterministic JSON repair, no additional AI call; PR DRAFT/open. CI #50384284170 success (96/96 Worker Node tests, Cloudflare validation success, deploy skipped), site-check #50384284204 success, snapshot-sync #50384284263 success.
- **PARUOŠTA / CI PATIKRINTA – PR #361:** read-only D1 schema check for `events`, `agent_runs`, `control_core_runs`, `control_core_memory`; PR DRAFT/open. CI #50384478056 success (92 Node tests, 29 Python tests, Cloudflare validation success, deploy skipped), site-check #50384478104 success, snapshot-sync #50384479060 success. Live D1 schema status LAUKIA actual read-only execution after owner-approved merge.
- Issue #145 komentaras #7852817884 atnaujintas. **Nė vienas PR nejungtas; production Worker/D1 nekeisti.**
- **Kitas veiksmas:** owner-approved merge of PR #360 and #361; then read-only D1 schema/AI diagnostics after next scheduled cycle. Issue #145 remains open until content-review is valid, evidence gaps/recovery state are clear, schema is verified and `recovery_confirmed=true`.
