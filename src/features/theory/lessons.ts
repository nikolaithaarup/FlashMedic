import type { Step } from "../patientCases/caseEngine";

export type CourseId="circulation"|"respiration";
export type Course={id:CourseId;title:string;description:string;pages:readonly number[];subject:string};
export type Lesson={
  id:string;course:CourseId;title:string;minutes:number;objective:string;
  sections:readonly (readonly [string,string])[];
  flow?:readonly string[];
  hotspot?:Extract<Step,{kind:"hotspot"}>;
  model?:"cardiac"|"ventilation";
  clinical:string;
  recall:{prompt:string;points:readonly string[]};
  questionIds:readonly string[];
  sources:readonly {title:string;url:string}[];
};
// Original Danish learning material, introductory Elev level. The LUP is used
// as thematic curriculum mapping, not as clinical instruction or approval.
// Source chapters checked 14 December 2026; independent clinical review pending.
export const courses:readonly Course[]=[
  {
    "id": "circulation",
    "title": "Hjerte og kredsløb",
    "description": "Hjertet, blodet og vævenes perfusion",
    "pages": [
      31,
      34
    ],
    "subject": "Sundheds- og sygdomslære 1–2"
  },
  {
    "id": "respiration",
    "title": "Respiration",
    "description": "Luftveje, ventilation og gasudveksling",
    "pages": [
      31,
      35
    ],
    "subject": "Sundheds- og sygdomslære 1–2"
  }
];
export const lessons:readonly Lesson[]=[
  {
    "id": "heart-anatomy",
    "course": "circulation",
    "title": "Hjertets anatomi",
    "minutes": 3,
    "objective": "Placér de fire hjertekamre og forstå klappernes funktion.",
    "sections": [
      [
        "Fire kamre",
        "Højre og venstre atrium modtager blod. Ventriklerne pumper blodet videre. Højre ventrikel arbejder mod lungekredsløbet, mens venstre ventrikel skal skabe et tryk, der driver blodet gennem kroppen. Derfor er venstre ventrikels muskelvæg tykkere."
      ],
      [
        "Fire klapper",
        "Trikuspidalklappen ligger mellem højre atrium og ventrikel. Mitralklappen ligger på venstre side. Pulmonalklappen og aortaklappen sidder ved ventriklernes udløb. Klapperne åbner og lukker som følge af trykforskelle og begrænser tilbagestrømning."
      ],
      [
        "Hjertets egen blodforsyning",
        "Koronararterierne forsyner myokardiet. Hjertet har selv brug for ilt og næring for at kunne arbejde."
      ]
    ],
    "hotspot": {
      "kind": "hotspot",
      "id": "identify-lv",
      "diagram": "heart",
      "correct": "lv",
      "prompt": "Find venstre ventrikel på tegningen.",
      "explanation": "Venstre ventrikel ligger til højre på denne forfra-visning og danner en stor del af hjertets spids."
    },
    "clinical": "Ved mistanke om akut hjertesygdom er det vigtigt at skelne mellem hjertets pumpefunktion, blodforsyning og elektriske aktivitet.",
    "recall": {
      "prompt": "Nævn de fire kamre og de fire klapper uden at kigge.",
      "points": [
        "Højre og venstre atrium samt højre og venstre ventrikel.",
        "Trikuspidal-, pulmonal-, mitral- og aortaklap.",
        "Klapperne sikrer overvejende ensrettet blodflow."
      ]
    },
    "questionIds": [
      "ana-16",
      "ana-02",
      "ana-21",
      "ana-07"
    ],
    "sources": [
      {
        "title": "OpenStax · Hjertets anatomi (19.1)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy"
      }
    ]
  },
  {
    "id": "blood-flow",
    "course": "circulation",
    "title": "Blodets vej gennem kroppen",
    "minutes": 3,
    "objective": "Følg blodets vej gennem lungekredsløbet og det systemiske kredsløb.",
    "sections": [
      [
        "Det lille og det store kredsløb",
        "Venøst blod fra kroppen vender tilbage til højre hjerte og pumpes til lungerne. Her optages ilt, og kuldioxid afgives. Blodet vender tilbage til venstre hjerte og pumpes ud til organerne."
      ],
      [
        "Arterie eller vene?",
        "Arterier fører blod væk fra hjertet; vener fører blod tilbage. Det er flowretningen, ikke iltindholdet, der afgør betegnelsen. Lungearterierne fører derfor normalt iltfattigt blod, mens lungevenerne fører iltrigt blod."
      ]
    ],
    "flow": [
      "Vena cava",
      "Højre atrium → højre ventrikel",
      "Lungearterier → lunger",
      "Lungevener → venstre atrium",
      "Venstre ventrikel → aorta",
      "Organer → vener → vena cava"
    ],
    "clinical": "Når du vurderer en patient, skal blod både kunne iltes i lungerne og transporteres videre til vævene.",
    "recall": {
      "prompt": "Følg en rød blodcelle fra vena cava til aorta.",
      "points": [
        "Højre atrium, trikuspidalklap og højre ventrikel.",
        "Pulmonalklap, lungearterier, lunger og lungevener.",
        "Venstre atrium, mitralklap, venstre ventrikel, aortaklap og aorta."
      ]
    },
    "questionIds": [
      "ana-01",
      "ana-09",
      "ana-10",
      "ana-28"
    ],
    "sources": [
      {
        "title": "OpenStax · Hjertets anatomi (19.1)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy"
      },
      {
        "title": "OpenStax · Gasudveksling (22.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange"
      }
    ]
  },
  {
    "id": "cardiac-cycle",
    "course": "circulation",
    "title": "Hjertecyklus og elektrisk aktivitet",
    "minutes": 4,
    "objective": "Skeln mellem systole, diastole og hjertets elektriske aktivering.",
    "sections": [
      [
        "Fyldning og uddrivning",
        "I ventriklernes diastole afslappes muskulaturen, og ventriklerne fyldes. Under systolen kontraherer de. Når trykket i ventriklen overstiger trykket i udløbskarret, åbner udløbsklappen, og blod uddrives."
      ],
      [
        "Fra impuls til kontraktion",
        "Sinusknuden starter normalt impulsen. Den breder sig over atrierne, forsinkes i AV-knuden og føres videre gennem His-Purkinje-systemet. P-takken afspejler atriernes depolarisering, QRS ventriklernes depolarisering og T-takken ventriklernes repolarisering."
      ]
    ],
    "hotspot": {
      "kind": "hotspot",
      "id": "identify-qrs",
      "diagram": "ecg",
      "correct": "qrs",
      "prompt": "Find QRS-komplekset på den skematiske kurve.",
      "explanation": "QRS-komplekset er den centrale, hurtige elektriske ændring. Det viser ventriklernes depolarisering, ikke selve uddrivningen."
    },
    "clinical": "Et EKG viser elektrisk aktivitet. En organiseret rytme er ikke i sig selv bevis for effektiv cirkulation; vurder også patienten.",
    "recall": {
      "prompt": "Forklar forskellen på et QRS-kompleks og et hjerteslag.",
      "points": [
        "QRS beskriver elektrisk depolarisering af ventriklerne.",
        "Mekanisk kontraktion følger normalt aktiveringen.",
        "Elektrisk aktivitet og effektiv puls er ikke det samme."
      ]
    },
    "questionIds": [
      "fys-30",
      "fys-18",
      "ekg-01",
      "ekg-02",
      "ekg-03",
      "ekg-23"
    ],
    "sources": [
      {
        "title": "OpenStax · Hjertecyklus (19.3)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle"
      },
      {
        "title": "OpenStax · Elektrisk aktivitet (19.2)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity"
      }
    ]
  },
  {
    "id": "cardiac-output",
    "course": "circulation",
    "title": "Slagvolumen og minutvolumen",
    "minutes": 4,
    "objective": "Beregn minutvolumen og forklar, hvorfor pulsen ikke kan stå alene.",
    "sections": [
      [
        "To størrelser, ét resultat",
        "Slagvolumen (SV) er den mængde blod, én ventrikel uddriver pr. slag. Minutvolumen (MV, også CO) er mængden pr. minut. En puls på 80/min og et slagvolumen på 70 ml giver 5,6 l/min."
      ],
      [
        "Hvad bestemmer slagvolumen?",
        "Fyldning før kontraktion, hjertemusklens kontraktilitet og modstanden mod uddrivning påvirker slagvolumen. Når det venøse tilbageløb falder, kan fyldningen og dermed slagvolumen falde. En hurtigere puls kan kompensere delvist, men meget høj puls kan også forkorte fyldningstiden."
      ]
    ],
    "model": "cardiac",
    "clinical": "En patient kan have stigende puls og samtidig faldende minutvolumen. Vurdér derfor perfusion sammen med de øvrige fund.",
    "recall": {
      "prompt": "En patient har puls 100/min og slagvolumen 50 ml. Beregn minutvolumen og forklar, hvad der sker, hvis slagvolumen falder.",
      "points": [
        "100 × 50 ml/min = 5 l/min.",
        "Ved uændret puls falder minutvolumen proportionalt med slagvolumen.",
        "Modellen holder øvrige forhold konstante; virkelige patienter kan kompensere."
      ]
    },
    "questionIds": [
      "fys-01",
      "fys-28",
      "fys-08",
      "fys-29"
    ],
    "sources": [
      {
        "title": "OpenStax · Hjertets fysiologi (19.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology"
      }
    ]
  },
  {
    "id": "blood",
    "course": "circulation",
    "title": "Blodets sammensætning",
    "minutes": 3,
    "objective": "Forklar plasma, erytrocytter, leukocytter og trombocytter.",
    "sections": [
      [
        "Plasma og celler",
        "Plasma er blodets flydende del og transporterer blandt andet opløste stoffer, proteiner og elektrolytter. Erytrocytter transporterer ilt ved hjælp af hæmoglobin. Leukocytter har forskellige funktioner i immunforsvaret. Trombocytter er cellefragmenter, der bidrager til at standse blødning."
      ],
      [
        "Iltmætning og iltindhold",
        "Hæmoglobinets saturation angiver, hvor stor en andel af de tilgængelige bindingssteder der er besat af ilt. Mængden af hæmoglobin har også betydning for blodets samlede iltindhold."
      ]
    ],
    "clinical": "En person med svær anæmi kan have normal SpO₂, men mindre ilt transporteret pr. liter blod.",
    "recall": {
      "prompt": "Forklar forskellen på erytrocytternes og trombocytternes opgaver.",
      "points": [
        "Erytrocytter transporterer især ilt.",
        "Trombocytter medvirker til dannelse af en blodpladeprop ved karskade.",
        "Koagulation involverer også proteiner i plasma."
      ]
    },
    "questionIds": [
      "fys-34",
      "fys-35",
      "pra-01"
    ],
    "sources": [
      {
        "title": "OpenStax · Blodets sammensætning (18.1)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/18-1-an-overview-of-blood"
      },
      {
        "title": "OpenStax · Gastransport (22.5)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases"
      }
    ]
  },
  {
    "id": "perfusion",
    "course": "circulation",
    "title": "Blodtryk, perfusion og shock",
    "minutes": 4,
    "objective": "Forbind kredsløbets kompensation med kliniske observationer.",
    "sections": [
      [
        "Tryk er ikke det samme som flow",
        "Blodtryk afspejler blandt andet hjertets pumpefunktion og modstanden i blodkarrene. Perfusion handler om blodforsyning til væv. Et normalt målt blodtryk garanterer ikke, at alle organer får tilstrækkelig ilt."
      ],
      [
        "Kompensation ved blodtab",
        "Ved faldende cirkulerende volumen kan slagvolumen falde. Sympatisk aktivering kan øge pulsen og kontrahere perifere blodkar, så blodtrykket midlertidigt bevares. Bleg, kølig hud, ændret bevidsthed og forlænget kapillærrespons kan være tegn på påvirket perfusion, men er ikke specifikke."
      ],
      [
        "Shock",
        "Shock er akut kredsløbssvigt med utilstrækkelig vævsperfusion eller iltudnyttelse. Årsagen kan blandt andet være volumenmangel, pumpesvigt, en mekanisk hindring eller uhensigtsmæssig fordeling af blodflow."
      ]
    ],
    "clinical": "Sammenhold udviklingen i puls, blodtryk, hud, bevidsthed og øvrige fund. Tidligt shock kan forekomme uden hypotension.",
    "recall": {
      "prompt": "Hvorfor kan en blødende patient have normalt blodtryk tidligt i forløbet?",
      "points": [
        "Blodtab kan reducere venøst tilbageløb og slagvolumen.",
        "Øget sympatisk aktivitet kan øge frekvens og perifer karmodstand.",
        "Kompensationen kan bevare trykket uden at normalisere vævsperfusionen."
      ]
    },
    "questionIds": [
      "pat-25",
      "pra-09",
      "pra-33",
      "pra-34",
      "aku-33",
      "aku-02"
    ],
    "sources": [
      {
        "title": "OpenStax · Kredsløbets regulering (20.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-4-homeostatic-regulation-of-the-vascular-system"
      },
      {
        "title": "MSD Manual · Shock",
        "url": "https://www.msdmanuals.com/professional/critical-care-medicine/shock-and-fluid-resuscitation/shock"
      },
      {
        "title": "Resuscitation Council UK · ABCDE",
        "url": "https://www.resus.org.uk/library/abcde-approach"
      }
    ]
  },
  {
    "id": "airway-anatomy",
    "course": "respiration",
    "title": "Luftvejene og lungerne",
    "minutes": 3,
    "objective": "Følg luftens vej fra mund eller næse til alveolerne.",
    "sections": [
      [
        "Luftens passage",
        "Luft passerer svælget og larynx til trachea. Trachea deler sig i hovedbronkierne, som forgrener sig til mindre bronkier og bronkioler. De respiratoriske dele ender blandt andet i alveolerne."
      ],
      [
        "Alveoler og pleura",
        "Alveolerne ligger tæt på et net af kapillærer. Det giver gode betingelser for udveksling af ilt og kuldioxid. Pleura omfatter et blad på lungen og et på brystvæggen; pleurahulen er normalt et smalt, væskefugtigt rum."
      ]
    ],
    "hotspot": {
      "kind": "hotspot",
      "id": "identify-trachea",
      "diagram": "airway",
      "correct": "trachea",
      "prompt": "Find trachea på den skematiske tegning.",
      "explanation": "Trachea er den centrale luftvej, inden den deler sig i hovedbronkierne."
    },
    "clinical": "Stridor kan pege på forsnævring i de øvre luftveje. Hvæsende eksspiration kan blandt andet skyldes forsnævring i de nedre luftveje.",
    "recall": {
      "prompt": "Beskriv luftens vej fra mund til alveoler.",
      "points": [
        "Mund, svælg og larynx.",
        "Trachea, hovedbronkier og mindre luftveje.",
        "Alveolerne er centrale for gasudvekslingen."
      ]
    },
    "questionIds": [
      "ana-03",
      "ana-17",
      "aku-07",
      "pra-28"
    ],
    "sources": [
      {
        "title": "OpenStax · Respirationsorganer (22.1)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system"
      },
      {
        "title": "OpenStax · Gasudveksling (22.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange"
      },
      {
        "title": "Resuscitation Council UK · ABCDE",
        "url": "https://www.resus.org.uk/library/abcde-approach"
      }
    ]
  },
  {
    "id": "breathing-mechanics",
    "course": "respiration",
    "title": "Hvordan trækker vi vejret?",
    "minutes": 3,
    "objective": "Forklar inspiration, eksspiration og luftvejsmodstand.",
    "sections": [
      [
        "Inspiration",
        "Diafragma kontraherer og bevæger sig nedad. Thoraxvolumen øges, og alveoletrykket falder kortvarigt under atmosfæretrykket. Luft strømmer ind."
      ],
      [
        "Eksspiration",
        "I hvile sker udånding hovedsageligt passivt, når inspirationsmusklerne afslappes, og lungernes elastiske væv trækker sig sammen. Ved større respirationsarbejde kan andre muskler også bidrage."
      ],
      [
        "Modstand",
        "Forsnævrede luftveje gør luftens passage vanskeligere. Patienten kan bruge flere kræfter på at ventilere og få forlænget eksspiration."
      ]
    ],
    "clinical": "Respirationsarbejdet fortæller noget andet end respirationsfrekvensen alene. Se blandt andet på dybde, rytme og brug af accessoriske muskler.",
    "recall": {
      "prompt": "Forklar med tryk og volumen, hvorfor luft bevæger sig ind under inspiration.",
      "points": [
        "Diafragma kontraherer, thorax udvides.",
        "Alveoletrykket falder relativt til atmosfæren.",
        "Trykforskellen driver luft ind."
      ]
    },
    "questionIds": [
      "fys-07",
      "fys-31",
      "ana-04",
      "pat-24",
      "aku-09"
    ],
    "sources": [
      {
        "title": "OpenStax · Respirationsmekanik (22.3)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing"
      },
      {
        "title": "Resuscitation Council UK · ABCDE",
        "url": "https://www.resus.org.uk/library/abcde-approach"
      }
    ]
  },
  {
    "id": "ventilation",
    "course": "respiration",
    "title": "Tidalvolumen og ventilation",
    "minutes": 4,
    "objective": "Beregn minutventilation og forstå, hvorfor dødt rum har betydning.",
    "sections": [
      [
        "Minutventilation",
        "Tidalvolumen er luftmængden ved et åndedrag. Minutventilation er tidalvolumen ganget med respirationsfrekvensen. En frekvens på 12/min med 500 ml pr. åndedrag giver 6 l/min."
      ],
      [
        "Alveolær ventilation",
        "En del af hvert åndedrag fylder de ledende luftveje uden direkte at deltage i gasudvekslingen. I den forenklede model er det anatomiske døde rum 150 ml. Træk dette volumen fra tidalvolumen, før du ganger med frekvensen. Ved samme minutventilation kan hurtigere, mere overfladisk respiration give mindre alveolær ventilation."
      ]
    ],
    "model": "ventilation",
    "clinical": "Tæl respirationen, men se også efter dybde og effekt. Frekvensen alene beskriver ikke ventilationen.",
    "recall": {
      "prompt": "Sammenlign 12 × 500 ml og 24 × 250 ml. Hvilken giver størst alveolær ventilation i modellen?",
      "points": [
        "Begge giver 6 l/min i minutventilation.",
        "12 × (500 − 150) ml = 4,2 l/min alveolær ventilation.",
        "24 × (250 − 150) ml = 2,4 l/min i modellen."
      ]
    },
    "questionIds": [
      "fys-32",
      "fys-33",
      "pra-05",
      "vga-25"
    ],
    "sources": [
      {
        "title": "OpenStax · Respirationsmekanik (22.3)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing"
      },
      {
        "title": "OpenStax · Gasudveksling (22.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange"
      }
    ]
  },
  {
    "id": "gas-exchange",
    "course": "respiration",
    "title": "Gasudveksling og perfusion",
    "minutes": 3,
    "objective": "Skeln mellem ventilation, diffusion og perfusion.",
    "sections": [
      [
        "Tre led i iltforsyningen",
        "Ventilation bringer frisk luft til alveolerne. Diffusion flytter gasser over alveole-kapillærmembranen, og perfusion fører blod gennem kapillærerne. Ilt bevæger sig normalt fra alveoler til blod; kuldioxid bevæger sig den anden vej."
      ],
      [
        "Når de ikke passer sammen",
        "Et område med nedsat lufttilførsel, men fortsat blodflow, kan ilte blodet utilstrækkeligt. Et område, der ventileres uden tilsvarende blodflow, bidrager mindre til gasudvekslingen."
      ]
    ],
    "flow": [
      "Ventilation · luft til alveoler",
      "Diffusion · gasser gennem membranen",
      "Perfusion · blod transporterer gasser"
    ],
    "clinical": "En fri luftvej er ikke ensbetydende med normal gasudveksling. Det er grunden til at vurdere både luftvej, respiration og kredsløb.",
    "recall": {
      "prompt": "Forklar forskellen på ventilation og perfusion.",
      "points": [
        "Ventilation er luftbevægelse ind og ud af lungerne.",
        "Perfusion er blodgennemstrømning.",
        "Effektiv gasudveksling kræver begge samt diffusion over membranen."
      ]
    },
    "questionIds": [
      "ana-03",
      "pat-21",
      "pra-29"
    ],
    "sources": [
      {
        "title": "OpenStax · Gasudveksling (22.4)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-4-gas-exchange"
      }
    ]
  },
  {
    "id": "oxygenation",
    "course": "respiration",
    "title": "SpO₂, CO₂ og ilttransport",
    "minutes": 4,
    "objective": "Forstå, hvad saturation siger – og hvad den ikke siger.",
    "sections": [
      [
        "To forskellige målinger",
        "SpO₂ estimerer arteriel hæmoglobinmætning med ilt. Det er ikke en direkte måling af pCO₂ eller samlet ilttransport. Kuldioxid transporteres i flere former, især som bikarbonat, og udskilles via lungerne."
      ],
      [
        "Når målingen ser normal ud",
        "En patient kan have normal saturation trods utilstrækkelig ventilation, især ved ekstra ilt. Et pulsoximeter kan desuden måle usikkert ved dårlig perifer perfusion. Vævenes iltforsyning afhænger både af blodets iltindhold og cirkulationen."
      ]
    ],
    "clinical": "Ved respirationsproblemer vurderes patientens klinik, respirationsarbejde og relevante målinger samlet; en enkelt SpO₂-værdi er ikke tilstrækkelig.",
    "recall": {
      "prompt": "Hvorfor kan en patient have normal SpO₂ og samtidig ophobe CO₂?",
      "points": [
        "SpO₂ estimerer hæmoglobinets iltmætning, ikke CO₂.",
        "Utilstrækkelig alveolær ventilation reducerer CO₂-udskillelsen.",
        "Tilført ilt kan bevare saturation, selv om ventilationen er utilstrækkelig."
      ]
    },
    "questionIds": [
      "pra-01",
      "pra-02",
      "vga-06",
      "vga-25",
      "vga-24"
    ],
    "sources": [
      {
        "title": "OpenStax · Gastransport (22.5)",
        "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/22-5-transport-of-gases"
      },
      {
        "title": "Resuscitation Council UK · ABCDE",
        "url": "https://www.resus.org.uk/library/abcde-approach"
      }
    ]
  }
];
export function lessonById(id:string|null|undefined){return lessons.find(l=>l.id===id);}
export function courseLessons(id:CourseId){return lessons.filter(l=>l.course===id);}
