# Farmakologi i FlashMedic

**28. december 2026 · Til faglig gennemgang**

Gennemgangen tager udgangspunkt i de 30 emner på `83d8001`. Vi har læst læringsmål, undervisning, spørgsmål og forklaringer på tværs af emnerne og sammenholdt dem med tidligere kildegennemgange. Vi har efterprøvet nye påstande og udvalgte risikopunkter i kilderne nedenfor. Vi har ikke genvalideret hver ældre kilde eller hvert anatomisk punkt klinisk. Gennemgangen er udført med AI. Alle 31 emner har fortsat status `independent-review-required`.

| I faget Farmakologi | Før | Nu |
| --- | ---: | ---: |
| Emner | 30 | 31 |
| Elev / Behandler / Paramediciner | 29 / 0 / 1 | 29 / 1 / 1 |
| Trin inkl. spørgsmål undervejs | 187 | 192 |
| Spørgsmål undervejs + i emnetest | 30 + 120 | 31 + 124 |
| Diagrammer, heraf trin med interaktiv mekanisme | 66 / 34 | 67 / 35 |
| Forskellige interaktive mekanismer | 32 | 33 |
| Registreret med oplæsning / mangler indtaling | 14 / 16 | 14 / 17 |

Niveauet angiver opgavens sværhedsgrad. Lægemidlerne kan være patientens egen medicin, indgå i præhospital behandling eller være eksempler fra et andet behandlingssted. Hverken et niveau eller et korrekt svar giver kompetence til at behandle. De oprindelige emner beholder deres id'er, trinrækkefølge og facit. De tre reviderede emner afventer indtaling. Eksisterende optagelser og deres ordlyd er bevaret. Se [indtalingskøen](THEORY_NARRATION_QUEUE.md).

## Hvilke opgaver manglede?

[U/NORDs LUP af august 2024](https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf) behandler Farmakologi 1–4 på s. 29, 33, 37 og 40–41. Se [vurderingen af de enkelte mål](LUP_OBJECTIVES.md). Det nye emne forbinder beregning (F2.2), klinisk begrundelse (F4.1) og risiko (F4.2). Det tester forskellen mellem pumpens volumen og patientens respons. Det hører derfor efter administration og shock. Nyrefysiologi, hjertesvigt og lægemiddelregning kan fortsat læses hver for sig.

[Ambulancebekendtgørelsen, bilag 1](https://www.retsinformation.dk/api/pdf/203742#page=6) og [ændringen fra 2019](https://www.retsinformation.dk/api/pdf/208642) er brugt til at prioritere stoffet. Bilagets afsnit A, nr. 11–20 omfatter bl.a. smertelindring, nitrater, bronkodilatatorer, benzodiazepiner, trombocythæmning, glukose/glukagon, adrenalin, naloxon, intravenøs adgang og væskebehandling. Disse opgaver kræver lægelig delegation. Væskebehandling var det tydeligste hul i den farmakologiske teori. Adgang, klargøring og administration skal også trænes praktisk. Afsnit B omfatter yderligere opgaver for paramedicinere. De konkrete vilkår skal kontrolleres særskilt.

## Gennemgang efter gruppe

Sidste kolonne angiver, hvad der bør holdes adskilt ved brug af beslægtede lektioner, og hvad den faglige gennemgang især skal undersøge. **Revideret** angiver ændret undervisning eller opgave.

### Farmakologiske grundprincipper

| Emne-id | Hvad eleven øver | Afgrænsning eller kontrol |
| --- | --- | --- |
| `pharm-drug-journey` | Følg en oral dosis fra tarm til portåre og lever. | Adskil optagelse fra tid til effekt ved intravenøs indgift. |
| `pharm-receptors` | Sammenlign agonist, antagonist, potens og maksimal effekt. | Brug naloxon som eksempel. Den kliniske opfølgning ligger under opioider. |
| `pharm-adrenergic` | Forklar, hvorfor samme stof kan give forskellige svar i kar, nyre og bronkier. | Afgræns lokal receptorvirkning fra patientens samlede respons. |
| `pharm-half-life` | Beregn gentagne halveringer og aflæs ophobning. | Modellens antagelser skal følge med. Kurven fastlægger ingen observationstid. |
| `pharm-safe-administration` | Opdag uoverensstemmende styrker og meld faktisk indgift. | Kobl til lægemiddelregning, hygiejne og lokal instruks. Ren teknik kræver observation under udførelse. |
| `pharm-drug-groups` | Forbind lægemiddelgrupper med den funktion, der skal følges. | Bevar som oversigt. Interaktioner og behandlingssvigt uddybes under de konkrete midler. |
| `pharm-clearance` | **Paramediciner**. Skeln mellem clearance, eliminationshastighed og fordelingsvolumen. | Hold det beregnede volumen adskilt fra anatomiske væskerum. Ingen individuel dosistilpasning. |

### Hjerte, kredsløb og blod

| Emne-id | Hvad eleven øver | Afgrænsning eller kontrol |
| --- | --- | --- |
| `pharm-cardiac-effects` | Skeln mellem frekvens, overledning, excitabilitet, kontraktion og afslapning. | Længere diastole fortæller ikke alene, hvor hurtigt musklen slapper af. |
| `pharm-beta-blockers` | Brug metoprolol, propranolol og carvedilol ved gennemgang af medicinlisten. | Kontrollér relativ selektivitet, astma og sløret pulsreaktion ved hypoglykæmi. |
| `pharm-ace-arb` | Find ACE og AT₁ i RAAS og genkend truet luftvej ved hævet tunge. | Nyrernes kompensation ved væsketab er en særskilt opgave. |
| `pharm-calcium-blockers` | Vurdér langsom puls ved verapamil eller diltiazem og samtidig betablokade. | Rytme og perfusion skal vurderes hver for sig. Undgå at fastslå lægemiddelårsag ud fra pulsen. |
| `pharm-cardiac-targets` | Forbind atropin, metoprolol, adenosin og amiodaron med deres mål. | Skeln AV-knudens rolle fra valg af rytmebehandling. Kontrollér analogier i proteinbilleder. |
| `pharm-fibrin-balance` | Forklar tranexamsyrens plads i fibrinolysen. | Hold blødningskontrol, koagelstabilitet og iltbærende kapacitet adskilt. |
| `pharm-antithrombotics` | Afklar præparat og seneste indtag ved hovedtraume. | Normal INR kan være misvisende ved apixaban. Fortsæt til emnet om stent ved spørgsmål om dobbeltbehandling. |
| `pharm-platelet-therapy` | **Revideret**. Genkend Hjertemagnyl og forklar ASA og clopidogrel efter stent. | Skeln tidlig ASA ved mistanke om akut koronart syndrom fra fast medicin. Tjek kontraindikationerne og blødningstegn. |
| `pharm-nitrates` | Find interaktionen med en PDE-5-hæmmer, også når den bruges for prostatagener. | Smerterespons afgør ikke diagnosen. Kontrollér lokale kriterier og tidsintervaller separat. |

### Smerter, nervesystem og kvalme

| Emne-id | Hvad eleven øver | Afgrænsning eller kontrol |
| --- | --- | --- |
| `pharm-pain-sedation` | Hold analgesi, sedation og dissociation adskilt. | En stille patient kan fortsat have smerter. Kontrollér især luftvejsrisiko ved ketamin og kombinationer. |
| `pharm-fentanyl-naloxone` | **Revideret**. Sammenlign morfin og fentanyl. Forklar ny sløvhed efter naloxon, selv om et plaster er fjernet. | Oplys om varme og fortsat optagelse. Sammenhold ventilation med iltmætning. Forgiftningsforløbet øver akut vurdering. |
| `pharm-ketorolac-paracetamol` | Find dobbeltindtag på tværs af handelsnavne og risiko ved NSAID. | Skeln blødnings- og nyrepåvirkning fra forsinket leverskade. |
| `pharm-benzodiazepines` | Afklar indgiftsvej, tidspunkt og vejrtrækning efter kramper. | Postiktal sløvhed og medicinpåvirkning kan optræde sammen. Modgift ved blandingsforgiftning kræver særskilt vurdering. |
| `pharm-ondansetron` | Kobl 5-HT₃ til kvalme og afklar risiko for QT-forlængelse. | Kontrollér elektrolytter, interaktioner og forskellen på en skitse og en QTc-måling. |
| `pharm-psychotropics` | Genkend faresignaler ved sertralin, olanzapin og ny samtidig medicin. | Beskriv objektive fund ved ændret adfærd. Undgå at konkludere ud fra en psykiatrisk diagnose. |

### Luftveje, allergi og genoplivning

| Emne-id | Hvad eleven øver | Afgrænsning eller kontrol |
| --- | --- | --- |
| `pharm-airway-inflammation` | Skeln mellem bronkiemuskel, inflammation og hudsymptomer ved allergi. | Forbedret kløe garanterer ikke fri luftvej. Gå videre til adrenalin ved anafylaksi. |
| `pharm-adrenaline` | Sammenlign anafylaksi med bevaret kredsløb og hjertestop hos voksne. | Kontrollér administrationsvej og rytmeafhængig rækkefølge mod gældende genoplivningsvejledning. |
| `pharm-inhalers` | **Revideret**. Forklar de to aktive stoffer i Combivent og sammenlign ipratropium med tiotropium. | Skeln SABA, LABA, SAMA og LAMA. Et hurtigt indsættende LABA gør ikke alle kombinationer egnede ved behov. |
| `pharm-methylprednisolone` | Forklar tidlig behandling og senere effekt af Solu-Medrol ved svær astma. | Hold steroidvirkning, bronkodilatation og førstevalg ved anafylaksi adskilt. Tjek den lokale målgruppe. |

### Væske, nyrer og stofskifte

| Emne-id | Hvad eleven øver | Afgrænsning eller kontrol |
| --- | --- | --- |
| `pharm-kidney-perfusion` | Følg diuretika, RAS-blokade og NSAID under diarré og væsketab. | Urin og medicinliste fastslår hverken filtration eller kaliumværdi. Akut diuretikabehandling er kun delvist belyst. |
| `pharm-diabetes-medicines` | Find risiko for forsinket hypoglykæmi eller ketoacidose trods beskeden glukosestigning. | Brug børneeksemplerne sammen med aldersfysiologi. Kontrol af vægt og præparatstyrke bør trænes særskilt. |
| `pharm-glucose-glucagon` | Skeln tilført glukose fra mobilisering af leverens glykogen. | Genkend ekstravasation og opkast. Følg både glukose og bevidsthed efter behandling. |
| `pharm-thiamin` | Genkend ernæringsrisiko og mulige tegn på Wernickes encefalopati. | Få rækkefølgen ved samtidig svær hypoglykæmi afklaret lokalt før frigivelse. |
| `pharm-crystalloids` | **Nyt · Behandler**. Sammenlign isotonisk saltvand med Ringer-acetat, vurder blodtab og forklar ny åndenød under infusion. | Voksne. Pumpens volumen kan beregnes. Væskefordeling og effekt skal vurderes klinisk. Ingen transfusions-, neurotraume- eller doseringsvejledning. |

## Kilder til ændringerne

Kilderne er kontrolleret 28. december 2026. Hvert ændret trin og spørgsmål har egne kildehenvisninger i kataloget. Tidligere kilder er bevaret. Se også [den kliniske gennemgang fra 21. december](THEORY_CLINICAL_REVIEW_2026-12-21.md).

| Emne | Grundlag og begrænsning |
| --- | --- |
| Krystalloider | [DASAIM, afsnittet om krystalloider](https://dasaim.dk/guides/vejledning-til-perioperativ-vaeskebehandling/) beskriver elektrolytter, kloridbelastning og fordelingen mellem kar og væv. Vi bruger kun fysiologien fra den perioperative vejledning. [DLI om Ringer-acetat](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=8677) beskriver hypovolæmi, hypervolæmi og risiko for lungeødem. Balanceret sammensætning betyder ikke, at væsken passer til enhver patient. |
| Opfølgning | [Lægehåndbogen om hypovolæmisk shock](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/traumatologi/hypovolaemisk-shock/), [Patienthåndbogen om lungeødem](https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/sygdomme/oevrige-tilstande/lungeoedem-akut/) og [Resuscitation Council UK om ABCDE](https://www.resus.org.uk/library/abcde-approach) underbygger vurderingen af blodtab og akut forværring. Åndenød alene afgør ikke årsagen. |
| Infusionsregning | [Gloucestershire Hospitals NHS, regneøvelser](https://www.gloshospitals.nhs.uk/media/documents/IV_Drug_Calculation_Test_practice_papers.pdf) underbygger enhedsregningen. En øvelsespumpe leverer 240 mL/time × 15/60 time = 60 mL. Der er ingen patientordination. Øvelsen peger videre til *Infusionshastighed* under Lægemiddelregning. |
| Opioider | [DLI om morfin](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6385) og [EMA om Durogesic, pkt. 4.4 og 5.2](https://www.ema.europa.eu/da/documents/referral/durogesic-article-30-referral-annex-iii_da.pdf) beskriver respirationspåvirkning, varme og fortsat optagelse fra huden. Patienten bruger et plaster i hjemmet. Opgaven handler om genkendelse og opfølgning. |
| Trombocythæmning | [DLI om acetylsalicylsyre](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5022) og [Lægehåndbogen om akutte kardiale brystsmerter](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/akutte-medicinske-tilstande/kardiale-brystsmerter-akutte/) underbygger sammenhængen mellem ASA og akut koronart syndrom. Frisk mave-tarm-blødning og tidligere ASA-udløst astma er eksempler på kontraindikationer. |
| Inhalation | [Inhalationsoversigten, oktober 2026](https://www.sundhed.dk/content/cms/50/148850_inhalationsoversigt.pdf#page=2), [DLI om tiotropium](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5693) og [Lægehåndbogen om akut astma](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma-akut-hos-unge-og-voksne/) gør det muligt at skelne Ventoline, Atrovent og kombinationen i Combivent fra vedligeholdelse med tiotropium. |

## Kontrol af spørgsmål og billeder

- I stentopgaven skal eleven omsætte et handelsnavn til aktivt stof. De mundtlige opgaver om Combivent og fentanylplaster kræver henholdsvis en patientforklaring og en begrundelse for fortsat observation. Vurderingspunkterne angiver, hvad eleven skal komme ind på. Eleven vurderer selv sit svar.
- I det nye emne prøves fortsat utilstrækkelig perfusion trods bedre blodtryk, sammenkobling af begreber, regning med tid og volumen, tegn på respiratorisk forværring samt mundtlig forklaring af væskefordeling. `scripts/testTheoryPharmacologyMechanisms.ts` afprøver korrekte, ufuldstændige og forkerte svar samt henvisningen tilbage til undervisningen.
- Plastereksemplet viser hud og små kar. I den nye væskemodel flyttes markeringen mellem en karslynge og bindevævet i læderhuden. Billederne viser anatomiske steder, uden at angive et målt væskeskift eller vise et plaster. Der bruges en blodudstrygning ved blodtab og en illustration af lungeødem ved åndenød.
- Alle billeder er genbrug fra det lokale [licensregister](THEORY_PHARMACOLOGY_ART.md). Hud, infusionsudstyr og lungeødem kommer fra Servier Medical Art (CC BY 4.0). Blodudstrygningen er af Ajay Kumar Chaurasiya (CC BY-SA 4.0). Originalerne er uændrede. Markeringerne ligger i afspilleren. Se [billedgennemgangen](THEORY_PHARMACOLOGY_MECHANISMS.md) for begrænsninger ved proteinmodeller.
- Afspilleren er afprøvet i Chromium og WebKit ved 320, 390, 430 og 1280 px for de ændrede undervisningstrin og det nye emnes opgaver. Automatiske tests af billedmål, placering og læsbar navigation kan ikke afgøre, om alle markeringer er anatomisk korrekte. Kontrollér de ændrede markeringer på en fysisk telefon.
- `scripts/testTheoryMechanismsBrowser.mjs` afprøvede alle 35 trin ved 390 × 844 og 1280 × 800 samt 20 udvalgte trin ved seks andre størrelser i begge browsere. Efter en timeout og en fastlåst Chromium-kørsel bestod de sidste to størrelser i en særskilt kørsel med GPU slået fra. WebKit gennemførte alle otte i én kørsel. Kontrollen omfattede billedindlæsning, markering inden for billedfeltet, skift mellem visninger og vandret plads.

## Uafklarede forhold i prioriteret rækkefølge

1. **Inden faglig frigivelse** bør en uafhængig kliniker og en underviser gennemgå de fire ændrede emner med billeder, svar og speak. Afstem især hypervolæmi, neurokritiske tilstande, valg af væske, blødningskontrol, ny åndenød, kontraindikationerne ved ASA og opioidpåvirkning med de relevante instrukser. [Region Nordjyllands præhospitale vejledning om Solu-Medrol](https://pri.rn.dk/Sider/35256.aspx) illustrerer, hvorfor en regional målgruppe og indikation ikke kan overføres til alle elever og regioner.
2. **Afklar rækkefølgen ved samtidig mistanke om Wernicke og svær hypoglykæmi.** [Lægehåndbogen](https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/alkoholrelaterede-sygdomme/wernicke-korsakoff-syndrom/) anbefaler thiamin først ved Wernicke. [Schabelman og Kuo](https://pubmed.ncbi.nlm.nih.gov/22104258/) fandt begrænset evidens og fraråder forsinket glukosebehandling ved hypoglykæmi. Opgaven prøver genkendelse af begge akutte problemer. Det kliniske ansvar for rækkefølgen skal afklares lokalt.
3. **Næste undervisningsforløb** bør prioritere aldersbetingede forskelle i omsætning, kontrol af barnets vægt og præparatstyrke samt ilt som lægemiddel på tværs af patientgrupper. Ilttilskud, ventilation og måleusikkerhed behandles allerede i `acute-resp-failure`. Udvid det eksisterende forløb, hvis målet er titrering og risici ved iltbehandling.
4. **Afstem med lokalt sortiment og undervisningsbehov** før særskilte emner om inhaleret smertelindring, antidoter ved benzodiazepinpåvirkning eller akut brug af diuretika. Bilagets omtale af en behandlingsform fastlægger hverken lokalt præparatvalg eller en generel anbefaling ved blandingsforgiftning. Praktisk klargøring, valg og brug af adgang, dobbelttjek, teamarbejde og skolens prøve kræver vejledning og selvstændig bedømmelse uden for appen.
