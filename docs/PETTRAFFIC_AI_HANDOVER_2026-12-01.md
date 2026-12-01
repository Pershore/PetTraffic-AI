# Pet traffic – perdavimas 2026-12-01

## Pirmas neužbaigtas veiksmas

**PR #323: owner-bridge / D1 child-sync ciklinės priklausomybės pataisa.** 2026-12-01 fallback Daily-suite duomenų rinkimas pavyko, tačiau abiejų D1 sync bandymų provenance validacija atmetė child sync, kol tėvinis bridge dar nebuvo baigęs. PR #323 tebėra DRAFT, 10 commit'ų ahead / 9 behind main, mergeable=false. Pataisa keičia saugumo vartų validaciją, todėl reikia savininko patvirtinimo, branch atnaujinimo, regresijos testų ir pilnų PR check'ų. Jokio merge iki tol.

## Šios dienos patvirtinti rezultatai

- Main HEAD: `fd7bc59e7a09794568216454ab8dc411fc06cf9e`; viešo turinio ir source kodo pakeitimų nėra.
- Daily-suite fallback #46620184347 – success, 3/3 job; 12 URL live check PASS, 20 301 redirectų PASS. Tai tik `workflow_dispatch`, ne `event=schedule` įrodymas.
- D1 sync #46620331582 ir #46620768508 – failure provenance validacijos etape; jokio D1 write/readback šiam Daily-suite source run. Control Center snapshot sync #46609425525 – success, 2 event write/readback.
- GA4 2026-11-24–30: 0 aktyvių / naujų naudotojų, sesijų ir pageviews; kanalų TOTAL trūksta. GSC 2026-11-22–28: 0 parodymų/paspaudimų, sitemap apdorojimas laukia, URL Inspection dar nežinomas.
- Worker /health 09:45Z: paskutinis run 2026-11-30 completed, 5 calls, 4 evidence gaps; 12-01 run missing, todėl iki 13:20 LT WAITING. D1 diagnostics: šiandien nėra analytics/topic snapshot'ų.
- Lighthouse #46505542604 (11-30) vs #45191443021 (11-23): homepage mobile TBT 0→347 ms, LCP 1660→1608 ms, CLS 0; vieno matavimo svyravimas, nepatvirtinta kodo regresija.
- Source: keturi gidai turi canonical/title/description/H1/JSON-LD; homepage OG/Twitter image nesutampa; about/privacy neturi OG/JSON-LD; GA4 consent gating patikrintas; ARO Vet pėdsakų nerasta.

## Tolimesnė tvarka

1. Tikrinti likusius šiandienos Daily-suite schedule retry (10:10 ir 11:10 UTC); manual fallback jų nepakeičia.
2. Po tikro schedule sėkmės patikrinti automatinį Control Center `workflow_run` ir D1 readback su konkrečiu source run ID.
3. Po 13:20 LT tikrinti Worker `/health`: tos pačios Vilniaus dienos run, `started_at` po 13:20, `completed`, 5 AI calls, `error_code=null`, 4 specialistų atsakymai, Control Core sprendimas/evidence_gaps ir memory readback; 14:00 verifier turi patvirtinti tą patį ciklą.
4. Jei D1 sync ir toliau atmetamas, PR #323 lieka vienintelis techninis blokatorius. Nekeisti owner-bridge saugumo vartų ir nekartoti komentarų iki savininko patvirtinimo.

## Ribos

- Jokio ARO Vet, reklamos, affiliate, vaistinės, sekimo ar viešo turinio publikavimo.
- Nekeisti DNS, Cloudflare production Worker/D1, secrets, permissions, billing ar paskyrų.
- automation-history `latest.md/json` palikti automatiškai generuojamus.
- Issue #145 palikti open iki pilno recovery įrodymo.
