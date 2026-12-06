# Pet traffic – perdavimas 2026-12-06

## Naujausia sesija

### PR #342 – šaka sinchronizuota, CI patikrintas

- Dabartinis main: `a52863b1e337ea3c7a3be832efa91e5e9f0fcf8f`.
- PR šaka: `fix/control-center-d1-sync-provenance-clean-20261206`.
- Naujas dviejų tėvų merge commit: `32afe492a9edefd0d2891e204f2e066301329693`; parent'ai – main ir ankstesnis PR head `759ac97150c7e005686b31ec3ca011df9cedfc12`.
- Compare: 8 ahead / 0 behind. Force-push nenaudotas; main work-log išsaugotas.
- CI: site-check #47668859062 success; snapshot-sync test job #47668859059 success, production sync skipped PR event; Worker tests + Cloudflare validation #47668859039 success, production deploy skipped.
- PR #342 lieka DRAFT/open, merged=false, laukia žmogaus review. PR aprašas atnaujintas. Jokio merge į main ar Worker production deploy neatlikta.

## 2026-12-06 workflow įrodymai

- Owner bridge #47639775598 → Daily-suite fallback #47639787617 (`workflow_dispatch`, success) → D1 sync #47639863126 success, du D1 write/readback patvirtinimai.
- Control Center #47639910173 success → D1 sync #47639956685 success, du D1 write/readback patvirtinimai.
- AI ciklas: run_date=2026-12-06, started_at=2026-12-06T11:20:23.667Z, completed, 5 AI calls, error_code=null, report JSON valid.
- Vėliau Daily-suite tikras `event=schedule` #47667652647 success; analytics/topic D1 sync #47667728089 success.
- Control Center report #47667728128 success; D1 sync #47667775582 success, du write/readback patvirtinimai.
- Read-only D1 agent diagnostika #47667805733 success: 7 SELECT, rows_written=0; AI memory present, updated 11:20:30.886Z. Control Core `needs_evidence`, 4 spragos, recovery_confirmed=false.

## AI specialistų būklė

- Analytics: `needs_evidence`, kodas `search_console_data_missing`.
- Topics: `reviewed`, 1 `other` spraga.
- Technical SEO: `reviewed`, 0 spragų.
- Content review: `needs_evidence`, `insufficient_evidence`.
- Control Core: `needs_evidence`, 4 evidence gaps, 1 recommendation.
- Issue #145 paliktas open. Nevykdyti antro 2026-12-06 AI ciklo.

## GA4 / Search Console

- GA4 2026-11-29–12-05: API grąžino tuščią rezultatą. Ataskaita rodo „Duomenų nėra“; tai nėra 0 naudotojų/sesijų/peržiūrų įrodymas.
- Search Console 2026-11-27–12-03: 0 impressions, 0 clicks, CTR 0%, average position 0; query/page eilutės nepateiktos.
- Sitemap pateiktas 2026-11-10, bet apdorojimas pending; Google download data nėra.
- 5 prioritetiniai URL: „URL nežinomas Google“, robots/indexing state unspecified, dar netikrinta.
- Analytics specialisto gap kodas gali reikšti detalių GSC query/page eilučių trūkumą, nors aggregate metrikos yra. Raw model tekstas diagnostikoje sąmoningai neatskleidžiamas.

## Grafikai / schedule

- Daily-suite cron: `10 6,8,10,11 * * *` UTC.
- #47667652647 created_at=run_started_at=15:33:32Z; paskutinis deklaruotas slotas 11:10Z, skirtumas 4h23.
- Tai rodo vėlyvą schedule įvykio pristatymą prieš runner startą; tiksli GitHub scheduler backend priežastis nepatvirtinta. Cron ir repo settings nekeisti.

## Saugumas ir ribos

- Jokio PR merge, Worker/D1 production pakeitimo, DNS, secrets, permissions, Cloudflare konfigūracijos, billing ar mokamų paslaugų pakeitimo.
- ARO Vet neliečiamas.
- Viešas turinys nepublikuotas ir nekeistas.
- Dashboard ir Control lieka READ-ONLY; Issue #248 open.
- automation-history `latest.md/json` automatiškai generuojami; jų rankiniu būdu nekeisti.

## Kiti veiksmai

1. Laukti žmogaus review PR #342; po jo atskirai spręsti merge.
2. Read-only ištirti GA4 tuščio rezultato priežastį ir GSC sitemap / URL Inspection.
3. Išanalizuoti specialistų evidence gaps, nepakartojant šiandienos AI ciklo.
4. Issue #145 neuždaryti, kol `recovery_confirmed=true` ir visų specialistų įrodymai bei to paties ciklo D1 readback patvirtinti.
