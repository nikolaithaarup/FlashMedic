# FlashMedic 2027 · dækning og faglig gennemgang

Denne udgave er til beskyttet afprøvning. Udgangspunktet er main ved `0cea6746`. Forløbene kan bruges til at øve en forklaring, en beregning eller en beslutning. En score giver ingen behandlingsbeføjelser. Praktiske færdigheder kræver observation og feedback.

## Hvad kan eleven øve?

| Område | Dækning | Sådan læses resultaterne |
| --- | --- | --- |
| Faglig teori | 202 emner med 1.104 trin og 981 opgaver. 160 emner har målrettet træning i banken. 42 henviser åbent til et beslægtet grundlag. | Gennemgang, bedømte svar og mundtlig selvvurdering står hver for sig. |
| Spørgsmålsbank | 561 oprindelige spørgsmål, heraf 122 revideret, og fem nye. 514 har et fagligt valgt teorimål. | Fejllisten følger seneste svar. En afbrudt træningsrunde kan genoptages i samme fane. Et uafsluttet eksamenssæt giver ingen point. |
| Flashcards | 1.994 kort. 829 kan pege på en bestemt lektion. [Prøvefordelingen](EXAM_BLUEPRINT.md) udelukker alle 543 kladder. | Selvrapporteret genkaldelse. Et åbent kort er ikke en vurdering af praktisk udførelse. |
| Patientcases | Alle 128 cases har en beslægtet lektion. 53 har en mere specifik indgang til faglig læsning. Seks særskilte forløb træner revurdering. | Seneste fejlede trin følger med over månedsskiftet. Ældre resultater uden trin-id bevares som samlede scorer. De seks nye scenarier er uden point. |
| EKG, VGAS, lægemiddelregning og auskultation | To guidede EKG-indgange, 13 regnelektioner, syv VGAS-lektioner og seks auskultationslektioner. Se [EKG](FLASHCARD_MANUAL_REVIEW_EKG.md) og [lydkilder](auscultation-audio-review.md). | Rytmespil og øvelsessvar vises særskilt fra gennemgang. De 32 interaktive billedanalyser er tilbageholdt sammen med alle 67 legacy optagelser; den særskilt kildebaserede guidede rytmeanalyse og det skematiske rytmespil bevares. |
| Skillsstationer | [16 stationer](SKILLS_STATIONS.md), 156 mundtlige spørgsmål, 83 interaktive øvelser, opfølgning, 14 praktiske tjeklister og lodtrækning af fire stationer. | Mundtlig repetition, besvarede opgaver og praktiske demonstrationer holdes adskilt. |
| Ugens udfordringer | Tre aktiviteter med særskilt forsøg for hver ejer og uge. | Lokalt forbrug og indsendt resultat er forskellige oplysninger. Synkronisering på tværs af enheder kræver forbindelse. |

[Konti, lokale data, backup og gendannelse](PROGRESS_RECOVERY_2027.md) beskriver grænserne ved kontoskift. En anonym gæstefil er knyttet til det lokale browserlager. To enheder uden kontakt kan begge nå at starte et spil. Serveren accepterer højst ét resultat for samme konto, uge og spil. Lydfiler ligger ikke i en backup. Fortællerstemme og lydklip kræver netforbindelse, når de ikke allerede er tilgængelige på enheden.

## Hovedforløbet på U/NORD

[Den publicerede LUP og målmatricen](LUP_OBJECTIVES.md) dækker 168 mål. 27 har et teoretisk grundlag, 89 er delvist dækket, 39 kræver praktisk arbejde, og 13 kræver et eksternt forløb. En ny øvelse ændrer ikke i sig selv denne vurdering.

| Mål | Afprøvning i den beskyttede udgave | Kræver fortsat vejledning |
| --- | --- | --- |
| Monitorering og pacing | Station 9 og den eksisterende pacingcase skelner mellem elektrisk respons og mekanisk capture. | Udstyr, lokal instruks, delegation og demonstration på simulator. |
| TR1.2 og TR3.2 | Cyklist påkørt. Blødning, thoraxfund, alder og gentagen ABCDE. | Praktisk traumeundersøgelse, lejring og samtidig opgavefordeling. |
| TR3.1 | Rengøringsmiddel i ansigtet. Hud, øjne og eksponering. | Værnemidler, konkret stof, lokal dekontaminering og øvelse med udstyr. |
| S4.6, S5.1 og F3.2 | Barnet bliver stille. Respiratorisk udvikling og efterfølgende beregning med et fiktivt stof. | Vurdering på barnemodel og selvstændig dobbeltekontrol. |
| F3.1 og S2.6 | Svært at vække efter en fest. Blandingsforgiftning og udvikling i respiration og bevidsthed. | Monitorering, luftvejshåndtering og regional eskalation. |
| S5.3 og TR3.2 | Et fald og en ny forvirring. Flere samtidige sygdomme og ændring fra vanligt niveau. | Klinisk vurdering med pårørende og vejleder. |
| S4.1 og K2.1 | Vil helst være alene. Kontakt, risiko, samtykke og mundtlig ISBAR. | Samtaletræning, habilitetsvurdering og konkret myndighedsansvar. |

De seks [forløb med kilder](../src/features/patientCases/encounters.ts) ligger under **Patientcases → Patientforløb**. En handling styrer næste observation eller den faglige tilbagemelding. Tallene er konstrueret til undervisning. De forudsiger ikke et behandlingsresultat. De hidtidige cases og deres fysiologiøvelser er bevaret.

## Kilder og afgrænsning

Alle 543 kladdekort har en individuel begrundelse og mindst ét HTTPS-link. De henviser til 252 forskellige adresser. Linkkontrollen viser, at en reference er anført. Den dokumenterer ikke, at alle eksterne sider er tilgængelige, eller at der foreligger en klinisk godkendelse. Nogle myndighedskilder er gennemgået via deres indekserede tekst.

- De 22 tidligere kildefattige [farmakologikort](FLASHCARD_MANUAL_REVIEW_FARMAKOLOGI.md) og de 104 resterende kladder i akutte tilstande har fået konkrete kilder. 11 af de 104 bygger alene på internationale kilder. Lokale kompetencer, visitation, lægemidler og værnemidler skal vurderes særskilt.
- For EKG er en kilde om et mønster ikke en attest for det konkrete billede. [Billedkontrollen](FLASHCARD_MANUAL_REVIEW_EKG.md) beskriver den dobbelte optagelse og de åbne brugsrettigheder. De 32 interaktive billedøvelser og alle legacy optagelser er tilbageholdt i den aktuelle kandidat; se billedkontrollen.
- I kørekortsdelen er undervisningsplanen for [kategori C og D](https://www.fstyr.dk/publikationer/undervisningsplan-for-kategori-c-og-d), [færdselsloven](https://www.retsinformation.dk/eli/lta/2026/118), [udrykningsbekendtgørelsen](https://www.retsinformation.dk/eli/lta/2024/588) og [reglerne fra nytår](https://www.retsinformation.dk/eli/lta/2026/1168) adskilt fra eksempler til drøftelse med en kørelærer.
- Den automatiske kontrol af alle 1.994 kort finder 368 signaler på 339 kort. De vedrører kategoriske formuleringer (206), doser eller grænser (59) og procedurer (103). Gennemgå påstandene med en fagansvarlig, også på de tidligere godkendte kort.
- Mediekontrollen omfatter 435 statiske henvisninger til 361 filer i appen og alle 50 lydfiler i auskultation. Indtaling fra nettet kræver forbindelse, hvis optagelsen ikke allerede findes på enheden. Kun den frigivne mediesamling er aktiveret i forhåndsvisningen. Særskilt beskyttede optagelser afprøves i den isolerede test.

## Før eventuel frigivelse

- Gennemgå [redaktionelle signaler pr. id](LEARNING_EDITORIAL_REVIEW.md). 148 af 231 oprindeligt markerede spørgsmål har fortsat mindst ét af de to sproglige signaler. Et signal kræver læsning i sammenhæng. De fem nye spørgsmål indgår ikke i før- og eftertallene.
- Få særskilt klinisk vurdering af billedfacit, medicin, børne- og voksenalgoritmer, traume, cases og de lokale procedurer. De to elevark støtter emnevalget. U/NORD eller klinisk ansvarlig skal vurdere stationsform, facit og demonstration. Ingen automatisk godkendelse af en procedure følger af et internationalt læremiddel.
- Afklar brugsvilkårene for LITFL-sporet og faglig identitet før eventuel genåbning af de 67 tilbageholdte EKG-billedkort. Den aktuelle eksport indeholder ikke optagelserne.
- Ingen synkroniserede manuskripter eller lydfiler er ændret. Korrektion af den indtalte hjerteforklaring følger særskilt [PR 45](https://github.com/nikolaithaarup/FlashMedic/pull/45). [PR 46](https://github.com/nikolaithaarup/FlashMedic/pull/46) om rangliste og privatliv er også separat.
- Afprøv på fysisk iPhone i Safari og installeret tilstand. Kontrollér lyd efter afbrydelse, skærmlås, hastighed, spoling, spørgsmål, to sekunders sideskift og genstart uden net. Gentag på en foldbar enhed med aktivt højre skærmindryk, rotation, forstørret tekst og åbent tastatur. WebKit på Linux kan ikke bekræfte disse enhedsfunktioner.
- Brug kun syntetiske konti på emulator. Gennemfør to samtidige cases, skift bruger i én fane, afbryd net under lagring og kontrollér efter genforbindelse, at alle forsøg står præcis én gang hos den rette ejer. Afprøv separat kontoens rigtige loginflow i et godkendt testmiljø.
