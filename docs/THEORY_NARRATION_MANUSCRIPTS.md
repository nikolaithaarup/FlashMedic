# Danske indtalingsmanuskripter

Se [den kliniske kildegennemgang af 21. december 2026](THEORY_CLINICAL_REVIEW_2026-12-21.md) for rettelser, kilder og uafklarede lokale forhold.

Kør `npm run manuscripts` for at oprette en ny pakke i `artifacts/manuskripter`. En eksisterende mappe bliver aldrig overskrevet. Vælg eventuelt et nyt mappenavn med `npm run manuscripts -- artifacts/ny-gennemgang`.

- Læs `Laes-mig.md` for en emneoversigt og åbn de enkelte manuskripter for at se billedskift og stop.
- Indtal kun teksten i de nummererede tekstfiler. Hver fil hører til ét trin eller ét spørgsmål. Brug en kort indledende pause før første ord.
- Brug `manifest.json` til at finde lektion, trin, markering og opgave. Et mærke som `frame:1` henviser til det andet valg i modellen. `item:0` er diagrammets første punkt. Tal alene henviser til de lokale billedmarkører. Navngivne områder henviser til anatomiregistret.
- Ved `question` skal afspilleren vente på elevens svar og manuelle skift. Ved `scenario` fortsætter eleven selv i casen. Opfind aldrig en fælles lydsti gennem forskellige valg. Emnetestens selvstændige opgaveklip må kun afspilles ved det aktuelle spørgsmål.
- Kontrollér de indtalte fagudtryk og tal. Mål start, slut og billedskift på den faktiske lydfil. Kontrollér underteksterne ord for ord og afprøv pause, gentagelse og spoling før aktivering.

## Omfang pr. 21. december 2026

Ved eksporten er 185 af de 201 guidede teorilektioner registreret i lydoversigten. Hjertepiloten `fra-impuls-til-hjerteslag` svarer til `cardiac-cycle`. Kun de 16 øvrige emner er med i den nye teorioptagelse. Manuskripterne dækker også de 7 lektioner i VGAS og CRP og de 13 i lægemiddelregning. De gennemregnede eksempler indeholder mellemregninger og kontrol. Øvelsernes facit og feedback er udeladt.

Den særskilte EKG-mappe indeholder grundforløbet og 11 guidede rytmegennemgange. EKG-afspilleren henter sin egen lydoversigt. Kontrollér derfor eksisterende lyd før ny indtaling. Gennemgangene forklarer svarene og hører kun til den valgfri gennemgang.

## Vedligeholdelse

Kør `npx tsx scripts/testManuscripts.ts` efter en ændring. Kataloget og de eksisterende undervisningstekster er udgangspunktet. De mundtlige tilpasninger, mellemregninger og manuskripter til hvert billedskift ligger i `scripts/manuscripts/spoken.ts`. Nye billedmodeller skal have en taletekst per billede. Udtaleregler og visuelle stikord vedligeholdes i samme mappe. Materialet skal gennemgås fagligt og sprogligt inden indtaling.

Eksporten ændrer hverken eksisterende lyd, tekstning eller fremdrift. Den foretager ingen netværkskald og genererer ingen stemme eller tidskoder.
