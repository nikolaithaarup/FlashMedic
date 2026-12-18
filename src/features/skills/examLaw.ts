import type { ExamStation } from "./model";

export const examLaw: ExamStation[] = [
  {
    no: 6,
    name: "Skadestedslære",
    intro: "En bus er kørt af vejen. Tegn stedet, fordel rollerne og meld, hvad der haster.",
    kit: "Tavle, tre patientkort, brikker til køretøjer og en øveradio uden forbindelse til driften.",
    checklist: [
      "Tegn bussen, trafikretningen og en mulig fare. Vis, hvor du afventer sikker adgang.",
      "Markér afspærringer, kommandostade, opmarch og ambulancevej. Tegn behandlingspladsen med triage, nødbehandling og plads til kategori 1, 2 og 3.",
      "Meld sted, adgang, farer, antal og behov. Lad makkeren gentage den aftalte adgangsvej.",
      "Lad makkeren flytte faren. Vis, hvem du advarer, og hvor I nu søger hen.",
      "Få et nyt patientfund. Gentag vurderingen, og giv en kort opdatering om det, der har ændret sig.",
    ],
    limits: "Afklar lokale kald, roller og triagekort med vejlederen. OSATTT bruges her som huskeregel.",
    sources: [
      [
        "Beredskabsstyrelsen · Retningslinjer for indsatsledelse 2023, s. 9, 48–50, 58, 68 og 75–84",
        "https://www.brs.dk/globalassets/brs---beredskabsstyrelsen/dokumenter/indsats---retningslinjer-o.l/2023/-retningslinjer-for-indsatsledelse-.pdf",
      ],
      [
        "Sundhedsstyrelsen · Planlægning af sundhedsberedskab, vejledning 2023, s. 10",
        "https://www.sst.dk/media/0q0nicww/planlaegning-af-sundhedsberedskab-vejledning-til-regioner-og-kommuner-25-05-2023.pdf#page=10",
      ],
      [
        "Bekendtgørelse om ambulancer og uddannelse af ambulancepersonale m.v. · § 4",
        "https://www.retsinformation.dk/api/pdf/203742#page=2",
      ],
      [
        "Arbejdstilsynet · Bliv set og undgå ulykker i trafikken",
        "https://at.dk/faa-viden/fysisk-arbejde/personlige-vaernemidler/bliv-set-og-undgaa-ulykker-i-trafikken/",
      ],
      [
        "WHO · Interfacility Acute Transfer Checklist, generelle transportprincipper",
        "https://cdn.who.int/media/docs/default-source/integrated-health-services-%28ihs%29/csy/prehospital/interfacility-transfer-checklist.pdf",
      ],
      [
        "National instruks for brug af PPJ ved større hændelser · afsnit 1 og 2",
        "https://vip.regionh.dk/VIP/Redaktoer/1596.nsf/vLookupUpload/ATTACH-RHAP-DD8MQR/%24FILE/Instruks%20for%20PPJ%20st%C3%B8rre%20h%C3%A6ndelser_national_2025.pdf",
      ],
      [
        "NATO · Phonetic alphabet, codes and signals",
        "https://www.nato.int/nato_static_fl2014/assets/pdf/pdf_2018_01/20180111_nato-alphabet-sign-signal.pdf",
      ],
      [
        "Resuscitation Council UK · First aid guidelines 2025, sikkerhed og alvorlig blødning",
        "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines",
      ],
    ],
    oral: [
      [
        "To afspærringer",
        "Hvor tegner du faren, skadestedet og resten af indsatsområdet efter en busulykke?",
        "Indre afspærring omkranser skadestedet. Herinde markerer jeg et eventuelt fareområde. Ydre afspærring omkranser hele indsatsområdet. Jeg bruger vind, trafik og terræn til at vælge sikre steder til kommandostade, behandling og opmarch og viser en fri ambulancevej.",
        [
          "Adskil fareområde og skadested",
          "Forklar begge afspærringer",
          "Placér ledelse, behandling og køretøjer",
          "Vis ambulancevejen",
        ],
        [1],
      ],
      [
        "OSATTT på stedet",
        "En bus er kørt af vejen. Brug OSATTT til at forklare holdets opgaver. Hvad kan ske samtidig?",
        "Vores huskeregel er overblik, sikring, akutbehandling, tilbagemelding, transportklargøring og transportprioritering. Vi melder tidligt fra et sikkert sted, mens vi får overblik. Når adgangen er sikker, kan én stoppe en blødning, mens en anden beder om flere hold.",
        ["Forklar O, S og A", "Skeln mellem de tre T’er", "Giv et eksempel på parallelle opgaver"],
        [1, 3, 8],
      ],
      [
        "Hvem leder hvad?",
        "Du møder tre indsatsledere. Hvordan kender du dem, og hvor kommer ambulancelederen ind?",
        "Jeg læser funktionen på vesten. ISL POLITI (blå) koordinerer på tværs, ISL BRAND (rød) leder det tekniske arbejde, og ISL SUND (grøn) leder sundhedsindsatsen. Behandlingspladslederen leder behandlingen på pladsen. Ambulancelederen kalder ambulancer frem fra opmarch.",
        [
          "Politi koordinerer",
          "Brand leder teknisk",
          "Sund leder sundhedsfagligt",
          "Adskil behandlingsplads og ambulancelogistik",
        ],
        [1],
      ],
      [
        "Fra stedet til AMK",
        "Hvorfor skal AMK have en ny melding, når antallet af tilskadekomne ændrer sig?",
        "AMK er regionens akutmedicinske koordinationscenter. Jeg melder sted, sikker adgang, farer, antal, alvor og behov for hjælp. AMK koordinerer regionens sundhedsindsats og bruger meldingen til at aftale ressourcer og fordeling på hospitaler med ledelsen på stedet.",
        ["Angiv AMK’s regionale rolle", "Giv en brugbar melding", "Nævn ressourcer og modtagesteder"],
        [1, 2, 3, 6],
      ],
      [
        "Adgangen ændrer sig",
        "Du lugter pludselig brændstof på den aftalte vej ind. Hvad gør du, og hvem har ansvar?",
        "Jeg stopper, får min makker i sikkerhed, advarer de andre og melder faren. Vi afventer sikker adgang. ISL BRAND har det overordnede ansvar for sikkerheden inden for den indre afspærring. Jeg skal stadig reagere selv, og min egen ledelse har også arbejdsmiljøansvar.",
        ["Undgå yderligere eksponering", "Advar og meld ændringen", "Forklar eget og ledelsens ansvar"],
        [1, 8],
      ],
      [
        "Ud ved trafikken",
        "Biler passerer tæt forbi ambulancen. Hvad skal være på plads, før du går ud?",
        "Vi skal kunne holde og stige ud sikkert uden at blokere vejen ind. Vi bruger reflekstøj og relevante værnemidler. Er der stadig risiko for påkørsel, beder vi om trafiksikring og bliver på et sikkert sted. Blink og reflekser kan gøre os synlige, men standser ingen biler.",
        ["Vurdér placering og udstigning", "Vælg værnemidler", "Bed om trafiksikring ved behov"],
        [1, 4, 8],
      ],
      [
        "Klar til afgang",
        "Patienten ligger på båren. Hvad mangler du at kontrollere, før I kører?",
        "Jeg ser efter frie luftveje, tilstrækkelig vejrtrækning, kredsløb og ny blødning. Vi sikrer patient, båre, slanger og udstyr, holder patienten varm og tjekker, at vi kan komme til undervejs. Vi aftaler overvågning, bekræfter modtagestedet og giver ændringer videre uden unødig ventetid.",
        ["Gentag den akutte vurdering", "Fastgør og beskyt mod kulde", "Planlæg overvågning og modtagelse"],
        [1, 5, 6],
      ],
      [
        "Prioritet kan ændre sig",
        "Hvordan bruger du triage på behandlingspladsen, hvis en gående patient pludselig bliver sløv?",
        "Ved triage ser vi på, hvor meget det haster, og hvad vi har af ressourcer. Retningslinjer for indsatsledelse (REFIL) viser 1 rød, 2 gul og 3 grøn, med de mest akutte først. Jeg får straks den sløve patient vurderet igen og melder ændringen, så både behandling og transport kan prioriteres på ny. Vi følger det aftalte triagesystem.",
        [
          "Forklar hastegrad og ressourcer",
          "Genkend de tre kategorier",
          "Gentag vurderingen og meld ændringen",
        ],
        [1, 6, 8],
      ],
      [
        "Ved akut rømning",
        "Makkeren siger »evakueringspunkt«. Hvad afklarer I, før I går ind?",
        "Jeg får bekræftet, hvilket sted vi skal søge til, hvordan vi bliver advaret, og hvilken vej vi kan komme ud. I Retningslinjer for indsatsledelse (REFIL) hedder mandskabets aftalte sted ved fx akut rømning et alarmeringspunkt. Jeg gentager placeringen, så vi ikke forveksler den med et sted, hvor patienter skal samles.",
        ["Brug REFIL-betegnelsen", "Gentag sted og vej ud", "Afklar varsling med holdet"],
        [1],
      ],
      [
        "Stav over radioen",
        "Stav KST, og fortsæt med hele NATO-alfabetet. Hvordan fanger I en fejl i beskeden?",
        "Jeg bruger ét fast ord pr. bogstav. B er Bravo, D er Delta, og KST bliver Kilo, Sierra, Tango. Jeg beder makkeren gentage beskeden. Øv derefter hele alfabetet i fire bidder.",
        [
          "A–F · Alfa, Bravo, Charlie, Delta, Echo, Foxtrot",
          "G–L · Golf, Hotel, India, Juliett, Kilo, Lima",
          "M–S · Mike, November, Oscar, Papa, Quebec, Romeo, Sierra",
          "T–Z · Tango, Uniform, Victor, Whiskey, X-ray, Yankee, Zulu",
        ],
        [7],
      ],
    ],
    tasks: [
      {
        kind: "match",
        title: "Tre ledere",
        guide: "Skeln mellem fælles koordinering, redningsarbejde og den sundhedsfaglige indsats.",
        scene: "Indsatslederne ved bussen aftaler, hvem der gør hvad.",
        prompt: "Hvem har ledelsen af hver opgave?",
        options: [
          ["all", "Koordinere hele indsatsen"],
          ["rescue", "Lede den tekniske redning"],
          ["health", "Lede sundhedsindsatsen på stedet"],
        ],
        targets: [
          ["pol", "ISL POLITI"],
          ["fire", "ISL BRAND"],
          ["med", "ISL SUND"],
        ],
        pairs: { all: "pol", rescue: "fire", health: "med" },
        why: "Politiet samler trådene på tværs. Brand og Sund leder hver deres faglige indsats.",
      },
      {
        kind: "choice",
        title: "Hvem haster det med?",
        visual: "incident",
        guide: "Se efter et problem, der kan koste liv på få minutter.",
        scene: "I har sikker adgang til de tre. En makker med blødningssæt er klar.",
        prompt: "Hvem sender du straks makkeren hen til på de oplysninger, I har?",
        options: [
          [
            "a",
            "A ved hegnet",
            "Håndleddet skal vurderes, men den kraftige blødning hos B kan hurtigt blive livstruende.",
          ],
          ["b", "B på asfalten"],
          [
            "c",
            "C ved bænken",
            "Hudafskrabningen forklarer ikke samme hast som den ukontrollerede blødning hos B.",
          ],
        ],
        correct: "b",
        why: "Bed makkeren trykke fast direkte på såret og melde effekten. Sørg samtidig for vurdering af de øvrige.",
        recovery: {
          scene:
            "Makkeren har nu kontrol over blødningen med tryk. C synker sammen og svarer ikke. Du er fri.",
          prompt: "Hvad gør du ved det nye fund?",
          options: [
            ["go", "Tilkald hjælp og vurder straks C’s luftvej og vejrtrækning"],
            [
              "wait",
              "Behold C’s oprindelige prioritet til næste runde",
              "Manglende respons er et nyt akut fund, som ændrer vurderingen.",
            ],
            [
              "move",
              "Bed makkeren slippe såret og flytte C",
              "Du er fri. Unødigt ophør af trykket kan udløse ny blødning.",
            ],
          ],
          correct: "go",
          why: "C’s tilstand har ændret sig. Reagér nu, mens makkeren fortsat holder trykket hos B.",
        },
      },
      {
        kind: "order",
        title: "Koden ved porten",
        guide: "Læs fra venstre mod højre. Sig ét ord for hvert bogstav.",
        scene: "Øveradioen skratter. På kortet står portkoden JVBX.",
        prompt: "Hvordan staver du JVBX med NATO-alfabetet?",
        options: [
          ["v", "Victor"],
          ["x", "X-ray"],
          ["b", "Bravo"],
          ["j", "Juliett"],
        ],
        orders: [["j", "v", "b", "x"]],
        why: "Juliett, Victor, Bravo, X-ray. Få koden læst tilbage, så en fejl bliver opdaget.",
      },
      {
        kind: "tray",
        title: "Før afgang",
        guide: "Tænk både på løse genstande og det, der skal kunne fungere undervejs.",
        scene: "En patient skal afsted med ilt, monitor og en forbinding, som skal kontrolleres undervejs.",
        prompt: "Hvilke forberedelser giver en sikker transport?",
        options: [
          ["oxygen", "Tjek iltbeholdningen og fastgør flasken"],
          ["access", "Bevar adgang til forbindingen og kontrollér blødning"],
          [
            "screen",
            "Læg monitoren løst på båren for at se den bedre",
            "En løs monitor kan ramme patient eller mandskab ved opbremsning.",
          ],
          ["belt", "Sikr patient og båre, og tjek slanger for træk"],
        ],
        correct: ["oxygen", "access", "belt"],
        why: "Hold udstyret fast og tilgængeligt. Aftal, hvem der følger patienten og tjekker effekten af behandlingen.",
      },
      {
        kind: "match",
        title: "Find det rigtige sted",
        guide:
          "Overvej, om det er ledelsen, ventende køretøjer eller mandskab i fare, der skal bruge stedet.",
        scene: "På tavlen mangler tre steder deres navn.",
        prompt: "Hvilket navn bruger REFIL til hver funktion?",
        options: [
          ["leaders", "Indsatsledelsen samles"],
          ["wait", "Ambulancer venter på at blive kaldt frem"],
          ["exit", "Mandskab søger i sikkerhed ved akut rømning"],
        ],
        targets: [
          ["kst", "Kommandostade"],
          ["area", "Opmarchområde"],
          ["alarm", "Alarmeringspunkt"],
        ],
        pairs: { leaders: "kst", wait: "area", exit: "alarm" },
        why: "KST er ledelsens fælles arbejdssted. Opmarch er til ventende enheder. Ved rømning følger I den aftalte vej til alarmeringspunktet.",
      },
    ],
  },
  {
    no: 8,
    name: "Lovgivning og samtykke",
    intro: "En patient siger nej. Forklar, hvad du må gøre, hvad du skal undersøge, og hvem du inddrager.",
    limits:
      "Afklar tvivl med vejleder og relevant læge. Lokale instrukser og konkrete tvangsvurderinger øves med dem.",
    sources: [
      [
        "Straffeloven · §§ 13–14 om nødværge og nødret",
        "https://www.retsinformation.dk/eli/lta/2025/1294/pdf#page=3",
      ],
      [
        "Folketinget · Grundlovens § 71 om personlig frihed",
        "https://www.ft.dk/da/dokumenter/bestil-publikationer/publikationer/grundloven/danmarks-riges-grundlov/kapitel-8/paragraf-71",
      ],
      [
        "Folketinget · Grundlovens § 72 om boligen og meddelelser",
        "https://www.ft.dk/da/dokumenter/bestil-publikationer/publikationer/mingrundlov/min-grundlov/kapitel-8/paragraf-72",
      ],
      [
        "Sundhedsloven · §§ 15–20 og 40–43, lovbekendtgørelse 896 af 5. oktober 2026",
        "https://www.retsinformation.dk/eli/lta/2026/896/pdf",
      ],
      [
        "Styrelsen for Patientsikkerhed · Delegation af forbeholdt sundhedsfaglig virksomhed",
        "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/delegation-af-forbeholdt-sundhedsfaglig-virksomhed",
      ],
      [
        "Styrelsen for Patientsikkerhed · Ordination af medicin og journalføring",
        "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/haandtering-af-medicin/ordination-af-medicin-og-journalfoering",
      ],
      [
        "Barnets lov · § 133 om underretningspligt",
        "https://www.retsinformation.dk/eli/lta/2026/642/pdf#page=24",
      ],
      [
        "Psykiatriloven · §§ 4–9 om mindste middel og tvangsindlæggelse",
        "https://www.retsinformation.dk/api/pdf/244803#page=3",
      ],
      [
        "Lægehåndbogen · Tvangsindlæggelse, røde og gule papirer",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/tilstande-og-sygdomme/tvangspsykiatri/tvangsindlaeggelse/",
      ],
      [
        "Styrelsen for Patientsikkerhed · Seks undtagelser ved genoplivning",
        "https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/sundhedsfaglig-vejledning/fravalg-af-genoplivning-og-livsforlaengende-behandling",
      ],
      [
        "Vejledning om genoplivning og fravalg af genoplivningsforsøg · afsnit 2–3",
        "https://www.retsinformation.dk/eli/retsinfo/2024/9921/pdf",
      ],
      [
        "Bekendtgørelse om udrykningskørsel m.v. · §§ 7–8",
        "https://www.retsinformation.dk/api/pdf/243844#page=3",
      ],
    ],
    oral: [
      [
        "Angreb eller fare?",
        "Din makker bliver angrebet. En anden dag spærrer en låst dør for akut hjælp. Hvilke regler overvejer du?",
        "Nødværge (§ 13) gælder ved et igangværende eller lige forestående ulovligt angreb. Forsvaret skal være nødvendigt og må ikke åbenlyst gå ud over det forsvarlige. Ved døren overvejer jeg nødret (§ 14). Er lovbruddet nødvendigt for at afværge skade på personer eller ting, og vejer det klart mindre end skaden?",
        [
          "Knyt nødværge til et konkret angreb",
          "Afvej forsvar og nødvendighed",
          "Forklar nødret og andre muligheder",
        ],
        [1],
      ],
      [
        "Frihed og bolig",
        "Hvorfor er det to forskellige spørgsmål, om du må gå ind i en bolig og tage en person med?",
        "§ 71 beskytter friheden. Frihedsberøvelse kræver lovhjemmel. § 72 beskytter bl.a. boligen og privat post, så husundersøgelse kræver retskendelse eller en særlig undtagelse i loven. Jeg spørger om lov til at komme ind og afklarer samtykke til behandling særskilt.",
        ["§ 71 og frihedsberøvelse", "§ 72 og husundersøgelse", "Skeln mellem adgang og behandling"],
        [2, 3, 4],
      ],
      [
        "Ordination og delegation",
        "Lægen har bestemt, hvilken medicin patienten skal have. Hvad skal være på plads, før du selv giver den?",
        "Ordinationen angiver behandlingen. Ved delegation får en medhjælp en forbeholdt opgave, konkret eller inden for en aftalt ramme. Den, der delegerer, skal sikre kompetence, instruere og føre nødvendigt tilsyn. Jeg følger min instruks og siger fra, hvis jeg ikke kan løse opgaven forsvarligt.",
        [
          "Skeln mellem behandling og udførelse",
          "Forklar konkret delegation og rammedelegation",
          "Nævn instruktion, tilsyn og eget ansvar",
        ],
        [5, 6],
      ],
      [
        "Fortrolighed og børn",
        "Hvad må du fortælle det modtagende hold, og hvornår skal du underrette kommunen om et barn?",
        "Jeg har tavshedspligt, men kan normalt dele det nødvendige til aktuel behandling i patientens interesse (§ 41). Jeg tjekker, om patienten har frabedt sig det. I offentlig tjeneste skal jeg fx underrette kommunen ved grund til at antage, at et barn kan behøve særlig støtte eller har været udsat for overgreb (barnets lov § 133). Jeg venter ikke på bevis.",
        [
          "Begræns deling til det nødvendige",
          "Tag højde for patientens frabedelse",
          "Nævn kommunen og tærsklen for underretning",
        ],
        [4, 7],
      ],
      [
        "Når patienten siger nej",
        "En voksen afslår behandling trods betydelig risiko. Hvad siger du, og hvornår kan § 19 bruges?",
        "»Hvad har du forstået om dine muligheder og risikoen ved at sige nej?« Jeg respekterer og dokumenterer et informeret nej. § 19 tillader behandling uden samtykke ved alder under 15 år eller manglende evne til at samtykke, hvis behandling straks er nødvendig for overlevelse, bedre overlevelseschance på sigt eller et væsentligt bedre resultat.",
        [
          "Afklar forståelse og konsekvenser",
          "Respektér og dokumentér et informeret nej",
          "Angiv både persongruppe og behandlingsbehov i § 19",
        ],
        [4],
      ],
      [
        "Gule og røde papirer",
        "En pårørende kræver en voksen tvangsindlagt. Hvad skal lægen vurdere, og hvad er din rolle?",
        "Jeg søger frivillig medvirken og giver lægen mine observationer. Tvang kræver her sindssygdom, typisk psykose, eller en ganske tilsvarende tilstand. Det skal være uforsvarligt at undlade indlæggelse pga. væsentligt ringere udsigt til helbredelse eller afgørende bedring (gul) eller nærliggende og væsentlig fare for en selv eller andre (rød).",
        [
          "Nævn frivillighed og grundbetingelsen",
          "Gul handler om behandlingsudsigten",
          "Rød handler om væsentlig, nærliggende fare",
          "Skeln mellem dine observationer og lægens vurdering",
        ],
        [8, 9],
      ],
      [
        "Fravalg ved hjertestop",
        "En datter fortæller, at hendes far har fravalgt genoplivning. Hvordan håndterer du tvivlen?",
        "Ved hjertestop og tvivl starter jeg HLR straks, mens min makker afklarer identitet og fravalg. Undtagelser er konstateret død efter reglerne, lægens fravalg nu eller på forhånd, patientens fravalg i det aktuelle sygdomsforløb, et gældende 60+-fravalg eller et relevant testamente i kraft efter lægens vurdering af varig inhabilitet.",
        [
          "Start ved tvivl og afklar sideløbende",
          "Skeln mellem konstateret død og lægelig beslutning",
          "Skeln mellem aktuelt fravalg, register og testamente",
        ],
        [10, 11],
      ],
      [
        "Udrykning mod rødt",
        "Hvad gælder for lys, horn og din fart, når du under udrykning nærmer dig et rødt kryds?",
        "Blå blink er påkrævet. Horn bruges, medmindre blink alene advarer tilstrækkeligt. Kun bestemte regler kan fraviges ved påtrængende behov, når det er forsvarligt med ganske særlig forsigtighed. Ved rødt eller gult skal jeg kunne standse straks for tværgående trafik. Jeg følger altid politiets og andre bemyndigedes anvisninger samt signaler ved broer og jernbaneoverkørsler.",
        [
          "Forklar undtagelsen for horn",
          "Afvej nødvendighed og risiko",
          "Kunne standse straks",
          "Nævn bindende anvisninger",
        ],
        [12],
      ],
    ],
    tasks: [
      {
        kind: "choice",
        title: "Et informeret nej",
        guide: "Skeln mellem patientens evne til at tage stilling og din bekymring for valget.",
        scene:
          "En habil voksen kan gengive risikoen, men afslår den foreslåede undersøgelse. Ingen særregel gælder.",
        prompt: "Hvad siger du til patienten?",
        options: [
          [
            "ask",
            "»Jeg respekterer dit nej. Må vi gennemgå alternativerne og aftale, hvornår du søger hjælp?«",
          ],
          [
            "family",
            "»Din mand har sagt ja, så vi kan godt fortsætte.«",
            "En pårørendes samtykke erstatter ikke en habil voksens eget valg.",
          ],
          [
            "risk",
            "»Risikoen er så høj, at vi alligevel undersøger dig efter § 19.«",
            "Risiko alene gør ikke den voksne ude af stand til at tage stilling.",
          ],
        ],
        correct: "ask",
        why: "Et samtykke kan trækkes tilbage. Notér rådgivning og beslutning. Ved tvivl om evnen til at samtykke tager du lægen med på råd.",
        recovery: {
          scene:
            "Hos en anden patient, et bevidstløst barn på 9 år, er øjeblikkelig behandling nødvendig for overlevelse. Forældrene kan ikke nås.",
          prompt: "Hvad kan det ansvarlige sundhedspersonale gøre efter § 19?",
          options: [
            ["treat", "Starte den nødvendige akutte behandling uden at vente på samtykke"],
            [
              "wait",
              "Vente med behandling, indtil forældrene er fundet",
              "Ventetiden truer overlevelsen. Her er både alder og det akutte behov afklaret.",
            ],
            [
              "consent",
              "Indhente et bindende samtykke fra naboen",
              "En nabo kan hjælpe med oplysninger, men overtager ikke forældremyndigheden.",
            ],
          ],
          correct: "treat",
          why: "Barnet er under 15 år, og behandlingen er nødvendig nu. Inddrag barnet efter forståelse og forældrene så snart muligt.",
        },
      },
      {
        kind: "choice",
        title: "Patienten er 16 år",
        guide: "Skeln mellem, hvem der kan samtykke, og hvem der som udgangspunkt skal inddrages.",
        scene:
          "En 16-årig forstår konsekvenserne og vil undersøges. Begge forældre er med og har forældremyndigheden.",
        prompt: "Hvad er hovedreglen i sundhedslovens § 17?",
        options: [
          ["youth", "Den unge kan selv samtykke. Vi informerer og inddrager også forældrene."],
          [
            "parents",
            "Kun forældrene kan samtykke, fordi patienten er under 18 år.",
            "Fra 15 år kan den unge selv samtykke, hvis den unge forstår konsekvenserne.",
          ],
          [
            "alone",
            "Forældrene skal altid udelukkes fra samtalen efter det fyldte 15. år.",
            "Den unges ret til at samtykke ophæver ikke som udgangspunkt pligten til at inddrage forældremyndighedens indehaver.",
          ],
        ],
        correct: "youth",
        why: "Tal direkte til den unge. Hvis en 15–17-årig efter konkret vurdering ikke forstår konsekvenserne, kan forældremyndighedens indehaver samtykke.",
      },
      {
        kind: "match",
        title: "Tre juridiske begreber",
        guide:
          "Find først det forhold, der skal afklares. Begrebet alene afgør ikke, om en handling er lovlig.",
        scene: "Vejlederen giver dig tre forskellige situationer.",
        prompt: "Hvilket begreb belyser bedst det enkelte spørgsmål?",
        options: [
          ["attack", "Afværge et aktuelt angreb på en kollega"],
          ["damage", "Skade en ting for at afværge en langt større fare"],
          ["task", "Overlade en forbeholdt opgave til en medhjælp"],
        ],
        targets: [
          ["defence", "Nødværge"],
          ["need", "Nødret"],
          ["delegate", "Delegation"],
        ],
        pairs: { attack: "defence", damage: "need", task: "delegate" },
        why: "Ved angreb vurderer du forsvaret. Ved nødret afvejer du skade og lovbrud. Delegation handler om, hvem der må udføre en opgave.",
      },
      {
        kind: "match",
        title: "Fra erklæring til indlæggelse",
        guide: "Skeln mellem den første lægeundersøgelse, iværksættelsen og modtagelsen.",
        scene: "En voksen skal tvangsindlægges efter psykiatriloven. Overlægen er til stede på afdelingen.",
        prompt: "Hvem har hvilken opgave?",
        options: [
          ["declare", "Undersøger og skriver erklæringen"],
          ["start", "Bestemmer iværksættelsen og bistår"],
          ["receive", "Afgør ved modtagelsen, om betingelserne er opfyldt"],
        ],
        targets: [
          ["gp", "Den indlæggende læge"],
          ["pol", "Politiet"],
          ["consultant", "Overlægen på afdelingen"],
        ],
        pairs: { declare: "gp", start: "pol", receive: "consultant" },
        why: "Lægen skal selv undersøge patienten. Politiet står for iværksættelsen. Overlægen tager stilling ved modtagelsen. Holdet bidrager med konkrete observationer.",
      },
      {
        kind: "choice",
        title: "Barnets fortælling",
        guide: "Husk forskellen mellem en begrundet bekymring og bevis for, hvad der skete.",
        scene:
          "I offentlig tjeneste hører du et barn fortælle om gentagne slag derhjemme. Den akutte sikkerhed er håndteret.",
        prompt: "Hvilken pligt følger af barnets lov § 133?",
        options: [
          ["report", "Underret kommunen om barnets udsagn og de relevante observationer"],
          [
            "proof",
            "Afvent en lægeerklæring, der beviser vold",
            "Pligten kan opstå på en konkret begrundet antagelse. Bevis er ikke en betingelse.",
          ],
          [
            "permit",
            "Afvent forældrenes samtykke til at dele oplysningerne",
            "Den lovbestemte pligt er ikke betinget af forældrenes accept.",
          ],
        ],
        correct: "report",
        why: "Fortæl vejlederen om bekymringen og sørg for, at kommunen underrettes. Skeln mellem barnets egne ord og det, du selv har set.",
      },
      {
        kind: "choice",
        title: "Oplysninger fra familien",
        guide: "Overvej, hvad der er bekræftet, og hvad der stadig er usikkert.",
        scene:
          "En mand har hjertestop. Familien mener, at han har registreret fravalg. Der er ingen bekræftet undtagelse.",
        prompt: "Hvordan fordeler I opgaverne?",
        options: [
          ["cpr", "Start HLR straks, mens makkeren får identitet og fravalg afklaret"],
          [
            "search",
            "Slå først manden op i registret, og begynd derefter HLR",
            "Et opslag må ikke forsinke HLR ved tvivl.",
          ],
          [
            "trust",
            "Undlad HLR, hvis flere i familien husker det samme",
            "Familiens oplysninger er vigtige spor, men de bekræfter ikke et gældende fravalg.",
          ],
        ],
        correct: "cpr",
        why: "Fra 60 år kan en habil borger registrere fravalg. Det får virkning efter syv dage. Afklar det aktuelle grundlag sideløbende med HLR.",
      },
      {
        kind: "tray",
        title: "Hvem kan du fortælle det til?",
        guide: "Se på formålet med at dele oplysningerne og personens rolle.",
        scene: "Patienten har ikke frabedt sig, at I deler nødvendige oplysninger til aktuel behandling.",
        prompt: "Hvad kan være nødvendigt at dele til den aktuelle behandling uden særskilt samtykke?",
        options: [
          ["reaction", "En kendt svær medicinreaktion til det modtagende behandlingsteam"],
          ["ambulance", "Faldende bevidsthedsniveau til den læge, der hjælper med behandlingen"],
          [
            "friend",
            "Detaljer om hændelsen til en nysgerrig kollega på en anden station",
            "At I er kolleger, giver ikke i sig selv ret til oplysninger om patienten.",
          ],
          [
            "watch",
            "Hele journalen til en observatør, der stod i nærheden",
            "At have set en hændelse giver ikke i sig selv adgang til journalen.",
          ],
        ],
        correct: ["reaction", "ambulance"],
        why: "Del kun det nødvendige af hensyn til patienten. Der er særlige betingelser for deling med studerende, som deltager i behandlingen.",
      },
      {
        kind: "choice",
        title: "Trafikdirigenten",
        guide:
          "Et udrykningssignal giver andre mulighed for at reagere. Der er stadig anvisninger, du altid skal følge.",
        scene: "Du kører ambulance under udrykning. Et kryds er tomt, men en betjent viser tydeligt stop.",
        prompt: "Hvordan reagerer du?",
        options: [
          ["stop", "Stands efter betjentens anvisning"],
          [
            "turn",
            "Kør langsomt forbi, hvis du kan standse straks",
            "Kravet om at kunne standse straks ved rødt eller gult ophæver ikke politiets anvisning.",
          ],
          [
            "horn",
            "Brug hornet, og fortsæt, når du har øjenkontakt",
            "Øjenkontakt er ikke en ny anvisning fra betjenten.",
          ],
        ],
        correct: "stop",
        why: "Under udrykning er politiets anvisning bindende. Det gælder også anvisninger ved jernbaneoverkørsler og broer.",
      },
    ],
  },
];
