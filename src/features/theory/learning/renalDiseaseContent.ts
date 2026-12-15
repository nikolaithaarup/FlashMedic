import type { LearningTopic, Source } from "./types";

const lh = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const renal = lh + "nyrer-og-urinveje/tilstande-og-sygdomme/";
const genital = lh + "mandlige-koensorganer/";
const niddk = "https://www.niddk.nih.gov/health-information/";
const source = (id: string, title: string, url: string): Source => ({ id, title, url, scope: "clinical", checked: "2026-12-15" });
const S = {
  ckd: source("renal-depth-lh-ckd", "Lægehåndbogen · Kronisk nyresygdom og kronisk nyresvigt", renal + "nyresygdomme/kronisk-nyresygdom-og-kronisk-nyresvigt/"),
  markers: source("renal-depth-nkf-ckd", "National Kidney Foundation · Nyreskade, varighed og markører", "https://www.kidney.org/kidney-topics/chronic-kidney-disease-ckd"),
  hd: source("renal-depth-niddk-hd", "NIDDK · Hæmodialyse og blodets vej", niddk + "kidney-disease/kidney-failure/hemodialysis"),
  pd: source("renal-depth-niddk-pd", "NIDDK · Peritonealdialyse", niddk + "kidney-disease/kidney-failure/peritoneal-dialysis"),
  missed: source("renal-depth-nkf-missed", "National Kidney Foundation · Følger af manglende dialyse", "https://www.kidney.org/kidney-topics/missing-dialysis-treatment-dangerous-your-health"),
  peritonitis: source("renal-depth-nhs-peritonitis", "NHS · Tegn på bughindebetændelse", "https://www.nhs.uk/conditions/peritonitis/"),
  tract: source("renal-depth-niddk-tract", "NIDDK · Urinens vej", niddk + "urologic-diseases/urinary-tract-how-it-works"),
  stone: source("renal-depth-lh-stone", "Lægehåndbogen · Stensygdom i urinvejene", renal + "urinvejssygdomme/stensygdom-i-urinvejene/"),
  hydro: source("renal-depth-lh-hydro", "Lægehåndbogen · Hydronefrose", renal + "nyresygdomme/hydronefrose/"),
  pyelo: source("renal-depth-lh-pyelo", "Lægehåndbogen · Pyelonefritis", renal + "infektioner/pyelonefritis/"),
  retention: source("renal-depth-lh-retention", "Lægehåndbogen · Urinretention", genital + "symptomer-og-tegn/urinretention/"),
  symptoms: source("renal-depth-niddk-retention", "NIDDK · Årsager til og symptomer på urinretention", niddk + "urologic-diseases/urinary-retention/symptoms-causes"),
  torsion: source("renal-depth-lh-torsion", "Lægehåndbogen · Testistorsion", genital + "tilstande-og-sygdomme/scrotum-og-testikler/testistorsion/"),
  twist: source("renal-depth-ph-torsion", "Patienthåndbogen · Testistorsion og blodforsyning", "https://www.sundhed.dk/borger/patienthaandbogen/maend/sygdomme/pungen/testistorsion/"),
  epididymitis: source("renal-depth-lh-epididymitis", "Lægehåndbogen · Epididymitis", genital + "tilstande-og-sygdomme/scrotum-og-testikler/epididymitis/"),
  abcde: source("renal-depth-rcuk", "Resuscitation Council UK · ABCDE og gentagen vurdering", "https://www.resus.org.uk/library/abcde-approach"),
};

export const renalDiseaseTopics: readonly LearningTopic[] = [
  {
    id: "renal-chronic-dialysis", title: "Kronisk nyresygdom og dialyse",
    objective: "Skeln mellem dialyseformer, og genkend akutte problemer hos en patient i dialyse.",
    minutes: 7, level: "Elev", legacyLessonIds: ["renal-water", "renal-electrolytes"], prerequisites: ["renal-electrolyte-balance"],
    steps: [
      {
        id: "renal-ckd-duration", title: "Hvor længe har det stået på?",
        body: ["Ved kronisk nyresygdom har nyrerne været skadede eller fungeret for dårligt i mindst tre måneder. Tidligt kan patienten føle sig rask.", "Spørg, hvordan patienten plejer at have det. En ny forværring kan kræve akut hjælp, selv om nyresygdommen er gammel."],
        illustration: { id: "renal-nephron", focus: ["glomerulus"], caption: "I glomerulus filtreres væske fra blodet. Figuren viser normal anatomi." },
        sourceIds: [S.markers.id, S.ckd.id, S.abcde.id],
      },
      {
        id: "renal-ckd-markers", title: "To forskellige oplysninger",
        body: ["Nyrerne kan lække protein, før filtrationen falder tydeligt. Tidligere prøver hjælper med at skelne langvarig sygdom fra en ny ændring."],
        diagram: { kind: "comparison", title: "Hvad viser prøven?", items: [
          { label: "eGFR", detail: "Et skøn over, hvor meget plasma nyrerne filtrerer pr. minut." },
          { label: "Albumin i urin", detail: "Vedvarende forhøjet udskillelse af dette protein kan tyde på nyreskade." },
        ] },
        sourceIds: [S.markers.id, S.ckd.id],
      },
      {
        id: "renal-ckd-check", title: "Kan én prøve afgøre det?", body: [], sourceIds: [S.markers.id],
        check: {
          id: "theory-renal-ckd-time", kind: "choice", prompt: "En akut syg patient har lav eGFR for første gang. Hvad mangler du især for at vurdere, om problemet er kronisk?",
          options: [{ id: "symptom", text: "Om patienten er træt i dag" }, { id: "duration", text: "Tidligere målinger og oplysninger om varighed" }, { id: "urine", text: "Farven på seneste urin" }],
          correct: "duration", explanation: "En enkelt måling siger ikke, hvor længe nyrefunktionen har været nedsat. En akut ændring kan også opstå oven i kronisk sygdom.",
          concept: "Varighed af nyresygdom", revisitStepId: "renal-ckd-duration", sourceIds: [S.markers.id, S.ckd.id],
        },
      },
      {
        id: "renal-ckd-method", title: "Hvor sker udvekslingen?",
        body: ["Ved svært nyresvigt kan dialyse fjerne affaldsstoffer og overskydende vand. Spørg patienten, hvilken type dialyse der er tale om."],
        diagram: { kind: "comparison", title: "To veje til samme opgave", items: [
          { label: "Hæmodialyse", detail: "Blod passerer et filter uden for kroppen og kommer tilbage." },
          { label: "Peritonealdialyse", detail: "Stoffer passerer gennem bughinden til dialysevæske i bughulen." },
        ] },
        sourceIds: [S.hd.id, S.pd.id],
      },
      {
        id: "renal-ckd-missed", title: "Åndenød efter udeblevet dialyse",
        body: ["Hvis en hæmodialyse ikke blev gennemført kan overskydende væske i lungerne give åndenød. Samtidig kan kalium i blodet stige og forstyrre hjerterytmen.", "Vurdér straks ABCDE. Spørg, hvornår patienten sidst gennemførte dialyse, og om vejrtrækningen har ændret sig."],
        illustration: { id: "resp-alveoli", focus: ["alveoli", "capillary-bed"], caption: "Her sker gasudvekslingen. Figuren viser ikke lungeødem." },
        sourceIds: [S.missed.id, S.abcde.id],
      },
      {
        id: "renal-ckd-peritoneum", title: "Når væsken bliver grumset",
        body: ["Ved peritonealdialyse tømmes dialysevæsken ud gennem et kateter. Nye mavesmerter og grumset væske i posen kan være tegn på bughindebetændelse, peritonitis.", "Den mistanke kræver akut vurdering. Fortæl, hvordan væsken ser ud sammenlignet med vanligt."],
        illustration: { id: "gi-peritoneum", focus: ["parietal", "cavity"], caption: "Find hulrummet, hvor dialysevæsken ligger. Kateteret er ikke vist." },
        sourceIds: [S.pd.id, S.peritonitis.id],
      },
    ],
    assessment: [
      {
        id: "theory-renal-ckd-pair", kind: "match", prompt: "Hvad beskriver oplysningen?",
        left: [{ id: "egfr", text: "eGFR" }, { id: "albumin", text: "Forhøjet albuminudskillelse i urin" }],
        right: [{ id: "protein", text: "Øget tab af protein" }, { id: "filter", text: "Anslået filtration" }],
        correct: { egfr: "filter", albumin: "protein" }, explanation: "Albumin er et protein. Tab af albumin i urinen og nedsat filtration kan optræde uafhængigt af hinanden.",
        concept: "Markører for nyresygdom", revisitStepId: "renal-ckd-markers", sourceIds: [S.markers.id, S.ckd.id],
      },
      {
        id: "theory-renal-ckd-risks", kind: "multi", prompt: "Hvilke to problemer kan opstå, når en patient må springe sin hæmodialyse over?",
        options: [{ id: "fluid", text: "Væskeophobning med åndenød" }, { id: "low", text: "Fald i kalium, fordi nyrerne overtager filtreringen" }, { id: "high", text: "Forhøjet kalium med rytmeforstyrrelse" }, { id: "urine", text: "Væsketab, fordi kroppen nu udskiller mere urin" }],
        correct: ["fluid", "high"], explanation: "Uden den planlagte fjernelse af vand og kalium kan begge dele ophobes. Symptomerne fortæller ikke, hvor højt kalium er.",
        concept: "Manglende dialyse", revisitStepId: "renal-ckd-missed", sourceIds: [S.hd.id, S.missed.id],
      },
      {
        id: "theory-renal-ckd-cloudy", kind: "choice", prompt: "En patient i peritonealdialyse får mavesmerter. Væsken i posen er blevet grumset. Hvad bør du mistænke?",
        options: [{ id: "cystitis", text: "Blærebetændelse, da posen samler urin" }, { id: "potassium", text: "Højt kalium, som farver væsken" }, { id: "peritonitis", text: "Bughindebetændelse, som kræver akut vurdering" }],
        correct: "peritonitis", explanation: "Posen indeholder brugt dialysevæske fra bughulen. Ny uklarhed og smerter kan være tegn på infektion.",
        concept: "Dialysevæske og infektion", revisitStepId: "renal-ckd-peritoneum", sourceIds: [S.peritonitis.id, S.pd.id],
      },
      {
        id: "theory-renal-ckd-oral", kind: "oral", prompt: "En patient i hæmodialyse er pludselig forpustet. Forklar din makker, hvad du vil vurdere og spørge om.",
        points: ["Prioritér ABCDE med fokus på vejrtrækning og kredsløb.", "Afklar seneste gennemførte dialyse og ændringer fra vanligt.", "Overvej væskeophobning og rytmeforstyrrelser. Hold andre årsager åbne."],
        explanation: "Dialysehistorien kan forklare en risiko. Det er den aktuelle påvirkning, der afgør, hvad der haster.",
        concept: "Dialysehistorie ved akut sygdom", revisitStepId: "renal-ckd-missed", sourceIds: [S.missed.id, S.abcde.id],
      },
    ],
    sources: [S.ckd, S.markers, S.hd, S.pd, S.missed, S.peritonitis, S.abcde],
    review: { status: "independent-review-required", notes: ["Vurdér væske- og elektrolytrisici samt tegn på peritonitis. Ingen dialyseindikation, adgangsprocedure eller væskeordination."] },
  },
  {
    id: "renal-flank-pain", title: "Nyresten og nyrebækkenbetændelse",
    objective: "Forklar, hvorfor kombinationen af feber og hindret urinafløb kan være farlig.",
    minutes: 6, level: "Elev", legacyLessonIds: ["renal-nephron", "renal-injury-acid-base"], prerequisites: ["renal-urine-formation"],
    steps: [
      {
        id: "renal-stone-route", title: "Fra nyrebækken til blære",
        body: ["Urinen løber fra nyrebækkenet gennem urinlederen til blæren. Når vi lader vandet, løber den ud gennem urinrøret."],
        illustration: { id: "renal-kidney", focus: ["pelvis", "ureter"], caption: "Følg det gule afløb. Forestil dig, at en sten blokerer det smalle rør." },
        sourceIds: [S.tract.id, S.stone.id, S.hydro.id],
      },
      {
        id: "renal-stone-pain", title: "Smerter i bølger",
        body: ["Nyrekolik giver ofte kraftige smerter i flanken, området mellem de nederste ribben og hoften. Smerten kan trække ned mod lysken og ledsages af kvalme."],
        diagram: { kind: "sequence", title: "En mulig forklaring", items: [
          { label: "Sten i urinlederen", detail: "Urinen har svært ved at passere." },
          { label: "Trykket stiger", detail: "Nyrebækkenet kan udvide sig. Det kaldes hydronefrose." },
        ] },
        sourceIds: [S.hydro.id, S.stone.id],
      },
      {
        id: "renal-stone-check", title: "Find afløbet", body: [], sourceIds: [S.tract.id, S.hydro.id],
        check: {
          id: "theory-renal-stone-ureter", kind: "anatomy", prompt: "Udpeg det rør, der leder urin fra nyrebækkenet mod blæren.",
          illustration: "renal-kidney", regions: ["ureter", "renal-artery", "renal-vein"], correct: "ureter",
          explanation: "Urinlederen kaldes også ureter. De røde og blå kar fører blod.",
          concept: "Urinlederens forløb", revisitStepId: "renal-stone-route", sourceIds: [S.tract.id],
        },
      },
      {
        id: "renal-stone-pyelo", title: "Infektion uden svie",
        body: ["Ved pyelonefritis er der infektion i nyrebækken og nyrevæv. Bakterier er ofte vandret op fra blæren.", "Feber, kulderystelser og flankesmerter passer med pyelonefritis. Det kan godt være en infektion, selv om vandladningen ikke svier."],
        diagram: { kind: "comparison", title: "Samme vej, modsat retning", items: [
          { label: "Urin", detail: "Fra nyren ned til blæren." },
          { label: "Opadstigende infektion", detail: "Fra blæren op mod nyren." },
        ] },
        sourceIds: [S.pyelo.id, S.tract.id],
      },
      {
        id: "renal-stone-danger", title: "Når en sten og infektion optræder sammen",
        body: ["En patient med en sten, der blokerer urinlederen, har nu feber og bliver uklar. Infektion bag en afløbshindring kan hurtigt føre til sepsis og nyreskade.", "Vurdér straks ABCDE, tilkald hjælp og meld mistanken. På hospitalet kan der være behov for akut aflastning af nyren."],
        clinical: "Spørg, hvornår feberen og ændringen i kontakt begyndte.",
        sourceIds: [S.stone.id, S.hydro.id, S.abcde.id],
      },
    ],
    assessment: [
      {
        id: "theory-renal-stone-order", kind: "order", prompt: "Følg en dråbe urin fra nyrebækkenet og ud.",
        options: [{ id: "bladder", text: "Blære" }, { id: "urethra", text: "Urinrør" }, { id: "pelvis", text: "Nyrebækken" }, { id: "ureter", text: "Urinleder" }],
        correct: ["pelvis", "ureter", "bladder", "urethra"], explanation: "Urinlederen forbinder nyren med blæren. Urinrøret fører fra blæren og ud af kroppen.",
        concept: "Øvre og nedre urinveje", revisitStepId: "renal-stone-route", sourceIds: [S.tract.id],
      },
      {
        id: "theory-renal-stone-fever", kind: "choice", prompt: "En patient har kulderystelser, feber og flankesmerter, men ingen svie. Hvad kan du slutte?",
        options: [{ id: "possible", text: "Infektion i nyren er fortsat mulig" }, { id: "stone", text: "Fravær af svie taler for en ukompliceret sten" }, { id: "location", text: "Feberen placerer infektionen sikkert i nyren" }],
        correct: "possible", explanation: "Symptomer fra blæren kan mangle ved pyelonefritis. Feber alene kan ikke placere infektionen.",
        concept: "Pyelonefritis uden svie", revisitStepId: "renal-stone-pyelo", sourceIds: [S.pyelo.id],
      },
      {
        id: "theory-renal-stone-redflags", kind: "multi", prompt: "En patient har en kendt sten, der hindrer afløbet. Hvilke to nye fund gør dig især bekymret for alvorlig infektion?",
        options: [{ id: "groin", text: "Smerterne stråler mod lysken" }, { id: "fever", text: "Høj feber med kulderystelser" }, { id: "confused", text: "Patienten bliver uklar og blodtrykket falder" }, { id: "colic", text: "Smerterne kommer i bølger" }],
        correct: ["fever", "confused"], explanation: "Feber øger mistanken om infektion. Ny uklarhed og faldende blodtryk kan betyde organsvigt og kræver straks handling.",
        concept: "Infektion og afløbshindring", revisitStepId: "renal-stone-danger", sourceIds: [S.hydro.id, S.stone.id, S.abcde.id],
      },
      {
        id: "theory-renal-stone-oral", kind: "oral", prompt: "Forklar en patient, hvorfor det haster, når der både er mistanke om en blokerende sten og en infektion.",
        points: ["Stenen kan lukke af for urin fra nyren.", "Infektion bag hindringen kan skade nyren og føre til sepsis.", "Der er brug for akut vurdering og mulig aflastning."],
        explanation: "Når urinen ikke kan løbe frit fra den inficerede nyre, kan patienten hurtigt blive alvorligt syg.",
        concept: "Blokeret og inficeret nyre", revisitStepId: "renal-stone-danger", sourceIds: [S.hydro.id, S.stone.id],
      },
    ],
    sources: [S.tract, S.stone, S.hydro, S.pyelo, S.abcde],
    review: { status: "independent-review-required", notes: ["Gennemgå akut infektion ved afløbshindring og urinlederens markør. Andre årsager til flankesmerter er ikke udelukket med disse eksempler."] },
  },
  {
    id: "renal-urology", title: "Vandladningsstop og smerter i pungen",
    objective: "Skeln mellem manglende urindannelse og manglende blæretømning. Genkend tidskritiske tegn på testistorsion.",
    minutes: 6, level: "Elev", legacyLessonIds: ["renal-nephron"], prerequisites: ["renal-urine-formation"],
    steps: [
      {
        id: "renal-uro-retention", title: "»Jeg kan ikke tisse«",
        body: ["Ved akut urinretention kan patienten ikke tømme en fyldt blære. Det giver ofte kraftig trang og smerter nederst i maven. Patienten skal vurderes akut."],
        diagram: { kind: "comparison", title: "To forskellige problemer", items: [
          { label: "Nyrerne", detail: "Der dannes kun lidt urin." },
          { label: "Blæren", detail: "Der kommer urin til blæren, men den kan ikke tømmes." },
        ], caption: "Begge dele kan forekomme samtidig." },
        sourceIds: [S.retention.id, S.symptoms.id, S.tract.id],
      },
      {
        id: "renal-uro-prostate", title: "En smal passage",
        body: ["En godartet forstørrelse af prostata kan klemme urinrøret sammen. Patienten kan have haft svag stråle og svært ved at komme i gang i månedsvis.", "Spørg, hvornår patienten sidst kunne lade vandet normalt. Også svag sammentrækning af blæren kan give retention."],
        diagram: { kind: "sequence", title: "Ved afløbshindring", items: [
          { label: "Urinrøret bliver snævrere", detail: "Det kræver mere kraft at tømme blæren." },
          { label: "Urin bliver tilbage", detail: "Blæren kan blive udspilet." },
        ] },
        sourceIds: [S.retention.id, S.symptoms.id],
      },
      {
        id: "renal-uro-check", title: "Hvad betyder manglende vandladning?", body: [], sourceIds: [S.retention.id, S.symptoms.id],
        check: {
          id: "theory-renal-uro-full", kind: "choice", prompt: "En mand har voldsom trang, smerter over blæren og kan ikke lade vandet. Hvad passer bedst til beskrivelsen?",
          options: [{ id: "low", text: "Nyrerne må være holdt op med at danne urin" }, { id: "retained", text: "Blæren kan være fyldt uden at kunne tømmes" }, { id: "stone", text: "Der må sidde en sten i begge urinledere" }],
          correct: "retained", explanation: "Tænk på akut urinretention. Det er ikke muligt at vurdere urinproduktionen ud fra den manglende vandladning alene.",
          concept: "Blæretømning", revisitStepId: "renal-uro-retention", sourceIds: [S.retention.id, S.symptoms.id],
        },
      },
      {
        id: "renal-uro-torsion", title: "Pludselig smerte i én testikel",
        body: ["En 16-årig vågner med stærke smerter i den ene side af pungen og kvalme. Smerten trækker op i maven. Mistænk testistorsion, og sørg straks for akut lægelig vurdering."],
        diagram: { kind: "sequence", title: "Derfor tæller tiden", items: [
          { label: "Sædstrengen snor sig", detail: "Blodkarrene i strengen bliver klemt." },
          { label: "Blodforsyningen svigter", detail: "Testiklen kan tage varig skade." },
        ] },
        sourceIds: [S.torsion.id, S.twist.id],
      },
      {
        id: "renal-uro-differential", title: "Fortæl, hvornår smerten begyndte",
        body: ["Betændelse i bitestiklen hedder epididymitis. Patienten kan mærke tiltagende tyngde, smerter og hævelse i pungen. Symptomerne kan ligne torsion."],
        diagram: { kind: "comparison", title: "Spørg konkret og diskret", items: [
          { label: "Tidspunkt", detail: "Hvad lavede du, da det begyndte? Kom smerten pludseligt?" },
          { label: "Sted", detail: "Hvor gjorde det først ondt? Gør det også ondt i pungen?" },
        ], caption: "Mistanke om betændelse må ikke forsinke vurdering for torsion." },
        sourceIds: [S.epididymitis.id, S.torsion.id],
      },
    ],
    assessment: [
      {
        id: "theory-renal-uro-pair", kind: "match", prompt: "Kobl tilstanden til den berørte struktur.",
        left: [{ id: "twist", text: "Testistorsion" }, { id: "swelling", text: "Epididymitis" }, { id: "retention", text: "Urinretention" }],
        right: [{ id: "bladder", text: "Blæren tømmes ikke" }, { id: "cord", text: "Sædstrengen snor sig" }, { id: "epididymis", text: "Betændelse i bitestiklen" }],
        correct: { twist: "cord", swelling: "epididymis", retention: "bladder" }, explanation: "Ved torsion kan drejningen afklemme blodkarrene. Smerten ved betændelse kan ligne, selv om mekanismen er en anden.",
        concept: "Berørte strukturer", revisitStepId: "renal-uro-differential", sourceIds: [S.retention.id, S.epididymitis.id, S.twist.id],
      },
      {
        id: "theory-renal-uro-prostate", kind: "choice", prompt: "Hvor kan en forstørret prostata direkte hæmme urinens passage?",
        options: [{ id: "pelvis", text: "I nyrebækkenet" }, { id: "ureter", text: "I urinlederen fra nyren" }, { id: "urethra", text: "I urinrøret fra blæren" }],
        correct: "urethra", explanation: "Prostata kan indsnævre urinrøret. Urinlederne fører urin til blæren.",
        concept: "Afløb fra blæren", revisitStepId: "renal-uro-prostate", sourceIds: [S.symptoms.id, S.tract.id],
      },
      {
        id: "theory-renal-uro-time", kind: "choice", prompt: "En ung mand har pludseligt fået stærke smerter i pungen og kvalme. Der er også hævelse. Hvad prioriterer du?",
        options: [{ id: "now", text: "Akut lægelig vurdering for mulig torsion" }, { id: "wait", text: "Følg hævelsen for at skelne mellem årsager" }, { id: "urine", text: "Vent først på tegn på urinvejsinfektion" }],
        correct: "now", explanation: "Blodforsyningen kan være truet. Mulig bitestikelbetændelse må ikke forsinke en akut vurdering.",
        concept: "Tid ved mistanke om torsion", revisitStepId: "renal-uro-torsion", sourceIds: [S.torsion.id, S.epididymitis.id],
      },
      {
        id: "theory-renal-uro-oral", kind: "oral", prompt: "En teenager beskriver smerter nederst i maven og kort efter stærke smerter i pungen. Hvad vil du spørge om og melde videre?",
        points: ["Spørg diskret til pludselig debut, starttidspunkt, side og udstråling.", "Afklar kvalme og opkast.", "Meld straks mulig testistorsion, da blodforsyningen kan være truet."],
        explanation: "Smerter fra en testikel kan mærkes i den nedre del af maven. Vigtig sygehistorie indhentes uden at forsinke akut vurdering.",
        concept: "Tidskritisk anamnese", revisitStepId: "renal-uro-differential", sourceIds: [S.torsion.id, S.twist.id],
      },
    ],
    sources: [S.tract, S.retention, S.symptoms, S.torsion, S.twist, S.epididymitis],
    review: { status: "independent-review-required", notes: ["Kontrollér skelnen mellem urinproduktion og retention, akut vurdering ved mulig torsion samt diskret patientkommunikation. Ingen instrumentering eller lokal visitation."] },
  },
];
