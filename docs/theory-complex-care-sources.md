# Ældre, psykiatri og kommunikation – guided forløb og evidens

Kildekontrol: **14. december 2026**. Batchen omfatter **3 fag, 14 emner, 73 læringstrin og 70 spørgsmål**. Heraf er 14 mundtlige øvelser med egen refleksion og 56 maskinelt bedømte opgaver. Der er ingen nye doseringer, tvangsbeføjelser, automatiske visitationsregler eller backendændringer.

Kursusfilerne er `geriatricsContent.ts`, `psychiatryContent.ts` og `communicationContent.ts`. `scripts/testTheoryComplexCareContent.ts` kontrollerer 56 særskilt angivne korrekte svar og plausible fejlsvar, kilde-/revisionslinks, unikke ID'er, alle historiske mappings og niveauer. Forventningerne udledes ikke af spørgsmålenes `correct`-felter. Testen er implementeringskontrol og kan ikke erstatte uafhængigt klinisk, juridisk eller pædagogisk review.

## Curriculum og historiske links

Den eksisterende U/NORD LUP-mapping er udgangspunktet. Alle 11 historiske lesson-ID'er dækkes, uden at de ændres eller erstattes:

| Fag og guided emne | Historisk lesson-ID | Niveau | Trin / spørgsmål |
| --- | --- | --- | --- |
| Ældre: Skrøbelighed og patientens hverdag | `geriatric-baseline` | Elev | 5 / 5 |
| Ældre: Akut sygdom kan vise sig som funktionstab | `geriatric-baseline` | Elev | 5 / 5 |
| Ældre: Delirium – akut ændret opmærksomhed | `geriatric-delirium` | Elev | 5 / 5 |
| Ældre: Polyfarmaci og ændret fysiologi | `geriatric-medicines` | Behandler | 5 / 5 |
| Ældre: Lindring, mål og en brugbar plan | `palliative-goals` | Elev | 5 / 5 |
| Psykiatri: Sanser, tanker, stemningsleje og angst | `psychiatric-symptoms` | Elev | 6 / 5 |
| Psykiatri: Når adfærd skyldes akut sygdom | `behaviour-somatic-causes` | Behandler | 5 / 5 |
| Psykiatri: Kontakt og deeskalering | `psychiatric-contact-risk` | Behandler | 5 / 5 |
| Psykiatri: Selvmordstanker og sikker overgang | `psychiatric-contact-risk` | Behandler | 6 / 5 |
| Kommunikation: En samtale, patienten kan bruge | `patient-dialogue` | Elev | 5 / 5 |
| Kommunikation: Udvikling, sprog og individuelle behov | `development-and-context` | Elev | 5 / 5 |
| Kommunikation: Krise, sorg og stress | `crisis-and-stress` | Elev | 6 / 5 |
| Kommunikation: CRM og fælles situationsforståelse | `team-and-handover` | Behandler | 5 / 5 |
| Kommunikation: Overlevering med ISBAR | `team-and-handover` | Behandler | 5 / 5 |

Ældre-faget knyttes til Sundheds- og sygdomslære 5–6 og Præhospitalt virke 4, side 41, 44, 46–47. Psykiatri knyttes til Sundheds- og sygdomslære 4 og Psykologi, side 41–43 og 46. Kommunikation bygger på den eksisterende mapping for Kommunikation 1–3/Psykologi og de beslægtede team-/ledelsesmål, side 30, 36–38, 43–47, 49–50. Koblingerne er tematiske, ikke en påstand om fuld praktisk kompetence eller bestået uddannelsesfag.

## Geriatriske og palliative kilder

| Verificeret kilde | Anvendelse og afgrænsning |
| --- | --- |
| [DSAM: Skrøbelighed i almen praksis](https://www.dsam.dk/vejledninger/aeldre/skrobelighed-i-almen-praksis) | Reserver, forskellig funktion ved samme alder og vurdering i stabil/vanlig tilstand. CFS bruges ikke som quizscore eller automatisk behandlingsbegrænsning. |
| [DSAM: Sygdomspræsentation hos den ældre patient](https://www.dsam.dk/vejledninger/aeldre/sygdomspraesentation-hos-den-aeldre-patient) | Nyt funktionstab og symptomer fra en sårbar funktion kan dominere frem for det syge organs klassiske tegn. Udvidet anamnese og mulige flere årsager. |
| [DSAM: Behandling af akut sygdom](https://www.dsam.dk/vejledninger/aeldre/behandling-af-akut-sygdom) | Betydningen af ny funktionsændring og bred klinisk vurdering. Ingen almenmedicinsk indlæggelses- eller udskrivningsregel omdannes til ambulanceinstruks. |
| [Lægehåndbogen: Delir](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/symptomer-og-tegn/delir/) | Akut debut, fluktuation, opmærksomhed, stille/uropræget udtryk og mulige flere udløsende årsager. Demens og delirium kan optræde samtidigt. |
| [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations) | Kontrolleret opdatering 2023: hypoaktivt delirium, sansehjælpemidler, orientering og årsagsvurdering. Lægemiddelvalg/dosering fra britisk praksis gengives ikke. |
| [Lægehåndbogen: Polyfarmaci hos ældre](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/geriatri/tilstande-og-sygdomme/behandling/polyfarmaci-hos-aeldre/) | Faktisk indtag, organfunktion, interaktioner og uspecifikke bivirkninger. Medicinmistanke erstatter ikke somatisk vurdering. |
| [Sundhedsstyrelsen: Polyfarmaci ved multisygdom](https://www.sst.dk/udgivelser/2022/Polyfarmaci-ved-multisygdom) | Rapport 2022, udgivelsessiden opdateret oktober 2026: samlet vurdering af nytte, belastning og medicingennemgang. Ingen generel seponering introduceres. |
| [DSAM 2024: Den palliative tilgang](https://www.dsam.dk/vejledninger/palliation/3-den-palliative-tilgang) | Palliative behov ved forskellige livstruende sygdomme og samtidig sygdomsrettet behandling. Fysiske, psykiske, sociale og eksistentielle behov. |
| [DSAM 2024: Identifikation og behovsvurdering](https://www.dsam.dk/vejledninger/palliation/6-identifikation-og-behovsvurdering) | Individuelle behov og tidlig indsats. Ingen prognosescore eller forventet restlevetid beregnes. |
| [DSAM 2024: Pårørende](https://www.dsam.dk/vejledninger/palliation/8-parorende) | Pårørende som ressource og personer med egne støttebehov. Patientens egen stemme bevares. |
| [Styrelsen for Patientsikkerhed: En god afslutning på livet](https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/patienters-retsstilling/en-god-afslutning-paa-livet) | Et behandlingsfravalg gælder den konkrete behandling; terminal diagnose eller genoplivningsfravalg betyder ikke automatisk fravalg af lindring. Kilden er markeret `law`. Gyldighed og anvendelse afgøres ikke i kurset. |
| [RCUK: ABCDE](https://www.resus.org.uk/library/abcde-approach) | Systematisk vurdering og revurdering, herunder relevante glukoseoplysninger. Ingen generelle væske-, ilt- eller lægemiddeldoser fra siden overføres. |

## Psykiatriske kilder

| Verificeret kilde | Anvendelse og afgrænsning |
| --- | --- |
| [Lægehåndbogen: Hallucinationer](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/hallucinationer/) | Sanseoplevelse og brede årsager. Hallucination er ikke ensbetydende med skizofreni. |
| [Lægehåndbogen: Paranoide psykoser](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/tilstande-og-sygdomme/psykoser/paranoia/) | Revision 27.08.2026: tankeindhold, alliance og individuel sammenhæng. Kriterier bruges ikke til en præhospital diagnose fra én overbevisning. |
| [Lægehåndbogen: Opstemthed og mani](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/opstemthed-og-mani/) | Revision 27.05.2026: søvnbehov, aktivitet, irritabilitet, funktion og sekundære årsager. Regionale visitationsveje og tvangsprocedurer gengives ikke. |
| [Lægehåndbogen: Depression](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/tilstande-og-sygdomme/depressioner/depression/) | Lyst, energi, interesse, forløb og funktion. Ingen diagnosticerende pointtærskel eller enkel serotonin-/transmitterforklaring. |
| [Lægehåndbogen: Panikangst](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/tilstande-og-sygdomme/angstlidelser/panikangst/) | Autonom aktivering, kropslige symptomer og behov for somatisk differentialvurdering. Ro er ikke en test, der udelukker anden sygdom. |
| [Lægehåndbogen: Akut forvirring og uro](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/forvirringstilstand-uro-akut/) | Revision 19.05.2026: delirium, metaboliske, infektiøse, neurologiske og toksiske/abstinensrelaterede spor. Anamnese og objektiv vurdering; ingen behandlingstærskler. |
| [NICE NG10, deeskalering](https://www.nice.org.uk/guidance/ng10/chapter/Recommendations) | Især 1.3.12–20: respekt, personligt rum, én primær samtalepartner, rolig dialog og løbende sikkerhed. Britisk fastholdelse, sedationsmedicin og juridiske beføjelser indføres ikke. |
| [NICE NG225, selvskade](https://www.nice.org.uk/guidance/ng225/chapter/recommendations) | Især 1.6.1–6, 1.7.1–3 og 1.11.7–8: ingen risikoskala eller lav/middel/høj-kategori til at forudsige selvmord eller beslutte behandling/afslutning. Fokus på behov, konkret sikkerhed, parallel somatisk/psykosocial vurdering og plan. |
| [Lægehåndbogen: Selvmord og selvmordsforsøg](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/selvmord-og-selvmordsforsoeg/) | Direkte samtale, tanker, hensigt, tidligere forsøg, belastninger og faglig hjælp. Ældre globale risikokategorier og generaliseringen om hensigten ved de fleste forsøg videreføres **ikke**. Hensigt undersøges individuelt. |
| [NIMH: Frequently Asked Questions About Suicide](https://www.nimh.nih.gov/health/publications/suicide-faq) | Direkte spørgsmål skaber ikke selvmordstanker; udsagn skal tages alvorligt. Amerikanske hjælpenumre og visitationssystemer gengives ikke. |
| [WHO: Psychological first aid](https://www.who.int/publications/i/item/9789241548205) | Rolig kontakt, respekt, ærlig information, fravær af pres og konkrete støttebehov. Den fulde guide blev også kontrolleret via [WHO's PDF](https://iris.who.int/bitstream/handle/10665/44615/9789241548205_eng.pdf). |

NICE's anbefalingsafsnit er kontrolleret i de tilgængelige indekserede guidelineuddrag, hvor direkte HTML-åbning gav fejl. Revisionstidspunkt og anbefalingsnumre holdes adskilt fra datoen for denne kildekontrol. Ingen kilde behandles som en garanti for, at alle dens formuleringer bør videreføres uændret.

## Kommunikation, udvikling, krise og team

| Verificeret kilde | Anvendelse og afgrænsning |
| --- | --- |
| [AHRQ: Communicate Clearly, Tool 4, 2024](https://www.ahrq.gov/health-literacy/improve/precautions/tool4.html) | Åbne spørgsmål, aktiv lytning, konkrete ord, små informationsdele og afklaring. Ingen generelle procenttal om glemt information anvendes. |
| [AHRQ: Teach-back, Tool 5, 2024](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html) | Patientens egne ord bruges til at kontrollere forklaringens forståelighed; genforklaring ved misforståelse. Ikke hukommelsestest, habilitetstest eller selvstændigt samtykkebevis. |
| [OpenStax Psychology 2e, 9.2](https://openstax.org/books/psychology-2e/pages/9-2-lifespan-theories) | Udviklingsmodeller, konkret/abstrakt tænkning og deres begrænsning. Ingen rigid alderstabel eller antagelse om den enkelte persons evner. Markerede kildetype: `methodology`. |
| [NICE NG204, kommunikation med børn og unge](https://www.nice.org.uk/guidance/ng204/chapter/Recommendations) | Især 1.2.1–24: direkte inddragelse, foretrukken kommunikation, konkrete hjælpemidler, tid, private rammer og forståelseskontrol. Britiske samtykkeregler overføres ikke. |
| [AHRQ: Language needs and team communication](https://www.ahrq.gov/health-literacy/professional-training/lepguide/chapter3.html) | Sprogbehov, tolk som del af kommunikationen og risiko ved utilstrækkelig oversættelse. Ingen dansk betalings- eller adgangsregel for tolkebistand. |
| [OpenStax Psychology 2e, 14.1](https://openstax.org/books/psychology-2e/pages/14-1-what-is-stress) | Oplevet trussel, ressourcer, sympatisk/hormonel aktivering og individuelle reaktioner. Ingen målt cortisolmodel eller sikker diagnose ud fra en reaktion. |
| [NHS: Grief, bereavement and loss](https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/grief-bereavement-loss/) | Sorgreaktioner varierer; faser er ikke en obligatorisk lineær rækkefølge. Ingen tidsgrænse bruges til at diagnosticere den pårørende. |
| [WHO: Psychological first aid](https://www.who.int/publications/i/item/9789241548205) | Sikkerhed, behov, lytning, praktisk hjælp og kontakt til støtte. Guidens principper bruges uden at gengive dens grafik. |
| [NICE NG116, 1.6.5](https://www.nice.org.uk/guidance/ng116/chapter/recommendations) | Psykologisk fokuseret debriefing anbefales ikke som PTSD-forebyggelse/behandling. Dette er adskilt fra en faglig gennemgang af teamets handlinger. |
| [AHRQ TeamSTEPPS: Grundbegreber](https://www.ahrq.gov/teamstepps-program/curriculum/intro/overview.html) | Ledelse, situationsopmærksomhed, kommunikation og gensidig støtte som generelle teamprincipper. Ingen ny dansk ledelses- eller behandlingskompetence. |
| [Dansk Selskab for Patientsikkerhed: Tjek-svar](https://patientsikkerhed.dk/viden/patientsikkerhedsvaerktoejskasse/tjek-svar/) | Afsendelse, gentagelse og afsenderens bekræftelse/korrektion. Kildens konkrete morfinordination gengives ikke. |
| [AHRQ TeamSTEPPS: Huddle](https://www.ahrq.gov/teamstepps-program/curriculum/team/tools/huddle.html) | Fælles opdatering ved ændret patient, team, ressourcer eller plan. Ikke krav om at stoppe nødvendig akut hjælp. |
| [AHRQ TeamSTEPPS: Debrief](https://www.ahrq.gov/teamstepps-program/curriculum/team/tools/debrief.html) | Faglig læring om roller, beslutninger, kommunikation og forbedring. Ikke en behandling af kollegers personlige reaktioner. |
| [Dansk Selskab for Patientsikkerhed: ISBAR](https://patientsikkerhed.dk/viden/patientsikkerhedsvaerktoejskasse/isbar/) | Dansk betegnelse: identifikation, situation, baggrund, analyse, råd. Overlevering som dialog; vigtige aftaler og ansvar skal være tydelige. |

## Visuel og interaktiv udformning

Hvert nyt trin har et meningsfuldt diagram, en illustration eller et spørgsmål. Diagrammerne har 2–3 korte tekstnoder, logisk læserækkefølge og labels, så de ikke afhænger af farve. De viser bl.a. forskellen mellem vanlig og akut funktion, to spor ved fald, opmærksomhed over tid, flere årsagsforklaringer, samtalens formål og ansvarsoverdragelse. Et eksisterende nyresnit bruges til lægemiddeludskillelse. Der tilføjes ingen dekorative hjernebilleder, som foregiver at lokalisere en psykiatrisk diagnose.

Der er **ingen nye billedfiler eller nye licensforpligtelser i denne batch**. Diagrammernes danske indhold er originalt skrevet til appen ud fra de anførte kilder; ingen kildegrafik er kopieret. De bruger den fælles tilgængelige diagramrenderer. Matching, klassifikation, rækkefølge, enkeltvalg, flervalg og mundtlig øvelse genbruger den eksisterende engine og dens undo-/keyboardfunktioner.

## Udestående review og afgrænsninger

En særskilt AI-assisteret krydslæsning skærpede ordlyden efter NICE NG225 1.6.1–4: risikoskalaer og global risikokategorisering må ikke bruges til at afgøre behandling eller udskrivelse, heller ikke ved at fremstille problemet som alene brug af en score. NICE NG116 1.6.5 er ligeledes gengivet uden en indsnævring til rutinemæssig psykologisk fokuseret debriefing. De to præciseringer ændrer ingen facitter eller stabile ID'er. Der blev desuden foretaget stikprøver mod DSAM om reserve og atypisk præsentation, NICE om hypoaktivt delirium, STPS om konkrete behandlingsfravalg og Dansk Selskab for Patientsikkerhed om ISBAR; ingen yderligere væsentlig facitkonflikt blev fundet. Krydslæsningen er ikke en professionel godkendelse.

Alle 14 emner står som `independent-review-required`. Der udestår geriatrisk, psykiatrisk, palliativt, kommunikationsfagligt og pædagogisk review af tekst, spørgsmål, facit og eksempler. Det palliative emnes behandlingsfravalg kræver også juridisk review og sammenhæng med rettighedsfaget. Simulation og vejledt praksis skal vurdere samtalefærdigheder, deeskalering, CRM og overlevering.

Ingen pointscore for selvmord, fast sorgfase, automatisk diagnose fra adfærd eller aldersbaseret behandlingsbegrænsning er implementeret. Behandler-fordybelsens historiske niveauer er bevaret. Public release hold, kontoadskilt lokal progress og eksisterende træningsmoduler ændres ikke af disse kursusfiler.
