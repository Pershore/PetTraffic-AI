# Naujausia sesijos būsena – 2026-12-20: du nauji PR paruošti ir CI sėkmingas

- Atnaujinta: 2026-12-20T14:06:00+00:00
- Main bazė PR'ams: `3a0d153bbe1d6a525a93ddeb83d20abb79914805`.
- PR #366: https://github.com/Pershore/PetTraffic-AI/pull/366 – about/privacy nekomercinės politikos tekstai + regresijos testas. 176 testai OK; Cloudflare preview deploy success.
- PR #367: https://github.com/Pershore/PetTraffic-AI/pull/367 – dashboard null / CTR / GA4-GSC būsenų pataisa + regresijos testas. 177 testai OK; Cloudflare preview deploy success.
- Cloudflare preview adresai: https://fix-public-about-privacy-pol.pettraffic-ai.pages.dev ir https://fix-dashboard-analytics-null.pettraffic-ai.pages.dev. HTTP turinio smoke / vizualinė patikra iš vykdymo aplinkos nepavyko dėl DNS resolution apribojimo; preview deploy statusai sėkmingi.
- Abu PR palikti OPEN; jokio merge be atskiro aiškaus patvirtinimo. Produkcinė Pages, Worker/D1, DNS, secrets ir analytics nustatymai nepakeisti.

## Ankstesnė patikrinta projekto būsena

- Atnaujinta: 2026-12-20T13:49:34.770745+00:00
- Būsena: **REIKIA DĖMESIO**
- GitHub run: 50633416522
- Šaltinio commit: d5c7c704b668efc4f4451e652bc9a82719681a99

## Paskutinis patikrintas etapas

Kasdienės automatizacijos ir Worker/D1 būklė patikrinta valdymo centro ataskaitoje.

## Kitas veiksmas

Spręsti pirmą aptiktą problemą: AI agentai + control-core atmintis (warning). AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 4.

## Patvirtinti procesai

- GA4, temų radaras ir svetainės stebėjimas: Paskutinis paleidimas sėkmingas.
- Centrinės API sinchronizavimas: Paskutinis paleidimas sėkmingas.
- Lighthouse auditas: Paskutinis paleidimas sėkmingas.
- Centrinis valdymo centras: Paskutinis paleidimas sėkmingas.
- Debesijos read-only užduočių vykdytojas: Paskutinis debesijos užduoties vykdymas sėkmingas.
- Cloudflare Worker + D1: Worker API ir D1 veikia; svetainės heartbeat sėkmingas prieš 4 min.

## Problemos

- **AI agentai + control-core atmintis** (warning): AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 4. – https://pettraffic-control-api.pauliusgrubliauskis.workers.dev/health

## Laukiančios patikros

- Nėra.

## AI agentų ir atminties patikra

- Būsena: **warning** – AI agentų ciklas ir atminties įrašymas baigti; rekomendacijų: 1; trūksta įrodymų: 4.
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


## 2026-12-20 – PR #346 / #349 auditas po #363

- Dabartinis main: `ae0cda561c9a27e5621452e2f450eb8ccb0c8c59`.
- #346: schedule įrodymų vartai naudingi, bet senas patch liečia owner-bridge ir sync-control-api kelią po #363. Reikia švariai atkurti ir įrodyti vieną sync kelią; jokių dispatch / D1 write šio audito metu.
- #349: typed evidence-gap kodai telpa esamuose JSON payload laukuose; SQL migracijos nematyti. Prieš clean PR tikrinti backward compatibility ir allowlist / privatumo ribas.
- #346 / #349 liko nepakeisti ir nesujungti. Jokio produkcinio pakeitimo neatlikta.


## 2026-12-20 – PR #368 švariai paruoštas, testai sėkmingi

- PR #368: https://github.com/Pershore/PetTraffic-AI/pull/368; branch `feat/typed-ai-evidence-gap-diagnostics-clean-20261220`; bazė `005c3e95f4642a247744dba638f25f1e228b64b5`.
- Typed evidence-gap kodai pridėti agentų parseriui, Control Core sprendimui / esamam JSON D1 memory payload ir read-only diagnostikai. Nėra SQL schemos migracijos; senas payload be kodų lieka palaikomas; modelio kodai allowlist, laisvas modelio tekstas neišvedamas.
- Worker testai #50636266646 ir snapshot-sync testai #50636266685 – success; site-check #50636266668 – success; Cloudflare resource validation – success. Production Worker deploy ir production snapshot sync – skipped. Pages preview dar laukia statuso.
- PR paliktas DRAFT / OPEN; jokių production pakeitimų.


## 2026-12-20 – PR #368 / #369 CI rezultatai

- #368 typed evidence-gap kodų PR: Worker testai, snapshot-sync testai, site-check, Cloudflare resource validation ir Pages preview – success; production deploy / sync – skipped; DRAFT / OPEN.
- #369 Control Center scheduled evidence gates: 17 snapshot-sync regresijos testų ir 30 Worker workflow testų – OK; site-check, Cloudflare validation ir Pages preview – success. Pirmas bandymas turėjo vieną klaidingą testinį regex escape; testas pataisytas pagal tikrą JS regex ir pakartotinis CI žalias. Production deploy / sync – skipped.
- #369 išsaugo #363 vieno sinchronizavimo architektūrą: Control Center nėra automatinis workflow_run sync trigeris; tik aiškus savininko komandinis kelias gali sukurti vieną Control Center snapshot sync.
- Abu PR DRAFT / OPEN, nesujungti. Jokio produkcinio dispatch, Worker deploy, D1 write/migration, DNS, secrets ar Cloudflare config pakeitimo neatlikta.


## 2026-12-20 – #369 galutinis retry / idempotency patikrinimas

- PR #369 head c5f71c14fc3265253f1ef4ae9cdc86669d4356f0: owner provenance reikalaujamas ir pakartotiniam Control Center report reuse; esamas tikslaus source run sync panaudojamas vietoj dubliuoto dispatch.
- Worker API /v1/events turi idempotency patikrą pagal event kind + payload.run_id; pakartotinis tas pats šaltinis grąžina esamą event ID.
- Naujausio head testai: snapshot-sync 17/17; Worker workflow 30/30; site-check, Cloudflare resource validation ir Pages preview – success; production deploy / sync – skipped.
- PR #368 ir #369 atviri juodraščiai, nesujungti; production pakeitimų nėra.
