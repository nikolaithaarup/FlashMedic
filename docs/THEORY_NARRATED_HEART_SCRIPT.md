# Fra impuls til hjerteslag: manuskript til fortællepilot

Nikolais egen optagelse, 17. december 2026. Kun til beskyttet gennemgang. Teksten gengiver også talesproglige afvigelser. Se lyttebemærkningerne i [pilotens dokumentation](THEORY_NARRATION_PILOT.md).

Fagligt grundlag, kildeafgrænsninger og den originale FlashMedic-figurs ophav findes i [theory-narrated-heart-sources.md](theory-narrated-heart-sources.md).

## Formål og fast rækkefølge

Eleven skal kunne følge den normale elektriske impuls fra sinusknuden til hjertekamrenes muskelceller, udpege AV-knudens korte forsinkelse og skelne aktivering fra sammentrækning. Det er en introduktion til det eksisterende emne `cardiac-cycle`, ikke en ny rytme- eller behandlingsalgoritme.

| Trin-ID | Én selvstændig hovedpointe | Visuelt fokus og rækkefølge |
| --- | --- | --- |
| `overview` | Elektrisk aktivitet starter et normalt hjerteslag. | Vis hele pilotens originale hjerteskema roligt. Giv plads til orientering, før en enkelt struktur fremhæves. |
| `sinus` | Sinusknuden starter normalt impulsen. | Fremhæv sinusknuden i højre forkammer, og vis navnet Sinusknuden ved ordene “ligger sinusknuden”. Patientens højre side ligger til venstre i tegningen. |
| `atria` | Impulsen spreder sig gennem begge forkamre. | Lad en skematisk elektrisk fremhævning brede sig gennem begge forkamre. Hold den adskilt fra en eventuel mekanisk markering. |
| `av` | AV-knuden forsinker impulsen kort. | Fremhæv AV-knuden. Vis en tydelig, kort forsinkelse ved frasen “Her går ledningen kortvarigt langsommere”. Brug fx en rolig intensivering og teksten “Langsommere ledning”. |
| `his` | His’ bundt fører impulsen videre mod hjertekamrene. | Følg His’ bundt fra AV-knuden mod skillevæggen, før forgreningen fremhæves. |
| `branches` | Højre og venstre ledningsgren fordeler impulsen. | Fremhæv begge ledningsgrene i samme trin, med patientens sider som reference. |
| `purkinje` | Purkinjefibrene fordeler impulsen til hjertekamrenes muskelceller. | Følg de fine forgreninger, og markér den efterfølgende elektriske aktivering af hjertekammermusklen. |
| `contraction` | Elektrisk aktivering kommer før sammentrækningen. | Vis forskellen mellem elektrisk aktivering og efterfølgende sammentrækning. En eventuel mekanisk bevægelse kommer efter aktiveringen og får sin egen betegnelse. |

Hovedpointen skal give mening alene, også i en manuel tekstvisning. Den er ikke en erstatning for ordrette undertekster. Trinoverskrifter, hovedpointer og knaptekster læses kun op, hvis de står i manuskriptet nedenfor.

Piloten bruger de uændrede Servier Medical Art-illustrationer Heart og Heart conduction (CC BY 4.0) med separate fremhævninger for knuder, elektrisk aktivering og efterfølgende mekanisk sammentrækning. Den viser ikke ledningshastighed eller forsinkelsens størrelse. Samme visning bruges i web og native.

Den synlige modeltekst ved figuren er: **“Skematisk forløb – ikke i virkelig tid.”** Den skal også være tilgængelig ved reduceret bevægelse og uden lyd. Tegningens tempo følger undervisningen, ikke impulsens fysiologiske ledningstid. Ingen animationsvarighed, pause eller afspilningshastighed må aflæses som fysiologisk timing. Der angives ingen millisekunder eller fysiologisk målestok for den viste AV-forsinkelse.

## Fuldt manuskript og ordrette undertekstfraser

Tider i sekunder fra optagelsens start. Trin angiver, hvor sætningen hører til. Figuren følger de enkelte ord.

| Cue-ID | Trin-ID | Start | Ordret tekst |
| --- | --- | --- | --- |
| `overview-01` | `overview` | 1.78 | Se først hjertet som en helhed. |
| `overview-02` | `overview` | 4.62 | Et normalt hjerteslag begynder med elektrisk aktivitet, |
| `overview-02b` | `overview` | 8.24 | som sætter musklen i gang. |
| `overview-03` | `overview` | 10.69 | Følg impulsens vej igennem ledningssystemet. |
| `sinus-01` | `sinus` | 15.03 | Her, øverst i højre forkammer, |
| `sinus-02` | `sinus` | 17.63 | ligger sinusknuden. |
| `sinus-03` | `sinus` | 19.83 | Den starter normalt impulsen. |
| `atria-01` | `atria` | 22.13 | Impulsen breder sig igennem begge forkamre, atrierne, |
| `atria-02` | `atria` | 26.69 | og udløser deres sammentrækningen. |
| `av-01` | `av` | 29.88 | Så når den AV-knuden. |
| `av-02` | `av` | 32.62 | Her går ledningen kortvarigt langsommere, |
| `av-03` | `av` | 36.03 | så forkamrene kan afslutte deres sammentrækning, |
| `av-03b` | `av` | 38.83 | før hjertekamrene aktiveres. |
| `av-04` | `av` | 41.54 | Pausen på tegningen er ikke vist i virkelig tid. |
| `his-01` | `his` | 45.91 | Derefter fortsætter impulserne |
| `his-01b` | `his` | 47.95 | igennem His’ bundt ned i skillevæggen. |
| `branches-01` | `branches` | 51.93 | Bundtet deler sig i en højre og en venstre ledningsgren, |
| `branches-02` | `branches` | 55.65 | én mod hvert hjertekammer. |
| `purkinje-01` | `purkinje` | 58.9 | Via Purkinjefibrene fordeles impulsen |
| `purkinje-01b` | `purkinje` | 61.82 | hurtigt til hjertekamrenes muskelceller. |
| `purkinje-02` | `purkinje` | 65.19 | Det gør den elektriske aktivering |
| `purkinje-02b` | `purkinje` | 67.38 | af de to hjertekamre hurtig og koordineret. |
| `contraction-01` | `contraction` | 71.56 | Læg mærke til forskellen. |
| `contraction-01b` | `contraction` | 73.41 | Først aktiveres muskelcellerne elektrisk. |
| `contraction-02` | `contraction` | 76.87 | Derefter trækker de sig sammen. |
| `contraction-03` | `contraction` | 79.36 | Den elektriske impuls er signalet. |
| `contraction-04` | `contraction` | 82.3 | Selve sammentrækningen er hjertets mekaniske arbejde. |

## Afsluttende forståelsestjek

**Spørgsmål:** Hvor bremses impulsledningen kort?

| Svar-ID | Synligt svar | Facit |
| --- | --- | --- |
| `sinus` | Sinusknuden | Forkert |
| `av` | AV-knuden | Rigtigt |
| `purkinje` | Purkinjefibrene | Forkert |

**Feedback ved rigtigt svar:** “Rigtigt. I AV-knuden ledes impulsen langsommere. Det giver tid til, at forkamrene kan afslutte deres sammentrækning, før hjertekamrene aktiveres.”

**Feedback ved forkert svar:** “Ikke helt. Den korte forsinkelse ligger i knuden mellem forkamrenes aktivering og His’ bundt. Se forløbet igen, og prøv igen.”

Efter forkert svar tilbydes **“Prøv igen”** og **“Se AV-knuden igen”**. Repetition vender tilbage til `av`; en tilgængelig tekstforklaring skal kunne bruges uden lyd og bevægelse. Et nyt forsøg rydder kun dette lokale svar. Øvelsen ændrer ingen eksisterende QBank-facit, statistik eller kompetencevurdering.

Spørgsmålet prøver den samme afgrænsede relation som den eksisterende opgave `theory-heart-conduction-location`, hvor facit også er `av`. Kildens begrundelse er langsommere impulsledning i AV-knuden, ikke et fuldstændigt ledningsstop eller en bestemt længde af den viste pause. Se kildegrundlaget i den tilhørende kildenote.
