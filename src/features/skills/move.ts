import type { Station } from "./model";

export const move: Station = {
  id: "move",
  group: "trauma",
  name: "Flytning efter et fald",
  patient:
    "En 42-årig er faldet ned fra en stige på et lager. Hun ligger på gulvet, har ondt midt i nakken og prikken i begge hænder. Området er sikret.",
  kit: "Traumedukke, båre, tæppe, monitor og lokale hjælpemidler. Din vejleder er med.",
  goal: "Vurdér hende sammen med holdet. Vis, hvordan I flytter hende sikkert og opdager en ændring undervejs.",
  limits: "Brug en dukke og en instruktør. Følg jeres egen instruks for stabilisering, udstyr og transport.",
  sources: [
    [
      "Arbejdstilsynet · Forflytninger",
      "https://at.dk/faa-viden/fysisk-arbejde/pas-paa-kroppen-i-fysisk-arbejde/forflytninger-og-manuel-haandtering-af-personer/",
    ],
    [
      "NKR · Spinal stabilisering hos voksne, afsnit 8",
      "https://www.sst.dk/media/anldheui/p2-puljenkr-for-spinal-stabilisering-af-voksne-traumepatienter.pdf#page=25",
    ],
    [
      "NICE NG41 · Vurdering ved mulig rygskade",
      "https://www.nice.org.uk/guidance/NG41/chapter/recommendations",
    ],
    ["Resuscitation Council UK · ABCDE", "https://www.resus.org.uk/library/abcde-approach"],
  ],
  tasks: [
    {
      kind: "say",
      title: "Start ved patienten",
      guide:
        "Se straks efter livstruende blødning. Vurdér ABCDE og håndtér trusler, når du finder dem. Begræns bevægelse af nakken uden at forsinke fri luftvej eller anden akut hjælp.",
      scene: "Hun vil dreje hovedet for at se dig. Der er ingen synlig stor blødning.",
      prompt: "Placér dig, så hun kan se dig. Hvad siger du til hende og din makker?",
      rubric: [
        "Forklarer dig og beder hende holde hovedet i ro",
        "Fordeler opgaver til støtte og primær vurdering",
        "Prioriterer akutte problemer og melder symptomerne",
      ],
      example:
        "Jeg er lige her. Hold hovedet i ro. Må vi hjælpe dig? Jonas, støt ved hovedet. Hun har nakkesmerter og prikken i hænderne. Jeg tjekker luftvej, vejrtrækning og kredsløb nu.",
      why: "Hun kan tale nu. Hold øje med ændringer, mens I undersøger hende.",
    },
    {
      kind: "match",
      title: "Få et udgangspunkt",
      guide:
        "Undersøg begge sider uden at fremprovokere bevægelse af nakken. Beskriv præcist, hvad hun kan mærke og bevæge. Gentag efter flytning.",
      scene:
        "Hun er vågen og klar. I finder ingen akut trussel ved A, B eller C. Begge hænder prikker stadig.",
      prompt: "Hvilket fund hører til hvad?",
      options: [
        ["touch", "Mærker berøring på begge hænder"],
        ["force", "Klemmer lige hårdt med begge hænder"],
        ["pulse", "Ens puls ved begge håndled"],
      ],
      targets: [
        ["motor", "Kraft"],
        ["sense", "Følesans"],
        ["flow", "Kredsløb"],
      ],
      pairs: { touch: "sense", force: "motor", pulse: "flow" },
      why: "Ens puls siger ikke noget om kraften. Fortæl om prikken, selv om hun kan mærke din berøring.",
    },
    {
      kind: "tray",
      title: "Gør vejen fri",
      visual: "route",
      guide:
        "Aftal med vejlederen, hvordan I begrænser bevægelse under flytningen. Tjek ruten, behovet for hjælp, udstyrets funktion og plads til holdet. Aftal, hvem der leder flytningen.",
      scene: "Vejlederen har valgt stabilisering. Din opgave er at gøre klar. Der er tid til at sikre ruten.",
      prompt: "Hvad skal I ordne inden flytningen?",
      options: [
        ["box", "Fjern kassen fra døren"],
        ["wire", "Få ledningen væk fra ruten"],
        ["kit", "Tjek hjælpemidler og bemanding"],
        [
          "carry",
          "Træd over ledningen med dukken",
          "Når I bærer, har I svært ved at se jorden. En løs ledning kan få hele holdet til at snuble.",
        ],
        [
          "rush",
          "Lad patienten rejse sig og gå selv",
          "Prikken og nakkesmerter kræver vurdering. I har aftalt en støttet flytning.",
        ],
      ],
      correct: ["box", "wire", "kit"],
      why: "Skab plads, før nogen tager fat. Tjek at alle er klar, og aftal et tydeligt stopsignal.",
    },
    {
      kind: "choice",
      title: "Reagér på en ændring",
      guide:
        "Hvis der kommer nye udfald, så meld det straks. Stands bevægelsen, når det er sikkert. Gentag ABCDE og sammenlign kraft og følesans. Tilpas planen med vejlederen.",
      scene: "I har fået hende sikkert over på båren. Nu siger hun, at hun knap kan klemme med højre hånd.",
      prompt: "Hvad melder du til holdet?",
      options: [
        ["new", "Ny kraftnedsættelse. Tjek hende igen nu, mens vi gør klar til hurtig transport."],
        [
          "pulse",
          "Pulsen er stadig fin. Vi venter med at tjekke kraften.",
          "En normal puls kan godt være til stede samtidig med et nyt neurologisk udfald.",
        ],
        [
          "turn",
          "Drej hovedet og se, om det hjælper.",
          "Du risikerer unødvendig bevægelse af nakken ved et nyt udfald.",
        ],
      ],
      correct: "new",
      why: "Før klemte hun lige hårdt. En ny sideforskel ændrer meldingen og kræver hurtig revurdering.",
      recovery: {
        scene: "Hun bliver sløv. Du hører en snorkende lyd ved hvert åndedrag.",
        prompt: "Hvilken opgave haster mest?",
        options: [
          ["air", "Skab fri luftvej med hjælp fra holdet, og vurdér vejrtrækningen"],
          [
            "hands",
            "Sammenlign hænderne én gang til",
            "Ny sløvhed og snorkelyd gør luftvejen til det mest presserende problem.",
          ],
          [
            "straps",
            "Gør alle stropper færdige først",
            "Stabilisering må ikke forsinke håndtering af en truet luftvej.",
          ],
        ],
        correct: "air",
        why: "Tilkald hjælp. Holdet kan begrænse nakkebevægelse, mens I straks håndterer luftvej og vejrtrækning.",
      },
    },
    {
      kind: "say",
      title: "Giv ændringen videre",
      guide:
        "Fortæl, hvad der ændrede sig og hvornår. Giv også de aktuelle ABC-fund videre. Bekræft, at teamet har hørt ændringen, og gentag vurderingen under transport.",
      scene:
        "Efter jeres nye vurdering er hun vågen med fri luftvej. Højre hånd er stadig svagere. Klokken var 14.06 ved første tjek og 14.09 ved andet.",
      prompt: "Giv vejlederen en kort, mundtlig opdatering. Nævn også eventuelle problemer undervejs.",
      rubric: [
        "Mekanisme og symptomer",
        "Kraft før og efter flytning med tidspunkter",
        "Aktuel tilstand, eventuelle tiltag og ny vurdering",
      ],
      example:
        "Fald fra stige, nakkesmerter og prikken i begge hænder. Ens kraft klokken 14.06, svagere i højre hånd efter flytning 14.09. Vågen og fri luftvej nu. Jeg følger ABCDE og håndkraft undervejs.",
      why: "Sammenligningen hjælper den næste behandler med at opdage yderligere ændringer. Medtag også et eventuelt forbigående luftvejsproblem.",
    },
  ],
  checklist: [
    "Fordel opgaver, tjek for stor blødning og gennemgå ABCDE.",
    "Forklar planen. Vis støtte og sammenlign kraft, følesans og puls på begge sider.",
    "Gør ruten fri. Tjek hjælpemidler, seler og bemanding.",
    "Flyt dukken på fælles signal under vejledning. Kontrollér fastgørelse og udstyr.",
    "Lad makkeren melde en ændring. Gentag vurderingen og overlevér fund og tider.",
  ],
};
