import type { Mechanism } from "./mechanismModels";
import type { LearningTopic, Source } from "./types";
import type { Scene } from "./visuals/types";

function source(id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source {
  return { id: "pharm-vascular-" + id, title, url, scope, checked: "2026-12-21" };
}

const S = {
  asa: { ...source("asa", "DLI Medicin · Acetylsalicylsyre, Hjertemagnyl og kontraindikationer", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5022"), checked: "2026-12-28" },
  stent: source("stent", "Patienthåndbogen · Stent i en kranspulsåre", "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/sygdomme/koronarsygdom/stentbehandling-koronararterier-pci/"),
  dual: source("dual", "Lægehåndbogen · Blodpladehæmmere efter stentbehandling", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/koronarsygdom/sekundaer-profylakse-ved-iskaemisk-hjertesygdom/"),
  platelets: source("platelets", "Antithrombotic Therapy for Acute Coronary Syndrome · Figur 3 og trombocythæmning", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12120144/"),
  receptors: source("receptors", "Antiplatelet therapy in cardiovascular disease · ASA og P2Y12-hæmmere", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9303765/"),
  fibrin: source("fibrin", "Disorders of fibrinogen and fibrinolysis · Blodplader, trombin og fibrin", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10125022/", "physiology"),
  ak: source("ak", "Lægehåndbogen · Antikoagulationsbehandling", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/tromboembolisk-sygdom/antikoagulationsbehandling/"),
  bleed: source("bleed", "Lægehåndbogen · Hæmatemese og melæna", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/mave-tarm/symptomer-og-tegn/haematemese-og-melaena/"),
  history: source("history", "European Heart Journal · Medicinanamnese ved blødning under DOAK", "https://academic.oup.com/eurheartj/article/44/20/1795/7093042"),
  abc: source("abc", "Resuscitation Council UK · ABCDE, løbende vurdering og kommunikation", "https://www.resus.org.uk/library/abcde-approach"),
  esc: source("esc", "ESC · Akut koronart syndrom, afsnit 4.2 og 6.5", "https://academic.oup.com/ehjacc/article/13/1/55/7280662"),
  regional: source("regional", "Region Hovedstaden · Akut koronart syndrom, tabel 1.3", "https://vip.regionh.dk/VIP/Redaktoer/RH.nsf/vLookupUpload/ATTACH-RHAP-CP8DUR/%24FILE/1.%20Akut%20koronart%20syndrom.pdf#page=5"),
  sildenafil: source("sildenafil", "DLI Medicin · Sildenafil ved pulmonal arteriel hypertension", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=6178"),
  tadalafil: source("tadalafil", "DLI Medicin · Tadalafil, indikationer og interaktioner", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5919"),
  angina: source("angina", "Lægehåndbogen · Akutte kardiale brystsmerter og nitrospray", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/akut-og-foerstehjaelp/tilstande-og-sygdomme/foerstehjaelp/akutte-medicinske-tilstande/kardiale-brystsmerter-akutte/"),
  prevention: source("prevention", "DLI Medicin · Isosorbidmononitrat", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/dli-medicin/?id=5387"),
  nitro: source("nitro", "CV Pharmacology · Nitrater, cGMP og hjertets iltbehov", "https://cvpharmacology.com/vasodilator/nitro", "physiology"),
  label: source("label", "DailyMed · Nitroglycerin, virkning, bivirkninger og interaktioner", "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=5265648f-3062-48a2-a4e3-fea1207807a8&type=display"),
  preload: source("preload", "CV Physiology · Fyldning af ventriklerne", "https://cvphysiology.com/cardiac-function/cf007", "physiology"),
  valve: source("valve", "Patienthåndbogen · Aortastenose", "https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/sygdomme/klapsygdom/aortastenose/"),
  aks: source("aks", "Lægehåndbogen · Akut koronart syndrom", "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/koronarsygdom/akut-koronart-syndrom/"),
};

const platelets: LearningTopic = {
  id: "pharm-platelet-therapy", title: "Trombocythæmmere, DOAK og blødning",
  objective: "Forklar, hvorfor man kombinerer to trombocythæmmere efter en stent. Skeln dem fra DOAK, og genkend tegn på blødning.",
  minutes: 8, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-antithrombotics"],
  steps: [
    {
      id: "pharm-platelet-stent", title: "To midler efter en stent",
      body: ["En stent holder Jens’ kranspulsåre åben. Nu tager han clopidogrel og Hjertemagnyl, som indeholder acetylsalicylsyre, også kaldet ASA. Begge hæmmer blodpladerne. Det kan forebygge en blodprop i stenten, men øger risikoen for blødning.",
        "ASA kan også indgå tidligt ved mistanke om akut koronart syndrom. Frisk blødning fra mave eller tarm og tidligere astmaanfald udløst af ASA er kontraindikationer. Følg lokal instruks."],
      terms: [
        { term: "Stent", definition: "Et lille metalgitter, der holder et blodkar åbent." },
        { term: "Trombocyt", definition: "En blodplade. Blodplader kan hæfte sig til et skadet kar og danne en prop." },
        { term: "Dobbelt trombocythæmning", definition: "To lægemidler, der hæmmer blodpladerne på hver sin måde. Forkortes også DAPT." },
      ],
      sourceIds: [S.stent.id, S.dual.id, S.platelets.id, S.fibrin.id, S.asa.id, S.angina.id],
    },
    {
      id: "pharm-platelet-signals", title: "To signaler til blodpladen",
      body: ["Når blodplader klumper sammen, kaldes det aggregation. ASA hæmmer et enzym i blodpladen, så den danner mindre tromboxan. Det svækker et af signalerne til at klumpe sammen.",
        "Et andet signal kommer fra ADP. Leveren omdanner clopidogrel til et stof, der blokerer blodpladens P2Y12-receptor. Ticagrelor blokerer receptoren direkte. Begge dæmper svaret på ADP."],
      diagram: { kind: "comparison", title: "Trombocytaggregationshæmmere", items: [
        { label: "ASA", detail: "Blodpladen danner mindre tromboxan" },
        { label: "Clopidogrel og ticagrelor", detail: "Blodpladen reagerer mindre på ADP" },
      ] },
      terms: [{ term: "Trombocytaggregationshæmmer", definition: "Medicin, som gør det sværere for blodpladerne at klumpe sammen. Kaldes også en trombocythæmmer." }],
      sourceIds: [S.dual.id, S.platelets.id, S.receptors.id],
    },
    {
      id: "pharm-platelet-fibrin", title: "Hvad hæmmer DOAK?",
      body: ["Direkte orale antikoagulantia kaldes også DOAK. De kan forebygge blodpropper hos patienter med atrieflimren.",
        "Apixaban og rivaroxaban hæmmer faktor Xa. Dabigatran hæmmer trombin direkte. Begge veje fører til mindre dannelse af fibrin."],
      diagram: { kind: "comparison", mechanism: "platelet-fibrin", title: "To dele af en blodprop", items: [
        { label: "Blodplader", detail: "ASA og clopidogrel hæmmer blodpladernes sammenklumpning" },
        { label: "Fibrinnet", detail: "DOAK mindsker dannelsen af fibrin, der stabiliserer proppen" },
      ] },
      terms: [{ term: "Fibrin", definition: "Protein, der danner et net og stabiliserer proppen. Trombin omdanner fibrinogen til fibrin." }],
      sourceIds: [S.ak.id, S.platelets.id, S.fibrin.id],
    },
    {
      id: "pharm-platelet-check", title: "Hvorfor begge præparater?", body: [],
      check: {
        id: "theory-pharm-platelet-pair", kind: "choice", prompt: "Jens tager Hjertemagnyl og clopidogrel efter sin stentbehandling. Hvorfor begge dele?",
        options: [{ id: "mixed", text: "Det ene hæmmer faktor Xa, det andet blodpladerne" }, { id: "dual", text: "De hæmmer to signalveje i blodpladerne" }, { id: "fibrin", text: "De nedbryder fibrin via to forskellige enzymer" }],
        correct: "dual", explanation: "Hjertemagnyl indeholder ASA, der mindsker dannelsen af tromboxan. Clopidogrel dæmper blodpladernes svar på ADP. Begge kan øge risikoen for blødning.",
        concept: "Dobbelt trombocythæmning", revisitStepId: "pharm-platelet-signals", sourceIds: [S.dual.id, S.platelets.id, S.asa.id],
      },
      sourceIds: [S.dual.id, S.platelets.id, S.asa.id],
    },
    {
      id: "pharm-platelet-bleed", title: "Jens bliver bleg og klam",
      body: ["Jens fortæller, at hans afføring er sort og tjæreagtig. Nu kaster han blod op. Det giver mistanke om blødning fra den øvre del af mave-tarm-kanalen.",
        "Han bliver bleg og klam, og pulsen stiger. Revurdér straks ABCDE, og tilkald hjælp efter lokal instruks. Hold især øje med luftvejen, kredsløbet og kontakten med Jens."],
      illustration: { id: "gi-digestive", focus: ["oesophagus", "stomach"], caption: "Spiserøret og mavesækken er to mulige blødningssteder. Kilden er stadig ukendt." },
      terms: [{ term: "Melæna", definition: "Sort, tjæreagtig afføring på grund af fordøjet blod." }, { term: "Hæmatemese", definition: "Blodigt opkast." }],
      sourceIds: [S.bleed.id, S.abc.id],
    },
    {
      id: "pharm-platelet-report", title: "Hvad skal med i meldingen?",
      body: ["Meld straks om blodigt opkast, sort afføring, bleg og klam hud og stigende puls. Oplys også det målte blodtryk og Jens’ bevidsthedsniveau.",
        "Bed din makker afklare, hvornår Jens fik sin stent. Spørg til al blodfortyndende medicin, også DOAK. Meld navn, dosis og sidste indtag for hvert præparat. Sig, hvad der stadig er usikkert."],
      sourceIds: [S.bleed.id, S.abc.id, S.history.id, S.esc.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-platelet-class", kind: "classify", prompt: "Hvilken gruppe tilhører hvert stof?",
      items: [{ id: "tic", text: "Ticagrelor" }, { id: "riv", text: "Rivaroxaban" }, { id: "dab", text: "Dabigatran" }, { id: "clo", text: "Clopidogrel" }],
      categories: [{ id: "platelet", text: "Trombocythæmmer" }, { id: "doac", text: "DOAK" }],
      correct: { tic: "platelet", riv: "doac", dab: "doac", clo: "platelet" },
      explanation: "Ticagrelor og clopidogrel hæmmer blodpladernes svar på ADP. Rivaroxaban og dabigatran hæmmer koagulationen.",
      concept: "To lægemiddelgrupper", revisitStepId: "pharm-platelet-fibrin", sourceIds: [S.platelets.id, S.ak.id],
    },
    {
      id: "theory-pharm-platelet-match", kind: "match", prompt: "Forbind lægemidlet med dets virkning.",
      left: [{ id: "dab", text: "Dabigatran" }, { id: "asa", text: "ASA" }, { id: "tic", text: "Ticagrelor" }],
      right: [{ id: "adp", text: "Dæmper svar på ADP" }, { id: "thrombin", text: "Hæmmer trombin direkte" }, { id: "tx", text: "Mindsker tromboxan" }],
      correct: { dab: "thrombin", asa: "tx", tic: "adp" },
      explanation: "Trombin er med til at danne fibrin. Tromboxan og ADP er signalstoffer, der aktiverer blodplader.",
      concept: "Trombin og tromboxan", revisitStepId: "pharm-platelet-signals", sourceIds: [S.ak.id, S.fibrin.id, S.platelets.id],
    },
    {
      id: "theory-pharm-platelet-alarm", kind: "multi", prompt: "Jens har kastet blod op. Hvilke to ændringer tyder på tiltagende kredsløbspåvirkning?",
      options: [{ id: "bp", text: "Blodtrykket falder" }, { id: "warm", text: "Huden bliver varm og tør" }, { id: "alert", text: "Jens svarer mere klart" }, { id: "pulse", text: "Pulsen stiger" }],
      correct: ["bp", "pulse"], explanation: "Stigende puls og faldende blodtryk kan være tegn på alvorligt blodtab. Følg også hud og bevidsthed, og reagér straks på forværring.",
      concept: "Kredsløbet ved blødning", revisitStepId: "pharm-platelet-bleed", sourceIds: [S.bleed.id, S.abc.id],
    },
    {
      id: "theory-pharm-platelet-oral", kind: "oral", prompt: "En patient med sort, tjæreagtig afføring bliver sløv. Der står apixaban og clopidogrel på listen. Giv en kort melding.",
      points: ["Mistanke om blødning med ny bevidsthedspåvirkning kræver akut hjælp.", "Apixaban hæmmer koagulationen, og clopidogrel hæmmer blodpladerne.", "Sig, om sidste indtag af hvert præparat er kendt."],
      explanation: "Start med forværringen. Giv begge navne videre, også når tidspunktet for sidste indtag er ukendt.",
      concept: "Melding ved mulig blødning", revisitStepId: "pharm-platelet-report", sourceIds: [S.bleed.id, S.abc.id, S.history.id, S.ak.id, S.platelets.id],
    },
  ],
  sources: [S.asa, S.angina, S.stent, S.dual, S.platelets, S.receptors, S.fibrin, S.ak, S.bleed, S.history, S.abc, S.esc],
  review: { status: "independent-review-required", notes: ["Gennemgå ASA ved mistanke om AKS, kontraindikationer, dobbelt trombocythæmning, DOAK og gastrointestinal blødning. Ingen beslutning om pause, modgift eller dosis."] },
};

const nitrates: LearningTopic = {
  id: "pharm-nitrates", title: "Nitrater ved brystsmerter",
  objective: "Forklar, hvordan nitroglycerin kan lindre smerter og sænke blodtrykket. Genkend en farlig interaktion, og vurder patienten igen.",
  minutes: 7, level: "Elev", legacyLessonIds: ["clinical-drug-receptors", "clinical-drug-safety"], prerequisites: ["pharm-drug-groups"],
  steps: [
    {
      id: "pharm-nitrate-angina", title: "Hvad tog patienten mod smerterne?",
      body: ["Ved angina pectoris får hjertemusklen for lidt ilt i forhold til sit behov. Nitroglycerin som spray under tungen kan hurtigt lindre trykken i brystet. Stoffet hedder også glyceryltrinitrat.",
        "På medicinlisten kan der også stå isosorbidmononitrat. Det er et nitrat til at forebygge anfald. Spørg, hvilket middel patienten har brugt, og hvornår."],
      terms: [{ term: "Sublingualt", definition: "Under tungen, hvor lægemidlet kan optages gennem slimhinden." }],
      sourceIds: [S.angina.id, S.nitro.id, S.prevention.id, S.label.id],
    },
    {
      id: "pharm-nitrate-return", title: "Fra vener til hjertemuskel",
      body: ["Nitroglycerin får den glatte muskulatur i karvæggen til at slappe af. Især venerne udvider sig og kan rumme mere blod.",
        "Mindre blod vender tilbage. Når venstre hjertekammer fyldes mindre, kan musklens iltbehov falde. Det kan lindre angina."],
      diagram: { kind: "sequence", mechanism: "nitrate-preload", title: "Når venerne udvider sig", items: [
        { label: "Mindre venøst tilbageløb", detail: "Mere blod bliver i venerne" },
        { label: "Lavere fyldningstryk", detail: "Vægspændingen i venstre ventrikel falder" },
        { label: "Lavere iltbehov", detail: "Det kan lindre angina" },
      ] },
      terms: [{ term: "Preload", definition: "Hvor meget hjertemusklen strækkes ved slutningen af fyldningsfasen." }],
      sourceIds: [S.label.id, S.nitro.id, S.preload.id],
    },
    {
      id: "pharm-nitrate-signal", title: "Hvorfor spørge til sildenafil?",
      body: ["Nitroglycerin virker via nitrogenmonoxid, også kaldet NO. Signalet øger mængden af cyklisk GMP i muskelcellerne, så karrene udvider sig.",
        "Sildenafil og tadalafil hæmmer enzymet PDE-5, som nedbryder cyklisk GMP. Sammen med nitrater kan de derfor give et farligt blodtryksfald. Kombinationen er kontraindiceret. Nitrater må heller ikke kombineres med riociguat."],
      diagram: { kind: "comparison", title: "To veje til mere cyklisk GMP", items: [
        { label: "Nitroglycerin", detail: "Cellerne danner mere cGMP" },
        { label: "PDE-5-hæmmer", detail: "Cellerne nedbryder mindre cGMP" },
      ] },
      terms: [{ term: "cGMP", definition: "Cyklisk GMP er et signalstof inde i cellen. I karvæggen fremmer det afslapning af glat muskulatur." },
        { term: "Riociguat", definition: "Medicin mod visse former for forhøjet blodtryk i lungerne. Riociguat øger dannelsen af cGMP og kan forstærke nitraternes blodtrykssænkende virkning." }],
      sourceIds: [S.nitro.id, S.label.id, S.esc.id, S.prevention.id],
    },
    {
      id: "pharm-nitrate-check", title: "En vigtig oplysning", body: [],
      check: {
        id: "theory-pharm-nitrate-tadalafil", kind: "choice", prompt: "En patient med brystsmerter tog tadalafil mod forstørret prostata i morges. Blodtrykket er normalt. Hvad betyder det for nitroglycerin?",
        options: [{ id: "normal", text: "Et normalt tryk udelukker interaktionen" }, { id: "avoid", text: "Undlad nitroglycerin, og meld indtaget" }, { id: "spray", text: "Spray omgår interaktionen" }],
        correct: "avoid", explanation: "Uanset hvorfor patienten tager tadalafil, kan det forstærke blodtryksfaldet, også ved nitrospray. Afklar præparat og tidspunkt. Følg lokal instruks ved tvivl.",
        concept: "Nyligt indtag af tadalafil", revisitStepId: "pharm-nitrate-signal", sourceIds: [S.label.id, S.esc.id, S.tadalafil.id],
      },
      sourceIds: [S.label.id, S.esc.id, S.tadalafil.id],
    },
    {
      id: "pharm-nitrate-safety", title: "Hvornår er nitrat risikabelt?",
      body: ["Spørg diskret, hvad patienten har taget og hvornår. Sildenafil og tadalafil bruges mod rejsningsproblemer og ved pulmonal arteriel hypertension. Tadalafil bruges også ved godartet forstørrelse af prostata.",
        "Undlad nitrat ved nylig brug af PDE-5-hæmmere, lavt blodtryk, meget langsom eller meget hurtig puls, mistanke om infarkt i højre ventrikel eller kendt svær aortastenose. Følg lokal instruks."],
      illustration: { id: "heart-internal", focus: ["rv", "aortic"], caption: "Find højre ventrikel og aortaklappen. Figuren viser den normale anatomi." },
      terms: [{ term: "Aortastenose", definition: "En forsnævring ved aortaklappen, der hindrer udløbet fra venstre ventrikel." }],
      sourceIds: [S.esc.id, S.regional.id, S.sildenafil.id, S.tadalafil.id, S.label.id, S.nitro.id, S.valve.id],
    },
    {
      id: "pharm-nitrate-trend", title: "Mindre ondt, men mere svimmel",
      body: ["Lise fik trykken i brystet i hvile. Efter sin egen nitrospray har hun mindre ondt, men bliver svimmel. Mål blodtrykket igen, og revurdér ABCDE. Trykket kan være faldet.",
        "Lindring afgør ikke, om Lise har akut koronart syndrom. Fortsæt den akutte vurdering med 12-aflednings-EKG og overvågning. Meld ændringer i smerter og kredsløb."],
      illustration: { id: "transport-monitor", focus: ["cuff", "electrodes"], caption: "Blodtryksmanchet og fem elektroder til overvågning. Skærmen viser demotal. Et 12-aflednings-EKG er ikke vist." },
      sourceIds: [S.label.id, S.esc.id, S.aks.id, S.abc.id],
    },
  ],
  assessment: [
    {
      id: "theory-pharm-nitrate-order", kind: "order", prompt: "Sæt virkningerne i rækkefølge fra venen til hjertemusklens iltbehov.",
      options: [{ id: "return", text: "Mindre blod vender tilbage" }, { id: "oxygen", text: "Hjertets iltbehov falder" }, { id: "veins", text: "Venerne udvider sig" }, { id: "stress", text: "Vægspændingen falder" }],
      correct: ["veins", "return", "stress", "oxygen"], explanation: "Når venerne rummer mere blod, falder fyldningen af hjertet. Lavere vægspænding kan mindske iltbehovet.",
      concept: "Fra vene til iltbehov", revisitStepId: "pharm-nitrate-return", sourceIds: [S.nitro.id, S.label.id],
    },
    {
      id: "theory-pharm-nitrate-flags", kind: "multi", prompt: "Hvilke to fund taler hver for sig imod nitrat ved mistanke om akut koronart syndrom?",
      options: [{ id: "asa", text: "Daglig ASA" }, { id: "valve", text: "Kendt svær aortastenose" }, { id: "low", text: "Lavt blodtryk" }, { id: "old", text: "Tidligere angina" }],
      correct: ["valve", "low"], explanation: "Svær aortastenose og hypotension er begge grunde til at undlade nitrat. Der er også andre kontraindikationer.",
      concept: "Risikofund før nitrat", revisitStepId: "pharm-nitrate-safety", sourceIds: [S.esc.id, S.label.id],
    },
    {
      id: "theory-pharm-nitrate-relief", kind: "choice", prompt: "Brystsmerterne er væk efter nitrospray. Hvad kan du slutte ud fra lindringen alene?",
      options: [{ id: "angina", text: "Smerterne skyldtes stabil angina" }, { id: "excluded", text: "Et akut infarkt er udelukket" }, { id: "unclear", text: "Årsagen er stadig uafklaret" }],
      correct: "unclear", explanation: "Smerteresponsen kan hverken bekræfte eller udelukke akut koronart syndrom. Symptomer, EKG og udviklingen er fortsat vigtige.",
      concept: "Lindring og diagnose", revisitStepId: "pharm-nitrate-trend", sourceIds: [S.esc.id, S.aks.id],
    },
    {
      id: "theory-pharm-nitrate-oral", kind: "oral", prompt: "En patient bliver svimmel efter nitrospray og fortæller nu om sildenafil samme morgen. Forklar risikoen og din revurdering.",
      points: ["Nitroglycerin øger dannelsen af cyklisk GMP, og sildenafil hæmmer nedbrydningen.", "Kombinationen kan give et alvorligt blodtryksfald. Undlad yderligere nitrat.", "Revurdér straks ABCDE og blodtryk. Meld indtag, tidspunkter og ændringer."],
      explanation: "Sammenhold den mulige interaktion med patientens aktuelle tilstand. Fortsæt samtidig den akutte vurdering af brystsmerterne.",
      concept: "Interaktion og forværring", revisitStepId: "pharm-nitrate-signal", sourceIds: [S.label.id, S.nitro.id, S.esc.id, S.abc.id],
    },
  ],
  sources: [S.angina, S.prevention, S.nitro, S.label, S.esc, S.regional, S.sildenafil, S.tadalafil, S.aks, S.abc, S.preload, S.valve],
  review: { status: "independent-review-required", notes: ["Kontrollér kontraindikationer, interaktioner, symptombedring og revurdering. Undervisning uden dosering, faste tidsgrænser eller selvstændig ordination."] },
};

export const vascularTopics: LearningTopic[] = [platelets, nitrates];

export const vascularModels = {
  "platelet-fibrin": {
    title: "Blodplader og fibrin",
    task: "Skift mellem proppen og nettet.",
    note: "Tegningen og mikroskopibilledet viser strukturerne. Virkningen kan ikke aflæses direkte.",
    frames: [
      {
        label: "Blodplade", takeaway: "Clopidogrel dæmper blodpladernes svar på ADP.",
        description: "Hvide blodplader i et lilla fibrinnet med en blodplade markeret nederst til venstre.",
        visual: { kind: "art", id: "pharm-platelet-aggregation", caption: "Flere blodplader samles til en prop.", focus: { x: 20, y: 85, radius: 8, label: "Blodplade" } },
      },
      {
        label: "Fibrin", takeaway: "Dabigatran hæmmer trombin, så der dannes mindre fibrin.",
        description: "Elektronmikroskopi af fine fibrintråde mellem røde blodlegemer på et kateter.",
        visual: { kind: "art", id: "pharm-clot-sem", caption: "Trådene stabiliserer proppen.", focus: { x: 51, y: 64, radius: 8, label: "Fibrin" } },
      },
    ],
  },
  "nitrate-preload": {
    title: "Når venerne udvider sig",
    task: "Følg blodets vej tilbage.",
    note: "Tegningen viser anatomien. Fyldningstryk og iltbehov kan ikke aflæses direkte.",
    frames: [
      {
        label: "Tilbageløb", takeaway: "Mindre blod vender tilbage til højre atrium via hulvenerne.",
        description: "Den øvre hulvene over højre atrium er markeret.",
        visual: { kind: "art", id: "heart-internal", caption: "Blod fra overkroppen.", focus: { x: 21, y: 25, radius: 8, label: "Øvre hulvene" } },
      },
      {
        label: "Fyldning", takeaway: "Der kommer også mindre blod til venstre ventrikel via venstre forkammer.",
        description: "Det venstre hjertekammer nederst til højre i figuren.",
        visual: { kind: "art", id: "heart-internal", caption: "Fyldningstrykket falder.", focus: { x: 73, y: 82, radius: 8, label: "Venstre ventrikel" } },
      },
      {
        label: "Iltbehov", takeaway: "Lavere vægspænding kan mindske musklens behov for ilt.",
        description: "Den tykke muskelvæg i venstre ventrikel er markeret.",
        visual: { kind: "art", id: "heart-internal", caption: "Mindre stræk under fyldning.", focus: { x: 90, y: 81, radius: 5, label: "Muskelvæg" } },
      },
    ],
  },
} as const satisfies Record<string, Mechanism>;

// Figures in questions use neutral captions. Question pins appear only after submission.
export const vascularClinical: Record<string, Scene> = {
  "pharm-platelet-signals": { art: "@pharm-platelet-aggregation", title: "Blodplader i en prop", pins: [["Blodplade", 102, 81], ["Fibrin", 230, 72]] },
  "pharm-nitrate-signal": { art: "@body-139", title: "Signalet påvirker den glatte muskulatur i karvæggen.", pins: [["Karvæg", 251, 57], ["Hulrum", 178, 98]] },
  "pharm-platelet-stent": { art: "@body-1011", title: "En kranspulsåre på hjertets overflade. Selve stenten er ikke vist.", pins: [["Kranspulsåre", 240, 98]] },
  "pharm-platelet-check": { art: "@body-511", title: "Når et blodkar beskadiges", pins: [["Blodplader ved skaden", 145, 110]] },
  "pharm-platelet-report": { art: "@clinical-pharmacy", title: "Brug pakningen til at afklare navnet. Spørg særskilt til sidste indtag.", pins: [["Medicinpakning", 271, 109]] },
  "pharm-nitrate-angina": { art: "@body-1320", title: "Kranspulsårerne forsyner hjertemusklen med ilt.", pins: [["Kranspulsåre", 226, 92], ["Hjertemuskel", 143, 101]] },
  "pharm-nitrate-check": { art: "@clinical-cuff", title: "Blodtrykket før en eventuel behandling", pins: [["Manometer", 225, 48]] },
};

export const vascularAssessment: Record<string, Scene> = {
  "theory-pharm-platelet-class": { art: "@clinical-pharmacy", title: "Hvilket præparat tager patienten?", pins: [["Medicinpakning", 271, 109]] },
  "theory-pharm-platelet-match": { art: "@body-511", title: "En skade på et lille kar", pins: [["Blodplader ved skaden", 145, 110]] },
  "theory-pharm-platelet-alarm": { art: "@clinical-cuff", title: "Gentagne målinger hos Jens", pins: [["Manometer", 225, 48]] },
  "theory-pharm-platelet-oral": { art: "@gi-digestive", title: "Fordøjelseskanalen", focus: ["oesophagus", "stomach"] },
  "theory-pharm-nitrate-order": { art: "@heart-internal", title: "Hjertets kamre og store kar", focus: ["cava", "lv"] },
  "theory-pharm-nitrate-flags": { art: "@clinical-cuff", title: "Vurdering af kredsløbet", pins: [["Manometer", 225, 48]] },
  "theory-pharm-nitrate-relief": { art: "@body-1011", title: "Hjertet og dets kar", pins: [["Kranspulsåre", 240, 98]] },
  "theory-pharm-nitrate-oral": { art: "@clinical-pharmacy", title: "Patientens egne oplysninger om medicin", pins: [["Medicinpakning", 271, 109]] },
};
