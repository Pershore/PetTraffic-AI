# Pet traffic – handover 2026-12-07

## Tikslas
Atkurti vartotojo aiškiai patvirtintą ARO Vet Vaistinė prekių reklamą Pet traffic svetainėje, išlaikant nepriklausomą veterinarinį turinį ir 0 €/mėn. papildomų paslaugų biudžetą.

## Dabartinė būsena
- PR #351: https://github.com/Pershore/PetTraffic-AI/pull/351
- Branch: `feat/restore-arovet-promotions-20261207`
- Merge commit: `8e6006af09c66ff48d72c69e2c1c679cc57f82de`
- PR #351 sujungtas 2026-12-07; production pakeitimai patikrinti HTTP 200.

## Pakeitimai
- Pagrindiniame puslapyje įdėtas vienas aiškiai „Reklama“ pažymėtas blokas su 3 prekių kortelėmis.
- Sukurtas `/rekomenduojamos-prekes.html` su 6 kortelėmis, tiesiogine nuoroda į patikrintą ARO Vet parduotuvės pradžios puslapį ir patikrintu Facebook profiliu.
- Tiesioginės ARO Vet produktų nuorodos naudoja bendrus UTM šaltinio / kampanijos parametrus; kainos ir likučiai nerodomi, nes kinta.
- GA4 `commercial_outbound_click` įvykis siunčiamas tik po aiškaus analitikos sutikimo.
- Atnaujinti privatumo paaiškinimas, „Apie“ puslapis, sitemap, validatorius, testai ir projekto taisyklės / atmintis.
- Skubios pagalbos straipsniai reklamos neturi.

## Viešų šaltinių patikra
2026-12-07 ARO Vet produktų puslapiai grąžino HTTP 200:
- Antkaklis su atšvaitine juosta šunims
- Kelioninė gertuvė 400 ml
- TRIXIE dubenėlis 0,45 l
- Maisto matavimo šaukštas-svarstyklės šunims ir katėms
- Šiltas megztinis šuniukams
- Advance Cat Sterilized Sensitive Salmon & Rice

Kainos ir likučiai gali pasikeisti; Pet traffic puslapyje jų nekietinti. Facebook profilis, kurį galima susieti: https://www.facebook.com/Arovet.vaistine/. Instagram paskyra nepatvirtinta.

## Testai ir įrodymai
- Site-check run #1309: success.
- `python agent/validate_site.py`: 10 HTML puslapių, success.
- `python -m compileall -q agent`: success.
- `python -m unittest discover -s agent -p 'test_*.py' -v`: 36 tests, success.
- `python -m unittest discover -s tests -p 'test_*.py' -v`: 172 tests, success.
- Cloudflare Pages PR preview deploy buvo patvirtintas. Po merge production readback 2026-12-07: homepage HTTP 200, `/rekomenduojamos-prekes.html` HTTP 200 (6 kortelės, Facebook nuoroda), sitemap HTTP 200 ir naujas puslapis įtrauktas.
- Site-check #1314 po merge sėkmingas. IndexNow push run #19 pateikė 8 sitemap URL ir gavo HTTP 200; tai nėra Google indeksavimo įrodymas.


## 2026-12-07 – stebėsenos plėtra po ARO Vet prekių puslapio paskelbimo

- PR #353 sujungtas į main: a1d6604c344c4aaa9489048513218d4afcdccd7e. Jis įtraukia /rekomenduojamos-prekes.html į GSC URL Inspection prioritetų sąrašą (po homepage, prieš pagrindinius straipsnius) ir į Lighthouse mobile/desktop puslapių sąrašą.
- PR šakos commit 354f8cbf3200598f0443cf225c98315aafe8c59f Git tree sutampa su merge commit medžiu. Nepriklausoma patikra: python agent/validate_site.py sėkmė (10 HTML); python -m compileall -q agent sėkmė; agent testai 38/38; bendrieji testai 173/173. Cloudflare Pages merge check #146914500772 success.
- Production readback: homepage HTTP 200, /rekomenduojamos-prekes.html HTTP 200 su 6 kortelėmis, sitemap HTTP 200 ir produkto URL įtrauktas.
- PR #353 merge įvyko po 2026-12-07 Daily-suite schedule #47898034449, todėl tame schedule prekių URL dar nebuvo tikrinamas. Kitas tikras dienos schedule turi patvirtinti naują GSC URL Inspection įtraukimą; GA4 2026-11-30–12-06 no_data, GSC 2026-11-28–12-04 0 impressions/clicks ir sitemap pending.
- Naujausia Lighthouse #47888544358 event=push, success, ne schedule; joje buvo 5 puslapiai / 10 device auditų, prekių puslapio nebuvo. PR #353 įtraukė jį į būsimas patikras. Lighthouse cron 27 7,9,11,13 * * 1; 2026-12-07 tikras scheduled run nepatvirtintas, kitas savaitinis langas 2026-12-14.
- Read-only Worker diagnostics #47898388979: 7 SELECT užklausos, rows_written=0, memory present; analytics needs_evidence/search_console_data_missing, topics reviewed / 0 gaps, technical-seo reviewed / 1 other, content-review needs_evidence / 1 other, Control Core needs_evidence / 4 gaps. Raw model output privatumo filtruotas, other priežastys nepatvirtintos. Issue #145 paliktas open.
- Po merge GitHub Actions push site-check run nebuvo matomas patikroje. Savininko /pettraffic-run-site-check komentaras #7493813502 įrašytas į Issue #145, bet atitinkamas bridge run dar nepatvirtintas; laikyti NEPATVIRTINTA. PR testai atlikti nepriklausomai ant identiško Git tree.
- Toliau: po kito tikro Daily-suite schedule patikrinti produkto URL Inspection rezultatą; po kito Lighthouse schedule patikrinti produkto puslapio mobile/desktop rodiklius; GA4 click events laukti tik po sutikimo ir realaus lankytojų aktyvumo; tęsti AI specialistų įrodymų spragų diagnostiką. Socialinių įrašų nepublikuoti be atskiro leidimo.

## Saugumo / publikavimo ribos
- ARO Vet svetainė, kodas, DNS, paskyros ir infrastruktūra nekeisti.
- Socialinių tinklų įrašai nepublikuoti / nesuplanuoti. Tik patikrintas Facebook profilis susietas iš Pet traffic puslapio.
- Jokios mokamos paslaugos, affiliate komisinių pažadai ar asmens identifikatoriai.
- UTM žymos tik bendram nukreipimo šaltiniui.
- PR #351 sujungtas, production puslapiai ir sitemap PATIKRINTI HTTP 200. Lighthouse run #37 yra `push` įvykis ir dar vykdomas; suplanuotas Lighthouse `schedule` atskirai nepatvirtintas.

## Kiti žingsniai
1. Stebėti GA4 `commercial_outbound_click` įvykius po lankytojų analitikos sutikimo; be sutikimo event neturi būti siunčiamas.
2. Tikrinti Search Console indeksavimą – IndexNow pateikimas nėra Google indeksavimo įrodymas.
3. Ištirti nepatvirtintus schedule ciklus ir 4 AI specialistų evidence gaps; neinterpretuoti `push` kaip `schedule`.
4. ARO Vet Facebook kryžminės reklamos juodraštis yra `docs/ARO_VET_SOCIAL_CROSS_PROMOTION.md`; publikuoti tik po atskiro leidimo.

