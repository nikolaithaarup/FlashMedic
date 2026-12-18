import type { ExamStation } from "./model";

export const examMed: ExamStation[] = [
  {
    no: 14,
    name: "Topografisk anatomi og grundlæggende fysiologi",
    intro: "Vis tre organer og lårbenet. Forklar deres funktion og hvad et brud kan skjule.",
    kit: "Anatomisk torso, lårbensmodel eller tegning, papir og blyant.",
    checklist: [
      "Stil dig foran torsoen. Vis patientens højre og venstre side, brystben, ribbenskanter og navle.",
      "Lad din makker vælge tre organer. Peg på hvert organ, og forklar, hvad det gør.",
      "Vis lårbenshals og skaft. Forklar forskellen på et muligt indkilet hoftebrud og en stor blødning i låret.",
      "Lad din makker melde om nye smerter og prikken efter et brud. Fortæl, hvad du undersøger igen, og hvem der skal have besked.",
    ],
    limits: "Størrelsen af en indre blødning kan ikke aflæses af brudtypen. Følg den lokale traumeinstruks.",
    sources: [
      [
        "OpenStax · Kroppens organsystemer",
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/1-2-structural-organization-of-the-human-body",
      ],
      [
        "OpenStax · Hjertets placering",
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy",
      ],
      [
        "OpenStax · Mavens kvadranter og organer",
        "https://openstax.org/books/clinical-nursing-skills/pages/27-1-structure-and-function",
      ],
      [
        "NHS · Miltens placering og opgaver",
        "https://www.nhs.uk/tests-and-treatments/spleen-problems-and-spleen-removal/",
      ],
      [
        "OpenStax · Nyrernes placering",
        "https://openstax.org/books/anatomy-and-physiology/pages/25-3-gross-anatomy-of-the-kidney",
      ],
      [
        "OpenStax · Lever, galdeblære og bugspytkirtel",
        "https://openstax.org/books/anatomy-and-physiology/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder",
      ],
      [
        "OpenStax · Insulin og glukagon",
        "https://openstax.org/books/anatomy-and-physiology/pages/17-9-the-endocrine-pancreas",
      ],
      [
        "OpenStax · Urinvejenes funktion",
        "https://openstax.org/books/fundamentals-nursing/pages/26-2-functions-of-the-urinary-system",
      ],
      [
        "OpenStax · Hjertets pumpefunktion",
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology",
      ],
      ["StatPearls · First-pass-effekt", "https://www.ncbi.nlm.nih.gov/sites/books/NBK551679/"],
      [
        "OpenStax · Portåresystemet",
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways",
      ],
      ["Hua · Lægemidler optaget gennem endetarmen", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6805701/"],
      [
        "OpenStax · Blodets sammensætning",
        "https://openstax.org/books/anatomy-and-physiology/pages/18-1-an-overview-of-blood",
      ],
      [
        "OpenStax · Knoglens opbygning",
        "https://openstax.org/books/anatomy-and-physiology-2e/pages/6-3-bone-structure",
      ],
      [
        "MSD Manual · Lårbensskaft og blodtab",
        "https://www.msdmanuals.com/professional/injuries-poisoning/fractures/femoral-shaft-fractures",
      ],
      [
        "MSD Manual · Skjult blødning ved traume",
        "https://www.msdmanuals.com/professional/injuries-poisoning/approach-to-the-trauma-patient/approach-to-the-trauma-patient",
      ],
      [
        "Lægehåndbogen · Hoftenært brud",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/knoglebrud/femur-hoftenaert-brud/",
      ],
      [
        "MSD Manual · Forskudte og indkilede hoftebrud",
        "https://www.msdmanuals.com/professional/injuries-poisoning/fractures/hip-fractures",
      ],
      [
        "Lægehåndbogen · Kompartmentsyndrom",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/ortopaedi/tilstande-og-sygdomme/oevrige-sygdomme/kompartmentsyndrom/",
      ],
      [
        "MSD Manual · Akut kompartmentsyndrom",
        "https://www.msdmanuals.com/professional/injuries-poisoning/fractures/compartment-syndrome",
      ],
      [
        "Johns Hopkins Medicine · Leverens funktioner",
        "https://www.hopkinsmedicine.org/health/conditions-and-diseases/liver-anatomy-and-functions",
      ],
      [
        "Patienthåndbogen · Binyrerne",
        "https://www.sundhed.dk/borger/patienthaandbogen/hormoner-og-stofskifte/om-hormoner-og-stofskifte/binyrerne/",
      ],
    ],
    oral: [
      [
        "Find organerne",
        "Vend torsoen mod dig. Hvor vil du pege, hvis jeg beder dig vise organerne fra hoved til mave?",
        "Hjernen ligger i kraniet og hjertet bag brystbenet mellem lungerne. Under patientens højre ribbenskant finder jeg leveren med galdeblæren på undersiden. Mod venstre ligger mavesækken og milten, og bugspytkirtlen ligger bag mavesækken. Nyrerne ligger bag bughinden på hver side af rygsøjlen, mens tyktarmen danner en ramme om tyndtarmen.",
        [
          "Brug patientens højre og venstre",
          "Vis hjertet mellem lungerne",
          "Skeln mellem lever og milt",
          "Placér tarmene, bugspytkirtlen og nyrerne",
        ],
        [1, 2, 3, 4, 5, 6, 7],
        "gi-digestive",
      ],
      [
        "Organernes arbejde",
        "Hvilke opgaver har hjernen, hjertet og lungerne, og hvad bruger vi de forskellige organer i maven til?",
        "Hjernen styrer reaktioner, hjertet pumper blod, og lungerne udveksler ilt og CO₂. Mave og tarm fordøjer maden, og tarmen optager næring. Leveren lagrer glykogen og danner galde, som gemmes i galdeblæren. Bugspytkirtlen laver fordøjelsesenzymer, insulin og glukagon. Milten fjerner gamle røde blodlegemer, mens nyrerne udskiller affald og regulerer vand, salte og pH. Binyremarven danner adrenalin og noradrenalin.",
        [
          "Styring, pumpe og gasudveksling",
          "Fordøjelse, optagelse og galde",
          "Bugspytkirtlens to slags opgaver",
          "Skeln mellem milt og nyrer",
        ],
        [1, 3, 4, 6, 7, 8, 9, 21, 22],
      ],
      [
        "Ét slag og ét minut",
        "Hjertet slår hurtigere. Betyder det, at det nødvendigvis pumper mere blod ud i minuttet?",
        "Slagvolumen er den mængde blod, ét hjertekammer sender ud per slag. Gang hjertefrekvensen med slagvolumen for at få minutvolumen. Ved 75 slag i minuttet og 60 ml per slag får jeg 4.500 ml i minuttet. Falder slagvolumen nok, kan minutvolumen falde trods hurtigere puls.",
        [
          "Volumen pr. slag fra ét hjertekammer",
          "Gang med hjertefrekvensen",
          "Forklar, hvorfor pulsen ikke er nok",
        ],
        [9],
      ],
      [
        "Første passage",
        "Hvorfor kan der ende mindre aktivt stof i blodet fra en tablet end fra samme mængde givet direkte i en vene?",
        "Fra tarmen går stoffet typisk med blodet gennem portåren til leveren. En del kan allerede være omdannet i tarmvæg og lever, før det når det store kredsløb. Det kaldes first-pass-metabolisme. En indsprøjtning i en vene omgår den første passage, mens optagelse fra endetarmen kun delvist kan gå uden om leveren.",
        [
          "Tarm og portåre før leveren",
          "Omdannelse før det store kredsløb",
          "Sammenlign indgift i vene og endetarm",
        ],
        [10, 11, 12],
      ],
      [
        "Lagene i en blodprøve",
        "Du centrifugerer en blodprøve, der ikke kan størkne. Hvad ligger øverst, i midten og nederst?",
        "Øverst ligger plasma med blandt andet vand, salte og proteiner. I midten er der et tyndt lag hvide blodlegemer og blodplader til immunforsvar og blødningsstandsning. Nederst ligger de røde blodlegemer, som transporterer ilt. Deres andel kaldes hæmatokrit og kan fx være 45 %.",
        ["Plasma øverst", "Hvide blodlegemer og blodplader i midten", "Røde blodlegemer og hæmatokrit"],
        [13],
      ],
      [
        "Ind i lårbenet",
        "Peg fra overfladen ind mod midten af lårbenet. Hvordan er knoglen bygget, og hvordan fornyes den?",
        "Knoglehinden med kar og nerver dækker skaftet. Under den ligger en stærk skal af kompakt knogle omkring marvhulen. I enderne ser man et net af små knoglebjælker, den spongiøse knogle. Osteoklaster nedbryder knogle, osteoblaster bygger op, og osteocytter vedligeholder vævet.",
        [
          "Knoglehinde og kompakt skal",
          "Marvhule og spongiøs knogle",
          "Fordel de tre celletyper på hver sin opgave",
        ],
        [14],
        "locomotor-bone",
      ],
      [
        "Skjult blodtab",
        "En patient er blevet bleg og klam efter et hårdt sammenstød. Der er ingen synlig blødning. Hvad kan et brud betyde?",
        "Et lukket brud på lårbenets skaft kan give en skjult blødning på omkring halvanden liter i låret. Et ustabilt bækkenbrud kan også give livstruende indre blødning. Det er skøn. Jeg leder efter flere blødningskilder og følger blandt andet puls, hud, blodtryk og kontakt undervejs.",
        [
          "Et lukket brud kan bløde skjult",
          "Nævn lår og bækken",
          "Brug udviklingen i fund frem for et fast litertal",
        ],
        [15, 16],
      ],
      [
        "Brud på lårbenshalsen",
        "En ældre kvinde har ondt i lysken efter et lille fald, men støttede kort på benet. Hvad mistænker du stadig?",
        "Hun kan have brækket lårbenshalsen, collum femoris, lige under ledhovedet. Ved et forskudt brud er benet ofte forkortet og drejet udad. Et indkilet brud kan gøre mindre ondt og være svært at se. Selv et par skridt udelukker derfor ikke brud.",
        ["Vis hvor lårbenshalsen er", "Forkortning og udadrotation kan ses", "Indkilet brud kan overses"],
        [17, 18],
      ],
      [
        "Tryk i en muskelloge",
        "Efter et underbensbrud tager smerterne til, og tæerne prikker. Du kan mærke fodpuls. Hvad frygter du?",
        "Ved akut kompartmentsyndrom stiger trykket i en stram muskelloge, så muskler og nerver kan mangle blod. Smerterne kan være langt værre end forventet og stige, når musklen strækkes passivt. Fodpuls udelukker ikke tilstanden. Jeg aflaster en strammende støttebandage og melder akut behov for kirurgisk vurdering, da muskellogen kan skulle åbnes.",
        [
          "Stigende tryk og truet blodforsyning",
          "Smerter og ændret følesans",
          "Puls kan være bevaret",
          "Aflast ydre tryk og få akut hjælp",
        ],
        [19, 20],
      ],
    ],
    tasks: [
      {
        kind: "match",
        title: "Vend patienten mod dig",
        guide: "Følg patientens egne sider, når du går fra ribbenskant til organ.",
        scene: "Din makker peger tre steder på torsoen.",
        prompt: "Hvilket organ passer til hvert sted?",
        options: [
          ["right", "Under højre ribbenskant, danner galde"],
          ["left", "Bag venstre ribben, filtrerer blodceller"],
          ["back", "Bag mavesækken, danner insulin"],
        ],
        targets: [
          ["spleen", "Milt"],
          ["pancreas", "Bugspytkirtel"],
          ["liver", "Lever"],
        ],
        pairs: { right: "liver", left: "spleen", back: "pancreas" },
        why: "Leveren danner galde, som galdeblæren opbevarer. Milten fjerner gamle blodlegemer. Bugspytkirtlens betaceller danner insulin.",
        visual: "gi-digestive",
      },
      {
        kind: "measure",
        title: "Hvor meget blod?",
        guide: "Gang slagvolumen og hjertefrekvens. Omregn ml til liter.",
        scene: "Hjertefrekvensen er 90/min. Hvert slag sender 50 ml ud fra venstre hjertekammer.",
        prompt: "Hvad er hjertets minutvolumen i liter pr. minut?",
        min: 4.5,
        max: 4.5,
        unit: "L/min",
        answer: "4,5 L/min",
        why: "90 × 50 ml giver 4.500 ml på ét minut. Der går 1.000 ml på en liter.",
      },
      {
        kind: "order",
        title: "Tablettens vej",
        guide: "Følg den del af stoffet, som optages i blodet fra tyndtarmen og passerer leveren uændret.",
        scene: "Et lægemiddel følger blodet fra tarmen via portåresystemet.",
        prompt: "Hvilken vej følger det frem til de store vener?",
        options: [
          ["gut", "Optagelse fra tyndtarmen"],
          ["liver", "Gennem leveren"],
          ["portal", "Med portåren"],
          ["hepatic", "Ud i levervenerne"],
        ],
        orders: [["gut", "portal", "liver", "hepatic"]],
        why: "Portåren fører blod til leveren. Levervenerne leder blodet videre. Under første passage kan en del af stoffet være blevet omdannet.",
      },
      {
        kind: "order",
        title: "Centrifugeret blod",
        guide: "Tænk på, hvor blodets tunge røde blodlegemer samler sig.",
        scene: "Et glas blod med antikoagulans har været i centrifugen.",
        prompt: "Placér lagene fra toppen af glasset og ned.",
        options: [
          ["white", "Hvide blodlegemer og blodplader"],
          ["red", "Røde blodlegemer"],
          ["plasma", "Plasma"],
        ],
        orders: [["plasma", "white", "red"]],
        why: "Plasma ligger øverst. Hvide blodlegemer og blodplader danner et tyndt lag over de røde blodlegemer. Andelen af røde blodlegemer kaldes hæmatokrit.",
      },
      {
        kind: "choice",
        title: "Fodpuls trods smerter",
        guide: "Skeln mellem blod i en stor pulsåre og blod til de små kar i musklen.",
        scene: "Efter et brud er underbenet spændt og meget smertefuldt. Der er stadig fodpuls.",
        prompt: "Hvilken melding passer bedst?",
        options: [
          [
            "late",
            "Vi afventer pulstab, før vi varsler",
            "Pulstab kan komme sent, efter at vævet har taget skade.",
          ],
          ["urgent", "Mistanke om akut kompartmentsyndrom trods puls"],
          [
            "normal",
            "Det er forventelige brudsmerter, fordi der er puls",
            "En bevaret puls fortæller ikke, om musklerne får blod nok.",
          ],
        ],
        correct: "urgent",
        why: "En spændt muskelloge og uforklarligt stærke smerter kræver akut vurdering. Fortæl, hvordan fundene udvikler sig.",
        recovery: {
          scene: "I har aflastet en stram støttebandage. Nu er følesansen nedsat, og smerten er uændret.",
          prompt: "Hvad gør den nye oplysning ved mistanken?",
          options: [
            ["more", "Den styrker mistanken. Meld straks ændringen videre"],
            [
              "less",
              "Den dæmper mistanken, fordi bandagen er løs",
              "Trykket kan stadig stige inde i muskellogen, selv om det ydre tryk er væk.",
            ],
          ],
          correct: "more",
          why: "En ny føleforstyrrelse kan være tegn på påvirkning af nerverne. Patienten har fortsat behov for akut kirurgisk vurdering.",
        },
      },
      {
        kind: "tray",
        title: "Blødning uden sår",
        guide: "Sammenlign målingerne over tid, og se efter mulige blødningskilder.",
        scene: "En motorcyklist har et hævet lår efter et sammenstød. Huden er hel.",
        prompt: "Hvilke oplysninger bør indgå i din akutte melding?",
        visual: "bleeding",
        options: [
          ["pulse", "Stigende puls og faldende blodtryk"],
          ["brain", "Ny konfusion"],
          ["hidden", "Mulig skjult blødning i låret"],
          [
            "amount",
            "Et sikkert blodtab på præcis 1,5 liter",
            "Et typisk skøn kan ikke måle denne patients blodtab.",
          ],
        ],
        correct: ["pulse", "brain", "hidden"],
        why: "Fundene giver mistanke om kredsløbssvigt. Låret kan skjule en større blødning, og der kan være andre skader.",
      },
    ],
  },
  {
    no: 15,
    name: "Sygdomslære 1: diabetes og cerebrale tilstande",
    intro: "Forklar, hvorfor en ændring i tale eller bevidsthed kan skyldes både blodsukkeret og hjernen.",
    limits:
      "Følg lokal visitation og medicininstruks. Doser, kompetencer og transportmål afklares med vejlederen.",
    sources: [
      [
        "Lægehåndbogen · Type 1-diabetes",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/type-1-diabetes/",
      ],
      [
        "Lægehåndbogen · Type 2-diabetes",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/type-2-diabetes/",
      ],
      [
        "Dansk Endokrinologisk Selskab · Ketoacidose og hyperosmolær hyperglykæmi",
        "https://endocrinology.dk/nbv/diabetes-melitus/diabetisk-ketoacidose-og-hyperosmolaer-hyperglykaemi/",
      ],
      [
        "Lægehåndbogen · Hypoglykæmi ved diabetes",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/endokrinologi/tilstande-og-sygdomme/diabetes-mellitus/hypoglykaemi-ved-diabetes-mellitus/",
      ],
      [
        "Lægehåndbogen · Akut behandling af hypoglykæmi",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/endokrinologi/hypoglykaemi-akut-behandling/",
      ],
      [
        "Resuscitation Council UK 2025 · Førstehjælp ved hypoglykæmi",
        "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines",
      ],
      [
        "Patienthåndbogen · Lavt blodsukker og glukagon",
        "https://www.sundhed.dk/borger/patienthaandbogen/hormoner-og-stofskifte/sygdomme/diabetes-type-1-hvad-er-det/hypoglykaemi-ved-diabetes-mellitus-lavt-blodsukker/",
      ],
      [
        "Cleveland Clinic · Blødninger i kraniet",
        "https://my.clevelandclinic.org/health/diseases/14480-brain-bleed-hemorrhage-intracranial-hemorrhage",
      ],
      [
        "Lægehåndbogen · Epiduralt hæmatom",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/neurokirurgi/epiduralt-haematom/",
      ],
      [
        "Lægehåndbogen · Subaraknoidalblødning",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/apopleksi-og-tia/subaraknoidalbloedning/",
      ],
      [
        "Lægehåndbogen · Apopleksi og TCI",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/apopleksi-og-tia/apopleksi-og-tia-tci/",
      ],
      [
        "Patienthåndbogen · Tidlig behandling af stroke",
        "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/sygdomme/apopleksi/apopleksi-tidlig-behandling/",
      ],
      [
        "Canadian Stroke Best Practices · Præhospital vurdering af stroke",
        "https://www.strokebestpractices.ca/recommendations/acute-stroke-management/emergency-medical-services-management-of-acute-stroke-patients",
      ],
      [
        "Brain Trauma Foundation · Præhospital håndtering af hjernetraume, 3. udgave",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10627685/",
      ],
      ["StatPearls · Cerebralt perfusionstryk", "https://www.ncbi.nlm.nih.gov/books/NBK537271/"],
      [
        "Lægehåndbogen · Kramper",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/symptomer-og-tegn/kramper/",
      ],
      ["EMA · Buccolam", "https://www.ema.europa.eu/en/medicines/human/EPAR/buccolam"],
      ["StatPearls · Midazolam", "https://www.ncbi.nlm.nih.gov/books/NBK537321/?report=printable"],
      [
        "Lægehåndbogen · Status epilepticus",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/kramper/status-epilepticus/",
      ],
      [
        "Lægehåndbogen · Førstehjælp ved krampeanfald",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/akutte-medicinske-tilstande/krampeanfald/",
      ],
      [
        "NICE NG217 · Konvulsivt status epilepticus",
        "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures",
      ],
      ["Resuscitation Council UK · ABCDE", "https://www.resus.org.uk/library/abcde-approach"],
      [
        "Patienthåndbogen · Stræk, snak, smil",
        "https://www.sundhed.dk/borger/patienthaandbogen/akutte-sygdomme/foerstehjaelp/akutte-medicinske-tilstande/apopleksi-bloedning-eller-blodprop-i-hjernen/",
      ],
      [
        "Styrelsen for Patientsikkerhed · Delegation af forbeholdt sundhedsfaglig virksomhed",
        "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/delegation-af-forbeholdt-sundhedsfaglig-virksomhed",
      ],
      [
        "NICE NG128 · Tidlig opsporing af stroke og TCI",
        "https://www.nice.org.uk/guidance/ng128/resources/stroke-and-transient-ischaemic-attack-in-over-16s-diagnosis-andinitial-management-pdf-66141665603269#page=6",
      ],
      ["CDC · Førstehjælp ved krampeanfald", "https://www.cdc.gov/epilepsy/first-aid-for-seizures/"],
      [
        "Lægehåndbogen · Hovedtraume og førstehjælp",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/skader/hovedtraume-foerstehjaelp/",
      ],
      [
        "Lægehåndbogen · Kronisk subduralt hæmatom",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/neurologi/tilstande-og-sygdomme/neurokirurgi/subduralt-haematom-kronisk/",
      ],
    ],
    oral: [
      [
        "To typer diabetes",
        "En patient tager insulin. Kan du ud fra det afgøre, hvilken type diabetes han har?",
        "Ved type 1 ødelægger immunforsvaret typisk de betaceller i bugspytkirtlen, der danner insulin. Patienten har derfor brug for insulin. Ved type 2 reagerer vævene dårligere på insulin, og bugspytkirtlen kan ikke længere følge med behovet. Nogle med type 2 får også insulin.",
        [
          "Autoimmun skade og insulinmangel ved type 1",
          "Insulinresistens og utilstrækkelig produktion ved type 2",
          "Behandlingen afslører ikke typen alene",
        ],
        [1, 2],
      ],
      [
        "Tørst og dybe åndedrag",
        "En kvinde har tisset meget og været tørstig i flere dage. Nu kaster hun op og trækker vejret dybt. Hvad kan forklare udviklingen?",
        "Ved højt blodsukker kan sukker i urinen trække vand med sig. Det giver tørst og væsketab. Mavesmerter, opkast og dyb, hurtig vejrtrækning kan pege mod diabetisk ketoacidose (DKA), hvor ketonstoffer gør blodet surt. Ved en hyperosmolær tilstand ser man ofte udtalt væskemangel, meget højt blodsukker og påvirket bevidsthed uden samme grad af ketose.",
        [
          "Glukose i urinen giver væsketab",
          "Ketoacidose og dyb vejrtrækning",
          "Svær dehydrering ved hyperosmolær tilstand",
        ],
        [3],
      ],
      [
        "Den påvirkede patient",
        "Hvad skal du finde ud af hos en sløv patient med højt blodsukker, mens I gør klar til transport?",
        "Jeg vurderer ABCDE, især vejrtrækning, kredsløb og bevidsthed. Jeg måler blodsukker og temperatur, tjekker ketoner hvis muligt og spørger til infektion, opkast og svigt i insulintilførslen. Ved mistanke om ketoacidose skal patienten vurderes akut på hospitalet. Væske og anden behandling kræver relevant instruks eller ordination og løbende revurdering.",
        [
          "Prioritér akutte fund",
          "Blodsukker, eventuelle ketoner og mulige årsager",
          "Hurtig hjælp, transport og revurdering",
        ],
        [3, 22, 24],
      ],
      [
        "Lavt blodsukker",
        "En mand med diabetes sveder og svarer usammenhængende. Hvilken måling har du brug for, og hvad betyder den?",
        "Jeg måler blodsukker. Hos personer med diabetes er en værdi under 3,9 mmol/L et advarselstegn. I førstehjælp bruger man ofte den afrundede grænse under 4,0 mmol/L. Rysten, sult og sved kan komme tidligt, men nogle mærker ingen advarsel og bliver forvirrede, får kramper eller mister bevidstheden.",
        [
          "Mål blodsukker",
          "Skeln mellem en advarselsværdi og en lokal behandlingsgrænse",
          "Nævn både tidlige tegn og påvirkning af hjernen",
        ],
        [4, 5, 6],
      ],
      [
        "Kan patienten synke?",
        "En patient har et blodsukker på 2,6 mmol/L. Hvad afgør, hvordan du hjælper, og hvad tjekker du bagefter?",
        "Er patienten vågen og kan synke sikkert, kan jeg give hurtigt optageligt sukker gennem munden. Ellers giver jeg intet gennem munden, sikrer luftvej og vejrtrækning og får hjælp til behandling efter instruks, fx glukose i en vene eller glukagon. Jeg gentager målingen, vurderer kontakten og spørger til medicin og sidste måltid, fordi blodsukkeret kan falde igen.",
        [
          "Sikker synkning før noget gennem munden",
          "Sikr luftvej og følg instruks ved påvirket bevidsthed",
          "Kontrollér både glukose og kontakt igen",
          "Søg årsag og risiko for nyt fald",
        ],
        [4, 5, 6, 7, 22, 24],
      ],
      [
        "Blodets placering",
        "Hvis du tegner kraniet, hjernehinderne og hjernen i snit, hvor vil du så tegne de fire typer blødning?",
        "Et epiduralt hæmatom ligger mellem kranie og dura, den hårde hjernehinde. Et subduralt ligger mellem dura og spindelvævshinden. Ved subaraknoidalblødning ligger blodet under spindelvævshinden i væskerummet omkring hjernen, og patienten kan få pludselig voldsom hovedpine. En intracerebral blødning ligger i selve hjernevævet.",
        [
          "Epiduralt uden for dura",
          "Subduralt mellem dura og spindelvævshinden",
          "Subaraknoidalt i væskerummet",
          "Intracerebralt i hjernevævet",
        ],
        [8, 9, 10],
      ],
      [
        "Prop eller blødning?",
        "En patient får pludselig en slap højre arm og svært ved at tale. Kan du afgøre årsagen i ambulancen?",
        "Ved iskæmisk stroke blokerer en blodprop blodtilførslen til et område. Ved hæmoragisk stroke brister et kar, så der kommer blod ud i hjernevævet. Begge kan give samme udfald. Vi har brug for en skanning, typisk CT, for at skelne.",
        ["Aflukket kar eller bristet kar", "Symptomerne kan ligne hinanden", "Billeddiagnostik er nødvendig"],
        [11, 12],
      ],
      [
        "Tid og udfald",
        "Hvad beder du patienten og et vidne om, hvis du mistænker stroke?",
        "Jeg beder patienten strække armene frem, sige en sætning og smile. Jeg ser også efter nye syns- eller balanceproblemer og måler blodsukker, da hypoglykæmi kan ligne stroke. Jeg spørger vidnet, hvornår patienten sidst var som vanligt, og hvornår ændringen blev opdaget. Jeg spørger også til blodfortyndende medicin.",
        [
          "Stræk, snak, smil og øvrige nye udfald",
          "Mål blodsukker",
          "Skeln mellem sidst som vanligt og fundtid",
          "Spørg til blodfortyndende medicin",
        ],
        [11, 13, 23, 25],
      ],
      [
        "Videre med stroke",
        "Hvad gør du ved mistanke om stroke før skanningen, og hvilke behandlinger kan komme på tale bagefter?",
        "Jeg håndterer umiddelbare problemer med luftvej, vejrtrækning og kredsløb, varsler tidligt og følger lokal strokevisitation. Jeg melder fund, blodsukker og tidspunkter uden at forsinke transporten. Efter skanning kan udvalgte blodpropper opløses med medicin eller fjernes med et kateter. Blødning kræver en anden vurdering, fx af behovet for kirurgi.",
        [
          "Stabilisér og revurdér",
          "Varsl og transportér hurtigt med de rette oplysninger",
          "Skeln mellem trombolyse, trombektomi og vurdering af blødning",
        ],
        [11, 12, 13, 22],
      ],
      [
        "Beskyt den skadede hjerne",
        "En patient bliver mere sløv efter et slag mod hovedet. Hvorfor bekymrer både faldende blodtryk og dårlig vejrtrækning dig?",
        "Hjernen risikerer at få for lidt ilt og blod. Trykket, der driver blodet gennem hjernen, svarer omtrent til middelarterietrykket minus trykket i kraniet, CPP = MAP − ICP. Jeg reagerer på iltmangel og lavt blodtryk, undgår rutinemæssig hyperventilation og følger bevidsthed og pupiller. En vågen periode efter slaget udelukker ikke blødning.",
        [
          "Iltning, ventilation og blodtryk",
          "Højere tryk i kraniet kan sænke perfusionen",
          "Gentag bevidstheds- og pupilvurdering",
          "Reagér på forværring efter en vågen periode",
        ],
        [9, 14, 15],
      ],
      [
        "Når kroppen kramper",
        "Et vidne fortæller, at patienten har haft kramper. Hvad vil du undersøge, også hvis patienten har kendt epilepsi?",
        "Jeg tjekker især vejrtrækning, iltning og blodsukker, fordi iltmangel og lavt blodsukker kan udløse kramper. Jeg spørger til feber, hovedtraume, medicin, forgiftning og abstinenser. Infektion i hjernen eller hjernehinderne, stroke og forstyrrelser i kroppens salte kan også være årsagen.",
        [
          "Søg straks efter iltmangel og lavt blodsukker",
          "Spørg vidnet om forløb og mulige udløsere",
          "Tænk på både hjernen og resten af kroppen",
        ],
        [16, 19, 22],
      ],
      [
        "Midazolam og hjernen",
        "En pårørende siger, at patienten allerede har fået Buccolam. Hvordan virker det, og hvad skal du holde særligt øje med?",
        "Buccolam indeholder midazolam, et benzodiazepin. Det forstærker den hæmmende virkning af signalstoffet GABA på hjernens GABA-A-receptorer og kan dermed bryde anfaldet. Det kan også sløve patienten og dæmpe vejrtrækningen. Jeg tjekker, hvad der er givet, hvor meget og hvornår, og følger vejrtrækning og bevidsthed tæt.",
        [
          "Midazolam er det aktive stof",
          "Forstærker hjernens hæmmende signaler",
          "Afklar tidligere behandling og følg vejrtrækningen",
        ],
        [17, 18, 19, 22],
      ],
      [
        "Under og efter anfaldet",
        "En voksen har vedvarende kramper i hele kroppen. Hvad gør du nu, og hvad ændrer sig, når bevægelserne stopper?",
        "Jeg tager tid og beskytter hovedet uden at holde patienten fast eller putte noget mellem tænderne. Jeg vurderer ABCDE og blodsukker så snart som muligt. Fem minutters kramper eller nye anfald uden opvågning kræver akut hjælp og behandling efter instruks. Bagefter tjekker jeg straks luftvej, normal vejrtrækning og kontakt igen.",
        [
          "Beskyt mod skade og tag tid",
          "Vurdér ABCDE og blodsukker",
          "Reagér ved langvarige eller gentagne anfald",
          "Tjek vejrtrækningen igen straks efter anfaldet",
        ],
        [16, 19, 20, 21, 22, 24, 26],
      ],
      [
        "Åbent og lukket hovedtraume",
        "Hvad gør du ved mistanke om åbent kraniebrud? Hvad kan du overse efter et mindre slag uden synligt sår?",
        "Jeg dækker forsigtigt et muligt åbent kraniebrud uden at trykke på kraniet. Ved et lukket traume kan der også være alvorlig blødning. Et kronisk subduralt hæmatom kan give tiltagende forvirring eller kraftnedsættelse flere uger efter et lille slag. Jeg spørger til tidligere fald og blodfortyndende medicin og melder nye neurologiske udfald med det samme.",
        [
          "Dæk uden tryk på bruddet",
          "Lukket skade kan skjule blødning",
          "Forsinkede symptomer og sygehistorie",
          "Ny neurologisk vurdering og melding",
        ],
        [27, 28, 14],
      ],
    ],
    tasks: [
      {
        kind: "match",
        title: "Tre forklaringer",
        guide: "Skeln mellem det, cellerne producerer, og vævenes følsomhed.",
        scene: "Din makker læser tre korte forklaringer op.",
        prompt: "Hvilket begreb passer til hver forklaring?",
        options: [
          ["sugar", "Vævene reagerer svagere på insulin"],
          ["islet", "Immunforsvaret skader betaceller"],
          ["acid", "Ketonstoffer gør blodet surt"],
        ],
        targets: [
          ["dka", "Ketoacidose"],
          ["resist", "Insulinresistens"],
          ["auto", "Autoimmun type 1-diabetes"],
        ],
        pairs: { sugar: "resist", islet: "auto", acid: "dka" },
        why: "Insulinresistens handler om virkningen i vævene. Ved autoimmun type 1-diabetes falder produktionen. Svær insulinmangel kan føre til ketoacidose.",
      },
      {
        kind: "choice",
        title: "Mere end tørst",
        guide: "Tænk over, hvorfor vejrtrækningen kan blive dyb, når kroppen mangler insulin.",
        scene:
          "En ung mand med type 1-diabetes har mavesmerter, opkast og dybe, hurtige åndedrag. Hans insulinpumpe har meldt fejl.",
        prompt: "Hvilken forklaring samler bedst de nye oplysninger?",
        options: [
          [
            "panic",
            "Angst alene efter alarmen",
            "Angst kan øge vejrtrækningen, men mistanke om svigtende insulintilførsel sammen med opkast kræver akut vurdering.",
          ],
          ["acid", "Ketoacidose efter for lidt insulin"],
          [
            "vomit",
            "En ukompliceret maveinfektion",
            "En infektion kan selv udløse ketoacidose. Den dybe vejrtrækning gør det usikkert at afskrive det som en maveinfektion.",
          ],
        ],
        correct: "acid",
        why: "Ketonstoffer kan gøre blodet surt. Den dybe vejrtrækning hjælper med at udskille CO₂. Kontrollér blodsukker og om muligt ketoner uden at forsinke akut vurdering.",
      },
      {
        kind: "choice",
        title: "Sukker og synkning",
        guide: "Se på kontakten og evnen til at beskytte luftvejen, før du vælger indgiftsvej.",
        scene:
          "En mand har utydelig tale og en svag venstre arm. Hans blodsukker er 2,4 mmol/L, og han kan ikke synke sikkert.",
        prompt: "Hvad vil du bede din makker om?",
        options: [
          [
            "gel",
            "Læg sukker i kinden",
            "Han kan ikke synke sikkert, så noget i munden kan ende i luftvejen.",
          ],
          ["help", "Hjælp med luftvejen og klargør behandling efter instruks"],
          [
            "wait",
            "Vent med at hjælpe, til han kan drikke",
            "Hans bevidsthed er påvirket. Der er brug for akut hjælp og en anden indgiftsvej.",
          ],
        ],
        correct: "help",
        why: "Giv intet gennem munden ved usikker synkning. Følg luftvej og vejrtrækning, gentag målingen og vurder straks de ensidige udfald igen.",
        recovery: {
          scene:
            "Efter behandling er blodsukkeret 5,7 mmol/L. Han kan stadig ikke tale tydeligt eller løfte venstre arm.",
          prompt: "Hvad ændrer den nye måling?",
          options: [
            [
              "again",
              "Se tiden an, fordi blodsukkeret er rettet",
              "Det normale tal forklarer ikke, hvorfor de ensidige udfald fortsætter.",
            ],
            ["stroke", "Mistænk også stroke og giv straks besked efter lokal instruks"],
          ],
          correct: "stroke",
          why: "Nye fokale udfald kræver akut vurdering. Meld både blodsukker før og efter behandling, fundene og hvornår han sidst var som vanligt.",
        },
      },
      {
        kind: "spot",
        title: "To forskellige klokkeslæt",
        guide: "Skeln mellem det, vidnet så, og det, vi kun kan gætte på.",
        scene: "Ægtefællen fortæller, hvornår hun så sin kone før og efter en ændring i talen.",
        prompt: "Hvornår var patienten med sikkerhed sidst som vanligt?",
        visual: "stroke",
        correct: "well",
        why: "Kl. 07.10 er sidste sikre observation uden udfald. Kl. 08.05 blev udfaldene opdaget. Den præcise debut er ukendt, så jeg melder begge tider.",
      },
      {
        kind: "match",
        title: "Mellem hvilke lag?",
        guide: "Begynd ved kraniet. Arbejd dig ind forbi dura og spindelvævshinden.",
        scene: "På tavlen har din makker tegnet tre blødninger omkring hjernen.",
        prompt: "Hvad hedder hver blødning?",
        options: [
          ["outer", "Mellem kranie og dura"],
          ["middle", "Mellem dura og spindelvævshinden"],
          ["csf", "I væskerummet under spindelvævshinden"],
        ],
        targets: [
          ["sub", "Subdural"],
          ["sah", "Subaraknoidal"],
          ["epi", "Epidural"],
        ],
        pairs: { outer: "epi", middle: "sub", csf: "sah" },
        why: "Dura er den yderste hjernehinde. Det epidurale hæmatom ligger udenfor, det subdurale indenfor. Subaraknoidalt blod ligger endnu dybere omkring hjernen.",
      },
      {
        kind: "measure",
        title: "Blod til hjernen",
        guide: "Træk trykket i kraniet fra middelarterietrykket. Det er en regneøvelse med målte værdier.",
        scene:
          "På intensiv viser monitoren et middelarterietryk (MAP) på 82 mmHg og et tryk i kraniet (ICP) på 24 mmHg.",
        prompt: "Hvad er det cerebrale perfusionstryk (CPP)?",
        min: 58,
        max: 58,
        unit: "mmHg",
        answer: "58 mmHg",
        why: "82 − 24 giver 58 mmHg. Hvis trykket i kraniet stiger yderligere, falder perfusionstrykket ved uændret MAP. En almindelig blodtryksmanchet giver ingen ICP-måling.",
      },
      {
        kind: "tray",
        title: "Anfaldet er stoppet",
        guide: "Tænk både på årsagen til kramperne og virkningen af medicinen.",
        scene:
          "En voksen har fået midazolam mod et langvarigt krampeanfald. Rykningerne er ophørt, men hun reagerer svagt.",
        prompt: "Hvad skal I have med i den nye vurdering?",
        options: [
          ["breath", "Fri luftvej og tilstrækkelig vejrtrækning"],
          ["conscious", "Bevidsthed og blodsukker"],
          ["time", "Anfaldets varighed og allerede givet medicin"],
          [
            "done",
            "Acceptér sløvhed som sikker effekt af medicinen",
            "Sløvhed kan have flere årsager, og midazolam kan hæmme vejrtrækningen.",
          ],
        ],
        correct: ["breath", "conscious", "time"],
        why: "Start med luftvej og vejrtrækning. Din makker kan samtidig afklare forløbet. Ophør af rykninger fortæller ikke, om hun ventilerer godt nok.",
      },
    ],
  },
];
