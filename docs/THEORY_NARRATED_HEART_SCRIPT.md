# Fra impuls til hjerteslag: manuskript til fortællepilot

Status: én beskyttet udviklingspilot til **Elev**. Manuskript og faglige kilder er gennemgået med AI den 15. december 2026. Det er ikke uafhængig klinisk eller didaktisk godkendelse. Faglig teori er fortsat under den eksisterende offentlige release hold.

Manuskriptet indeholder **139 ord**, talt som ord adskilt af mellemrum. Målet er omtrent ét minuts rolig, naturlig dansk fortælling. Der findes endnu ingen endelig MP3, og hverken varighed, tidskoder eller synkronisering er målt. Frasegrænserne nedenfor er et redaktionelt udkast; de er ikke en færdig cue-fil.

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

Pilotens figur er et originalt FlashMedic-skema i SVG med særskilte lag for kamre, knuder, ledningsforløb, elektrisk fremhævning og mekanisk markering. Den genbruger eller aftegner ikke den eksisterende Servier-rasterfigur. En tilsvarende native-visning med tydelige danske labels skal bevare orientering, rækkefølge og hovedpointer, når SVG-animationen ikke er tilgængelig.

Den synlige modeltekst ved figuren er: **“Skematisk forløb – ikke i virkelig tid.”** Den skal også være tilgængelig ved reduceret bevægelse og uden lyd. Tegningens tempo følger undervisningen, ikke impulsens fysiologiske ledningstid. Ingen animationsvarighed, pause eller afspilningshastighed må aflæses som fysiologisk timing. Der angives ingen millisekunder eller fysiologisk målestok for den viste AV-forsinkelse.

## Fuldt manuskript og ordrette undertekstfraser

Tabellen indeholder hele oplæsningen, i rækkefølge og uden udeladelser. Ved sammenkædning med ét mellemrum mellem fraserne er kolonnen **Ordret tekst** den fulde transskription. Samme ord skal bruges som undertekster. Cue-ID'erne angiver kun rækkefølge og tilhørsforhold; de indeholder ingen timing.

| Cue-ID | Trin-ID | Ordret tekst |
| --- | --- | --- |
| `overview-01` | `overview` | Se først hjertet som en helhed. |
| `overview-02` | `overview` | Et normalt hjerteslag begynder med elektrisk aktivitet, som sætter musklen i gang. |
| `overview-03` | `overview` | Følg impulsens vej gennem ledningssystemet. |
| `sinus-01` | `overview` | Her, øverst i højre forkammer, |
| `sinus-02` | `sinus` | ligger sinusknuden. |
| `sinus-03` | `sinus` | Den starter normalt impulsen. |
| `atria-01` | `atria` | Impulsen breder sig gennem begge forkamre, atrierne, |
| `atria-02` | `atria` | og udløser deres sammentrækning. |
| `av-01` | `av` | Så når den AV-knuden. |
| `av-02` | `av` | Her går ledningen kortvarigt langsommere, |
| `av-03` | `av` | så forkamrene kan afslutte deres sammentrækning, før hjertekamrene aktiveres. |
| `av-04` | `av` | Pausen på tegningen er ikke vist i virkelig tid. |
| `his-01` | `his` | Derefter fortsætter impulsen gennem His’ bundt ned i skillevæggen. |
| `branches-01` | `branches` | Bundtet deler sig i en højre og en venstre ledningsgren, |
| `branches-02` | `branches` | én mod hvert hjertekammer. |
| `purkinje-01` | `purkinje` | Via Purkinjefibrene fordeles impulsen hurtigt til hjertekamrenes muskelceller. |
| `purkinje-02` | `purkinje` | Det gør den elektriske aktivering af de to hjertekamre hurtig og koordineret. |
| `contraction-01` | `contraction` | Læg mærke til forskellen: Først aktiveres muskelcellerne elektrisk. |
| `contraction-02` | `contraction` | Derefter trækker de sig sammen. |
| `contraction-03` | `contraction` | Den elektriske impuls er signalet; |
| `contraction-04` | `contraction` | selve sammentrækningen er hjertets mekaniske arbejde. |

Frasegrænserne er mulige undertekstskift, ikke påbudte talepauser. Fortælleren skal fx lade “Her, øverst i højre forkammer, ligger sinusknuden” og de to fraser om ledningsgrenene flyde som hele sætninger. Tonen er rolig og forklarende. Den korte AV-forsinkelse fremhæves i billedet; der skal ikke indsættes en unaturligt lang stilhed i fortællingen.

## Timing, når den faktiske lyd findes

Den nuværende leverance består af et ordret manuskript og mulige frasegrænser. En manuel tekstvisning kan følge samme rækkefølge, men må ikke præsenteres som lydsynkroniseret afspilning.

Når den endelige, godkendte lydfil er til rådighed:

1. Mål den faktiske filvarighed. “Omtrent ét minut” er et mål, indtil denne måling findes.
2. Aflyt filen, og sæt start og slut for hver frase ved de faktisk udtalte ord. Frasegrænserne kan justeres, hvis en undertekst ellers skifter midt i et naturligt sprogligt forløb. Ordlyden skal fortsat svare til optagelsen.
3. Knyt de otte visuelle trin til deres faktisk indtalte fraser. Kontrollér især navnet Sinusknuden, AV-forsinkelsen, forgreningen og overgangen til sammentrækning.
4. Kontrollér undertekster, fuld transskription og billede ved almindelig afspilning, pause, søgning frem og tilbage og reduceret bevægelse. Efter en klipning eller en ny indtaling skal cue-tiderne kontrolleres igen.

Der leveres ingen opdigtede sekundtal, tomme lydklip eller påstand om færdig synkronisering. Denne opgave har ikke fremstillet en stemme, kontaktet en TTS-tjeneste eller udgivet lyd.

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
