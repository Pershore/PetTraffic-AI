# Pet traffic – handover 2026-12-07

## Tikslas
Atkurti vartotojo aiškiai patvirtintą ARO Vet Vaistinė prekių reklamą Pet traffic svetainėje, išlaikant nepriklausomą veterinarinį turinį ir 0 €/mėn. papildomų paslaugų biudžetą.

## Dabartinė būsena
- PR #351: https://github.com/Pershore/PetTraffic-AI/pull/351
- Branch: `feat/restore-arovet-promotions-20261207`
- Base: main HEAD `685b863431539064f8664d8cdc4737c4d53efd11`
- Head: `2bd012408b73533219785374cf9fe43890e86e2c`
- PR atviras; production dar nepakeista.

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
- Cloudflare Pages PR preview bot patvirtino successful deploy commit `2bd0124`: https://d3138bb8.pettraffic-ai.pages.dev/.
- Preview vizualiai nepatikrintas, nes teksto naršyklės įrankis jo nepasiekė. Struktūrinė validacija ir Cloudflare preview deploy patikrinti.

## Saugumo / publikavimo ribos
- ARO Vet svetainė, kodas, DNS, paskyros ir infrastruktūra nekeisti.
- Socialinių tinklų įrašai nepublikuoti / nesuplanuoti. Tik patikrintas Facebook profilis susietas iš Pet traffic puslapio.
- Jokios mokamos paslaugos, affiliate komisinių pažadai ar asmens identifikatoriai.
- UTM žymos tik bendram nukreipimo šaltiniui.
- PR #351 merge ir production deploy dar laukia.

## Kiti žingsniai
1. Užbaigti PR #351, išlaikyti visus patikrinimus žalius.
2. Po merge patikrinti Cloudflare Pages production deploy, homepage, `/rekomenduojamos-prekes.html`, sitemap ir pagrindinius senus 301.
3. Patikrinti, kad GA4 `commercial_outbound_click` atsiranda tik po sutikimo; be sutikimo event neturi būti siunčiamas.
4. Paruošti ARO Vet Facebook įrašą, kuris nukreiptų į Pet traffic gidus. Publikuoti tik po atskiro leidimo.

