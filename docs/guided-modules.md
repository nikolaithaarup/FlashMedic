# VGAS & CRP og Lægemiddelregning

Begge forløb åbnes fra forsiden eller sidemenuen. Du kan træne og slå op med det samme. Under **Alle lektioner** kan du vælge et bestemt emne, også som gæst. Se [kilder, uddannelsesmål og punkter til faglig gennemgang](guided-module-sources.md).

## Hvad er bevaret, flyttet og erstattet?

| Område | Bevaret | Flyttet | Erstattet |
| --- | --- | --- | --- |
| [VGAS & CRP](../src/features/bloodGasTraining/guidedGas.ts) | De syv led i Syre-base-metoden, opslag, 18 tolkningscases og 16 mønstercases med [reviderede facitter](vgas-practice-audit.md) | Opslagsværk har sin egen side. Begge trænere er tilgængelige under Træning og efter en relevant lektion. | De syv læsekort indgår nu i ét forløb med gradvis visning af prøvesvar, eksempler og spørgsmål. |
| [Lægemiddelregning](../src/features/drugCalc/guidedDrug.ts) | De 13 træningsemner, variantsystemet, sprøjten, tolerancerne og Formler og eksempler | Træn beregninger åbner blandet træning, emnegrupper eller selvvalgte emner. Formler og eksempler ligger under Slå op. | Teori, Træning og Slå op har hver sin gruppe. Under en opgave står Vis hjælp og Tjek svar nederst. Emneskift gælder fra næste opgave. |
| [Afspiller](../src/features/guidedModules/ModulePlayer.tsx) | Visning og bedømmelse af fælles opgavetyper, trinanimation, fremgangscirkel og lokal lagring fra Faglig teori | Forløbene har egne indgange og egen fremgang. | De nye opgavetyper til udskrifter, enheder og sprøjter supplerer de fælles spørgsmål. |

## Forløb og træning

**VGAS & CRP** følger en fiktiv prøve fra prøvetype til overlevering. Eleven skelner mellem aflæsning, tolkning og det, der fortsat er uafklaret.

| Lektion | Træner |
| --- | --- |
| 1. Prøvetype og begrænsninger | Tolk en blodgas |
| 2. Syre-base-metoden med pH, pCO₂, HCO₃⁻ og BE | Tolk en blodgas |
| 3. Fire grundmønstre | Forudsig værdier |
| 4. Kompensation og blandede billeder | Forudsig værdier |
| 5. Laktat, elektrolytter og glukose | Tolk en blodgas |
| 6. CRP som selvstændig prøve | Forudsig værdier |
| 7. Fra prøvesvar til overlevering | Tolk en blodgas |

Ved start fra en lektion kommer de relevante cases først i den blandede rækkefølge. De øvrige cases er fortsat tilgængelige. Ved direkte start blandes hele sættet som før.

**Lægemiddelregning** bruger de samme fire spørgsmål i hvert eksempel. Hvad skal du finde? Passer enhederne sammen? Hvordan regner du det ud? Giver svaret mening?

| Lektion | Valgt emne i den eksisterende generator |
| --- | --- |
| 1. Enheder og decimalkomma | `conversion` |
| 2. Styrken på etiketten | `strength` |
| 3. Procent på posen | `percentage` |
| 4. Dosis, styrke og volumen | `dose` |
| 5. Træk op i sprøjten | `volume` |
| 6. Fortynding | `dilution` |
| 7. Infusionshastighed | `infusion` |
| 8. Tid | `time` |
| 9. Dråber pr. minut | `drops` |
| 10. Iltflaskens varighed | `oxygen` |
| 11. Fra vægt til pumpe | `multiStep` |
| 12. Find regnefejlen | `errorCheck` |
| 13. Modificeret Parkland | `infusion` i den frie opgavebank. Den målrettede runde bruger kun modificeret Parkland. |

Tabletter kan vælges særskilt i træning og opslag. **Træn fortynding** starter eksempelvis første fortyndingsopgave uden en ekstra menu. **Tilbage til teorien** vender tilbage til den afsluttede lektion.

## Fra støtte til selvstændig træning

Efter en lektion åbner den første knap tre opgaver om det valgte emne. Støtten bliver mindre undervejs. Efter svaret bliver facit og forklaring stående, til eleven går videre. Efter en fejl kan eleven prøve de samme færdigheder med nye tal eller cases. **Fri træning** åbner direkte i den oprindelige træner. På forsiden kan eleven stadig vælge en træner uden at have set en lektion.

| Markering | Betydning |
| --- | --- |
| Gennemgået | Alle trin i lektionen er afsluttet. En vellykket gentagelse af kun de missede opgaver giver også denne markering. |
| Skal øves | Der var fejl i den seneste runde eller i et senere tjek i lektionen. |
| Mestret | Alle tre svar i den seneste fulde runde var korrekte, og der er ingen senere urettede fejl. Markeringen beskriver kun denne øvelse. |

Begge fag har en frit tilgængelig simulation med fem trin og seks fiktive cases på skift. **Fra blodgas til overlevering** går fra aflæsning til tolkning og overlevering med forbehold. **Gør medicinen klar** kombinerer etiketter, beregning, valg af sprøjte, optræk og kontrol. Se [Lægemiddelregning og modificeret Parkland](drug-rounds.md) og [ændringer i VGAS](vgas-practice-audit.md).

## Fremgang og links

- Start på `#/vgas` eller `#/drug-calculation`. De gamle links til `#/vgas/values`, `#/vgas/patterns`, `#/drug-calculation/practice` og `#/drug-calculation/theory` virker stadig.
- `#/vgas/learn?lesson=gas-method` og `#/drug-calculation/learn?lesson=drug-dilution` er eksempler på direkte links. Kun kendte lektions-id'er kan styre træningsvalget. Trinnets id kan bruges til senere indtaling. Der er ingen nye lydfiler.
- **Tjek svar** fastholder svaret og forklaringen. **Næste trin** gemmer trinnet og går videre. En gennemført lektion viser, at eleven har arbejdet sig gennem alle trin. Træningsresultater tælles fortsat særskilt.
- Fortsæt åbner det første uafsluttede trin i den senest besøgte uafsluttede lektion eller den første resterende lektion. En afsluttet lektion åbner på afslutningssiden med mulighed for at gentage den.
- Der gemmes lokalt under `flashmedic:guided-module:v1:<modul>:<bruger>`. Gæst, brugerprofiler og Faglig teori har hver deres nøgler. [Synkronisering mellem enheder](guided-module-sync.md) har egne regler og er slået fra som standard.
- En afbrudt træningsrunde kan fortsættes fra oversigten. Varianten og opgavevalget følger forsøget, så en ny indlæsning ikke skifter case. Eksempelvis åbner `#/drug-calculation/round?lesson=drug-dilution` en fortyndingsrunde. Simulationerne findes på `#/vgas/simulation` og `#/drug-calculation/simulation`.

## Gentag kontrollen

Kør i projektets rod med projektets sædvanlige afhængigheder og Playwright. Brug en lokal webeksport med teori slået til for også at kontrollere EKG-introduktionen.

```sh
npx tsc --noEmit
npm run lint
npm run validate:blood-gas
npm run validate:drug-calc
npm run validate:learning
EXPO_PUBLIC_THEORY_RELEASE=true npm run build:web
EXPO_PUBLIC_THEORY_RELEASE=true node scripts/testBrowserAudit.mjs --guided-modules
```

`npm run test:guided-modules` kører de afgrænsede indholds-, rute- og regnetest uden browser. Browserkontrollen bruger en lokal gæst og blokerer eksterne forespørgsler. Den fulde browserkontrol uden flaget medtager også WebKit.
