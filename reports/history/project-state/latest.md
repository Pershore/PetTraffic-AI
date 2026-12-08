# PetTraffic AI – paskutinė patikrinta projekto būsena

## 2026-12-08 14:42 LT – naujausias patikros atnaujinimas

- Būsena: **REIKIA DĖMESIO**.
- Main HEAD: `c12470d7dcccd564ca16ab92bf8c8c464df62d74`.
- Daily-suite: šiandien nėra `event=schedule`; paskutinis tikras schedule #47898034449 (2026-12-07 19:04:18Z, success, 50 s). Gruodžio 8 d. owner-approved fallback #48033411274 success, 58 s, tačiau tai nėra cron įrodymas.
- Control Center po 13:20 LT: #48061243521 `workflow_dispatch`, success, 43 s; artefaktas #16167733826, sugeneruotas 2026-12-08T12:35:58Z. Paleidimą inicijavo tikslus Issue #145 komentaras #7517100912; bridge #48061214709 success.
- Worker AI: **PATIKRINTA** per D1 SELECT-only diagnostiką #48061879998 (success, 15 s), artefaktas #16168277919. `run_date=2026-12-08`, `started_at=2026-12-08T11:20:24.425Z` (13:20:24 LT), `status=completed`, `ai_calls=5`, `error_code=null`, report JSON `valid_object`; memory `present`, atnaujinta 11:20:32.317Z.
- Worker / D1: Control Center reportas nurodo API/D1 success ir heartbeat HTTP 200; D1 SELECT-only diagnostika ir memory readback success. Atskiro schema health lauko artefaktas nepateikia.
- Control Core: `needs_evidence`, 4 evidence gaps, 1 recommendation, `recovery_confirmed=false`. Analytics trūksta Search Console duomenų; topics ir content-review turi po vieną `other` gap; technical-seo reviewed.
- content-review `model_output_invalid_json`: šiandienos saugioje diagnostikoje konkretaus kodo nėra; bendras JSON validus, degraded specialist count 0, invalid event payload count 0. Raw model output sąmoningai nesaugomas, todėl visiškai atmesti negalima.
- Lighthouse: paskutinis tikras schedule #47916603064 (2026-12-07, success, 171 s); gruodžio 8 d. push run #48035755561 success, 226 s, nelaikomas schedule.
- Greitis: analytics push 33 s; site-check push 19–23 s; snapshot sync 11–17 s; CC workflow_run 23 s, manual report 43 s; Daily-suite fallback 58 s. Skirtingi event tipai ir skirtingi audito tikslai, todėl greičio pagerėjimas neįrodytas.
- Atviri PR: #350, #349, #348, #346, #312 ir kiti. PR #312 performance branch 2 ahead / 188 behind; per senas saugiam merge ar greičio pagerėjimo teiginiui.
- Issue #145 lieka open: Daily-suite schedule nepatvirtintas ir Control Core recovery false.
- Kitas veiksmas: kitą ciklą patikrinti tikrą Daily-suite schedule, po jo Control Center workflow_run ir D1 snapshot sync; tęsti GA4/GSC ir 4 evidence gaps diagnostiką.
- Po istorijos įrašo push-trigger site-check #48062574506 baigėsi success (21 s); tai patvirtina dokumentų commit CI, bet nėra cron įrodymas.
- Saugumas: šiame cikle nebuvo kodo/PR/merge/production/Worker/D1 write/DNS/secrets/Cloudflare/ARO Vet/viešo turinio pakeitimų. Tik issue bridge komentarai ir SELECT-only diagnostika. Aktyvaus darbo trukmė NEMATUOTA.

---

# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-08T12:35:58.476482+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 48061243521
- Šaltinio commit: c12470d7dcccd564ca16ab92bf8c8c464df62d74

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: GA4, temų radaras ir svetainės stebėjimas (warning). Suplanuotas ciklas nuo 2026-12-08 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-07T19:04:18Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia.

## Patvirtinti procesai

- Centrinės API sinchronizavimas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 6 min.

## Problemos

- **GA4, temų radaras ir svetainės stebėjimas** (warning): Suplanuotas ciklas nuo 2026-12-08 06:10 UTC dar neįvykdytas; paskutinis suplanuotas paleidimas buvo 2026-12-07T19:04:18Z. Kiti paleidimo tipai (push / PR / rankinis) jo nepakeičia. – https://github.com/Pershore/PetTraffic-AI/actions/runs/48033411274
- **AI agentai + control-core atmintis** (warning): AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 4. – https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Laukiančios patikros

- Lighthouse auditas: Workflow atnaujintas 2026-12-08 10:03 UTC po paskutinio suplanuoto laiko; laukiama kito ciklo.

## AI agentų ir atminties patikra

- Būsena: **warning** – AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 4.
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
