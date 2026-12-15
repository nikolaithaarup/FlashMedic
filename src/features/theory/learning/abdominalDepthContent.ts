import type { LearningTopic, Source } from "./types";

const checked = "2026-12-15";
const ap = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const lh = "https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/";
const source = (id: string, title: string, url: string, scope: Source["scope"] = "clinical"): Source => ({ id, title, url, scope, checked });
const S = {
  peritoneum: source("abd-depth-os-peritoneum", "OpenStax: tarmvæg og bughinde", ap + "23-1-overview-of-the-digestive-system", "anatomy"),
  movement: source("abd-depth-os-movement", "OpenStax: peristaltik og absorption", ap + "23-2-digestive-system-processes-and-regulation", "physiology"),
  accessory: source("abd-depth-os-accessory", "OpenStax: galdeveje og pancreas' enzymforstadier", ap + "23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder", "physiology"),
  appendix: source("abd-depth-lh-appendix", "Lægehåndbogen: Appendicitis acuta", lh + "mave-tarm/tilstande-og-sygdomme/tyktarm/appendicitis-acuta/"),
  appendixSymptoms: source("abd-depth-niddk-appendix", "NIDDK: symptomer og årsager ved appendicitis", "https://www.niddk.nih.gov/health-information/digestive-diseases/appendicitis/symptoms-causes"),
  appendixVariation: source("abd-depth-nhs-appendix", "NHS: appendicitis, variation og komplikationer", "https://www.nhs.uk/conditions/appendicitis/"),
  pain: source("abd-depth-lh-pain", "Lægehåndbogen: viscerale og parietale mavesmerter", lh + "paediatri/symptomer-og-tegn/mavesmerter-akutte-boern/"),
  abdomen: source("abd-depth-lh-abdomen", "Lægehåndbogen: akutte mavesmerter hos voksne", lh + "mave-tarm/symptomer-og-tegn/mavesmerter-hos-voksne-akutte/"),
  ileus: source("abd-depth-lh-ileus", "Lægehåndbogen: akut tarmobstruktion", lh + "mave-tarm/tilstande-og-sygdomme/tyndtarm/tarmobstruktion-akut/"),
  ileusTypes: source("abd-depth-medline-ileus", "MedlinePlus: mekanisk obstruktion og paralytisk ileus", "https://medlineplus.gov/ency/article/000260.htm"),
  biliary: source("abd-depth-lh-biliary", "Lægehåndbogen: galdestenssygdom", lh + "mave-tarm/tilstande-og-sygdomme/galdeveje/galdestenssygdom/"),
  biliarySymptoms: source("abd-depth-niddk-biliary", "NIDDK: galdestensanfald og tegn på komplikationer", "https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/symptoms-causes/"),
  cholecystitis: source("abd-depth-nhs-cholecystitis", "NHS: akut kolecystitis", "https://www.nhs.uk/conditions/acute-cholecystitis/"),
  cholangitis: source("abd-depth-tg18-cholangitis", "Tokyo Guidelines 2018: diagnostik af akut kolangitis", "https://onlinelibrary.wiley.com/doi/10.1002/jhbp.512/full"),
  pancreas: source("abd-depth-lh-pancreas", "Lægehåndbogen: akut pankreatit", lh + "mave-tarm/tilstande-og-sygdomme/bugspytkirtel/pankreatit-akut/"),
  pancreasCauses: source("abd-depth-niddk-pancreas", "NIDDK: symptomer og årsager ved pankreatitis", "https://www.niddk.nih.gov/health-information/digestive-diseases/pancreatitis/symptoms-causes"),
  pancreasClinical: source("abd-depth-nhs-pancreas", "NHS: akut pankreatitis og udredning", "https://www.nhs.uk/conditions/acute-pancreatitis/"),
  pancreasSystemic: source("abd-depth-wses-pancreas", "WSES 2019: systemisk påvirkning ved svær akut pankreatitis", "https://link.springer.com/article/10.1186/s13017-019-0247-0"),
  abcde: source("abd-depth-rcuk-abcde", "Resuscitation Council UK: ABCDE og gentagen vurdering", "https://www.resus.org.uk/library/abcde-approach"),
};
const sources = (...keys: (keyof typeof S)[]) => keys.map(key => S[key]);

/** Additional mechanisms; original digestion topics and their progress IDs stay intact. */
export const abdominalDepthTopics: readonly LearningTopic[] = [
  {
    id: "digest-appendicitis-peritoneum", title: "Appendicitis og bughinden",
    objective: "Forklar smertevandring og peritoneal irritation uden at gøre et enkelt fund til en diagnose.",
    minutes: 7, level: "Elev", legacyLessonIds: ["digest-acute-abdomen"],
    prerequisites: ["digest-food-route", "digest-abdominal-assessment"],
    steps: [
      {
        id: "digest-appendix-location", title: "Et lille vedhæng til tyktarmen",
        body: ["Appendix er et smalt, blindt endende vedhæng til cøkum, begyndelsen af tyktarmen. Dets forbindelse til tarmen er fast, men spidsens placering varierer.", "Appendicitis er inflammation i appendix. Variation i placeringen er en af grundene til, at symptomerne ikke altid følger samme mønster."],
        sourceIds: [S.appendix.id, S.appendixVariation.id],
        illustration: { id: "gi-digestive", focus: ["small-intestine", "colon"], caption: "Tarmens hovedforløb. Oversigten viser ikke appendix detaljeret og kan ikke bruges til at udpege et præcist smertepunkt." },
      },
      {
        id: "digest-appendix-peritoneum", title: "Bughinden har to overflader",
        body: ["Bughinden, peritoneum, beklæder bugvæggen og overfladen af mange organer. En tynd væskefilm mindsker friktionen, når organerne bevæger sig.", "Nerveforsyningen er forskellig. Derfor opleves smerte fra et indre organ anderledes end irritation af bughindens vægblad."],
        sourceIds: [S.peritoneum.id, S.pain.id],
        illustration: { id: "gi-peritoneum", focus: ["parietal", "visceral", "cavity"], caption: "Bughindens vægblad og organblad med hulrummet imellem. Skematisk oversigt, ikke et CT-snit eller en illustration af inflammation." },
      },
      {
        id: "digest-appendix-obstruction", title: "Når et snævert hulrum lukkes",
        body: ["Appendicitis kan opstå, når åbningen i appendix blokeres, eksempelvis af en fækalsten eller hævet lymfevæv. Ikke alle tilfælde har en påviselig aflukning.", "Ved aflukning kan trykket stige, afløbet af blod hæmmes og væggen beskadiges. Inflammationen kan brede sig til den nærliggende bughinde."],
        sourceIds: [S.appendix.id, S.appendixSymptoms.id],
        diagram: { kind: "sequence", title: "En mulig sygdomsmekanisme", items: [
          { label: "Aflukket lumen", detail: "Indholdet har svært ved at komme ud." },
          { label: "Tryk og stase", detail: "Væggens cirkulation bliver belastet." },
          { label: "Inflammation breder sig", detail: "Nabovæv og bughinde kan blive påvirket." },
        ], caption: "Forløbet er ikke en tidsplan og gælder ikke ens for alle." },
      },
      {
        id: "digest-appendix-pain-migration", title: "Hvorfor kan smerten flytte sig?",
        body: ["Tidlig smerte fra appendix kan være diffus og mærkes omkring navlen. Når inflammationen påvirker den parietale bughinde, kan smerten blive skarpere og tydeligere i højre side.", "Bevægelse eller hoste kan nu gøre mere ondt. Det er den ændrede vævspåvirkning, som kan ændre smertens karakter — appendix vandrer ikke gennem maven."],
        sourceIds: [S.pain.id, S.appendix.id, S.appendixSymptoms.id],
        diagram: { kind: "comparison", title: "Et muligt skift i smerte", items: [
          { label: "Visceral smerte", detail: "Diffus placering, ofte omkring navlen." },
          { label: "Parietal irritation", detail: "Mere lokal smerte, ofte værre ved bevægelse." },
        ] },
      },
      {
        id: "digest-appendix-pattern-check", title: "Passer alle i mønstret?", body: [],
        sourceIds: [S.appendix.id, S.appendixVariation.id],
        check: {
          id: "theory-digest-appendix-no-fever", kind: "choice",
          prompt: "En ældre patient har tiltagende mavesmerter, men ingen feber eller tydelig smertevandring. Hvad kan du slutte?",
          options: [{ id: "excluded", text: "Appendicitis er udelukket uden det klassiske mønster" }, { id: "possible", text: "Appendicitis er stadig mulig; forløb og samlet tilstand skal vurderes" }, { id: "confirmed", text: "Fravær af feber beviser et tidligt stadium af appendicitis" }],
          correct: "possible", explanation: "Især ældre kan have et mindre typisk forløb. Manglende feber eller smertevandring hverken udelukker eller bekræfter appendicitis.",
          concept: "Variation i appendicitissymptomer", revisitStepId: "digest-appendix-location", sourceIds: [S.appendix.id, S.appendixVariation.id],
        },
      },
      {
        id: "digest-appendix-spread", title: "Følg påvirkningen, ikke kun smertepunktet",
        body: ["Peritoneal irritation kan opstå uden perforation. Hvis appendix perforerer, kan indhold og bakterier derimod spredes til bughulen og give absces eller mere udbredt peritonitis.", "Ny almen påvirkning kræver fornyet ABCDE-vurdering. Kortvarig smertelindring er ikke tilstrækkelig dokumentation for bedring, hvis patienten derefter får det værre."],
        sourceIds: [S.peritoneum.id, S.appendix.id, S.appendixVariation.id, S.abcde.id],
        diagram: { kind: "comparison", title: "Hold fund og konklusion adskilt", items: [
          { label: "Observeret", detail: "Smerten breder sig; patienten bliver klam og fjern." },
          { label: "Vurdering", detail: "Forværring kræver handling, selv om årsagen endnu er usikker." },
        ] },
      },
    ],
    assessment: [
      {
        id: "theory-digest-appendix-order", kind: "order", prompt: "Sæt den mulige følge af en aflukket appendix i rækkefølge.",
        options: [{ id: "spread", text: "Væggen beskadiges, og inflammationen kan brede sig" }, { id: "block", text: "Åbningen fra appendix blokeres" }, { id: "pressure", text: "Trykket stiger og cirkulationen i væggen belastes" }],
        correct: ["block", "pressure", "spread"], explanation: "Aflukning kan føre til tryk, stase og vævsskade. Det er én mekanisme, ikke et obligatorisk forløb eller en bestemt tidsfrist.",
        concept: "Aflukning, tryk og vævsskade", revisitStepId: "digest-appendix-obstruction", sourceIds: [S.appendix.id, S.appendixSymptoms.id],
      },
      {
        id: "theory-digest-appendix-pain-match", kind: "match", prompt: "Kobl smertebeskrivelsen til den mekanisme, den bedst illustrerer.",
        left: [{ id: "diffuse", text: "Diffus smerte omkring navlen" }, { id: "local", text: "Mere lokal smerte, forværret ved bevægelse" }],
        right: [{ id: "parietal", text: "Irritation af den parietale bughinde" }, { id: "visceral", text: "Visceral smerte fra et indre organ" }],
        correct: { diffuse: "visceral", local: "parietal" }, explanation: "Forskellig nerveforsyning giver forskellig lokalisering. Beskrivelserne hjælper forståelsen, men identificerer ikke alene en sygdom.",
        concept: "Visceral og parietal smerte", revisitStepId: "digest-appendix-pain-migration", sourceIds: [S.pain.id],
      },
      {
        id: "theory-digest-appendix-temporary-relief", kind: "choice", prompt: "Smerten lettede kort. Nu er den mere udbredt, og patienten bliver klam og fjern. Hvilken konklusion er bedst begrundet?",
        options: [{ id: "recovery", text: "Den korte lindring viser, at sygdommen er på retur" }, { id: "deterioration", text: "Forløbet viser forværring og kræver en ny ABCDE-vurdering" }, { id: "perforation-proof", text: "Forløbet beviser, at appendix er perforeret" }],
        correct: "deterioration", explanation: "Den aktuelle påvirkning vejer tungere end kortvarig lindring. Perforation er en mulighed, men kan ikke fastslås ud fra denne beskrivelse alene.",
        concept: "Kort lindring udelukker ikke komplikation", revisitStepId: "digest-appendix-spread", sourceIds: [S.appendixVariation.id, S.abcde.id],
      },
      {
        id: "theory-digest-appendix-oral", kind: "oral", prompt: "En patient spørger: ‘Hvorfor gjorde det først ondt ved navlen og nu i højre side?’ Forklar det uden at love en sikker diagnose.",
        points: ["Smerte fra et indre organ kan opleves diffust omkring navlen.", "Påvirkning af den parietale bughinde kan give mere lokal smerte og smerte ved bevægelse.", "Mønstret kan passe med appendicitis, men variation og andre årsager kræver samlet vurdering."],
        explanation: "Forklar vævenes og nervernes rolle. Smertens flytning er et klinisk spor, ikke bevis for at organet flytter sig eller for én bestemt diagnose.",
        concept: "Forklaring af smertevandring", revisitStepId: "digest-appendix-pain-migration", sourceIds: [S.pain.id, S.appendixVariation.id, S.abdomen.id],
      },
    ],
    sources: sources("appendix", "appendixSymptoms", "appendixVariation", "peritoneum", "pain", "abdomen", "abcde"),
    review: { status: "independent-review-required", notes: ["Gennemgå mekanismen for smertevandring, den anatomiske forenkling og atypiske forløb med en kliniker og ambulanceunderviser. Børnekildens generelle smertefysiologi bruges uden at overføre aldersspecifikke undersøgelses- eller visitationsråd. Praktisk abdominalundersøgelse undervises særskilt."] },
  },
  {
    id: "digest-ileus", title: "Ileus: når tarmpassagen svigter",
    objective: "Skeln mellem hindret passage og svigtende motilitet, og forklar væsketab og truet tarmperfusion.",
    minutes: 7, level: "Elev", legacyLessonIds: ["digest-tract", "digest-acute-abdomen"],
    prerequisites: ["digest-food-route", "digest-abdominal-assessment"],
    steps: [
      {
        id: "digest-ileus-two-mechanisms", title: "Fri passage kræver også bevægelse",
        body: ["Normalt flytter tarmens glatte muskulatur indholdet frem ved koordinerede sammentrækninger. Ved ileus svigter passagen.", "En mekanisk hindring kan være sammenvoksninger eller et indeklemt brok. Ved paralytisk ileus er bevægelsen hæmmet, eksempelvis efter operation, ved inflammation eller som følge af medicin."],
        sourceIds: [S.movement.id, S.ileusTypes.id],
        diagram: { kind: "comparison", title: "To forskellige problemer", items: [
          { label: "Mekanisk ileus", detail: "Noget spærrer helt eller delvist for indholdet." },
          { label: "Paralytisk ileus", detail: "Fremdriften svigter uden en fysisk prop." },
        ], caption: "Symptomerne kan ligne hinanden; skellet stilles ikke ud fra én observation." },
      },
      {
        id: "digest-ileus-level", title: "Placeringen præger symptomerne",
        body: ["Luft og sekret ophobes på siden før en mekanisk hindring. Tarmen udvides, og sammentrækninger mod hindringen kan give turevise smerter.", "Et højt stop kan give tidlig opkastning med beskeden udspiling. Ved et mere distalt stop kan maven blive udspilet, før opkastning bliver fremtrædende."],
        sourceIds: [S.ileus.id],
        illustration: { id: "gi-digestive", focus: ["stomach", "small-intestine", "colon"], caption: "‘Før hindringen’ betyder opstrøms i tarmpassagen. Figuren viser ingen faktisk obstruktion." },
      },
      {
        id: "digest-ileus-fluid", title: "Væske kan mangle, selv uden meget opkast",
        body: ["Væske kan ophobes i tarmens hulrum og hævede væg, mens optagelsen svigter. Opkastning og nedsat indtag forstærker underskuddet.", "Derfor fortæller den synlige opkastmængde ikke hele historien om væskebalancen. Mindre cirkulerende volumen kan true organernes perfusion."],
        sourceIds: [S.ileus.id, S.ileusTypes.id, S.abcde.id],
        diagram: { kind: "sequence", title: "Et delvist skjult væskeproblem", items: [
          { label: "Væske bliver i tarmen", detail: "Sekret ophobes, og væggen bliver ødematøs." },
          { label: "Mindre effektivt kredsløbsvolumen", detail: "Tab og manglende optagelse belaster cirkulationen." },
          { label: "Organerne får mindre blod", detail: "Kredsløb og bevidsthed kan blive påvirket." },
        ] },
      },
      {
        id: "digest-ileus-perfusion", title: "Et stop kan også true blodforsyningen",
        body: ["Hvis tarm og kar klemmes, kan blodforsyningen svigte. Strangulation betyder netop, at perfusionen er truet — problemet er større end manglende afføring.", "En smertefuld brokbule eller nye vedvarende smerter og almen påvirkning øger bekymringen. Undlad at udlede normal perfusion af, at patienten tidligere havde milde symptomer."],
        sourceIds: [S.ileus.id, S.ileusTypes.id],
        diagram: { kind: "sequence", title: "Fra afklemning til vævsskade", items: [
          { label: "Karrene påvirkes", detail: "Venøst afløb og senere arteriel forsyning kan svigte." },
          { label: "Iskæmi", detail: "Tarmvæggen får for lidt ilt." },
          { label: "Nekrose eller perforation", detail: "Svært beskadiget væv kan dø eller briste." },
        ], caption: "Forløbet kan gå hurtigt; modellen angiver ingen sikker observationsperiode." },
      },
      {
        id: "digest-ileus-stool-check", title: "Udelukker afføring et stop?", body: [], sourceIds: [S.ileus.id, S.ileusTypes.id],
        check: {
          id: "theory-digest-ileus-stool", kind: "choice", prompt: "En patient med tiltagende udspiling og opkast havde afføring i morges. Hvad betyder det?",
          options: [{ id: "excluded", text: "Afføring samme dag udelukker tarmobstruktion" }, { id: "not-excluded", text: "Tidlig eller delvis obstruktion er stadig mulig" }, { id: "paralytic-proof", text: "Det beviser, at problemet er paralytisk ileus" }],
          correct: "not-excluded", explanation: "Der kan stadig komme afføring tidligt i forløbet eller ved en delvis hindring. Oplysningen skal indgå sammen med udviklingen i smerte, opkastning, luftafgang og almen tilstand.",
          concept: "Afføring udelukker ikke delvis obstruktion", revisitStepId: "digest-ileus-two-mechanisms", sourceIds: [S.ileus.id, S.ileusTypes.id],
        },
      },
      {
        id: "digest-ileus-assessment", title: "Overlevér både passage og perfusion",
        body: ["Afklar tidligere operationer, brok, medicin samt tidspunkt for seneste afføring og luftafgang. Beskriv udviklingen i opkastning og udspiling.", "Følg samtidig puls, blodtryk, kontakt og oplysninger om vandladning. Aftagende urinproduktion kan være et tegn på påvirket perfusion; tarmlyde kan ikke alene afgøre, om der er obstruktion."],
        sourceIds: [S.ileus.id, S.ileusTypes.id, S.abcde.id],
        illustration: { id: "renal-kidney", focus: ["renal-artery"], caption: "Nyrerne afhænger af blodforsyning. Nedsat vandladning har flere mulige årsager og er ikke en ileusdiagnose." },
      },
    ],
    assessment: [
      {
        id: "theory-digest-ileus-classify", kind: "classify", prompt: "Sortér de beskrevne mekanismer. Årsagen er allerede fastslået i hvert eksempel.",
        items: [{ id: "adhesion", text: "En sammenvoksning klemmer tarmen af" }, { id: "opioid", text: "Opioidpåvirkning hæmmer tarmens bevægelse" }, { id: "hernia", text: "Tarmen sidder fast i en snæver brokåbning" }],
        categories: [{ id: "mechanical", text: "Mekanisk hindring" }, { id: "motility", text: "Hæmmet motilitet" }],
        correct: { adhesion: "mechanical", opioid: "motility", hernia: "mechanical" }, explanation: "Afklemning hindrer passagen fysisk. Opioider kan hæmme fremdriften uden en prop; medicinlisten beviser dog ikke årsagen hos en virkelig patient.",
        concept: "Mekanisk hindring versus motilitet", revisitStepId: "digest-ileus-two-mechanisms", sourceIds: [S.ileusTypes.id],
      },
      {
        id: "theory-digest-ileus-fluid-reason", kind: "choice", prompt: "Hvorfor kan en patient med ileus blive kredsløbspåvirket efter kun lidt synlig opkast?",
        options: [{ id: "sequestration", text: "Væske kan ophobes i tarmen og væggen, samtidig med at optagelse og indtag falder" }, { id: "visible-only", text: "Det kan patienten ikke; kun væske uden for kroppen tæller" }, { id: "full-vessels", text: "Udspilet tarm betyder, at blodkarrene indeholder for meget væske" }],
        correct: "sequestration", explanation: "Kredsløbet kan mangle volumen, selv om væsken stadig befinder sig i kroppen. Opkastning er kun én del af væskeproblemet.",
        concept: "Skjult væskeophobning ved ileus", revisitStepId: "digest-ileus-fluid", sourceIds: [S.ileus.id],
      },
      {
        id: "theory-digest-ileus-concern", kind: "multi", prompt: "Hvilke to ændringer øger bekymringen for et kompliceret forløb ved mistænkt ileus?",
        options: [{ id: "persistent", text: "Smerterne bliver vedvarende, og patienten bliver klam" }, { id: "stool-safe", text: "Tidligere afføring gør resten af forløbet ufarligt" }, { id: "painful-hernia", text: "En tidligere uøm brokbule er nu meget smertefuld" }, { id: "sounds-safe", text: "Hørbare tarmlyde garanterer normal blodforsyning" }],
        correct: ["persistent", "painful-hernia"], explanation: "Vedvarende smerte, almen påvirkning og smertefuldt brok kan ledsage truet tarmperfusion. Hverken tidligere afføring eller tarmlyde er en garanti mod komplikationer.",
        concept: "Truet tarmperfusion", revisitStepId: "digest-ileus-perfusion", sourceIds: [S.ileus.id, S.ileusTypes.id, S.abcde.id],
      },
      {
        id: "theory-digest-ileus-oral", kind: "oral", prompt: "En patient er udspilet, kaster op og har et gammelt operationsar på maven. Forklar din mistanke og hvad du vil følge.",
        points: ["Tidligere operation kan give sammenvoksninger, men arret fastslår ikke årsagen.", "Hindret passage kan give ophobning af luft og væske; væskeproblemet kan påvirke kredsløbet.", "Følg ABCDE og udvikling i smerte, opkastning, luftafgang, afføring og vandladning; overlevér ændringer."],
        explanation: "En god forklaring forbinder passageproblemet med hele patientens tilstand. Bekræftelse af obstruktion og valg af behandling kræver videre klinisk vurdering.",
        concept: "Fra ileusmekanisme til observation", revisitStepId: "digest-ileus-assessment", sourceIds: [S.ileus.id, S.abcde.id],
      },
    ],
    sources: sources("movement", "ileus", "ileusTypes", "abcde"),
    review: { status: "independent-review-required", notes: ["Kliniker skal kontrollere skellet mellem mekanisk og paralytisk ileus, væskeforskydning og strangulation. Ingen sondeanlæggelse, brokreponering, væskemængde eller operativ beslutning læres som selvstændig elevkompetence."] },
  },
  {
    id: "digest-biliary-obstruction", title: "Galdesten og betændelse i galdevejene",
    objective: "Forbind en stens placering med galdeblærebetændelse, galdevejsobstruktion og tegn på alvorlig infektion.",
    minutes: 7, level: "Elev", legacyLessonIds: ["digest-accessory", "digest-acute-abdomen"],
    prerequisites: ["digest-accessory-organs", "digest-abdominal-assessment"],
    steps: [
      {
        id: "digest-biliary-route", title: "Galde har flere veje",
        body: ["Leveren danner galde. Galdeblæren lagrer og koncentrerer den og tømmer sig gennem sin egen gang, ductus cysticus.", "Denne gang møder leverens afløb. Den fælles galdegang, ductus choledochus, leder galden til duodenum. Hvor en sten sætter sig, har betydning for, hvad der bliver blokeret."],
        sourceIds: [S.accessory.id],
        illustration: { id: "gi-liver", focus: ["liver", "gallbladder", "bile-duct"], caption: "Normal lever og galdeblære. Gangsystemet er forenklet; illustrationen viser ingen sten." },
      },
      {
        id: "digest-biliary-attack", title: "Tryk kan give smerte uden infektion",
        body: ["En sten, der midlertidigt hindrer galdeblærens tømning, kan udløse et smerteanfald. Når hindringen ophører, kan smerten aftage.", "‘Galdestenskolik’ er ikke nødvendigvis en rytmisk smerte. Smerten kan stige til et vedvarende niveau. Mange galdesten giver slet ingen symptomer."],
        sourceIds: [S.biliary.id, S.biliarySymptoms.id],
        diagram: { kind: "sequence", title: "Et muligt ukompliceret anfald", items: [
          { label: "Midlertidig hindring", detail: "Tømning af galdeblæren hæmmes." },
          { label: "Tryk og smerte", detail: "Ofte i øvre abdomen; placering og styrke varierer." },
          { label: "Passagen bliver fri", detail: "Anfaldet kan aftage, men sten kan give nye problemer." },
        ] },
      },
      {
        id: "digest-biliary-inflammation", title: "Galdeblære og galdegang er ikke det samme",
        body: ["Ved vedvarende aflukning kan galdeblæren blive inflammeret: kolecystitis. Tiltagende eller vedvarende smerte, ømhed og feber øger bekymringen.", "Kolangitis er infektion i galdegangene, ofte bag en hindring. Infektionen kan give sepsis. De to tilstande har forskellige udgangspunkter og kan ikke skelnes sikkert ved smerteplacering alene."],
        sourceIds: [S.cholecystitis.id, S.biliary.id, S.cholangitis.id],
        diagram: { kind: "comparison", title: "Hvilken del er syg?", items: [
          { label: "Kolecystitis", detail: "Inflammation i galdeblærens væg." },
          { label: "Kolangitis", detail: "Infektion i galdegangene; risiko for systemisk påvirkning." },
        ], caption: "Kolecystitis kan også opstå uden sten. Mistanke er ikke en bekræftet diagnose." },
      },
      {
        id: "digest-biliary-jaundice", title: "Når galden ikke kommer videre",
        body: ["Bilirubin udskilles normalt med galden. En sten i den fælles galdegang kan hæmme leverens afløb, så bilirubin ophobes i blodet og giver ikterus.", "Mørk urin og lys afføring kan være ledsagespor. Fravær af synlig ikterus udelukker ikke galdevejssygdom eller kolangitis."],
        sourceIds: [S.accessory.id, S.biliary.id, S.biliarySymptoms.id, S.cholangitis.id],
        diagram: { kind: "sequence", title: "Hindret galdeafløb", items: [
          { label: "Afløb mod tarmen hæmmes", detail: "Mindre galde når duodenum." },
          { label: "Bilirubin stiger i blodet", detail: "Hud og øjnenes hvide kan blive gullige." },
        ], caption: "Ikterus har også andre årsager; farven fastslår ikke en sten." },
      },
      {
        id: "digest-biliary-infection-check", title: "Vent ikke på alle klassiske tegn", body: [], sourceIds: [S.cholangitis.id, S.abcde.id],
        check: {
          id: "theory-digest-biliary-no-jaundice", kind: "choice", prompt: "En patient med kendte galdesten har øvre mavesmerter, kulderystelser og tiltagende konfusion, men ingen synlig ikterus. Hvad er mest relevant?",
          options: [{ id: "wait-yellow", text: "Afvent gulfarvning, før alvorlig galdevejsinfektion overvejes" }, { id: "assess-now", text: "Vurdér straks ABCDE og overvej alvorlig infektion trods manglende ikterus" }, { id: "confirmed-stone", text: "Kendte galdesten beviser, at konfusionen skyldes galdegangsstop" }],
          correct: "assess-now", explanation: "Den klassiske kombination af feber, smerte og ikterus findes ikke hos alle med kolangitis. Ny konfusion kræver vurdering; hverken kendte sten eller manglende ikterus afgør diagnosen.",
          concept: "Kolangitis uden fuld klassisk triade", revisitStepId: "digest-biliary-jaundice", sourceIds: [S.cholangitis.id, S.abcde.id],
        },
      },
      {
        id: "digest-biliary-pancreas", title: "En sten kan også påvirke pancreas",
        body: ["Galdegangen og pancreasgangen udmunder tæt ved hinanden i duodenum. En sten nær udløbet kan hæmme afløbet fra pancreas og udløse pankreatitis.", "Kendt galdestenssygdom forklarer ikke automatisk nye smerter. Sygdom i eksempelvis hjerte og lunger kan også mærkes i øvre abdomen."],
        sourceIds: [S.accessory.id, S.pancreasCauses.id, S.abdomen.id],
        illustration: { id: "endocrine-pancreas", focus: ["pancreatic-duct", "duodenum"], caption: "Pancreasgangen og duodenum. Figuren er normal anatomi og viser ikke en fastsiddende sten." },
      },
    ],
    assessment: [
      {
        id: "theory-digest-biliary-match", kind: "match", prompt: "Kobl den kendte sygdomsmekanisme til den relevante struktur.",
        left: [{ id: "cholecystitis", text: "Kolecystitis" }, { id: "cholangitis", text: "Kolangitis" }, { id: "pancreatitis", text: "Galdestensudløst pankreatitis" }],
        right: [{ id: "pancreas", text: "Pancreas bliver inflammeret" }, { id: "gallbladder", text: "Galdeblærens væg bliver inflammeret" }, { id: "ducts", text: "Galdegangene er inficerede" }],
        correct: { cholecystitis: "gallbladder", cholangitis: "ducts", pancreatitis: "pancreas" }, explanation: "En sten kan give forskellige komplikationer afhængigt af placering og forløb. Tilstandenes navne beskriver forskellige syge strukturer.",
        concept: "Galdeblære, galdegange og pancreas", revisitStepId: "digest-biliary-inflammation", sourceIds: [S.cholecystitis.id, S.cholangitis.id, S.pancreasCauses.id],
      },
      {
        id: "theory-digest-biliary-constant-pain", kind: "choice", prompt: "Patienten siger: ‘Smerten kommer ikke i bølger, så det kan ikke være galdesten.’ Hvilket svar er fagligt præcist?",
        options: [{ id: "must-waves", text: "Det er rigtigt; kolik betyder altid tydelige smertefri pauser" }, { id: "can-steady", text: "Et galdestensanfald kan give vedvarende smerte; karakteren alene afgør ikke årsagen" }, { id: "steady-confirms", text: "Vedvarende smerte bekræfter, at det er galdesten" }],
        correct: "can-steady", explanation: "Galdestenssmerte kan nå et konstant niveau. Ordet ‘kolik’ må hverken bruges som udelukkelsesregel eller som bevis for diagnosen.",
        concept: "Betegnelsen galdestenskolik", revisitStepId: "digest-biliary-attack", sourceIds: [S.biliary.id],
      },
      {
        id: "theory-digest-biliary-observation", kind: "multi", prompt: "Hvilke to oplysninger bør styrke mistanken om en komplikation hos en patient med kendte galdesten?",
        options: [{ id: "fever", text: "Vedvarende smerte ledsaget af feber og kulderystelser" }, { id: "old-stones", text: "En gammel skanning med sten beviser årsagen til alle nye smerter" }, { id: "urine-stool", text: "Ny mørk urin og lys afføring" }, { id: "no-yellow-safe", text: "Normal hudfarve udelukker en alvorlig galdevejsinfektion" }],
        correct: ["fever", "urine-stool"], explanation: "Feber kan pege mod inflammation eller infektion; ændret urin og afføring kan pege mod hindret galdeafløb. Fundene kræver samlet vurdering og bekræfter ikke alene diagnosen.",
        concept: "Spor til kompliceret galdestenssygdom", revisitStepId: "digest-biliary-jaundice", sourceIds: [S.biliarySymptoms.id, S.cholangitis.id],
      },
      {
        id: "theory-digest-biliary-oral", kind: "oral", prompt: "Forklar, hvorfor feber og almen påvirkning under et formodet galdestensanfald ændrer din vurdering.",
        points: ["Et kortvarigt passageproblem kan give smerte uden infektion; vedvarende aflukning kan give komplikationer.", "Kolecystitis vedrører galdeblæren; kolangitis vedrører galdegangene og kan medføre sepsis.", "Gentag ABCDE og overlevér udviklingen; vent ikke på ikterus, og behold andre mulige årsager i vurderingen."],
        explanation: "Almen påvirkning skal kobles til patientens aktuelle tilstand. Sygdomsnavn og behandling kræver videre afklaring.",
        concept: "Fra lokalt galdeproblem til systemisk påvirkning", revisitStepId: "digest-biliary-inflammation", sourceIds: [S.biliarySymptoms.id, S.cholecystitis.id, S.cholangitis.id, S.abcde.id],
      },
    ],
    sources: sources("accessory", "biliary", "biliarySymptoms", "cholecystitis", "cholangitis", "pancreasCauses", "abdomen", "abcde"),
    review: { status: "independent-review-required", notes: ["Gennemgå gangsystem, kolecystitis/kolangitis og begrænsningen ved klassiske symptomkombinationer. Tokyo Guidelines bruges til diagnostiske begrænsninger, ikke som dansk præhospital behandlingsinstruks. Ingen antibiotikaregimer, fastekrav eller operationsfrister overføres."] },
  },
  {
    id: "digest-acute-pancreatitis", title: "Akut pankreatitis",
    objective: "Forklar, hvordan lokal enzym- og inflammationsskade kan udvikle sig til kredsløbs- og respirationspåvirkning.",
    minutes: 7, level: "Elev", legacyLessonIds: ["digest-accessory", "digest-acute-abdomen"],
    prerequisites: ["digest-accessory-organs", "digest-biliary-obstruction"],
    steps: [
      {
        id: "digest-pancreas-exocrine-route", title: "Enzymerne skal virke i tarmen",
        body: ["Pancreas ligger tæt ved duodenum og bag mavesækken. De eksokrine celler, acini, danner fordøjelsessekret, som føres gennem gangsystemet til tarmen.", "Den normale adskillelse mellem produktion, transport og aktivering beskytter kirtelvævet. Det er denne eksokrine del, vi følger her."],
        sourceIds: [S.accessory.id],
        illustration: { id: "endocrine-pancreas", focus: ["pancreas", "pancreatic-duct", "duodenum"], caption: "Følg sekretets vej til duodenum. Hormoner som insulin går derimod direkte til blodet." },
      },
      {
        id: "digest-pancreas-enzyme-safety", title: "Trypsin begynder som et forstadium",
        body: ["Trypsin er et proteinspaltende enzym. Det dannes som inaktivt trypsinogen og aktiveres normalt i duodenum, hvor fordøjelsen skal foregå.", "Det gælder ikke alle pancreasenzymers udskillelse: eksempelvis lipase udskilles allerede aktivt. Beskyttelsen kan derfor ikke forklares med, at ‘alle enzymer er slukket’."],
        sourceIds: [S.accessory.id],
        diagram: { kind: "sequence", title: "Den normale vej for trypsinogen", items: [
          { label: "Acinuscellen", detail: "Danner det inaktive forstadium." },
          { label: "Pancreasgangen", detail: "Leder sekretet mod duodenum." },
          { label: "Duodenum", detail: "Aktivering giver trypsin, som spalter proteiner." },
        ] },
      },
      {
        id: "digest-pancreas-local-injury", title: "Aktivering det forkerte sted",
        body: ["For tidlig aktivering af trypsin i pancreas kan bidrage til celleskade og inflammation. Flere celleprocesser indgår; sygdommen er mere end en enkel ‘lækage af enzymer’.", "Galdesten og stort alkoholforbrug er hyppige årsager, men der findes andre. En oplysning om alkohol eller galdesten fastslår ikke årsagen til patientens aktuelle smerter."],
        sourceIds: [S.pancreas.id, S.pancreasCauses.id],
        illustration: { id: "endocrine-islet", focus: ["acini", "duct"], caption: "Acini og udførselsgang er den eksokrine del. Den endokrine ø har en anden opgave. Figuren viser ikke pankreatitis." },
      },
      {
        id: "digest-pancreas-systemic", title: "Et lokalt problem kan påvirke flere organer",
        body: ["Inflammationen kan øge karrenes gennemtrængelighed, så væske forlader blodbanen. Opkastning og nedsat indtag kan forstærke kredsløbets volumenproblem.", "Ved svær sygdom kan respiration, nyrer og bevidsthed blive påvirket. Dyspnø kan have flere mekanismer, herunder smerte, pleuravæske og inflammatorisk lungeskade."],
        sourceIds: [S.pancreas.id, S.pancreasSystemic.id],
        diagram: { kind: "sequence", title: "Fra inflammation til organpåvirkning", items: [
          { label: "Inflammation", detail: "Vævsreaktionen kan række ud over pancreas." },
          { label: "Væskeforskydning og kredsløbsbelastning", detail: "Effektiv blodforsyning kan falde." },
          { label: "Organpåvirkning", detail: "Følg respiration, kredsløb, kontakt og vandladning." },
        ], caption: "Det er en mulig alvorlig udvikling, ikke forløbet hos alle med pankreatitis." },
      },
      {
        id: "digest-pancreas-breathing-check", title: "Er hurtig vejrtrækning kun smerte?", body: [], sourceIds: [S.pancreas.id, S.pancreasSystemic.id, S.abcde.id],
        check: {
          id: "theory-digest-pancreas-breathing", kind: "choice", prompt: "En patient med øvre mavesmerter og opkast bliver mere forpustet og fjern. Hvad er den mest forsvarlige fortolkning?",
          options: [{ id: "pain-only", text: "Respirationen skyldes nødvendigvis smerte og kræver ingen ny vurdering" }, { id: "systemic", text: "Der kan være organpåvirkning; vurder ABCDE igen uden at låse dig til én årsag" }, { id: "pancreas-proven", text: "Dyspnø bekræfter diagnosen pankreatitis" }],
          correct: "systemic", explanation: "Smerte kan øge respirationsfrekvensen, men svær abdominal sygdom kan også påvirke kredsløb og lunger. Den nye påvirkning kræver vurdering, mens diagnosen stadig er åben.",
          concept: "Systemisk påvirkning ved abdominal sygdom", revisitStepId: "digest-pancreas-systemic", sourceIds: [S.pancreas.id, S.pancreasSystemic.id, S.abcde.id],
        },
      },
      {
        id: "digest-pancreas-diagnostic-limits", title: "Smerter til ryggen er et spor",
        body: ["Pankreatitis kan give vedvarende smerter i øvre abdomen, ofte med udstråling til ryggen, kvalme og opkastning. Symptomerne er ikke særlige for én diagnose.", "Afklaring bygger på klinik, blodprøver og eventuelt billeddiagnostik. Overvej også blandt andet hjerte- og aortasygdom; smertens placering gør ikke de årsager umulige."],
        sourceIds: [S.pancreasClinical.id, S.pancreas.id, S.abdomen.id],
        diagram: { kind: "comparison", title: "To forskellige opgaver", items: [
          { label: "Præhospital vurdering", detail: "Beskriv forløb, risikobaggrund og påvirkede livsfunktioner." },
          { label: "Diagnostisk afklaring", detail: "Sammenhold klinik med relevante prøver og undersøgelser." },
        ] },
      },
    ],
    assessment: [
      {
        id: "theory-digest-pancreas-trypsin-order", kind: "order", prompt: "Sæt den normale vej til aktivt trypsin i rækkefølge.",
        options: [{ id: "activation", text: "Trypsinogen aktiveres i duodenum" }, { id: "production", text: "Acinuscellen danner trypsinogen" }, { id: "transport", text: "Sekretet føres gennem pancreasgangen" }],
        correct: ["production", "transport", "activation"], explanation: "Trypsinogen transporteres som et inaktivt forstadium. Normal aktivering sker i tarmen, hvor proteinspaltningen skal foregå.",
        concept: "Normal enzymaktivering", revisitStepId: "digest-pancreas-enzyme-safety", sourceIds: [S.accessory.id],
      },
      {
        id: "theory-digest-pancreas-enzyme-claim", kind: "choice", prompt: "Hvilken forklaring på pancreas' beskyttelse er mest præcis?",
        options: [{ id: "all-inactive", text: "Alle pancreasenzymers eneste beskyttelse er, at de udskilles inaktive" }, { id: "selected-precursors", text: "Proteinspaltende enzymer som trypsin dannes som forstadier; ikke alle enzymer udskilles inaktive" }, { id: "insulin-duct", text: "Insulin følger pancreasgangen og slukker for fordøjelsesenzymerne" }],
        correct: "selected-precursors", explanation: "Trypsinogen er et inaktivt forstadium, mens blandt andet lipase udskilles aktivt. Insulin er et hormon, som går til blodet, og er ikke en sådan sikkerhedsmekanisme.",
        concept: "Undgå reglen om alle inaktive enzymer", revisitStepId: "digest-pancreas-enzyme-safety", sourceIds: [S.accessory.id],
      },
      {
        id: "theory-digest-pancreas-classify", kind: "classify", prompt: "Skeln mellem observation og en konklusion, som oplysningerne ikke kan bære alene.",
        items: [{ id: "back", text: "Patienten beskriver udstråling til ryggen" }, { id: "alcohol", text: "Alkohol i går beviser alkoholudløst pankreatitis" }, { id: "breathing", text: "Respirationen bliver hurtigere under observationen" }],
        categories: [{ id: "observation", text: "Oplysning eller observation" }, { id: "unsupported", text: "Ikke dokumenteret konklusion" }],
        correct: { back: "observation", alcohol: "unsupported", breathing: "observation" }, explanation: "Smerteudstråling og ændret respiration er relevante data. Alkohol er baggrundsviden; både diagnosen og dens årsag kræver samlet afklaring.",
        concept: "Observation versus årsagsantagelse", revisitStepId: "digest-pancreas-diagnostic-limits", sourceIds: [S.pancreasCauses.id, S.pancreasClinical.id, S.abcde.id],
      },
      {
        id: "theory-digest-pancreas-oral", kind: "oral", prompt: "Forklar, hvordan sygdom i en kirtel i maven kan ende med at påvirke kredsløb og respiration.",
        points: ["Enzymaktivering og celleskade kan udløse lokal og systemisk inflammation.", "Øget karpermeabilitet, opkastning og nedsat indtag kan reducere effektivt kredsløbsvolumen og organperfusion.", "Respirationspåvirkning kan skyldes flere mekanismer; gentag ABCDE og vurder udviklingen uden at forudsætte en sikker diagnose."],
        explanation: "Organpåvirkning følger af den samlede inflammatoriske og kredsløbsmæssige belastning. Forløbet varierer; alle med pankreatitis udvikler ikke organsvigt.",
        concept: "Lokal inflammation og systemisk sygdom", revisitStepId: "digest-pancreas-systemic", sourceIds: [S.pancreas.id, S.pancreasSystemic.id, S.abcde.id],
      },
    ],
    sources: sources("accessory", "pancreas", "pancreasCauses", "pancreasClinical", "pancreasSystemic", "abdomen", "abcde"),
    review: { status: "independent-review-required", notes: ["Kliniker skal kontrollere enzymforklaring, væskeforskydning og organpåvirkning; det er en elevmodel af en mere kompleks patofysiologi. Ingen væskebolus, ernæringsplan, antibiotikaprofylakse, skanningsregel eller biokemisk diagnostik læres som selvstændig præhospital kompetence."] },
  },
];
