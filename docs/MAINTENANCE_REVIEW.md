# Vedligeholdelse og læringskvalitet

**28. december 2026 · Gennemgang af webudgaven**

Udgangspunktet er `83d8001`. Resultaterne her stammer fra lokale webeksporter, testdata og målrettet kildegennemgang. Se også [inventaret](theory-inventory.csv), [læringsmålene](LUP_OBJECTIVES.md), [farmakologigennemgangen](PHARMACOLOGY_REVIEW.md) og [køen til indtaling](THEORY_NARRATION_QUEUE.md).

## Tre fejl, der kunne gentages

| Problem | Ændring og kontrol |
| --- | --- |
| Testen krævede over 100 pixels på begge led, selv om `law-source-records.png` kunne afkodes ved 769 × 82. | Billedtesten kræver nu en synlig billedramme, vellykket afkodning og præcis de registrerede mål. Offlineprøven kontrollerer også hele lovudsnittets størrelsesforhold og placering efter genindlæsning. |
| Ved 320, 390 og 430 px opfangede offlinebeskeden eller installationstilbuddet tryk på **Næste trin**. Installationsvejledningens lukknap manglede en knaprolle. | Meddelelsen har sin egen række under appen. Baggrund og skrivebordsvisning følger den resterende plads. Prøven går videre offline, går videre med installationstilbuddet fremme efter genopkobling og lukker det med tastaturet. Begge knapper har mindst 44 px højde. |
| To optagelser af samme registrerede patient kunne komme lige efter hinanden. Med 100 faste startværdier skete det i 39 af 100 introduktionsrunder med 12 lungelyde. | Kun rækkefølgen ændres efter valg af optagelser. Fordelingen spreder kendte serier og tager den seneste optagelse fra forrige runde med i vurderingen. De 1.080 testforløb dækker lunge, hjerte og blandet på begge niveauer med 6, 12 og alle klip. Prøven tillader kun det matematisk uundgåelige antal gentagelser i det valgte sæt. |

Auskultation bruger udelukkende eksplicitte `series`-oplysninger. To optagelser uden patientserie kan stadig have samme ophav. Sammenhørende optagelser i cases, organfordeling, sværhedsgrad, krav til lyttetid og point er bevaret. Kør `npm run test:auscultation` og `npm run test:auscultation-browser` mod den byggede PWA.

## Billeder og offlinebrug

- En ren Chromium-profil med den rigtige service worker fik lov at hente valgfrit indhold automatisk. Testen venter på hvert originalbillede i den versionsbestemte cache. En serie manuelle hentninger kan ellers fortrænge de første billeder fra den løbende cache med plads til 80 filer.
- Alle 95 lokale originaler gav korrekt status og samme antal bytes som kildefilen efter afbrydelse af netværket. 76 forskellige billeder i undervisningstrin blev åbnet direkte. Resten omfatter blandt andet billeder i opgaver. Brugeren skal nå at hente materialet inden afbrydelse. Lyd og eksterne kildesider er uden for den prøve.
- Ved skift mellem to lokale webeksporter kunne eleven fortsætte i lektionen, mens den nye worker ventede. Først på forsiden blev opdateringen tilbudt. Efter valg af opdatering blev den nye version og dens cache taget i brug.
- Chromium og WebKit viste 76 forskellige undervisningsbilleder ved 390 px og ni udvalgte ved hver af bredderne 320, 430 og 1280 px. I alt 206 visninger og 348 markørkontroller. Ingen af de målte markører lå uden for billedrammen. Smalle skærme kræver indimellem lodret rulning. Stikprøver omfattede hjertekamre, ledningssystem, lunger, luftveje, nefron, hud, celle, fosterkredsløb og lovtekst.
- `npm run test:theory-visuals` omfatter blandt andet 4.890 billedopsætninger, 28 anatomiopgaver og 173 supplerende filer med licensoplysninger. En teknisk godkendt placering kan stadig pege på en forkert struktur. Faglig kontrol af alle markører og kontrast på fysisk telefon er fortsat åben.

## Spørgsmål uden for farmakologi

Gennemgangen fandt to generiske opgavetekster, der gik igen, og syv spørgsmål, hvor det rigtige svar var mere end dobbelt så langt som det længste forkerte svar. Længde var et tegn på, at opgaven burde læses igen. Det er ingen fast grænse for godt sprog. Efter rettelser har alle 981 opgaver forskellige id'er, opgavetekster og forklaringer. Det udelukker ikke fagligt overlap.

De ni ændringer bevarer svarnøgler, rækkefølge, kildereferencer, niveau og indspillet ordlyd. Kontrollerne i `npm run validate:learning` omfatter blandt andet, at begge tider fremgår af hvert svar i apopleksiopgaven, og at Lenes observerede hud er beskrevet i selve spørgsmålet.

| Opgave | Hvad eleven nu skal skelne mellem | Supplerende kontrolgrundlag |
| --- | --- | --- |
| `theory-neuro-last-known-well` | Sidste kendte symptomfri tidspunkt, opdagelse og ukendt debut. Alle svar indeholder de to klokkeslæt. | [Canadian Stroke Best Practices, afsnit 3.2](https://www.strokebestpractices.ca/recommendations/acute-stroke-management/emergency-medical-services-management-of-acute-stroke-patients) |
| `theory-ba-exposure` | Hvad der er set, og hvad der stadig er skjult i en hudfold. Synlig hud uden mærker afgør ikke, om der er en indre skade. | [Lægehåndbogen om abdominaltraume](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/kirurgi/symptomer-og-tegn/traumatologi/abdominaltraume/) |
| `move-final-document` | Et konkret notat om distal puls, bevægelse og følesans over for summariske beskrivelser. | [NICE NG37 om dokumentation](https://www.nice.org.uk/guidance/ng37/chapter/recommendations) |
| `theory-environment-crush-compartment` | Lokale trykforhold og systemiske følger af muskelskade. | [Lægehåndbogen om kompartmentsyndrom](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/oevrige-sygdomme/kompartmentsyndrom/) og [CDC om crush-syndrom](https://stacks.cdc.gov/view/cdc/21571) |
| `theory-com-teachback-choice`, `theory-health-check` | Patientens egen forklaring, ordret gentagelse og ren bekræftelse. | [AHRQ om forståelse](https://www.ahrq.gov/health-literacy/professional-training/informed-choice/audio-script.html) og [WHO om forhøjet blodtryk](https://www.who.int/news-room/fact-sheets/detail/hypertension) |
| `theory-com-isbar-analysis`, `theory-assessment-history-classify` | Observationer, udsagn, ukendte forhold og begrundet vurdering. | [Dansk Selskab for Patientsikkerhed om ISBAR](https://patientsikkerhed.dk/viden/patientsikkerhedsvaerktoejskasse/isbar/) og de eksisterende anamnesekilder i emnet |
| `theory-statistics-precision-multi` | Større stikprøve, præcision og fortsat risiko for skæv udvælgelse i en konkret øvelse. | [OpenStax om stikprøver](https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling) |

Kilderne er brugt til afgrænsede faglige spørgsmål. Regionale instrukser og behandlingsbeføjelser er uændrede.

## Øvrige moduler

| Område | Kontrolleret |
| --- | --- |
| EKG | 67 billedkort, 32 interaktive vurderinger, 11 introduktionstrin og 11 guidede rytmer med 77 svarprøver. Browserprøverne omfatter zoom, tastatur, forkert svar, nyt forsøg, kilder og retur ved otte skærmstørrelser. Chromium ved 1280 × 540 bestod ved separat genkørsel efter en timeout. |
| Auskultation | 14 automatiske prøver. Browserprøven startede 50 lydklip og afprøvede markører, afbrydelse, fejl, genoptagelse, runder, cases og afkodning. Maskinel afspilning dokumenterer hverken oplevet lydkvalitet eller klinisk entydighed. |
| VGAS/CRP og lægemiddelregning | 8 blodgaseksempler, 18 værdiopgaver, 16 mønstercases og 12 analyter. 13 regneemner, 24 gennemregnede eksempler og 1.040 genererede opgaver. Browserprøverne går gennem de 20 guidede lektioner, øvelser og genoptagelse. |
| Flashcards og Spørgsmålsbank | 1.402 lokale kort og 1.994 kort i det medfølgende hovedkatalog blev kontrolleret hver for sig. Spørgsmålsbanken har 561 validerede spørgsmål. Hovedkataloget rummer forklaringer til alle kort, kilder til 1.972 og intern gennemgangsstatus på 1.451. |
| Ugeudfordringer | 53 uger, 318 quizspørgsmål, 424 par og 159 ord. Forsøgslås, genforsøg ved køfejl, offline reserveindhold, pointlofter og dansk årsskifte. Visning ved 390 og 1280 px for 2026-W53 og 2027-W01/W52. |
| Gæst, fremgang og administration | To syntetiske konti og gæst. Lokale køer, ejerskift, samtidige faner, genopkobling, genindlæsning og beskyttelse af beskadigede eller nyere data. Admin med testdata ved 320, 390, 768 og 1280 px dækkede tilbagekaldt adgang, opslag, historik, sideskift og fejlretning. Ingen elevdata eller migreringer indgik. |

### Afgrænsning af browserresultater

- Chromium bestod auskultation ved 320 og 1280 px og de 20 guidede lektioner ved 390 og 1280 px. I WebKit fra Playwright 1.56.1 lukkede fanen ved genindlæsning i begge forløb. En separat kontrol med WebKit fra 1.58.2 bestod begge forløb ved 390 px. Første forsøg ved 1280 px lukkede under VGAS. En isoleret genkørsel ved 1280 px med 1.58.2 bestod alle 20 lektioner, øvelser og genoptagelse. Den oprindelige WebKit-version er fortsat uafklaret.
- De første målinger af billedrammer og markører gjaldt udgangspunktet før ændringen af meddelelser. Efter ændringen bestod prøve med begge meddelelser og næste trin ved alle fire bredder i Chromium og WebKit. WebKit brugte simuleret netstatus. Lukknappens 44 × 44 px og Enter blev efterprøvet særskilt i Chromium. Samtidige genkørsler af den fulde billedserie gav også timeouts og lukkede faner. I den samlede webeksport bestod Chromium efterfølgende offlineprøven med 95 filer, 76 visninger, genindlæsning, begge meddelelser og lukning med tastaturet.

## Prioritering

1. **Klar til teknisk review.** Efterprøv især næste trin med og uden net, patientvariation og de ni opgaver på den beskyttede kandidat. Den samlede teststatus og versionsreference følger kandidaten.
2. **Kræver beslutning og faglig vurdering.** Aftal uafhængig klinisk gennemgang af medicin, opgaver, markører og lydfund med en underviser. Vurder de 72 advarsler om dosis eller grænseværdi og 104 om protokoller før de 236 om absolutte formuleringer i Flashcards. De 412 advarsler i `npm run validate:content-quality` er mulige problemer. Testen rapporterede nul formelle fejl.
3. **Før bred anvendelse.** Prøv installeret PWA på fysisk iPhone med lydafbrydelser, skærmlås, genoptagelse, svagt net, offline genstart, opdatering, stor skrift og VoiceOver. Kontrollér synkronisering på to fysiske enheder med særskilte testkonti og afbrudt forbindelse.
4. **Særskilt arbejde.** Følg op på de 22 kort uden kilde og de 543 uden intern gennemgangsstatus. Kontrollér om flere lydklip kan knyttes til en kendt anonym serie ud fra tilladte metadata. Patientcases og Skillstations har hver sit review og er ikke indarbejdet her.
