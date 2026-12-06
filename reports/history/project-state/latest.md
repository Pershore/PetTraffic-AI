# PetTraffic AI – paskutinė patikrinta projekto būsena

- Atnaujinta: 2026-12-06T15:41:00Z (17:41 LT)
- Būsena: **REIKIA DĖMESIO**
- Naujausias valdymo centro reportas: #47667728128
- Naujausia diagnostika: #47667805733
- Main šaltinio commit: 8f3653620f711c041ff0af1186f83ff953a7aa8c

## Paskutinis patikrintas etapas

2026-12-06 suplanuotas Daily-suite ciklas, analytics/topic D1 sync, Control Center reporto D1 sync ir Worker AI/D1 read-only diagnostika patikrinti.

## Patvirtinti procesai

- Daily-suite: event=schedule, #47667652647, completed/success.
- Analytics/topic snapshot D1 sync: #47667728089, completed/success; 2 snapshot write/read patvirtinti.
- Control Center: #47667728128, completed/success.
- Control Center D1 sync: #47667775582, completed/success; 2 snapshot write/read patvirtinti.
- Worker AI ciklas: run_date=2026-12-06, status=completed, ai_calls=5, error_code=null, report JSON valid_object.
- D1 memory: present; paskutinis run 2026-12-06, status=needs_evidence.
- Worker/D1 health: Control Center reportas nurodo success; diagnostika sėkmingai atlikta SELECT-only režimu.

## Likusios problemos

- Control Core: needs_evidence, 4 evidence gaps, 1 recommendation; recovery_confirmed=false.
- Analytics specialistas: trūksta Search Console duomenų (`search_console_data_missing`).
- Topics specialistas: 1 bendro pobūdžio (`other`) spraga.
- Content-review specialistas: `insufficient_evidence`.
- GA4 2026-11-29–12-05 API grąžino tuščią rezultatą; nulis nepatvirtintas. API auth ir analytics workflow success, todėl reikia atskirti duomenų nebuvimą nuo property/API prieigos.
- Search Console 2026-11-27–12-03 pateikė 0 parodymų ir 0 paspaudimų; URL inspection būsena dar nepatvirtinta, sitemap pateiktas ir laukia apdorojimo.

## PR ir įspėjimas

- PR #342 open, DRAFT, merged=false, compare 7 ahead / 1 behind (diverged), GitHub mergeable=false po šio ciklo work-log commit; laukia žmogaus review, nesujungtas.
- Issue #145 open; neuždaryti, kol Control Core evidence spragos išspręstos ir recovery_confirmed=true.

## Kitas veiksmas

Read-only GA4 tuščio atsakymo priežasties tyrimas, Search Console URL inspection/sitemap būklės patikra ir specialistų evidence gaps analizė.

## Nekeičiamos saugumo ribos

- ARO Vet svetainės, kodo ir infrastruktūros nekeisti be atskiro leidimo.
- Svetainės turinio automatiškai nepublikuoti; būtinas vartotojo patvirtinimas.
- Jokių mokamų API ar paslaugų be atskiro biudžeto patvirtinimo.
- Nekeisti DNS, Cloudflare teisių ar produkcinės infrastruktūros be atskiro patvirtinimo.
- AI rekomendacijos yra patariamosios; modelio išvestys nesuteikia vykdymo teisių.

> Tik agreguotos procesų būsenos ir rekomendacijų santrauka; be lankytojų lygmens duomenų, žalių paieškos užklausų ar paslapčių.
