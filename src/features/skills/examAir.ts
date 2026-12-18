import type { ExamStation } from "./model";

const resus = "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/";
const msd =
  "https://www.msdmanuals.com/professional/critical-care-medicine/how-to-do-basic-airway-procedures/";
const rch = "https://www.rch.org.au/trauma-service/manual/";
const drg = "https://genoplivning.dk/wp-content/uploads/";
const childGuidelines: [string, string] = [
  "Resuscitation Council UK · Paediatric Life Support 2025",
  resus + "paediatric-basic-life-support-guidelines",
];
const als: [string, string] = [
  "Resuscitation Council UK · Adult advanced life support 2025",
  resus + "adult-advanced-life-support-guidelines",
];
const bvm: [string, string] = [
  "MSD Manual · How to do bag-valve-mask ventilation",
  msd + "how-to-do-bag-valve-mask-bvm-ventilation",
];
const spur: [string, string] = [
  "Ambu · SPUR II, datablad med størrelser og trykventil, s. 2",
  "https://www.ambu.com/Admin/Public/Download.aspx?file=Files%2FFiles%2FDownloads%2FAmbu+com%2FAirwayManagement%2FResuscitator%2FSPUR+II+-+Disposable+Resuscitator%2FDatasheets%2FLBL-006982-Datasheet-for-SPUR-II_EN_V06_202401.pdf#page=2",
];

export const examAir: ExamStation[] = [
  {
    no: 1,
    name: "Luftvejshåndtering: maskeventilation og ilt",
    intro:
      "Vis maskeventilation alene og sammen med en makker. Skift fra voksen til barn, og beregn, hvor længe ilten rækker.",
    kit: "Voksen- og barnedukke, masker, ventilationsballoner, reservoir og øvelsesflaske.",
    checklist: [
      "Vælg en maske, der dækker næse og mund uden at trykke på øjnene.",
      "Åbn luftvejen, vis dit greb og ventilér, så makkeren ser brystet hæve og sænke sig.",
      "Lad makkeren skabe en lækage. Ret den, brug to hænder på masken og aftal, hvem der ventilerer.",
      "Skift til barnedukken. Tilpas udstyr og luftmængde, og vis, hvordan du kontrollerer effekten.",
      "Aflæs flasken og regn driftstiden ud med en aftalt reserve.",
    ],
    limits: "Tjek ballon, reservoir og sikkerhedsreserve på det udstyr, I bruger på skolen.",
    sources: [
      ["Resuscitation Council UK · The ABCDE approach", "https://www.resus.org.uk/library/abcde-approach"],
      bvm,
      als,
      childGuidelines,
      spur,
      [
        "BJA Education · The respiratory system and acid–base disorders",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10201398/",
      ],
      [
        "King og Feldman · Optimal management of apparatus dead space in the anesthetized infant",
        "https://pubmed.ncbi.nlm.nih.gov/29044830/",
      ],
      [
        "Anesthesia Progress · Essentials of airway management, oxygenation, and ventilation, del 1",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4068090/",
      ],
      [
        "Dansk Råd for Genoplivning · Iltflaskers driftstid i retningslinjer for livreddere, s. 36",
        drg + "2022/12/Nationale-retningslinjer-dec2022.pdf#page=36",
      ],
      [
        "Dansk Råd for Genoplivning · ERC 2025, basal genoplivning af voksne",
        drg + "2026/02/ERC-BLS-Guideline-2025-final.pdf",
      ],
      [
        "Lægehåndbogen · Oxygenbehandling",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/undersoegelser-og-proever/kliniske-procedurer/generelt-og-pleje/oxygenbehandling/",
      ],
      [
        "Delivered oxygen concentrations using low-flow and high-flow nasal cannulas",
        "https://pubmed.ncbi.nlm.nih.gov/15871753/",
      ],
      [
        "Becker og Casabianca · Respiratory monitoring, physiological and technical considerations",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC2662504/",
      ],
    ],
    oral: [
      [
        "Behov for ventilation",
        "Patienten får allerede ilt. Hvad kan alligevel få dig til at tage ballonen frem?",
        "Ilt kan holde mætningen oppe, selv om patienten næsten ikke flytter luft. Ved ophørt eller utilstrækkelig vejrtrækning med sikker puls tilkalder jeg hjælp, åbner luftvejen og støtter ventilationen. Jeg ser på dybde, frekvens, luftskifte og kontakt. Er patienten bevidstløs uden normal vejrtrækning, og er jeg i tvivl om pulsen, starter jeg HLR.",
        [
          "Iltning og ventilation er to forskellige ting",
          "Dybde, luftskifte og kontakt tæller med",
          "Skeln mellem respirationsstop og hjertestop",
        ],
        [1, 2, 10, 13],
      ],
      [
        "Greb og tæthed",
        "Vis, hvordan du får masken tæt, og forklar, hvad makkeren kan overtage.",
        "Jeg åbner luftvejen og vælger en maske til næse og mund. Jeg holder masken med tommel- og pegefinger i et C-E-greb. De andre fingre løfter underkæben uden at trykke på bløddelene. Er vi to, holder jeg med begge hænder, mens makkeren ventilerer. Uden brystløft tjekker vi stilling, tæthed og fri passage.",
        [
          "Åbn luftvejen og vælg maskestørrelse",
          "Løft i kæben, undgå tryk på bløddelene",
          "Aftal roller og kontrollér brystets bevægelse",
        ],
        [2, 3],
        "bag",
      ],
      [
        "Luft pr. indblæsning",
        "Hvad styrer, hvor meget du klemmer ballonen hos en voksen og et barn?",
        "Ved voksen-HLR med maske og ballon giver vi 30 tryk og 2 indblæsninger. Jeg giver luft i cirka ét sekund, til brystet lige hæver sig, og lader det falde igen. Hos barnet vælger jeg udstyr efter størrelse og ser efter samme beskedne løft. For meget luft kan puste maven op og øge risikoen for opkast og aspiration.",
        [
          "Cirka ét sekund ved voksen-HLR",
          "Synligt løft og plads til udånding",
          "Tilpas til barnet og undgå overventilation",
        ],
        [2, 3, 4, 10],
      ],
      [
        "Ballon og reservoir",
        "Hvad er forskellen på ventilationsballonens og reservoirposens rumfang? Hvor meget af luften skal ind i patienten?",
        "Ballonen flytter luften, mens reservoirposen opsamler ilt. Ambu SPUR II har fx en voksenballon på cirka 1,55 liter og en børneballon på cirka 0,66 liter. De to modeller har en reservoirpose på cirka 2,6 liter. Tjek den aktuelle model, for kun en del af ballonens indhold skal typisk ind i lungerne ved hvert åndedrag.",
        [
          "Skeln mellem ballon og pose",
          "Angiv et eksempel og nævn model",
          "Skeln mellem kapacitet og tidalvolumen",
        ],
        [2, 5],
      ],
      [
        "Luft uden gasudveksling",
        "Hvorfor betyder lidt ekstra dead space mere for et lille barn?",
        "I de ledende luftveje foregår der ingen gasudveksling. Det anatomiske døde rum er omkring 150 ml hos en typisk voksen. Udstyr tæt ved patienten kan give ekstra rum, hvor udåndet luft trækkes ind igen. Det fylder en større del af et lille åndedrag, så mindre frisk luft når alveolerne.",
        [
          "Ledende luftveje og manglende gasudveksling",
          "Ekstra dødt rum fra udstyr",
          "Større andel ved lille tidalvolumen",
        ],
        [6, 7],
      ],
      [
        "Ilt på næsebrille",
        "Hvad vil du anslå den indåndede iltprocent til ved 3 og 5 liter i minuttet på en almindelig næsebrille?",
        "For en almindelig næsebrille regner jeg groft med 20 plus 4 gange antal liter pr. minut. Det giver cirka 32 % ved 3 og 40 % ved 5 liter i minuttet. Patienten trækker også rumluft ind, så den reelle iltandel, FiO₂, varierer med vejrtrækningen.",
        ["Ca. 32 % og 40 %", "Fortynding med rumluft", "Et skøn for almindelig næsebrille"],
        [8, 11, 12],
      ],
      [
        "Tid på flasken",
        "En 10-liters flaske viser 150 bar. Hvordan finder du tiden ved 5 liter i minuttet?",
        "Jeg ganger flaskens rumfang med det tryk, jeg kan bruge, og dividerer med flowet. Uden reserve giver 10 × 150 / 5 cirka 300 minutter. Hvis vi i øvelsen holder 20 bar tilbage, bliver det 10 × 130 / 5, altså 260 minutter. Jeg planlægger et skift i god tid og følger trykket undervejs.",
        [
          "Flaskevolumen gange brugbart tryk",
          "Dividér med flow pr. minut",
          "Skeln mellem teoretisk tid og tid med reserve",
        ],
        [9],
      ],
    ],
    tasks: [
      {
        kind: "choice",
        title: "Luftskifte trods ilt",
        guide: "Se på patientens vejrtrækning og puls, før du lægger vægt på måleren.",
        scene:
          "En sløv voksen på ilt har sikker puls og kun få, helt overfladiske åndedrag. I har kaldt på hjælp.",
        prompt: "Hvilken handling hjælper direkte på det utilstrækkelige luftskifte?",
        options: [
          ["bag", "Åbn luftvejen og støt med maske og ballon"],
          ["flow", "Øg kun iltflowet på brillen", "Mere ilt i næsen øger ikke dybden af åndedragene."],
          ["wait", "Afvent faldende SpO₂", "Ilt kan holde mætningen oppe, mens ventilationen svigter."],
        ],
        correct: "bag",
        why: "Ballonen kan flytte luft til lungerne, mens I behandler årsagen. Kontrollér effekten efter hver indblæsning.",
        recovery: {
          scene: "Makkeren klemmer nu på ballonen. Det hvisler ved kinden, og brystet står stille.",
          prompt: "Hvad vil du ændre først?",
          options: [
            ["seal", "Ret masken, løft kæben og brug to hænder"],
            [
              "fast",
              "Klem hurtigere på ballonen",
              "Hurtige klem løser ikke lækagen og forkorter udåndingen.",
            ],
          ],
          correct: "seal",
          why: "En tæt maske og fri luftvej skal få brystet til at hæve sig. Udebliver effekten, så søg straks efter andre årsager.",
        },
      },
      {
        kind: "spot",
        title: "Vælg størrelse",
        guide: "Se efter den del, som slutter til ansigtet.",
        scene: "Hos et barn rammer den valgte størrelse både øjne og hagespids.",
        prompt: "Hvilken del skal du skifte for at tilpasse kontaktfladen?",
        visual: "bag",
        correct: "mask",
        why: "Masken skal dække næse og mund og slutte til uden tryk mod øjnene. Prøv størrelsen på dukken.",
      },
      {
        kind: "match",
        title: "Tre forskellige mål",
        guide: "Skeln mellem indånding, iltandel og gasudveksling.",
        scene: "Du underviser en ny makker i ventilation.",
        prompt: "Kobl hvert udtryk til den rigtige forklaring.",
        options: [
          ["vt", "Tidalvolumen"],
          ["vd", "Anatomisk dead space"],
          ["o", "FiO₂"],
        ],
        targets: [
          ["p", "Iltandel i indåndingsluften"],
          ["ml", "Luft pr. åndedrag"],
          ["path", "Rumfang i ledende luftveje"],
        ],
        pairs: { vt: "ml", vd: "path", o: "p" },
        why: "En del af hvert åndedrag fylder de ledende luftveje. Ved overfladisk vejrtrækning kan der derfor nå meget lidt frisk luft ud i alveolerne.",
      },
      {
        kind: "measure",
        title: "Flaskeskift på turen",
        guide: "Træk reserven fra trykket, før du beregner antallet af liter.",
        scene: "En 5-liters flaske viser 140 bar. I øvelsen reserverer I 20 bar og bruger 4 L/min.",
        prompt: "Hvor længe rækker ilten ved uændret flow, når I holder reserven tilbage?",
        unit: "minutter",
        min: 150,
        max: 150,
        answer: "5 × (140 − 20) / 4 = 150 minutter.",
        why: "De sidste 20 bar er holdt uden for regnestykket. Det giver 600 brugbare liter, nok til 150 minutter ved 4 L/min.",
      },
    ],
  },
  {
    no: 2,
    name: "Luftvejshåndtering: NPA, OPA og sugning",
    intro:
      "Vis valg og udmåling af NPA og OPA på dukke. Vis så, hvordan du fjerner synligt sekret med et mundsug.",
    kit: "Luftvejstræner til voksen og barn, NPA, OPA, gel, tungespatel, mundsug og værnemidler.",
    checklist: [
      "Vis kæbeløft på dukken. Lad makkeren oplyse om brækrefleks og eventuelt traume.",
      "Vælg eller fravælg hjælpemiddel, vis målepunkterne og forklar usikkerheden ved størrelsen.",
      "Vis direkte anlæggelse af tungeholder på barnedukken med vejleder.",
      "Afprøv suget og fjern synligt øvelsessekret. Hold spidsen i syne.",
      "Kontrollér luftpassage og brystbevægelse igen, og reagér på makkerens melding om opkastfornemmelse.",
    ],
    limits: "Størrelser, anlæggelse på børn og sugetid skal afstemmes med lokal instruks og vejleder.",
    sources: [
      ["MSD Manual · How to insert a nasopharyngeal airway", msd + "how-to-insert-a-nasopharyngeal-airway"],
      ["MSD Manual · How to insert an oropharyngeal airway", msd + "how-to-insert-an-oropharyngeal-airway"],
      ["Royal Children’s Hospital · Trauma service, airway procedures", rch + "airway-procedures/"],
      [
        "Queensland Ambulance Service · Oropharyngeal airway device",
        "https://www.ambulance.qld.gov.au/__data/assets/pdf_file/0022/219172/cpp_oropharyngeal-airway-device.pdf",
      ],
      [
        "Royal Children’s Hospital · Nasopharyngeal airway insertion and management",
        "https://www.rch.org.au/rchcpg/hospital_clinical_guideline_index/Nasopharyngeal_Airway_Insertion_and_Management/",
      ],
      [
        "Queensland Ambulance Service · Airway management, suctioning",
        "https://www.ambulance.qld.gov.au/__data/assets/pdf_file/0025/219175/cpp_suctioning.pdf#page=3",
      ],
      [
        "Hull University Teaching Hospitals · Oral suction, information for patients and carers",
        "https://www.hey.nhs.uk/patient-leaflet/oral-suction-information-for-patients-and-carers/",
      ],
      [
        "Lægehåndbogen · Sugning øvre luftveje",
        "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/undersoegelser-og-proever/kliniske-procedurer/lunger-og-thorax/sugning-oevre-luftveje/",
      ],
    ],
    oral: [
      [
        "NPA og målepunkter",
        "Du har en nasal airway i hånden. Hvordan vurderer du, om den passer?",
        "Jeg skønner længden fra næsetippen til tragus, den lille brusklap foran øregangen. Jeg tjekker, at diameteren passer til næsepassagen. Med vandopløselig gel føres den bagud langs næsegulvet. Jeg presser aldrig mod modstand og kontrollerer altid luftskiftet bagefter.",
        [
          "Næsetip til tragus som skøn",
          "Passende diameter og gel",
          "Langs næsegulvet uden tvang",
          "Kontrol af luftskiftet",
        ],
        [1],
      ],
      [
        "OPA og målepunkter",
        "Hvor holder du en tungeholder, når du skal vælge størrelse, og hvorfor betyder længden noget?",
        "På en voksen kan jeg lægge flangen ved mundvigen og se, om spidsen når kæbevinklen. På barnedukken kan jeg måle fra fortænderne til kæbevinklen. En for kort tungeholder løfter måske ikke tungen fri, mens en for lang kan trykke på strubelåget og lukke af.",
        [
          "Målepunkter for den valgte metode",
          "For kort kan være uden effekt",
          "For lang kan blokere luftvejen",
        ],
        [2, 3, 4],
        "airway",
      ],
      [
        "Når hjælpemidlet generer",
        "Hvilke nye problemer kan opstå, efter at du har lagt en NPA eller OPA?",
        "En NPA kan skade slimhinden og give næseblod. En OPA kan skade ganen eller udløse opkast med risiko for aspiration, hvis brækrefleksen er bevaret. Jeg reagerer på blod, brækbevægelser eller dårligere luftskifte og vurderer straks luftvejen igen.",
        ["Næseskade eller blødning", "Gane, opkast og aspiration", "Ny kontrol af luftvejen"],
        [1, 2, 4],
      ],
      [
        "Hvornår fravælger du?",
        "Hvordan påvirker traume, reflekser og alder dit valg mellem NPA og OPA?",
        "Jeg undgår OPA ved bevaret brækrefleks. Ved mistanke om brud i kraniebunden eller svær skade på næsen vælger jeg en anden løsning end NPA og tilkalder relevant hjælp. En NPA kan bruges hos børn i visse situationer, men alder alene afgør hverken valg eller beføjelse.",
        [
          "Bevaret brækrefleks taler imod OPA",
          "Kraniebund og næsetraume kræver alternativ",
          "Afklar børneudstyr og lokal rolle",
        ],
        [1, 2, 5],
      ],
      [
        "Snorken og bevidsthed",
        "Hvad taler for en tungeholder, og hvornår kan en nasal airway være et alternativ?",
        "Jeg starter med at åbne luftvejen. Hos en dybt bevidstløs patient uden brækrefleks kan en OPA holde tungen fremme. Ved snorkende vejrtrækning med bevaret brækrefleks eller nedsat mundåbning kan en NPA være en mulighed, hvis næsevejen er forsvarlig. Jeg følger fortsat luftskiftet.",
        [
          "Åbn først luftvejen",
          "OPA ved dyb bevidstløshed uden brækrefleks",
          "NPA kan tåles ved bevaret refleks",
          "Kontrollér effekten",
        ],
        [1, 2],
      ],
      [
        "Tungeholder hos småbørn",
        "Vis, hvordan du lægger en tungeholder på barnedukken uden at skubbe tungen bagud.",
        "Jeg holder tungen nede med en spatel og fører tungeholderen direkte på plads under syn med den hule side mod tungen. Jeg undgår den halve omdrejning, som man kan bruge hos voksne, for at skåne ganen. Så kontrollerer jeg luftpassagen igen.",
        [
          "Se, hvor spidsen føres hen",
          "Hold tungen nede og følg dens krumning",
          "Skån ganen og kontrollér luftpassagen",
        ],
        [2, 3, 4],
      ],
      [
        "Synligt sekret i munden",
        "Hvor sætter du grænsen for dybde og tid, når du bruger et stift mundsug?",
        "Ved synligt sekret holder jeg spidsen af Yankauer-suget i syne og væk fra slimhinden. Jeg suger kort på vej ud og vurderer straks luftvej og ventilation igen. Suger spidsen sig fast, slipper jeg suget. Ti sekunder er et eksempel på en øvre grænse i en vejledning om mundsug, og jeg stopper tidligere ved behov.",
        [
          "Sug synligt sekret med spidsen i syne",
          "Kortvarigt sug under tilbagetrækning",
          "Stop i tide og revurdér ventilationen",
        ],
        [6, 7, 8],
      ],
    ],
    tasks: [
      {
        kind: "match",
        title: "Vis målepunkterne",
        guide: "Find først ud af, om du måler langs næsen eller munden.",
        scene: "På en voksen bruger I næsetip og mundvig som udgangspunkt.",
        prompt: "Par hver del af opgaven med det næste holdepunkt.",
        options: [
          ["nose", "Længde fra næsetip"],
          ["jaw", "Længde fra mundvig"],
          ["path", "Retning gennem næsen"],
        ],
        targets: [
          ["ear", "Til tragus"],
          ["floor", "Bagud langs næsegulvet"],
          ["angle", "Til kæbevinklen"],
        ],
        pairs: { nose: "ear", jaw: "angle", path: "floor" },
        why: "Målene er skøn. En størrelse, der ser rigtig ud udefra, skal stadig give fri luftpassage.",
      },
      {
        kind: "choice",
        title: "Brækrefleksen vender tilbage",
        guide: "En ændring i bevidsthed kan ændre, hvad patienten tåler.",
        scene: "En voksen med tungeholder får pludselig brækbevægelser.",
        prompt: "Hvad er din første handling?",
        options: [
          ["out", "Tag tungeholderen ud og vurder luftvejen igen"],
          [
            "size",
            "Skift til en kortere tungeholder",
            "Også en kortere OPA kan udløse opkast ved bevaret refleks.",
          ],
          [
            "hold",
            "Hold den på plads, så tungen bliver fremme",
            "Brækbevægelser varsler risiko for opkast og aspiration.",
          ],
        ],
        correct: "out",
        why: "Hold luftvejen åben med et greb og hav sug klar. Vurder, om vejrtrækningen er tilstrækkelig.",
        recovery: {
          scene: "Patienten snorker igen. Du får nu oplyst, at der er mistanke om brud i kraniebunden.",
          prompt: "Hvordan reagerer du på det nye fund?",
          options: [
            ["jaw", "Brug kæbeløft og tilkald luftvejshjælp"],
            [
              "nose",
              "Læg en NPA via det mest åbne næsebor",
              "Et åbent næsebor udelukker ikke skade ved kraniebunden.",
            ],
          ],
          correct: "jaw",
          why: "Undgå næsevejen her. Sørg for fri luftvej og støt ventilationen ved behov, mens hjælpen kommer.",
        },
      },
      {
        kind: "tray",
        title: "Tungeholder på barnedukke",
        guide: "Tænk på, hvordan du kan styre spidsen og kontrollere virkningen.",
        scene: "I har valgt en passende OPA til en lille barnedukke uden brækrefleks.",
        prompt: "Hvad vil du vise ved den direkte teknik?",
        options: [
          ["tongue", "Hold tungen nede med spatel"],
          ["turn", "Drej tungeholderen en halv omgang", "En halv omgang kan skade ganen på et lille barn."],
          ["see", "Før den ind under syn med hulningen mod tungen"],
          ["effect", "Kontrollér luftpassagen bagefter"],
        ],
        correct: ["tongue", "see", "effect"],
        why: "Med frit udsyn kan du føre tungeholderen på plads uden at skubbe tungen bagud. Se og lyt efter effekt.",
      },
      {
        kind: "order",
        title: "Et kort sug",
        guide: "Tænk på det øjeblik, hvor spidsen når sekretet.",
        scene: "Du har afprøvet et stift mundsug med fingerhul. Der ligger synligt sekret i kinden.",
        prompt: "Vis forløbet af ét sugeforsøg i øvelsen.",
        options: [
          ["in", "Før spidsen hen til sekretet uden sug"],
          ["suck", "Aktivér suget kort, mens du trækker spidsen ud"],
          ["check", "Kontrollér luftskiftet efter forsøget"],
        ],
        orders: [["in", "suck", "check"]],
        why: "Hold spidsen i syne. Afkort forsøget, hvis patienten har brug for ventilation, og vurder behovet for at suge igen.",
      },
    ],
  },
  {
    no: 3,
    name: "Fremmedlegeme i luftvejene hos børn",
    intro:
      "Vis på begge dukker, hvordan du hjælper ved ineffektiv hoste. Din makker ændrer barnets tilstand undervejs.",
    kit: "Spædbarnsdukke og barnedukke egnet til fremmedlegemetræning, ventilationsudstyr og måtte.",
    checklist: [
      "Lad makkeren beskrive hoste og lyde. Sig højt, hvem der tilkalder hjælp og hvornår.",
      "Vis rygslag og bryststød på spædbarnsdukken med støtte af hovedet.",
      "Vis på den større dukke, hvordan grebet ændrer sig. Stop ved melding om effektiv hoste.",
      "Skift til HLR, når makkeren melder, at barnet mister bevidstheden. Vis indblæsningerne.",
      "Fortæl forælderen, hvorfor barnet skal vurderes, selv om genstanden er kommet op.",
    ],
    limits: "Øv kun slag og tryk på egnede dukker. Få en børneinstruktør til at vurdere greb og kraft.",
    sources: [
      [
        "Dansk Råd for Genoplivning · ERC 2025, fremmedlegeme i luftvejen hos børn",
        drg + "2025/11/16-PLS-FBAO_A_DA_V1.0.pdf",
      ],
      childGuidelines,
      [
        "Dansk Råd for Genoplivning · Genoplivningsalgoritme for børn 2025",
        drg + "2026/01/ALS_folder_born_2025.pdf",
      ],
      ["Royal Children’s Hospital · Trauma service, airway management", rch + "airway-management/"],
      bvm,
      spur,
    ],
    oral: [
      [
        "Styrken af hosten",
        "Et barn får mad galt i halsen og hoster højt. Hvad ser du efter, inden du griber ind?",
        "Kan barnet få luft, hoste kraftigt og måske tale eller græde, lader jeg det hoste og holder tæt øje. Jeg giver ingen rygslag, mens hosten virker. Bliver hosten svag eller lydløs, skal der straks kaldes hjælp og handles.",
        [
          "Se og lyt efter luftskifte",
          "Lad den effektive hoste arbejde",
          "Reagér ved svag eller lydløs hoste",
        ],
        [1, 2],
      ],
      [
        "Spædbarn med svag hoste",
        "Et vågent barn på otte måneder kan ikke hoste genstanden fri. Hvad gør du nu?",
        "Jeg får straks nogen til at ringe 112 og giver op til fem slag mellem skulderbladene. Virker de ikke, vender jeg barnet på ryggen, omslutter brystkassen og giver op til fem skarpe bryststød med begge tommelfingre på nederste halvdel af brystbenet. Jeg skifter mellem serierne, mens barnet er ved bevidsthed, og stopper straks ved tegn på fri passage.",
        [
          "Alarmér og giv op til fem rygslag",
          "Op til fem bryststød med to tommelfingre",
          "Ingen tryk i maven hos spædbarnet",
          "Revurdér efter hvert forsøg",
        ],
        [1, 2],
      ],
      [
        "Barn fra et år",
        "En fireårig er vågen, men kan ikke længere hoste effektivt. Hvad ændrer du i forhold til spædbarnet?",
        "Mens en anden ringer 112, læner jeg barnet frem og giver op til fem rygslag. Uden effekt stiller jeg mig bag barnet og giver op til fem bugtryk indad og opad med knyttet hånd mellem navlen og brystbenets spids. Jeg skifter mellem serierne, så længe barnet er vågent og stadig blokeret. Barnet skal vurderes akut, også hvis genstanden kommer op.",
        [
          "Fremoverbøjet under rygslag",
          "Bugtryk mellem navle og brystben",
          "Skift mellem serier og stop ved effekt",
          "Akut vurdering bagefter",
        ],
        [1, 2],
      ],
      [
        "Det synlige fremmedlegeme",
        "Hvad skal du kunne se, før du forsøger at fjerne noget med fingrene?",
        "Jeg fjerner kun en genstand, jeg tydeligt kan se og let nå. Jeg leder aldrig blindt med fingrene, heller ikke hos et større barn. Jeg kan skubbe genstanden længere ned eller skade slimhinden.",
        [
          "Tydeligt synlig og let at nå",
          "Undgå blind fejning i alle aldre",
          "Risiko for at forværre blokeringen",
        ],
        [1, 2],
      ],
      [
        "Støtte under rygslag",
        "Vis, hvordan du holder spædbarnet, og peg på det sted, hvor slaget skal ramme.",
        "Jeg lægger barnet på maven på min underarm og støtter armen på låret. Jeg støtter hovedet, så det ligger lavere end brystet, uden at trykke på halsen. Jeg giver et fast slag mellem skulderbladene og ser, om barnet får luft.",
        [
          "Maveleje på støttet underarm",
          "Hovedet støttet og lavere end brystet",
          "Mellem skulderbladene og ny vurdering",
        ],
        [2],
      ],
      [
        "Når barnet bliver slapt",
        "Et barn med et fremmedlegeme i luftvejen mister bevidstheden. Hvad skifter du til, og hvordan starter du?",
        "Jeg sikrer, at hjælpen er tilkaldt, og starter straks børne-HLR med fem indblæsninger. Ved åbning af luftvejen fjerner jeg kun et tydeligt synligt og tilgængeligt fremmedlegeme. Uden livstegn fortsætter vi som børne-HLR-trænet hold med 15 tryk og 2 indblæsninger.",
        [
          "Stop rygslag og stød ved bevidstløshed",
          "Hjælp og fem indledende indblæsninger",
          "Kun synlig genstand væk",
          "15:2 for hold trænet i børne-HLR",
        ],
        [1, 2, 3],
      ],
      [
        "Spædbarnets luftvej",
        "Hvorfor kan hovedets stilling gøre så stor forskel, når et spædbarn ligger på ryggen?",
        "Det store baghoved kan bøje nakken frem, og tungen fylder forholdsvis meget i munden. I den smalle luftvej øger selv lidt hævelse modstanden. Jeg sigter efter en neutral hovedstilling, løfter hagen og støtter eventuelt overkroppen, så luften kan passere.",
        [
          "Forholdsvis stort baghoved og stor tunge",
          "Smal luftvej er sårbar",
          "Neutral hovedstilling og hageløft",
        ],
        [2, 4],
      ],
      [
        "Tryk og luftmængde",
        "Hvad kan gå galt, hvis du klemmer for hårdt på ballonen, selv om den har trykventil?",
        "For meget luft kan udspile maven og føre til opkast og aspiration. For højt tryk kan også skade lungerne. En trykbegrænser styrer ikke, hvor meget eller hvor tit jeg ventilerer. Jeg tilpasser ballonen, ser efter et lille brystløft og kontrollerer luftvejen, hvis det udebliver.",
        [
          "Luft i maven og risiko for aspiration",
          "Risiko for trykskade",
          "Ventilens begrænsning",
          "Vurdér brystbevægelsen",
        ],
        [2, 5, 6],
      ],
    ],
    tasks: [
      {
        kind: "choice",
        title: "Lyt til barnet",
        guide: "Afgør, om der er kraft i hosten.",
        scene: "Et barn på tre år hoster kraftigt efter en bid æble og kan sige sit navn.",
        prompt: "Hvordan hjælper du lige nu?",
        options: [
          ["observe", "Opmuntr barnet til at hoste og bliv hos det"],
          ["blows", "Giv rygslag med det samme", "Barnet flytter stadig luft med en effektiv hoste."],
          ["sweep", "Føl efter æblet bag tungen", "En blind finger kan skubbe stykket længere ned."],
        ],
        correct: "observe",
        why: "Lyt efter, om hosten bevarer sin kraft. Bliver den ineffektiv, er der brug for hurtig hjælp.",
        recovery: {
          scene: "Hosten bliver nu lydløs. Barnet er stadig vågent, og en anden ringer 112.",
          prompt: "Hvad gør du først?",
          options: [
            ["back", "Læn barnet frem og giv op til fem rygslag"],
            ["belly", "Begynd med fem bugtryk", "Hos det vågne barn går rygslag forud for bugtryk."],
            [
              "watch",
              "Vent på, at barnet får kræfter til at hoste",
              "Barnet får nu ikke luft nok til en effektiv hoste.",
            ],
          ],
          correct: "back",
          why: "Gå videre til bugtryk hos den treårige, hvis rygslagene ikke virker. Stop ved tegn på fri luftvej.",
        },
      },
      {
        kind: "match",
        title: "Samme problem, nyt greb",
        guide: "Er barnet vågent? Se dernæst på alderen.",
        scene: "Hjælp er tilkaldt. Rygslagene har ikke løsnet genstanden.",
        prompt: "Kobl situationen til næste handling.",
        options: [
          ["young", "Vågen, 7 måneder"],
          ["older", "Vågen, 6 år"],
          ["out", "Mister bevidstheden"],
        ],
        targets: [
          ["c", "Op til fem bryststød"],
          ["a", "Op til fem bugtryk"],
          ["r", "Start HLR med fem indblæsninger"],
        ],
        pairs: { young: "c", older: "a", out: "r" },
        why: "Spædbørn får bryststød. Fra et år bruges bugtryk efter forgæves rygslag. Bevidstløshed ændrer straks forløbet.",
      },
      {
        kind: "order",
        title: "På spædbarnsdukken",
        guide: "Tænk på, hvilken side der skal vende opad ved hvert greb.",
        scene:
          "En anden alarmerer. Spædbarnet er vågent, men hosten virker ikke. I øvelsen er luftvejen stadig blokeret efter rygslagene.",
        prompt: "Hvilken rækkefølge viser du på dukken?",
        options: [
          ["face", "Støt i maveleje med hovedet lavere end brystet"],
          ["back", "Giv op til fem slag mellem skulderbladene"],
          ["turn", "Vend barnet sikkert om på ryggen"],
          ["chest", "Giv op til fem bryststød"],
        ],
        orders: [["face", "back", "turn", "chest"]],
        why: "Kontrollér effekten efter hvert forsøg. I en virkelig situation kan blokeringen løsne sig allerede ved første slag.",
      },
      {
        kind: "tray",
        title: "Luften kommer igennem",
        guide: "Lyt efter tydelige tegn på luftpassage.",
        scene:
          "Efter andet bryststød kommer en lille madklump op. Spædbarnet græder højt og trækker vejret frit.",
        prompt: "Hvad hører til din videre håndtering?",
        options: [
          ["stop", "Stop bryststødene nu"],
          ["watch", "Følg barnets vejrtrækning tæt"],
          ["follow", "Sørg for akut lægelig vurdering"],
          [
            "more",
            "Giv de sidste tre stød for en sikkerheds skyld",
            "Blokeringen er lettet. Flere stød kan skade barnet.",
          ],
        ],
        correct: ["stop", "watch", "follow"],
        why: "En serie kan slutte før fem. Selv når barnet igen får luft, er der behov for akut opfølgning.",
      },
    ],
  },
  {
    no: 11,
    name: "Kapnografi",
    intro:
      "Tegn en normal kurve og en hajfinne. Vis på simulatoren, hvordan du fejlsøger, hvis kurven forsvinder under HLR.",
    kit: "Tavle, simulator med CO₂-kurve, målebrille og prøveslange.",
    checklist: [
      "Tegn en kurve fra starten af udåndingen. Peg på EtCO₂, og sig værdien med enhed.",
      "Tegn en ny kurve med forlænget, ujævn udånding og forklar forskellen.",
      "Lad makkeren afbryde målingen på simulatoren. Fordel patienttjek og kontrol af udstyr.",
      "Meld det nye fund, og forklar, hvordan du bruger udviklingen under HLR.",
    ],
    limits:
      "Brug skolens måleudstyr med vejleder. Taleksemplerne er hverken lokale alarmgrænser eller behandlingsmål.",
    sources: [
      ["StatPearls · Capnography, faser og referenceområde", "https://www.ncbi.nlm.nih.gov/books/NBK539754/"],
      [
        "StatPearls · Capnography, obstruktion og forskellen mellem EtCO₂ og PaCO₂",
        "https://www.ncbi.nlm.nih.gov/sites/books/NBK482169/?report=reader",
      ],
      [
        "Medtronic · Normal and abnormal EtCO₂ waveforms",
        "https://www.medtronic.com/content/dam/medtronic-wide/public/united-states/products/patient-monitoring/capnography-monitoring/capnography-normal-and-abnormal-waveforms-poster.pdf",
      ],
      [
        "Becker og Casabianca · Respiratory monitoring, physiological and technical considerations",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC2662504/",
      ],
      [
        "Is measurement of end-tidal CO₂ through a nasal cannula reliable?",
        "https://pubmed.ncbi.nlm.nih.gov/9481977/",
      ],
      [
        "Royal Cornwall Hospitals · Removal of supraglottic airway devices, måleslange s. 12–13",
        "https://doclibrary-rcht.cornwall.nhs.uk/DocumentsLibrary/RoyalCornwallHospitalsTrust/Clinical/Anaesthetics/RemovalOfSupraglotticAirwayDevicesStandardOperatingProcedure.pdf#page=12",
      ],
      als,
      [
        "Arterial to end-tidal CO₂ gradient in massive pulmonary embolism",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC3301559/",
      ],
      ["Resuscitation Council UK · The ABCDE approach", "https://www.resus.org.uk/library/abcde-approach"],
      ["Nasal kapnografi og iltflow · modelstudie, 2020", "https://pubmed.ncbi.nlm.nih.gov/33018982/"],
    ],
    oral: [
      [
        "Én hel kurve",
        "Tegn et almindeligt åndedrag. Hvor aflæser du EtCO₂, og hvad ligger det typisk på?",
        "I fase I kommer luft fra det døde rum med næsten ingen CO₂. I fase II blandes luft fra alveolerne i, og kurven stiger stejlt. I fase III ses et plateau. Jeg aflæser EtCO₂ sidst på plateauet, lige før kurven falder ved indånding. Hos raske voksne er omtrent 4,7–6,0 kPa eller 35–45 mmHg typisk.",
        [
          "Dødt rum og stigende blandingsfase",
          "Plateau med luft fra alveolerne",
          "EtCO₂ før faldet ved indånding",
          "Typisk niveau med enhed",
        ],
        [1, 3, 4],
        "capno-phases",
      ],
      [
        "Når luftskiftet ændres",
        "Hvordan kan du se forskel på for stor og for lille alveolær ventilation?",
        "Ved uændret kredsløb og CO₂-produktion vil hyperventilation normalt sænke EtCO₂, fordi mere CO₂ udluftes. Ved hypoventilation stiger værdien typisk. Afstanden mellem bølgerne viser frekvensen, men hurtige, små åndedrag kan stadig give for lidt frisk luft til alveolerne.",
        [
          "Hyperventilation giver typisk et fald",
          "Hypoventilation giver typisk en stigning",
          "Frekvens alene viser ikke luftskiftet",
        ],
        [1, 2, 3, 4],
      ],
      [
        "En skrå udånding",
        "Hvorfor kan kurven ligne en hajfinne hos en patient med pibende vejrtrækning?",
        "Ved bronkospasme tømmes dele af lungerne langsomt og ujævnt. Kurven stiger derfor mindre stejlt, og plateauet skråner opad. Jeg lytter til patienten, vurderer vejrtrækningsarbejdet og følger ændringen. Formen kan også ses ved andre hindringer for luftstrømmen.",
        [
          "Langsom og ujævn tømning",
          "Skrå stigning og hældende plateau",
          "Sammenhold med patienten og tjek andre årsager",
        ],
        [2, 3],
        "capno-shape",
      ],
      [
        "Stigende EtCO₂",
        "Din makker siger, at patienten må trække vejret for lidt, fordi EtCO₂ stiger. Hvilke andre forklaringer har du?",
        "Ved fx opioidpåvirkning kan ventilationen falde, så CO₂ hober sig op. Ved feber kan kroppen også danne mere CO₂, og når kredsløbet bedres, kan blodet bringe mere CO₂ frem til lungerne. Jeg ser derfor på både vejrtrækning, kredsløb og forløb før stigningen.",
        ["Mindre udluftning", "Øget produktion ved fx feber", "Mere blod til lungerne"],
        [2, 3, 4, 7],
      ],
      [
        "Faldende EtCO₂",
        "Du måler lav EtCO₂ via en næsebrille. Hvordan skelner du mellem patient og udstyr?",
        "Jeg vurderer straks kontakt, luftvej, ventilation og kredsløb. Et fald kan skyldes hyperventilation eller mindre blod gennem lungerne, fx ved shock. Samtidig tjekker vi, om brillen sidder rigtigt, om rumluft fortynder prøven, og om slangen er fri og tilsluttet. På nogle modeller kan selve iltflowet påvirke målingen. Jeg ser efter flere ensartede kurver, der følger udåndingerne.",
        [
          "Kontrollér patienten med det samme",
          "Overvej både ventilation og perfusion",
          "Brille, fortynding og måleslange",
          "Sammenhold kurven med åndedragene",
        ],
        [2, 3, 5, 6, 9, 10],
      ],
      [
        "Luftprøve eller blodprøve?",
        "Hvorfor kan en patient med lungeemboli have lav EtCO₂ uden tilsvarende lav PaCO₂?",
        "PaCO₂ er kuldioxidens partialtryk i arterieblod. EtCO₂ måles i luften sidst i udåndingen og er normalt lidt lavere. Ved lungeemboli kan alveoler få luft, men meget lidt blod. De bidrager med CO₂-fattig luft, så forskellen mellem blod og udånding kan vokse.",
        [
          "Arterieblod over for slutningen af udåndingen",
          "Ventilation uden tilsvarende blodtilførsel",
          "Større forskel mellem værdierne",
        ],
        [2, 8],
      ],
      [
        "Kurven under HLR",
        "Hvad melder du til teamlederen, hvis EtCO₂ pludselig stiger og bliver oppe under HLR?",
        "Jeg melder stigningen og ser efter andre tegn på, at kredsløbet er vendt tilbage, fx målrettet bevægelse. Vi afbryder ikke kompressionerne alene på grund af tallet. Hele kurven bruges også til at kontrollere trakealtubens placering og følge kvaliteten af HLR. En lav værdi alene kan aldrig afgøre, om vi stopper.",
        [
          "Mulig tilbagevenden af kredsløb, ROSC",
          "Fortsæt og se efter andre tegn",
          "Kontrol af tube og udvikling under HLR",
          "Ingen afslutning ud fra en enkelt værdi",
        ],
        [7],
      ],
    ],
    tasks: [
      {
        kind: "order",
        title: "Tegn én bølge",
        guide: "Følg luften fra de ledende luftveje til næste indånding.",
        scene: "Du begynder, lige da patienten puster ud.",
        prompt: "Sæt kurvens dele i den rækkefølge, du ville tegne dem.",
        options: [
          ["dead", "Luft fra dødt rum nær nul"],
          ["mix", "Stejl stigning med blandet luft"],
          ["end", "Alveolært plateau med EtCO₂ til sidst"],
          ["in", "Fald ved indånding"],
        ],
        orders: [["dead", "mix", "end", "in"]],
        why: "EtCO₂ hører til lige inden faldet. Tallet beskriver CO₂ i slutningen af udåndingen.",
      },
      {
        kind: "spot",
        title: "En bølge mangler",
        guide: "Skeln mellem et kort fald ved indånding og en længere flad linje.",
        scene: "Under en forflytning ændres signalet fra målebrillen.",
        prompt: "I hvilket felt udebliver den næste forventede bølge?",
        visual: "capno",
        correct: "c",
        why: "I C kommer der ingen ny bølge. En flad kurve kan både skyldes en ændring hos patienten og en teknisk fejl.",
      },
      {
        kind: "choice",
        title: "Mætningen ser fin ud",
        guide: "Hvad kan du se på patienten, som en iltmåling ikke fortæller?",
        scene: "CO₂-kurven er væk. Patienten får ilt, og SpO₂ er 98 %. I er to.",
        prompt: "Hvordan fordeler I arbejdet nu?",
        options: [
          ["both", "Jeg tjekker straks patienten, du følger måleslangen"],
          [
            "reset",
            "Vi genstarter monitoren, før vi undersøger patienten",
            "Hvis vejrtrækningen er ophørt, vil en genstart koste vigtig tid.",
          ],
          [
            "sat",
            "Vi følger SpO₂ og venter på en ny bølge",
            "På ilt kan mætningen være høj, mens luftskiftet svigter.",
          ],
        ],
        correct: "both",
        why: "Undersøg kontakt, luftvej, luftskifte og kredsløb. Makkeren kan samtidig kontrollere brille, slange og forbindelser.",
        recovery: {
          scene:
            "Efter et knæk på slangen er rettet, ses en kurve igen. Patienten er sløv, har sikker puls og flytter næsten ingen luft.",
          prompt: "Hvad har nu højest prioritet?",
          options: [
            ["help", "Få hjælp, åbn luftvejen og støt ventilationen"],
            [
              "value",
              "Afvent en stabil EtCO₂-værdi",
              "Det utilstrækkelige luftskifte er allerede synligt hos patienten.",
            ],
          ],
          correct: "help",
          why: "En teknisk fejl kan optræde samtidig med en reel forværring. Kontrollér effekten af ventilationsstøtten.",
        },
      },
      {
        kind: "measure",
        title: "To målinger samtidig",
        guide: "Træk værdien på monitoren fra arterieprøvens værdi.",
        scene: "I samme øjeblik som denne kurve registreres, måles PaCO₂ til 6,4 kPa.",
        prompt: "Hvor stor er forskellen PaCO₂ minus EtCO₂?",
        visual: "capno-return",
        unit: "kPa",
        min: 1.3,
        max: 1.3,
        answer: "6,4 − 5,1 = 1,3 kPa.",
        why: "Selv en pæn kurve kan ligge under værdien i blodet. Forskellen siger ikke alene, hvad årsagen er.",
      },
      {
        kind: "match",
        title: "Hvor kommer ændringen fra?",
        guide: "Tænk på, hvordan kroppen danner, transporterer og udskiller CO₂.",
        scene: "Tre patienter har hver én ændring. De øvrige forhold holdes ens i øvelsen.",
        prompt: "Par hvert fund med den mekanisme, det bedst illustrerer.",
        options: [
          ["fever", "Temperaturen stiger hurtigt"],
          ["flow", "Hjertets minutvolumen falder"],
          ["breath", "Større åndedrag ved samme frekvens"],
        ],
        targets: [
          ["p", "Mere CO₂ dannes i vævene"],
          ["c", "Mindre CO₂ føres til lungerne"],
          ["v", "Mere CO₂ udluftes i starten"],
        ],
        pairs: { fever: "p", flow: "c", breath: "v" },
        why: "Feber kan øge produktionen. Et svigtende kredsløb kan sænke EtCO₂, selv om vejrtrækningen er uændret. Mere ventilation kan også sænke EtCO₂.",
      },
    ],
  },
];
