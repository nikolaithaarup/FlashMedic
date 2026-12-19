# VGAS & CRP · gennemgang af træningsopgaverne

19. december 2026. Sammenligningen tager udgangspunkt i `1d6278e`. Alle cases er opdigtede. Både [teori](../src/features/bloodGasTraining/guidedGas.ts), opslag og træning bruger nu de [samme øvelsesintervaller](../src/features/bloodGasTraining/gasReferences.ts). [Kilder og lokale forbehold](guided-module-sources.md) gælder for alle opgaver. Intervallerne er til undervisning. Kliniske beslutningsgrænser kan være anderledes.

## Tolk en blodgas

[Alle 18 cases](../src/features/bloodGasTraining/bloodGasTrainingCases.ts) har bevaret deres id. De første otte bruger stadig [eksemplerne i opslagsværket](../src/features/bloodGasTraining/bloodGasTheoryContent.ts). Sammenlign hvert tal med den viste prøvetype og det viste interval. Begge endepunkter tæller med i et lukket interval. For CRP er grænsen under 5 mg/L. Et svar på præcis 5 mg/L er derfor forhøjet i opgaven.

Fem målinger var markeret høje eller lave inde i de viste venøse intervaller. De fremhævede rækker viser de tre berørte cases. Vi har justeret de syntetiske tal, så det tilsigtede mønster kan aflæses. Andre justeringer får pH, pCO₂, aktuelt bikarbonat og standard-BE til at stemme indbyrdes. pH er uden enhed. pCO₂ er i kPa. De øvrige ændrede tal er i mmol/L.

Kolonnen »Ændret facit« angiver nye svar på rækker, hvor »Usikker« tidligere var facit. En streg betyder, at tal eller facit er uændret. Id'erne har alle præfikset `trainer-`.

| Case | Tal før → nu | Ændret facit for de viste tal |
| --- | --- | --- |
| `normal-ish` | – | – |
| `metabolic-acidosis` | HCO₃⁻ 13 → 12, BE −13 → −16 | Laktat 2,1 over intervallet |
| `respiratory-acidosis` | BE +1 → −1 | HCO₃⁻ 26 og BE −1 i intervallet |
| `respiratory-alkalosis` | pCO₂ 3,5 → 4,1, HCO₃⁻ 21 → 23, BE −2 → −1 | HCO₃⁻ og BE i intervallet |
| `hyperglycaemic-acidosis` | HCO₃⁻ 11 → 10, BE −15 → −18 | K⁺ 5,3 over intervallet |
| `hypoperfusion-lactate` | BE −8 → −10, HCO₃⁻ 18 → 16 | pCO₂ 4,7 lav |
| `inflammation-crp` | – | Laktat 1,8 og glukose 7,5 i intervallet |
| `renal-electrolyte` | BE −10 → −12 | – |
| `metabolic-acidosis-compensating` | HCO₃⁻ 15 → 13, BE −11 → −14 | – |
| `respiratory-acidosis-compensated` | **pCO₂ 7,6 → 8,5, HCO₃⁻ 30 → 34, BE +4 → +8** | pH 7,34 i intervallet |
| `mild-respiratory-alkalosis` | pCO₂ 3,9 → 4,3, HCO₃⁻ 22 → 23 | HCO₃⁻ i intervallet |
| `lactate-near-reference-ph` | HCO₃⁻ 21 → 20, BE −4 → −6 | HCO₃⁻ og pCO₂ 4,9 lave |
| `hyperglycaemia-without-acidosis` | BE 0 → −1 | – |
| `crp-isolated` | BE +1 → 0 | – |
| `hyponatraemia` | – | – |
| `renal-hyperkalaemia-mild-acidosis` | **pH 7,31 → 7,28**, BE −6 → −8 | – |
| `borderline-values` | pCO₂ 6,1 → 5,8, HCO₃⁻ 25 → 24 | pH 7,35, pCO₂ 5,8, BE −2 og laktat 2,0 i intervallet |
| `mixed-acidotic-picture` | pH 7,20 → 7,12, **pCO₂ 7,2 → 8,1**, HCO₃⁻ 17 → 20, BE −9 → −10 | – |

Der gives fortsat ét point pr. værdi og ét for hver af de tre vurderinger. Et tal med en angivet grænse kan klassificeres entydigt. Derfor udgår »Usikker« både for de viste tal og for pH-status. For pH-status var det tidligere et accepteret alternativ i `respiratory-acidosis-compensated`, `lactate-near-reference-ph` og `borderline-values`. I alle tre ligger pH i intervallet.

Den samlede vurdering er stadig et skøn. I `hyperglycaemia-without-acidosis` er det nye svar »Høj glukose uden tydelig acidose«. Glukose er 19 mmol/L, mens pH, bikarbonat og BE ligger i intervallet. Det tidligere facit var »Blandet eller usikkert mønster«. De øvrige mønstre og de accepterede alternativer for hovedpåvirkning og mønster er bevaret. Tidligere resultater genberegnes ikke.

## Forudsig værdier

[De 16 forudsigelser](../src/features/bloodGasTraining/bloodGasPatternTrainingCases.ts) starter nu med symptomer og konkrete forudsætninger. Titlen med det forventede mønster indgår ikke i spørgsmålet. Et bud på retningen er ikke en måling. Derfor kan »Usikker« og andre sandsynlige svar give point. Hver værdi giver højst ét point. Alle oprindelige hovedsvar og alternativer er bevaret. Tabellen viser kun **nye** accepterede svar. Id'erne har præfikset `pattern-`.

| Case | Nye accepterede svar | Begrundelse |
| --- | --- | --- |
| `primary-metabolic-acidosis` | pH i intervallet | Kompensation kan begrænse faldet. |
| `respiratory-acidosis` | pH usikker, BE i intervallet eller høj | Varigheden og graden af kompensation er ukendt. |
| `respiratory-alkalosis` | pH usikker, BE i intervallet eller lav | Varigheden og graden af kompensation er ukendt. |
| `hyperglycaemic-acidosis` | Glukose usikker, K⁺ i intervallet | Ketoacidose kan optræde uden markant hyperglykæmi. Kalium i plasma kan ligge i intervallet trods mangel. |
| `elevated-lactate` | Laktat usikker | Tegn på dårlig perfusion afgør ikke laktatværdien. |
| `inflammation-crp` | CRP usikker | Reaktion og tidsforløb varierer. |
| `renal-electrolyte` | – | – |
| `hyponatraemia` | pH og HCO₃⁻ usikre | Vandindtag fastlægger ikke syre-base-status. |
| `broadly-unremarkable` | pH, pCO₂, HCO₃⁻, BE og laktat usikre | En upåfaldende klinisk vurdering udelukker ikke afvigende tal. |
| `mixed-uncertain` | – | – |
| `metabolic-acidosis-compensation` | pH usikker | Vi kender ikke graden af kompensation. |
| `hyperglycaemia-without-acidosis` | Glukose usikker | Tørst og hyppige vandladninger er uspecifikke. |
| `crp-with-unremarkable-vgas` | CRP usikker | Feber fortæller ikke, hvor høj CRP bliver. |
| `lactate-after-strain` | Laktat og pH usikre | Belastningens omfang og tidspunktet har betydning. |
| `renal-hyperkalaemia` | K⁺ usikker | Nedsat udskillelse øger risikoen, men værdien kræver en måling. |
| `mixed-respiratory-circulatory-strain` | Laktat usikker | Puls og kapillærrespons kan ikke fastslå laktatniveauet. |

`hyperglycaemia-without-acidosis` er nu knyttet til sit eget mønster i stedet for `normalish`. Det ændrer ingen point i forudsigelsen. Hvad der er et rimeligt alternativ, er et undervisningsvalg. Lad en underviser gennemgå især kompensation, de kombinerede mønstre og usikre forudsigelser inden frigivelse.

## Kontrol

[Indholdstesten](../scripts/testGuidedGas.ts) anvender en uafhængig tabel med intervaller og svar. Den kontrollerer alle målinger, alle mulige facitter i de 16 forudsigelser, de syv lektioner med korte øverunder og seks fiktive overleveringer. `npm run validate:blood-gas` kontrollerer desuden id'er, valgmuligheder og kortbunker.

Kun indholdstesten laver et overslag over sammenhængen mellem tallene. Med pCO₂ i kPa ved 37 °C bruges HCO₃⁻ ≈ 0,23 × pCO₂ × 10^(pH − 6,1). Standard-BE anslås som HCO₃⁻ − 24,8 + 16,2 × (pH − 7,4). Når pCO₂ mangler, kontrolleres BE med det viste bikarbonat. Testen tillader en forskel under 0,6 mmol/L for afrundede udskrifter. Det er en teknisk kontrol af fiktive tal. Den validerer hverken en klinisk tolkning eller et bestemt apparat.

- [Henderson–Hasselbalch, ligning 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC9596322/) og [opløselighed for CO₂, ligning 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC8000709/) ligger til grund for overslaget over aktuelt bikarbonat.
- [Siemens Healthineers, BGEM Test Card Specifications, afsnit 12, PDF s. 61](https://content.doclib.siemens-healthineers.com/rest/v1/view?document-id=705835#page=61) angiver beregningen af BE(ecf). BE i blod og standard-BE kan beregnes forskelligt.
