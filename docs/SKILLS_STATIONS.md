# Skillsstationer i FlashMedic

**Klinisk udkast til faglig gennemgang · 17. december 2026.** Til ambulancebehandlerelever på hovedforløbet. Brug træningsudstyr og aftal praktisk supervision med underviseren. Ingen godkendelse af færdigheder, ingen officiel eksamensrubrik og ingen patientbehandling.

## Afprøv en station

Åbn **Faglig træning → Skillsstationer → Luftvej og vejrtrækning → Maskeventilation**. Vælg **Gå trin for trin** for at få vist handlingerne. Vælg **Øv uden hjælp** for at møde situationerne uden gennemgangen. Alle stationer har en separat tjekliste, som også kan åbnes direkte.

1. Sig, hvad du gør med hænderne. Se eksemplet og markér, hvad du selv fik med. Andre formuleringer er velkomne.
2. Prøv at vælge ballonen, når luften siver ved kinden. Læs forklaringen. Fortsæt til den ændrede situation, hvor masken slutter tæt, men brystet stadig ikke bevæger sig.
3. Genindlæs siden og fortsæt fra oversigten. Fordel opgaverne. Sig, hvad du vil gøre efter løftet, og vis forskellen på spædbarnsdukken.
4. Se egne talepunkter og valg hver for sig i opsamlingen. Tag tjeklisten med til dukken. Lad makkeren skabe en lækage, observere og give feedback. Byt roller.

## Indhold og afgrænsning

| Gruppe | Spilbare stationer | Klinisk gennemgang |
| --- | --- | --- |
| Første kontakt og vurdering | Første kontakt og ABCDE, mistanke om stroke | [Fund, tidspunkter og overlevering](SKILLS_ASSESSMENT.md) |
| Luftvej og vejrtrækning | Maskeventilation, kapnografi, fri luftvej og sug, iltudstyr og reservoir | [Udstyr, teknik og begrænsninger](SKILLS_AIRWAY.md) |
| Målinger og genoplivning | 12-aflednings-EKG, manuelt blodtryk, SpO₂, voksen-HLR med AED, rytme og puls | [Målekvalitet, kurver og rollefordeling](SKILLS_MONITOR.md) |
| Kredsløb, adgang og medicin | [PVK](SKILLS_AIRWAY.md), [fra etiket til sprøjte](SKILLS_ASSESSMENT.md) | Øvearm og fiktiv etiket. Ingen regional ordination. |
| Traumer og håndtering | [Blødning og shock, skinne](SKILLS_ASSESSMENT.md), [flytning efter fald](#flytning-efter-fald), [skoldning](SKILLS_SPECIAL.md) | Effekt, distal status, sikkerhed og varmetab |
| Særlige patienter og samarbejde | Barnet med åndenød, basal genoplivning af et barn, de første minutter efter fødslen, triage | [Afgrænsede hold og situationer](SKILLS_SPECIAL.md) |

[Årgange, dokumentation pr. læringsmål og prioriteret restliste](SKILLS_CURRICULUM.md) skelner mellem verificerede mål, supplerende træning og uafklarede forhold. [Billedregister og optageliste](SKILLS_VISUALS.md) beskriver ophav, rettigheder, felter og præcis hvilke optagelser og godkendelser der mangler. Se også **Kilder og illustrationer** på hver station.

Der er 100 hovedopgaver fordelt på 41 mundtlige egenvurderinger, 14 sammenkoblinger, 6 figurvalg, 6 rækkefølger, 4 aflæsninger eller beregninger, 21 opgaver med flere valg og 8 med ét valg. Derudover har 22 valg en opfølgende situation ved fejl. 71 af 122 mulige opgaver bruger andre formater end enkeltvalg og flervalg. Et korrekt valg efter en fejl sletter ikke den første fejl. Opsamlingen skelner mellem egne markeringer og lukkede opgaver. Der beregnes ingen karakter.

### Flytning efter fald

- [Dansk NKR, afsnit 8](https://www.sst.dk/media/anldheui/p2-puljenkr-for-spinal-stabilisering-af-voksne-traumepatienter.pdf#page=25) og [NICE NG41, afsnit 1.1](https://www.nice.org.uk/guidance/NG41/chapter/recommendations) støtter vurdering af neurologiske udfald, begrænsning af bevægelse ved mistanke og prioritering af truet luftvej. [ABCDE](https://www.resus.org.uk/library/abcde-approach) underbygger den gentagne vurdering. Bruges i trin 1–2 og 4–5.
- [Arbejdstilsynet om forflytning](https://at.dk/faa-viden/fysisk-arbejde/pas-paa-kroppen-i-fysisk-arbejde/forflytninger-og-manuel-haandtering-af-personer/) underbygger planlægning, plads, samarbejde og hjælpemidler i trin 3. Ruten er fiktiv.
- Den danske vejledning fraråder rutinemæssig stiv krave. NICE 1.1.13 inkluderer halvstiv krave i udvalgt fuld stabilisering, med undtagelser. Vejlederen har valgt stabilisering i casen. Ingen automatisk bedømmelse af krave, indikationstærskel, frigørelse, metode eller bemanding. En traumeinstruktør og forflytningsvejleder skal kontrollere forløbet med den lokale båre.

## Teknisk afprøvning

Den angivne pilotgren og forkortede commit kunne ikke hentes. Indgangen er bygget fra main ved 4dca7a5. Den eksisterende struktur er bevaret. PWA'en bruger hjemmemenuen, skrivebordsnavigationen, Screen, ToolPageHeader, ProgressHeader, ProgressCircle og de almindelige handlingsknapper. Talvalidering og simulerede EKG-signaler bruger patientcasenes og EKG-spillets modeller. Stationsmotoren er adskilt fra teorispillerens karaktergivning, så egenvurderinger og makkerkryds aldrig indgår i resultater eller eksamensstatistik.

- Metro bruger en tom indgang på native, i almindelige builds og i produktion. Kun det eksplicit valgte lokale web-build og den angivne reviewgren i Vercels preview-miljø får indholdet med. Adgangskontrol til preview-URL'en ligger hos Vercel. Kildekoden i GitHub er offentlig.
- Vercel starter scripts/buildVercel.mjs. På reviewgrenen slår den fortællerstemmen fra i byggeprocessen og bruger frigivet teori. Projektets miljøvariabler ændres ikke. Den normale eksport rydder Metros cache. Produktionskontrollen afviser både det lokale flag og aktiveret fortællerstemme.
- Lokal fremgang følger gæst eller konto via en separat versionsnøgle i appens IndexedDB. Den gemmer station, trin, afkrydsninger, antal runder og resultat pr. trin i det aktuelle eller seneste forsøg. Svar gemmes ved videregang fra feedback eller egenvurdering. Et nyt forsøg erstatter stationens svar og beholder antal runder, gennemgang og makkerkryds. Brug **Ryd krydser** til en ny makker. Der gemmes ingen rå måleværdier, fri tekst, lyd eller billeder. Lagring er lokal for den konkrete browser og webadresse.
- Ændringer på samme station fra to faner afvises ved konflikt. Ulæselige data overskrives ikke. Ved lagringsfejl vises en advarsel. Der køres ingen migration. Ingen ændring af regler, anden fremgang, favoritter, statistik eller synkronisering.

Kør fra projektroden med Node 24, npm ci og den isolerede Playwright-installation fra projektets PWA-workflow.

```sh
npm run validate:skills
npx tsc --noEmit
npm run lint
npm run validate:learning
FLASHMEDIC_SKILLS_LOCAL=1 node scripts/buildVercel.mjs
npm run test:skills-browser
WEBKIT=1 npm run test:skills-browser
VERCEL_ENV=production EXPO_PUBLIC_THEORY_RELEASE=true node scripts/buildVercel.mjs
node scripts/testSkillsRelease.mjs dist
node --import tsx scripts/testSkillsBrowser.mjs --production
```

Den sidste eksport er en lokal kontrol af produktionsindstillinger. Ingen af kommandoerne udgiver noget. Browserprøverne blokerer kald uden for testserveren. De bruger gæst, to kunstige kontoidentiteter og et lokalt netudfald. De kan ikke afgøre, om kliniske greb er korrekt udført. En kliniker skal gennemgå indhold og figurer, og elever og undervisere skal afprøve stationerne i øvelseslokalet før frigivelse.
