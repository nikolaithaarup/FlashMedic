import type { MedicalIllustration } from "./illustrations";

const unchanged = "Originalillustrationen er uændret. Danske markeringer og forklaringer er tilføjet som separate lag i FlashMedic.";
const servier = (title: string, slug: string) => ({
  creator: "Servier Medical Art / Les Laboratoires Servier",
  title,
  sourceUrl: `https://smart.servier.com/smart_image/${slug}/`,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  changes: unchanged,
});

/**
 * Exact publisher originals. Coordinates refer to the full, uncropped image.
 * Sources, individual licences, hashes, limitations and review notes:
 * docs/THEORY_FOUNDATION_ILLUSTRATIONS.md.
 * resp-pleura and body-cell retain the publisher's labels and are for learning,
 * never for an anatomy identification question whose answer those labels reveal.
 */
export const foundationIllustrations = {
  "body-cell": {
    id: "body-cell",
    assessmentUse: "exploration-only",
    canvasColor: "#173D4A",
    title: "Cellen og dens organeller",
    image: require("../../../../assets/theory/body-cell.png"),
    width: 5494, height: 3459,
    alt: "Skematisk snit gennem en dyrecelle med cellemembran, cytoplasma, en stor cellekerne og flere organeller. Lyserøde mitokondrier har indvendige folder; membransystemer omkring kernen og små ribosomer er synlige. Originalens franske betegnelser er bevaret. Celletypen er generaliseret, og størrelser og farver er valgt for at adskille strukturerne.",
    attribution: {
      creator: "Servier Medical Art / Les Laboratoires Servier",
      title: "Example of animal cell 1 – Nucleus Nucleolus Golgi apparatus",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Example_of_animal_cell_1_-_Nucleus_Nucleolus_Golgi_apparatus_--_Smart-Servier.png",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
      changes: unchanged,
    },
    regions: [
      { id: "membrane", label: "Cellemembran", x: 83, y: 54, description: "Den dobbelte række gule hoveder langs figurens højre kant.", detail: "Cellemembranen afgrænser cellen og regulerer udvekslingen med omgivelserne. Lipider danner grundstrukturen; membranproteiner har blandt andet transport- og receptorfunktioner." },
      { id: "nucleus", label: "Cellekerne", x: 41, y: 43, description: "Den store, mørkerosa struktur til venstre for midten, med grønne tråde indeni.", detail: "Kernen rummer størstedelen af cellens DNA. Genernes information bruges blandt andet, når cellen danner proteiner. Ikke alle modne menneskeceller har en kerne." },
      { id: "mitochondrion", label: "Mitokondrie", x: 68, y: 45, description: "Den lyserøde, ovale struktur til højre for kernen, med folder langs indersiden.", detail: "Mitokondrier bidrager til dannelsen af ATP ved aerob energiomsætning. Den foldede indre membran giver plads til processer, som kobler oxidation til ATP-dannelse." },
      { id: "cytoplasm", label: "Cytoplasma", x: 61, y: 65, description: "Det lysegule område inde i cellen, mellem de afgrænsede strukturer.", detail: "Cytoplasma omfatter cytosol og organeller uden for cellekernen. Mange reaktioner foregår i cytosolen, blandt andet glykolysen." },
      { id: "golgi", label: "Golgiapparat", x: 40.2, y: 25.15, description: "De blå, buede sække over og til venstre for den store rosa struktur.", detail: "Golgiapparatet bearbejder og sorterer blandt andet proteiner, som sendes videre i vesikler til deres bestemmelsessted." },
      { id: "rough-er", label: "Ru endoplasmatisk retikulum", x: 44.2, y: 58.4, description: "De rosa, foldede sække under den store centrale struktur, med mørke prikker på overfladen.", detail: "Ribosomer på det ru ER danner især proteiner, som skal udskilles, indgå i membraner eller bruges i bestemte organeller. ER er et sammenhængende membransystem." },
      { id: "ribosomes", label: "Ribosomer", x: 52.25, y: 61.86, description: "Gruppen af små, mørklilla prikker nedenfor og til højre for de foldede sække.", detail: "Ribosomer samler aminosyrer til proteiner ud fra information i mRNA. Nogle er frie i cytosolen, andre sidder på det ru ER." },
    ],
  },
  "body-membrane": {
    id: "body-membrane",
    title: "Membranens fosfolipidlag",
    image: require("../../../../assets/theory/body-membrane.png"),
    width: 625, height: 227,
    alt: "Forstørret model af et fosfolipiddobbeltlag. Lyse hoveder vender mod vandet på hver side, mens blå haler vender ind mod hinanden. Figuren viser kun lipider; membranproteiner og kolesterol er udeladt.",
    attribution: servier("Cell membrane", "cell-membrane-16"),
    regions: [
      { id: "hydrophilic-heads", label: "Hydrofile hoveder", x: 45, y: 33, description: "De runde, lyse dele langs den øverste forkant.", detail: "Fosfolipidernes polære hoveder vender mod den vandige væske både uden for og inde i cellen." },
      { id: "hydrophobic-tails", label: "Hydrofobe haler", x: 45, y: 58, description: "De smalle, blå kæder mellem de to rækker lyse hoveder.", detail: "Fedtsyrehalerne vender ind mod hinanden. Det hydrofobe indre hæmmer fri passage af blandt andet ioner; disse kræver normalt membranproteiner for at passere." },
      { id: "bilayer", label: "Fosfolipiddobbeltlag", x: 80, y: 56, description: "Hele det lodrette snit, fra den øverste række hoveder til den nederste.", detail: "To lag fosfolipider danner en fleksibel barriere. Den virkelige cellemembran rummer også proteiner og kolesterol, som ikke er tegnet her." },
    ],
  },
  "body-orientation": {
    id: "body-orientation",
    title: "Skelettet set forfra",
    image: require("../../../../assets/theory/body-orientation.png"),
    width: 499, height: 1191,
    alt: "Et menneskeskelet set forfra med kranie, brystkasse, rygsøjle, bækken og ekstremiteter. Personens højre side ligger til venstre i tegningen. Armene hænger ned med tommelfingrene udad. Bløddele og flere detaljer, blandt andet brystbenet, er udeladt.",
    attribution: servier("Skeleton", "skeleton-face"),
    regions: [
      { id: "skull", label: "Kranie", x: 50, y: 7, description: "Den afrundede knoglestruktur øverst med øjenhuler og tænder.", detail: "Kraniet beskytter hjernen og danner ansigtets knogleskelet. Kraniet ligger kranielt for brystkassen." },
      { id: "ribs", label: "Ribben", x: 35, y: 25, description: "De buede knogler, som afgår fra midten af den øvre krop.", detail: "Ribbenene indgår i brystkassen, som beskytter organer og bevæger sig under respiration. Det betyder ikke, at lungerne er fastgjort direkte til ribbenene." },
      { id: "spine", label: "Rygsøjle", x: 50, y: 37, description: "Rækken af korte knogledele langs kroppens midte, lige over bækkenet.", detail: "Rygsøjlen består af hvirvler. Den bærer belastning, giver bevægelighed og danner en beskyttende kanal omkring rygmarv og nerverødder." },
      { id: "pelvis", label: "Bækken", x: 62, y: 44, description: "Den brede knoglering under den nederste del af rygsøjlen.", detail: "Bækkenringen forbinder rygsøjlen med underekstremiteterne og overfører belastning mellem dem." },
      { id: "right-shoulder", label: "Højre skulder", x: 26, y: 20, description: "Overgangen mellem overarm og brystkasse øverst til venstre i tegningen.", detail: "Højre og venstre angives fra personens eget perspektiv. Skulderen ligger proksimalt i forhold til albuen og håndleddet." },
      { id: "right-elbow", label: "Højre albue", x: 19, y: 37, description: "Leddet midt på armen til venstre i tegningen.", detail: "Albuen ligger distalt for skulderen og proksimalt for håndleddet. Proksimal og distal beskriver indbyrdes placering langs en ekstremitet." },
      { id: "right-wrist", label: "Højre håndled", x: 11, y: 51, description: "De små knogler ved overgangen til hånden til venstre i tegningen.", detail: "Håndleddet ligger distalt for albuen. Det er personens højre håndled, selv om det ses til venstre i billedet." },
      { id: "right-femur", label: "Højre lårben", x: 36, y: 60, description: "Den lange knogle mellem bækken og knæ til venstre i tegningen.", detail: "Femur forbinder hofte og knæ. Højre femur ligger på personens højre side; højre er her til venstre for betragteren." },
      { id: "left-femur", label: "Venstre lårben", x: 64, y: 60, description: "Den lange knogle mellem bækken og knæ til højre i tegningen.", detail: "Venstre femur ligger på personens venstre side. Medialt betyder mod kroppens midtlinje; lateralt betyder væk fra den." },
    ],
  },
  "resp-airways": {
    id: "resp-airways",
    title: "Luftveje og synkevej i hoved og hals",
    image: require("../../../../assets/theory/resp-airways.png"),
    width: 876, height: 653,
    alt: "Sagittalt snit gennem hoved og hals, med ansigtet mod venstre. Næsehulen ligger over mundhulen og tungen; svælget fortsætter bag dem. Strubelåget ligger ved overgangen til strubehovedet. Luftvejen ligger foran spiserøret og halshvirvlerne.",
    attribution: servier("Swallowing System", "swallowing-system"),
    regions: [
      { id: "nasal-cavity", label: "Næsehule", x: 27, y: 17, description: "Det store, rosa hulrum over den vandrette knogleplade i venstre del af billedet.", detail: "Næsehulen leder luft videre mod svælget. Slimhinden og dens blodforsyning bidrager til at opvarme og fugte indåndingsluften." },
      { id: "oral-cavity", label: "Mundhule", x: 29, y: 32, description: "Rummet under ganen og over den store stribede struktur i venstre side.", detail: "Luft kan også passere gennem munden til svælget. Mundhulen indgår samtidig i indtagelse og bearbejdning af føde." },
      { id: "tongue", label: "Tunge", x: 30, y: 49, description: "Den store, røde muskelstruktur med buede striber nederst til venstre.", detail: "Tungen er en muskelrig struktur, som bidrager til synkning og tale. Tungens placering kan påvirke pladsen i den øvre luftvej." },
      { id: "pharynx", label: "Svælg", x: 50, y: 47, description: "Den lodrette passage bag den store røde struktur, foran hvirvelsøjlen.", detail: "Svælget forbinder næse- og mundhule med de videre luft- og fødeveje. Luft og føde deler en del af passagen, før vejene skilles." },
      { id: "epiglottis", label: "Epiglottis · strubelåg", x: 50.2, y: 65, description: "Den smalle, buede lyseblå struktur under den røde muskelmasse, med spidsen rettet opad.", detail: "Epiglottis indgår sammen med andre strukturer i beskyttelsen af indgangen til strubehovedet under synkning. Luftvejsbeskyttelse skyldes ikke strubelåget alene." },
      { id: "larynx", label: "Larynx · strubehoved", x: 47, y: 80, description: "Passagen i den nedre, forreste del af halsen, omgivet af lys brusk og foran den smalle bageste vej.", detail: "Strubehovedet forbinder svælget med trachea og indeholder stemmelæberne. Det bidrager til stemmedannelse og beskyttelse af luftvejene." },
      { id: "trachea", label: "Trachea · luftrør", x: 49, y: 96, description: "Den forreste passage, som fortsætter ned gennem billedets nederste kant.", detail: "Trachea fører luft videre mod hovedbronkierne. Dens brusk understøtter væggen; hele forløbet ned til lungerne er ikke med på dette udsnit." },
      { id: "oesophagus", label: "Oesophagus · spiserør", x: 56.6, y: 94, description: "Den smalle bageste passage ved nederste kant, lige foran knoglerne i højre side.", detail: "Spiserøret fører føde fra svælget til ventriklen. I halsen ligger det bag trachea; de to rør har forskellige funktioner." },
    ],
  },
  "resp-lungs": {
    id: "resp-lungs",
    title: "Fra næse og svælg til lunger",
    image: require("../../../../assets/theory/resp-lungs.png"),
    width: 443, height: 545,
    alt: "Samlet oversigt over luftvejene i hoved, hals og brystkasse. Hovedet vises fra siden, brystkassen forfra. Trachea deler sig i hovedbronkier, som forgrener sig inde i lungerne. Pleuras to blade og diaphragma er ikke vist.",
    attribution: servier("Conducting Zone", "conducting-zone"),
    regions: [
      { id: "nose", label: "Næsehule", x: 39, y: 20, description: "Det lille rosa rum i hovedets forreste del, over mundåbningen.", detail: "Den øvre luftvej leder luft ind mod svælget. Næseslimhinden medvirker til filtrering, opvarmning og fugtning af luften." },
      { id: "pharynx", label: "Svælg", x: 47, y: 29, description: "Passagen bag næse og mund, før det lodrette rør i halsen.", detail: "Svælget er forbindelsen mellem de øvre hulrum og strubehovedet. Figuren er en oversigt og viser ikke alle beskyttende strukturer i detaljer." },
      { id: "trachea", label: "Trachea", x: 50, y: 48, description: "Det lodrette rør midt i halsen og den øvre brystkasse.", detail: "Trachea leder luft fra larynx til hovedbronkierne. Den hører til de ledende luftveje; den udfører ikke alveolær gasudveksling." },
      { id: "main-bronchi", label: "Hovedbronkier", x: 55, y: 62, description: "Den første store forgrening af det lodrette rør inde i brystkassen.", detail: "Højre og venstre hovedbronkus fører luft til hver sin lunge. Forgreningerne fortsætter gennem mindre bronkier til bronkioler." },
      { id: "right-lung", label: "Højre lunge", x: 37, y: 69, description: "Det rosa organ til venstre i brystkassen på tegningen.", detail: "Patientens højre lunge vises til venstre for betragteren i brystkassens forfra-billede. Den højre lunge har normalt tre lapper; denne oversigt fokuserer på luftvejene." },
      { id: "left-lung", label: "Venstre lunge", x: 67, y: 68, description: "Det rosa organ til højre i brystkassen på tegningen.", detail: "Venstre lunge har normalt to lapper og giver plads til hjertet medialt. Pleuras lag og diaphragma kræver en anden illustration." },
    ],
  },
  "resp-alveoli": {
    id: "resp-alveoli",
    title: "Små luftveje, alveoler og kapillærnet",
    image: require("../../../../assets/theory/resp-alveoli.png"),
    width: 527, height: 718,
    alt: "Forgrenede små luftveje ender i klynger af alveoler. Ved den nederste højre klynge er et rødt og blåt kapillærnet tegnet uden på alveolerne. Luftveje og blodkar er adskilte passager; blodet er ikke blåt i virkeligheden.",
    attribution: servier("Intrapulmonary airways", "intrapulmonary-airways-lungs"),
    regions: [
      { id: "bronchiole", label: "Lille luftvej", x: 22, y: 31, description: "Det lyse, forgrenede rør øverst til venstre, før de runde klynger.", detail: "Luften ledes gennem stadig mindre luftveje mod den respiratoriske zone. Figuren samler flere forgreningsniveauer og er ikke en målfast fremstilling af én bronkiole." },
      { id: "alveoli", label: "Alveoler", x: 72, y: 55, description: "Klyngen af små, lyserøde udposninger i den øvre højre del.", detail: "Alveolerne giver et stort samlet areal til gasudveksling. Det er gennem den tynde barriere mellem alveoleluft og kapillærblod, at ilt og CO₂ diffunderer." },
      { id: "capillary-bed", label: "Kapillærnet", x: 78, y: 84, description: "Det fine røde og blå net omkring klyngen nederst til højre.", detail: "Kapillærerne bringer blod tæt på alveoleluften. Ventilation og perfusion skal begge være til stede for effektiv udveksling; luften løber ikke inde i karrene." },
      { id: "pulmonary-arteriole", label: "Tilførende lungekar", x: 35, y: 49, description: "Det blå kar, som følger luftvejens venstre side ned mod klyngerne.", detail: "Blod ankommer fra lungearteriernes mindre grene til kapillærnettet. Blå er her en undervisningsfarve for blod før iltningen, ikke blodets naturlige farve." },
      { id: "pulmonary-venule", label: "Fraførende lungekar", x: 40, y: 49, description: "Det røde kar ved siden af det blå, langs den centrale luftvej.", detail: "Efter passage gennem kapillærerne samles blodet mod lungevenerne og venstre atrium. Rødt markerer her blod efter gasudveksling; farven er skematisk." },
    ],
  },
  "resp-alveolar-wall": {
    id: "resp-alveolar-wall",
    title: "Alveolevæg og blod-luft-barriere",
    image: require("../../../../assets/theory/resp-alveolar-wall.png"),
    width: 2041, height: 2029,
    alt: "Forstørret skematisk snit gennem en alveole og en tilstødende kapillær. Flade celler danner størstedelen af alveolevæggen; enkelte større grønne celler og en lilla makrofag ses. Røde blodlegemer ligger i karret uden for alveolen. Et tykkere arterielt kar vises øverst til højre. Celletykkelser er overdrevet for at vise forskellene.",
    attribution: {
      creator: "Ryan Kissinger · NIAID Visual & Medical Arts",
      title: "Alveoli · BIOART-000014",
      sourceUrl: "https://bioart.niaid.nih.gov/bioart/14",
      license: "Public domain",
      licenseUrl: "https://bioart.niaid.nih.gov/faqs",
      changes: unchanged,
    },
    regions: [
      { id: "alveolus", label: "Alveolens luftrum", x: 32, y: 54, description: "Det store hvide rum i den nederste venstre del, inden for den tynde væg.", detail: "Luften i alveolen er adskilt fra blodet. Gasser passerer ved diffusion gennem vævslagene mellem de to rum; blod og luft blandes ikke normalt." },
      { id: "type-1", label: "Type I-pneumocyt", x: 21, y: 82, description: "Den lange, tynde orange celle ved bunden af det store hvide rum.", detail: "Type I-celler er flade og dækker størstedelen af alveolernes overflade. Deres tynde cytoplasma bidrager til den korte diffusionsafstand." },
      { id: "type-2", label: "Type II-pneumocyt", x: 61, y: 65, description: "Den grønne, mere fyldige celle med lilla kerne ved rummets højre væg.", detail: "Type II-celler danner surfaktant, som sænker overfladespændingen i alveolerne. De kan også medvirke til reparation af alveoleepitelet." },
      { id: "capillary", label: "Kapillær", x: 31, y: 92, description: "Den smalle hvide passage uden for det store rum, langs billedets nederste del.", detail: "Kapillæren fører blod tæt forbi alveolevæggen. Dens endotel, basalmembraner og alveoleepitel indgår i barrieren mellem blod og luft." },
      { id: "erythrocyte", label: "Erytrocyt", x: 69, y: 78, description: "Den røde, afrundede skive i den skrå passage nederst til højre.", detail: "Hæmoglobin i erytrocytterne binder størstedelen af blodets transporterede ilt. En lille del af ilten findes opløst i plasma." },
      { id: "macrophage", label: "Alveolær makrofag", x: 46, y: 77, description: "Den lilla, uregelmæssige celle med udløbere inde i det store hvide rum.", detail: "Alveolære makrofager optager blandt andet partikler og mikroorganismer. De er forsvarsceller i alveolens miljø, ikke en del af den sammenhængende epitelbarriere." },
      { id: "airway", label: "Luftvej mod alveolen", x: 35, y: 21, description: "Den lodrette hvide passage øverst til venstre, beklædt med flere firkantede celler.", detail: "Figuren samler overgangen fra en lille luftvej til en alveole. Cilier er vist i luftvejen, men alveolernes type I-celler har ikke en sådan ciliebeklædning." },
    ],
  },
  "resp-pleura": {
    id: "resp-pleura",
    assessmentUse: "exploration-only",
    title: "Pleura, brystvæg og diaphragma",
    image: require("../../../../assets/theory/resp-pleura.jpg"),
    width: 1925, height: 1450,
    alt: "Anatomisk udsnit af brystkassen med ribben, interkostalmuskler, en lunge og diaphragma. Et forstørret udsnit til højre viser pleuras indre og ydre blad med et smalt mellemrum. Originalens engelske betegnelser er bevaret. Afstanden mellem pleurabladene er forstørret for at vise relationen.",
    attribution: {
      creator: "OpenStax College / Cenveo",
      title: "2313 The Lung Pleurea · Anatomy & Physiology (2013)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:2313_The_Lung_Pleurea.jpg",
      license: "CC BY 3.0 US",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/us/",
      changes: unchanged,
    },
    regions: [
      { id: "lung", label: "Lunge", x: 46, y: 35, description: "Det store rosa organ bag brystvæggen i hovedfigurens højre side.", detail: "Lungens elastiske væv har en indadrettet tilbagespringstendens. Samspillet med brystvæg, pleura og trykforskelle er afgørende for ventilationen." },
      { id: "diaphragm", label: "Diaphragma · mellemgulv", x: 34, y: 72, description: "Den stribede, kuppelformede muskel under lungen i hovedfiguren.", detail: "Når diaphragma kontraheres ved indånding, bevæger det sig nedad og øger brysthulens volumen. Det adskiller brysthule og bughule." },
      { id: "intercostal-muscles", label: "Interkostalmuskler", x: 22, y: 40, description: "De rosa, stribede felter mellem de lyse, buede knogler til venstre.", detail: "Musklerne mellem ribbenene medvirker til at bevæge og stabilisere brystkassen. Funktionen afhænger af muskellag og respirationsfase." },
      { id: "visceral-pleura", label: "Pleura visceralis", x: 90.5, y: 46.5, description: "Den tynde, lyse grænse nærmest det rosa lungevæv nederst i det forstørrede udsnit.", detail: "Det viscerale pleurablad følger lungens overflade. Det står over for det parietale blad med en tynd væskefilm imellem." },
      { id: "parietal-pleura", label: "Pleura parietalis", x: 90.5, y: 31.1, description: "Den lyse linje nærmest brystvæggen ved den øverste vandrette pil i udsnittet.", detail: "Det parietale pleurablad beklæder indersiden af brystvæggen, diaphragma og mediastinum. Det er ikke samme lag som pleura på lungens overflade." },
      { id: "pleural-space", label: "Pleurahule", x: 91.9, y: 47, description: "Den smalle stribe mellem de to lyse lag i det forstørrede udsnit.", detail: "Normalt ligger pleurabladene tæt med lidt væske imellem. Figuren overdriver afstanden; hulen er ikke normalt et stort luftfyldt rum." },
    ],
  },
  "neuro-brain": {
    id: "neuro-brain",
    title: "Hjernens ydre opbygning",
    image: require("../../../../assets/theory/neuro-brain.png"),
    width: 580, height: 592,
    alt: "Hjernen set fra siden. Den foldede storhjerne fylder mest; lillehjernen ligger bagtil og forneden, til venstre i tegningen. Hjernestammen fortsætter nedad foran lillehjernen. Figuren viser ydre form, ikke præcise funktionelle grænser eller et billeddiagnostisk snit.",
    attribution: servier("Brain", "smart-brain-overview"),
    regions: [
      { id: "cerebrum", label: "Storhjerne", x: 59, y: 31, description: "Den største, foldede del øverst i figuren.", detail: "Storhjernen indgår blandt andet i bevidst oplevelse, sprog, bevægelsesplanlægning og bearbejdning af sanseindtryk. Funktionerne bygger på netværk, ikke på én enkelt plet for hver opgave." },
      { id: "cerebellum", label: "Lillehjerne", x: 30, y: 70, description: "Den mindre, tæt foldede del nederst til venstre, bag den nedadgående stilk.", detail: "Lillehjernen bidrager til timing, koordination og tilpasning af bevægelser samt balance. Den sammenholder løbende planlagte og faktiske bevægelser." },
      { id: "brainstem", label: "Hjernestamme", x: 46, y: 83, description: "Den aflange del, der fortsætter nedad foran den lille, foldede del.", detail: "Hjernestammen forbinder hjernen med rygmarven og rummer blandt andet kredsløb for respiration, vågenhed og hjernenervefunktioner." },
    ],
  },
  "neuro-brain-sagittal": {
    id: "neuro-brain-sagittal",
    title: "Hjernen i et medialt snit",
    image: require("../../../../assets/theory/neuro-brain-sagittal.png"),
    width: 539, height: 488,
    alt: "Medialt snit gennem hjernen, hvor fortil er til højre. Forskellige farver adskiller hjernebjælke, thalamus, hypothalamus og hypofyse. Lillehjernen ligger bag hjernestammen, som fortsætter mod rygmarven. Farverne er ikke vævets naturlige farver.",
    attribution: servier("Brain", "whole-brain"),
    regions: [
      { id: "cerebrum", label: "Storhjerne", x: 77, y: 22, description: "Den store grå, foldede del omkring de farvede strukturer.", detail: "Snittet viser en del af storhjernens indvendige relationer. Den yderste grå substans er hjernebarken, mens ledningsbaner ligger dybere." },
      { id: "corpus-callosum", label: "Corpus callosum · hjernebjælke", x: 61, y: 30, description: "Den brede, laksefarvede bue over den røde ovale struktur.", detail: "Hjernebjælken består af nervefibre, som forbinder de to storhjernehalvdele. Den er hvid substans, selv om den er farvelagt rosa i figuren." },
      { id: "thalamus", label: "Thalamus", x: 52, y: 45, description: "Den røde, ovale struktur nær midten, under den brede bue.", detail: "Thalamus indgår i videresendelse og bearbejdning af blandt andet sanseinformation til hjernebarken. Den har også forbindelser med motoriske og vågenhedsrelaterede kredsløb." },
      { id: "hypothalamus", label: "Hypothalamus", x: 57, y: 54, description: "Det lille, blågrønne område under den røde ovale struktur og over den hængende grønne del.", detail: "Hypothalamus bidrager til regulering af temperatur, væske, appetit og hormonelle funktioner. Den forbinder nerve- og hormonsystemet gennem blandt andet hypofysen." },
      { id: "pituitary", label: "Hypofyse", x: 62, y: 63, description: "Den lille, grønne struktur, der hænger under hjernens centrale dele.", detail: "Hypofysen frigiver hormoner med flere forskellige målorganer. Forlappens og baglappens hormonproduktion og frigivelse styres på forskellige måder." },
      { id: "cerebellum", label: "Lillehjerne", x: 25, y: 73, description: "Den foldede brunrosa del nederst til venstre, med et lyst forgrenet indre.", detail: "Det mediale snit viser lillehjernens foldede overflade og forgrenede hvide substans. Lillehjernen bidrager blandt andet til koordination og motorisk læring." },
      { id: "brainstem", label: "Hjernestamme", x: 45, y: 74, description: "Den lyserøde, nedadgående del foran den foldede struktur nederst til venstre.", detail: "Hjernestammen omfatter midthjerne, pons og medulla oblongata. Her passerer baner mellem hjerne og rygmarv, og her findes flere livsvigtige reguleringskredsløb." },
      { id: "spinal-cord", label: "Overgang til rygmarv", x: 42, y: 96, description: "Den smalle fortsættelse ned gennem figurens nederste kant.", detail: "Rygmarven fortsætter fra medulla oblongata og leder information mellem hjerne og krop. Det meste af rygmarven ligger uden for billedet." },
    ],
  },
  "neuro-neuron": {
    id: "neuro-neuron",
    title: "Nervecelle med myeliniseret axon",
    image: require("../../../../assets/theory/neuro-neuron.png"),
    width: 2657, height: 5005,
    alt: "Detaljeret skematisk nervecelle. Mange gule dendritter går ud fra en cellekrop med synlig kerne og organeller. Ét langt axon fortsætter nedad, omgivet af lilla myelinsegmenter med mellemrum. Nederst deler axonet sig i terminaler. Figuren er ikke målfast og repræsenterer ikke alle typer nerveceller.",
    attribution: servier("Neuron", "neuron"),
    regions: [
      { id: "dendrites", label: "Dendritter", x: 30, y: 27, description: "De forgrenede gule udløbere omkring den store, øvre cellekrop.", detail: "Dendritter modtager mange af nervecellens synaptiske input. De lokale påvirkninger indgår i cellens samlede elektriske respons." },
      { id: "soma", label: "Cellekrop · soma", x: 56, y: 40, description: "Den brede gule del omkring de indre strukturer, før den lange nedadgående udløber.", detail: "Cellekroppen rummer kernen og mange organeller, som vedligeholder nervecellen. Dens struktur adskiller sig fra den lange ledende udløber." },
      { id: "nucleus", label: "Cellekerne", x: 55, y: 30, description: "Den store, runde lilla struktur inde i den øvre del af cellen.", detail: "Kernen rummer DNA og medvirker til styring af genudtryk. Den er ikke selve stedet, hvor et aktionspotentiale løber langs axonet." },
      { id: "axon", label: "Axon", x: 53.6, y: 65, description: "Den smalle gule kerne gennem midten af de nederste lilla segmenter.", detail: "Axonet leder aktionspotentialer mod terminalerne. Den viste nervecelle har myelin omkring dele af axonet; mange axoner er anderledes opbygget." },
      { id: "myelin", label: "Myelinskede", x: 56, y: 57, description: "Det lilla omslag omkring den lange udløber, neden for cellekroppen.", detail: "Myelin isolerer axonmembranen mellem indsnøringerne og øger ledningshastigheden. Myelin dannes af gliaceller, ikke af axonet alene." },
      { id: "node", label: "Ranviersk indsnøring", x: 53.6, y: 61, description: "Det lille mellemrum mellem to lilla omslag, hvor den gule udløber er fri.", detail: "Ved indsnøringerne regenereres aktionspotentialet i myeliniserede axoner. Myelinen gør, at strømmen kan påvirke næste indsnøring hurtigt." },
      { id: "terminals", label: "Axonterminaler", x: 71, y: 96, description: "De udvidede gule ender på forgreningerne helt nederst.", detail: "Ved kemiske synapser frigiver terminalen neurotransmitter, som påvirker receptorer på den næste celle. Selve synapsekløften og modtagercellen er ikke vist her." },
    ],
  },
  "locomotor-bone": {
    id: "locomotor-bone",
    title: "En rørknogles opbygning",
    image: require("../../../../assets/theory/locomotor-bone.png"),
    width: 227, height: 989,
    alt: "Rørknogle med ledbrusk ved enderne. En åbning i skaftet viser marvhule og blodkar; et fligformet yderlag er løftet til side. Ved den øverste ende ses porøst, trabekulært knoglevæv. Snittet samler flere detaljer og er ikke et klinisk billede af en skade.",
    attribution: servier("Bone structure", "smart-bone"),
    regions: [
      { id: "spongy", label: "Spongiøs knogle", x: 68, y: 7, description: "Det porøse, plettede væv inde i den øverste afrundede ende.", detail: "Spongiøs knogle består af trabekler med rum imellem. Vævet bidrager til styrke med relativt lav vægt; rummene kan indeholde knoglemarv." },
      { id: "compact", label: "Kompakt knogle", x: 30, y: 47, description: "Den tætte, lysegule væg langs venstre side af skaftets åbning.", detail: "Den kompakte knogle danner en tæt ydre skal, som især er tydelig i skaftet. Levende knoglevæv ombygges løbende." },
      { id: "marrow", label: "Marvhule", x: 44, y: 55, description: "Det centrale hulrum i skaftet med en lyserød cylinder i åbningen.", detail: "Marvhulen indeholder knoglemarv. Marvens sammensætning varierer med alder og lokalisation; figurens rosa farve angiver ikke i sig selv rød eller gul marv." },
      { id: "periosteum", label: "Periost · knoglehinde", x: 35, y: 67, description: "Det tynde lag, der er tegnet løftet til side fra skaftets yderside.", detail: "Periost beklæder knoglens yderside uden for ledfladerne og har kar og nerver. Det bidrager til knoglens ernæring, vækst og reparation." },
      { id: "cartilage", label: "Ledbrusk", x: 93, y: 9, description: "Det blå lag langs højre kant af den øverste afrundede ende.", detail: "Ledbrusken dækker den belastede ledflade og giver en glat kontaktflade. Den adskiller sig fra periost og har ikke samme direkte blodforsyning som knoglevævet." },
      { id: "blood-vessels", label: "Blodkar i knoglen", x: 40, y: 42, description: "De røde og blå forgreninger i skaftets øverste åbning.", detail: "Knoglen har en blodforsyning, som leverer ilt og næringsstoffer. Et knoglebrud kan derfor ledsages af blødning fra knogle og omgivende væv." },
    ],
  },
  "locomotor-joint": {
    id: "locomotor-joint",
    title: "Et synovialled i snit",
    image: require("../../../../assets/theory/locomotor-joint.png"),
    width: 261, height: 482,
    alt: "Skematisk snit gennem et normalt synovialled. To knogleender er dækket af lyseblå ledbrusk og adskilt af en smal ledhule. En kapsel omgiver leddet, med en indre synovialbeklædning. Ledhulen og vævslagene er fremhævet og ikke målfast vist.",
    attribution: servier("Normal joint", "normal-joint"),
    regions: [
      { id: "cartilage", label: "Ledbrusk", x: 49, y: 49, description: "Det lyseblå lag langs den øverste knogles nederste flade.", detail: "Den glatte brusk fordeler belastning og begrænser friktion. Den ernæres blandt andet ved diffusion fra ledvæsken og har ingen direkte blodforsyning som knoglevæv." },
      { id: "joint-space", label: "Ledhule med synovialvæske", x: 49, y: 51, description: "Den smalle rosa spalte mellem de to lyseblå ledflader.", detail: "Synovialvæsken smører kontaktfladerne. Tegningen gør spalten tydelig, men viser ikke et normalt led som et stort tomt hulrum." },
      { id: "capsule", label: "Ledkapsel", x: 94, y: 46, description: "Det yderste grå lag, som buer omkring leddet til højre.", detail: "Kapslens fibrøse del omslutter og stabiliserer leddet. Andre stabiliserende strukturer, som særlige ledbånd, er ikke vist i dette generelle snit." },
      { id: "synovium", label: "Synovialmembran", x: 87, y: 44, description: "Det rosa lag på indersiden af den grå kapsel til højre.", detail: "Synovialmembranen beklæder kapslens inderside uden at dække ledbrusken. Den medvirker til dannelse og vedligeholdelse af ledvæsken." },
      { id: "spongy", label: "Spongiøs knogle", x: 49, y: 31, description: "Det gulbrune, porøse område inde i den øverste knogleende.", detail: "Trabekulært knoglevæv ligger under ledfladen. Det er en anden vævstype end den glatte brusk, der vender ind mod ledhulen." },
    ],
  },
  "locomotor-muscle": {
    id: "locomotor-muscle",
    title: "Muskelbug og sener",
    image: require("../../../../assets/theory/locomotor-muscle.png"),
    width: 240, height: 889,
    alt: "En skeletmuskel med to øvre senede tilhæftninger, en rød muskelbug og en lys sene nederst. Lange fiberbundter er synlige. Knogler, led, nerver og blodkar er udeladt, så figuren ikke viser en bestemt bevægelse eller et komplet led.",
    attribution: servier("Muscle", "smart-muscle"),
    regions: [
      { id: "muscle-belly", label: "Muskelbug", x: 57, y: 49, description: "Den brede, røde del midt i figuren, med langsgående fibre.", detail: "Muskelbugen består af muskelfibre og bindevæv. Fibrenes kontraktion udvikler kraft, som kan overføres gennem senerne." },
      { id: "proximal-tendon", label: "Øvre senede tilhæftning", x: 40, y: 8, description: "Det smalle, lyse væv øverst til venstre, før det røde væv bliver bredt.", detail: "Sener er kollagenrigt bindevæv, der overfører musklens kraft til tilhæftningen. Figuren viser ingen knogle, så et specifikt udspring kan ikke aflæses her." },
      { id: "distal-tendon", label: "Nedre sene", x: 55, y: 98, description: "Det lyse, tilspidsede væv i figurens nederste ende.", detail: "Senen fortsætter fra musklens bindevæv og kan trække i den tilhæftede knogle. En sene forbinder typisk muskel og knogle; et ledbånd forbinder knogler omkring et led." },
    ],
  },
  "locomotor-fibers": {
    id: "locomotor-fibers",
    title: "Muskelfibre og myofibriller",
    image: require("../../../../assets/theory/locomotor-fibers.png"),
    width: 1105, height: 485,
    alt: "Flere lange skeletmuskelfibre med perifere kerner ses på langs og i tværsnit. Én fiber er trukket frem mod højre, hvor tværstribning og mange små myofibriller i endefladen er fremhævet. De forskellige størrelsesniveauer er skematiske.",
    attribution: servier("Muscle fiber", "smart-muscles"),
    regions: [
      { id: "muscle-fiber", label: "Muskelfiber", x: 88, y: 73, description: "Den enkelte, lange cylinder, som er trukket frem til højre.", detail: "En skeletmuskelfiber er én lang muskelcelle med flere kerner. Den indeholder mange myofibriller; en muskelfiber er derfor ikke det samme som en myofibril." },
      { id: "nuclei", label: "Cellekerner", x: 33, y: 46, description: "De ovale fordybninger langs overfladen af de lange celler til venstre.", detail: "Modne skeletmuskelfibre har flere cellekerner, som ligger perifert. Figuren fremhæver kun nogle af dem." },
      { id: "striations", label: "Tværstribning", x: 83, y: 72, description: "De mørke og lyse tværgående bånd på den fremtrukne cylinder.", detail: "Striberne skyldes den regelmæssige organisering af de kontraktile proteiner. Når musklen forkortes, glider filamenterne forbi hinanden; de bliver ikke selv kortere." },
      { id: "myofibrils", label: "Myofibriller", x: 96, y: 72, description: "De mange små, runde profiler i endefladen helt til højre.", detail: "Myofibriller er lange kontraktile strukturer inde i muskelfiberen. De er opbygget af gentagne sarkomerer med blandt andet aktin og myosin." },
    ],
  },
  "renal-kidney": {
    id: "renal-kidney",
    title: "Nyrer, kar og afløb",
    image: require("../../../../assets/theory/renal-kidney.png"),
    width: 717, height: 410,
    alt: "Begge nyrer er vist i snit med store kar mellem sig. Indeni ses en ydre rand, lysere nyrepyramider og et tragtformet samlesystem, som fortsætter i hver sin ureter. Røde og blå kar går til og fra nyrerne; anatomiske proportioner er forenklet.",
    attribution: servier("Kidney", "kidney-overview"),
    regions: [
      { id: "cortex", label: "Nyrebark · cortex", x: 96.9, y: 51, description: "Det yderste rosa vævsbånd lige inden for den mørke kant på nyren til højre.", detail: "Nyrebarken rummer blandt andet glomeruli og snoede tubulusafsnit. Bark og marv er sammenhængende dele af nyrevævet, ikke adskilte organer." },
      { id: "medulla", label: "Nyremarv · medulla", x: 84, y: 22, description: "En af de lyse, trekantede områder inde i nyren til højre.", detail: "Nyremarvens pyramider indeholder blandt andet Henles slynger og samlerør. Strukturen bidrager til nyrens mulighed for at koncentrere urinen." },
      { id: "pelvis", label: "Nyrebækken", x: 69, y: 54, description: "Det gule, tragtformede hulrum mod indersiden af nyren til højre.", detail: "Nyrebækkenet samler urin fra nyrekalices og leder den videre til ureter. Det er et afløbssystem, ikke selve filtrationsstedet." },
      { id: "ureter", label: "Ureter · urinleder", x: 66, y: 88, description: "Det smalle gule rør, som fortsætter nedad fra den højre nyre på tegningen.", detail: "Ureter transporterer urin fra nyrebækkenet til blæren. Ureter og urethra er forskellige strukturer; urethra fører fra blæren til ydersiden." },
      { id: "renal-artery", label: "Nyrearterie", x: 62, y: 38, description: "Det røde kar fra midtens røde hovedkar ind mod nyren til højre.", detail: "Nyrearterien bringer blod fra aorta til nyrens kar. Kun en del af plasmaet filtreres under en passage; blodcellerne fortsætter normalt i karrene." },
      { id: "renal-vein", label: "Nyrevene", x: 35, y: 46, description: "Det blå kar mellem nyren til venstre og det store blå kar i midten.", detail: "Nyrevenen fører blod tilbage til vena cava inferior. Den er ikke en passage for urin." },
    ],
  },
  "renal-nephron": {
    id: "renal-nephron",
    title: "Nefron og tilhørende blodkar",
    image: require("../../../../assets/theory/renal-nephron.png"),
    width: 570, height: 825,
    alt: "Et nefron er vist skematisk med en kapillærnøgle i en kapsel øverst til venstre. Et gult tubulussystem snor sig, går ned i en lang slynge og fortsætter til et samlerør til højre. Røde og blå kar løber uden om tubuli. Figurens længder, forløb og farver er forenklet.",
    attribution: servier("Nephron", "smart-nephron"),
    regions: [
      { id: "glomerulus", label: "Glomerulus", x: 26, y: 17, description: "Den røde karnøgle inde i den gule skål øverst til venstre.", detail: "Glomerulus er et kapillærnet, hvor væske og små opløste stoffer filtreres over i kapselrummet. Blodceller og størstedelen af plasmaproteinerne tilbageholdes normalt." },
      { id: "bowman", label: "Bowmans kapsel", x: 18, y: 18, description: "Den skålformede gule struktur, som omslutter den røde karnøgle.", detail: "Kapselrummet modtager filtratet fra glomerulus. Herfra løber filtratet ind i tubulussystemet; det er endnu ikke færdig urin." },
      { id: "proximal", label: "Proksimal tubulus", x: 35, y: 3.8, description: "Det snoede gule rør øverst, umiddelbart efter skålen til venstre.", detail: "Den proksimale tubulus reabsorberer en stor del af det filtrerede vand og mange opløste stoffer. Ved normale koncentrationer reabsorberes blandt andet næsten al filtreret glukose." },
      { id: "loop", label: "Henles slynge", x: 57.5, y: 75.2, description: "Den lange gule U-formede bøjning ned gennem figurens midte.", detail: "De forskellige egenskaber i slyngens nedadgående og opadgående afsnit bidrager til koncentrationsgradienten i nyremarven. Vand og salt håndteres forskelligt i afsnittene." },
      { id: "distal", label: "Distal tubulus", x: 72, y: 16, description: "Det snoede gule rør øverst til højre, før det længere forløb mod det store rør.", detail: "Den distale tubulus indgår i finregulering af blandt andet elektrolytter. Hormoner påvirker transporten i forskellige dele af det distale nefron." },
      { id: "collecting-duct", label: "Samlerør", x: 92, y: 79, description: "Det brede, næsten lodrette gule rør langs figurens højre kant.", detail: "Samlerøret modtager væske fra flere nefroner. ADH kan øge vandpermeabiliteten, så mere vand reabsorberes, hvis der er en passende osmotisk gradient." },
      { id: "peritubular-vessels", label: "Kar omkring tubuli", x: 55, y: 49, description: "De røde og blå forgreninger omkring den lange gule slynge.", detail: "Stoffer og vand, som reabsorberes fra tubuli, føres tilbage til blodet. Sekretion går den modsatte vej: fra blod og interstitium til tubulusvæsken." },
    ],
  },
  "gi-digestive": {
    id: "gi-digestive",
    title: "Fordøjelseskanalens sammenhæng",
    image: require("../../../../assets/theory/gi-digestive.png"),
    width: 665, height: 2499,
    alt: "Samlet oversigt fra mund og svælg til spiserør, ventrikel, tarm og rectum. Lever, galdeblære og pancreas ligger ved den øvre del af kanalen. Hovedet ses fra siden, bugorganerne forfra. Placeringer er forenklet for at vise forbindelser; fremstillingen er ikke målfast.",
    attribution: servier("Complete digestive apparatus", "complete-overview-digestive-apparatus"),
    regions: [
      { id: "mouth", label: "Mundhule", x: 34, y: 20, description: "Rummet i hovedets nederste forreste del øverst på figuren.", detail: "Føden bearbejdes mekanisk og blandes med spyt, før den synkes. Mundhulen indgår i både fordøjelse og passage af luft." },
      { id: "oesophagus", label: "Oesophagus · spiserør", x: 54, y: 34, description: "Det lange, smalle rosa rør fra halsen til organerne længere nede.", detail: "Peristaltiske bevægelser fører føden mod ventriklen. Transporten afhænger derfor ikke kun af tyngdekraften." },
      { id: "stomach", label: "Ventrikel · mavesæk", x: 72, y: 59, description: "Det store buede rosa hulorgan lige under den brede mørke struktur.", detail: "Ventriklen opbevarer og blander føden og bidrager med syre og enzymer. Den leverer indholdet videre til duodenum i mindre portioner." },
      { id: "liver", label: "Lever", x: 29, y: 51, description: "Den brede mørkrosa struktur øverst til venstre i bugorganernes del.", detail: "Leveren bearbejder næringsstoffer, danner blandt andet plasmaproteiner og producerer galde. Den er ikke en del af det rør, som føden passerer igennem." },
      { id: "pancreas", label: "Pancreas · bugspytkirtel", x: 42, y: 66, description: "Det gule væv i bøjningen under mavesækken.", detail: "Pancreas har både en eksokrin funktion med fordøjelsessekret til tarmen og en endokrin funktion med hormoner til blodet." },
      { id: "small-intestine", label: "Tyndtarm", x: 48, y: 80, description: "De sammenfoldede rosa tarmslynger centralt i den nederste del.", detail: "En stor del af fordøjelsen og optagelsen af næringsstoffer foregår i tyndtarmen. Dens slimhinde har et stort overfladeareal, som ikke er vist i denne oversigt." },
      { id: "colon", label: "Colon · tyktarm", x: 87, y: 80, description: "Det bredere, segmenterede rør langs ydersiden af de centrale tarmslynger.", detail: "Colon optager blandt andet vand og elektrolytter og medvirker til dannelse af fæces. Det er ikke hovedstedet for optagelse af de fleste næringsstoffer." },
      { id: "rectum", label: "Rectum · endetarm", x: 49, y: 95, description: "Det sidste brede rosa rør nederst, før figurens spidse afslutning.", detail: "Rectum fungerer som midlertidigt reservoir før defækation. Det fortsætter til analkanalen, som ikke er vist i detaljer." },
    ],
  },
  "gi-liver": {
    id: "gi-liver",
    title: "Lever, galdeblære og galdevej",
    image: require("../../../../assets/theory/gi-liver.png"),
    width: 550, height: 423,
    alt: "Leveren ses fra en vinkel, hvor galdeblæren på undersiden er synlig. Galdeblæren og de større galdeveje er grønne; røde og blå kar ses ved leverporten. Det meste af mavesæk, tarm og de små intrahepatiske galdegange er udeladt.",
    attribution: servier("Liver and gallbladder", "liver-and-gallbladder"),
    regions: [
      { id: "liver", label: "Lever", x: 31, y: 27, description: "Det store mørkrosa organ, som fylder det meste af billedets øverste del.", detail: "Hepatocytterne producerer galde og udfører mange stofskiftefunktioner. Galden produceres i leveren, mens galdeblæren opbevarer og koncentrerer den." },
      { id: "gallbladder", label: "Galdeblære", x: 25, y: 59, description: "Den grønne pæreformede sæk på undersiden til venstre for midten.", detail: "Galdeblæren opbevarer og koncentrerer galde mellem måltider. Galde indgår i fordøjelsen og optagelsen af fedt; den er ikke et fordøjelsesenzym." },
      { id: "bile-duct", label: "Galdegang", x: 41, y: 77, description: "Det smalle grønne rør, som fortsætter nedad fra den grønne sæk og leverporten.", detail: "Galdevejene leder galde fra lever og galdeblære mod duodenum. Illustrationen viser ikke hele forløbet eller alle samlinger mellem gangene." },
    ],
  },
  "endocrine-pancreas": {
    id: "endocrine-pancreas",
    title: "Pancreas og udførselsgang",
    image: require("../../../../assets/theory/endocrine-pancreas.png"),
    width: 562, height: 460,
    alt: "Pancreas ligger på tværs, med hovedet i duodenums C-formede bue og halen mod milten. En åbning viser den forgrenede udførselsgang i det gule kirtelvæv. Store kar ligger bag kirtlen. Den endokrine øfunktion kan ikke identificeres i dette makroskopiske billede.",
    attribution: servier("Pancreas Anatomy and Physiology", "pancreas-anatomy-and-physiology-2"),
    regions: [
      { id: "pancreas", label: "Pancreas · bugspytkirtel", x: 68, y: 40, description: "Det gule, aflange kirtelvæv, som løber fra venstre mod højre.", detail: "Pancreas består hovedsageligt af eksokrint kirtelvæv og udførselsgange. De små endokrine øer ligger spredt i vævet og kræver en anden forstørrelse at vise." },
      { id: "pancreatic-duct", label: "Pancreas' udførselsgang", x: 45, y: 39, description: "Det grønligt tegnede, forgrenede rør inde i kirtlens åbne del.", detail: "Udførselsgangen leder fordøjelsessekret til duodenum. Insulin og glukagon udskilles til blodet, ikke gennem denne gang." },
      { id: "duodenum", label: "Duodenum · tolvfingertarm", x: 20, y: 56, description: "Det rosa C-formede hulorgan omkring kirtlens venstre ende.", detail: "Duodenum modtager indhold fra ventriklen samt galde og bugspyt. Det er den første del af tyndtarmen." },
      { id: "spleen", label: "Milt", x: 88, y: 21, description: "Det mørklilla organ ved den gule kirtels højre ende i billedet.", detail: "Milten ligger tæt ved pancreas' hale og indgår blandt andet i immunfunktion og håndtering af blodceller. Den er ikke en del af pancreas og danner ikke bugspyt." },
    ],
  },
  "endocrine-islet": {
    id: "endocrine-islet",
    title: "Endokrint og eksokrint væv i pancreas",
    image: require("../../../../assets/theory/endocrine-islet.png"),
    width: 354, height: 382,
    alt: "Skematisk vævsudsnit af pancreas. En central celleø omgives af små kirtelrosetter med udførselsgange. Små kar ligger mellem strukturerne. Øens celler har forskellige farver, men farverne bruges ikke her til at identificere bestemte hormonproducerende celletyper.",
    attribution: servier("Pancreas – Islet of Langerhans", "islet-of-langerhans"),
    regions: [
      { id: "islet", label: "Langerhansk ø", x: 48, y: 52, description: "Den store centrale gruppe af rosa og farvede celler.", detail: "De endokrine øer rummer blandt andet insulinproducerende betaceller og glukagonproducerende alfaceller. Hormonerne udskilles til blodet; de enkelte celletyper kan ikke afgøres sikkert ud fra figurens utekstede farver." },
      { id: "acini", label: "Eksokrine acini", x: 74, y: 68, description: "Rosetten af gule celler omkring et lille centrum nederst til højre.", detail: "Acinuscellerne producerer fordøjelsesenzymer, som ledes gennem gangsystemet mod duodenum. Acini er funktionelt forskellige fra de endokrine øer." },
      { id: "duct", label: "Lille udførselsgang", x: 13.5, y: 27, description: "Det smalle orange rør, der fortsætter ud fra rosetten øverst til venstre.", detail: "Udførselsgange fører eksokrint sekret væk fra kirtelcellerne. De er ikke den vej, som insulin tager ud i kredsløbet." },
      { id: "capillary", label: "Lille blodkar", x: 55, y: 31, description: "Den lille røde, ovale profil lige over den centrale cellegruppe.", detail: "Blodkar forsyner vævet og transporterer hormoner væk fra de endokrine celler. Figuren viser udvalgte tværsnit og ikke et komplet sammenhængende karnet." },
    ],
  },
  "endocrine-thyroid": {
    id: "endocrine-thyroid",
    title: "Thyroidea på halsens forside",
    image: require("../../../../assets/theory/endocrine-thyroid.png"),
    width: 539, height: 488,
    alt: "Halsens forside med skjoldbruskkirtlens to rosa lapper omkring den øvre del af trachea. Den blå skjoldbrusk ligger ovenfor. Huden er gjort gennemsigtig i tegningen for at vise placeringen; biskjoldbruskkirtlerne er ikke vist.",
    attribution: servier("Normal thyroid", "normal-thyroid"),
    regions: [
      { id: "thyroid", label: "Thyroidea · skjoldbruskkirtel", x: 43, y: 70, description: "Den rosa lap til venstre for det midterste rør, under den blå struktur.", detail: "Skjoldbruskkirtlen består normalt af to lapper forbundet af en isthmus. Den danner blandt andet T₄ og T₃, som påvirker kroppens stofskifte. Lappen til venstre i tegningen er personens højre." },
      { id: "laryngeal-cartilage", label: "Skjoldbrusk", x: 50, y: 54, description: "Den blå skjoldformede struktur øverst i halsens anatomiske udsnit.", detail: "Skjoldbrusken er en del af larynx. Skjoldbrusk og skjoldbruskkirtel er to forskellige strukturer, selv om navnene ligner hinanden." },
      { id: "trachea", label: "Trachea", x: 50, y: 86, description: "Det blå rør med vandrette ringe, som fortsætter ned under den rosa kirtel.", detail: "Trachea leder luft mod bronkierne. Kirtlen ligger omkring dens øvre del og er ikke et rum, som luften skal passere igennem." },
    ],
  },
  "endocrine-adrenal": {
    id: "endocrine-adrenal",
    title: "Binyrebark og binyremarv",
    image: require("../../../../assets/theory/endocrine-adrenal.png"),
    width: 636, height: 661,
    alt: "Forstørret skematisk udsnit af en binyre. Under kapslen ses tre forskelligt farvede barkzoner: små grupper yderst, lange blå cellesøjler og grønne grupper længere inde. Den gule marv ligger nederst med kar og nervefibre. Lagtykkelser og farver er forenklede; nyrens placering ses ikke.",
    attribution: servier("Adrenal gland", "adrenal-mid-sagittal"),
    regions: [
      { id: "cortex", label: "Binyrebark", x: 83, y: 43, description: "Det brede område af lilla, blå og grønne cellelag under det lyse yderlag.", detail: "Binyrebarken danner steroidhormoner. Dens tre zoner har forskellige hovedprodukter og reguleres ikke alle på samme måde." },
      { id: "glomerulosa", label: "Zona glomerulosa", x: 65, y: 22, description: "De små lilla cellegrupper umiddelbart under det yderste lyse lag.", detail: "Den yderste barkzone danner mineralokortikoider, især aldosteron. Reguleringen er tæt knyttet til renin-angiotensin-systemet og kaliumkoncentrationen." },
      { id: "fasciculata", label: "Zona fasciculata", x: 63, y: 44, description: "De lange, blå cellesøjler i den brede midterste zone.", detail: "Den midterste barkzone danner især glukokortikoider som kortisol. ACTH fra hypofysen indgår i reguleringen." },
      { id: "reticularis", label: "Zona reticularis", x: 63.5, y: 62.9, description: "De grønne cellegrupper under de lange blå søjler.", detail: "Den inderste barkzone danner blandt andet binyreandrogener. Zonen tilhører stadig barken og skal skelnes fra den underliggende marv." },
      { id: "medulla", label: "Binyremarv", x: 63, y: 80, description: "De gule cellegrupper nær den store blå passage nederst.", detail: "Marvens kromaffine celler frigiver katekolaminer, især adrenalin, til blodet. Marven aktiveres af det sympatiske nervesystem og er funktionelt forskellig fra barken." },
      { id: "sympathetic-fibres", label: "Sympatiske nervefibre", x: 47.4, y: 87, description: "De tynde gule forgreninger, som kommer ind fra venstre mod cellerne nederst.", detail: "Præganglionære sympatiske fibre påvirker de kromaffine celler. Hormonerne frigives til blodet; de løber ikke ud gennem en udførselsgang som bugspyt." },
    ],
  },
} satisfies Record<string, MedicalIllustration>;

export type FoundationIllustrationId = keyof typeof foundationIllustrations;

/** Hashes and dimensions of the unchanged original files; no runtime network dependency. */
export const foundationIllustrationIntegrity = {
  "body-cell": {
    "sha256": "4ada76535b4627c0e0949614bd9394db9c1d5d7c059599e5ed3d5c527cf24b02",
    "width": 5494,
    "height": 3459,
    "bytes": 3048207
  },
  "body-membrane": {
    "sha256": "436b434e20dea7030d69f8089e9b9f01cc1d70cce2111997f6d92120a114377a",
    "width": 625,
    "height": 227,
    "bytes": 112364
  },
  "body-orientation": {
    "sha256": "682843af6d775bead38c7ddd7d41117655670f9ddc7866047729b06f9f6f92bc",
    "width": 499,
    "height": 1191,
    "bytes": 224135
  },
  "resp-airways": {
    "sha256": "71d8b6759f368831aedd2b64e766495fd97709d2d8e1e774486c6a3b94f61e80",
    "width": 876,
    "height": 653,
    "bytes": 217387
  },
  "resp-lungs": {
    "sha256": "1d7fdc14543bb88632c814bdae4a643e9bacd4be06adce53d983bd734c14a519",
    "width": 443,
    "height": 545,
    "bytes": 49628
  },
  "resp-alveoli": {
    "sha256": "f762d720cbd0b2762419d5bdf8deef99b644d22399d9a4c512a7401ef5a47c07",
    "width": 527,
    "height": 718,
    "bytes": 146140
  },
  "resp-alveolar-wall": {
    "sha256": "0844bbdecb2a89ec9b568219473a046266bcc3a879052b4735f73f88d022b5f0",
    "width": 2041,
    "height": 2029,
    "bytes": 576190
  },
  "resp-pleura": {
    "sha256": "688d885d0ecb300c1dc3984a0b42a129f2c6ead6514839189b0824149e6dc135",
    "width": 1925,
    "height": 1450,
    "bytes": 865581
  },
  "neuro-brain": {
    "sha256": "80906dee37b63b8817d16dffcd870101ed9ca70ed0b49528aa8ddc92fc94db65",
    "width": 580,
    "height": 592,
    "bytes": 202249
  },
  "neuro-brain-sagittal": {
    "sha256": "6d8ffdd7dcb2a31a4db7612b78d706a4ec28ec86c3abf0daa85d332897e47411",
    "width": 539,
    "height": 488,
    "bytes": 112946
  },
  "neuro-neuron": {
    "sha256": "4e33cf7e3486e2464016c03d639df394efcfe9cf80a6e36ba422f1fb90e4c513",
    "width": 2657,
    "height": 5005,
    "bytes": 1006044
  },
  "locomotor-bone": {
    "sha256": "c9db0e4792b3a3bc4a02041ad35b0bb8a62ce2f57bc6b7e4569c682dd8e22ce4",
    "width": 227,
    "height": 989,
    "bytes": 88598
  },
  "locomotor-joint": {
    "sha256": "8124342bc46c1f350cd5cb2490dc1a72a69c2117d35085cd14c3b035fd70fd27",
    "width": 261,
    "height": 482,
    "bytes": 84839
  },
  "locomotor-muscle": {
    "sha256": "f275e88f30031ecea676e349fb7d050b18d56a795adf8a4d1f87ef9c0b703d17",
    "width": 240,
    "height": 889,
    "bytes": 47867
  },
  "locomotor-fibers": {
    "sha256": "b3e8e99c22ae0e1814a51dd5a430164530eb9d69d87925e243023877cf6ee013",
    "width": 1105,
    "height": 485,
    "bytes": 145872
  },
  "renal-kidney": {
    "sha256": "ba1b9421b2ddf4f96647d25587402a51af888d40b3ef21c7fd436d52187f661d",
    "width": 717,
    "height": 410,
    "bytes": 187849
  },
  "renal-nephron": {
    "sha256": "31b06efdd108e7f8f276867dcb256be83e6cae477bac94b5ee6799f967291542",
    "width": 570,
    "height": 825,
    "bytes": 101988
  },
  "gi-digestive": {
    "sha256": "787243a7efabcb2dc5ec9b5a42ea52733c1260497ca6e44a291ffb556b6c5124",
    "width": 665,
    "height": 2499,
    "bytes": 334753
  },
  "gi-liver": {
    "sha256": "4769ba659b015920ac960fe06c41d66ef9751fe97ad757e861928126e932bfcf",
    "width": 550,
    "height": 423,
    "bytes": 46983
  },
  "endocrine-pancreas": {
    "sha256": "28dc3921cfe67831e9854a84b10e1907760e37ce43679a374ab0bb3763dda3df",
    "width": 562,
    "height": 460,
    "bytes": 87712
  },
  "endocrine-islet": {
    "sha256": "695edc9bc469fb10c8bb11ea0792900db7a7ff0db62679de62d3695b4b522636",
    "width": 354,
    "height": 382,
    "bytes": 96831
  },
  "endocrine-thyroid": {
    "sha256": "4c105837296364c95842dbe1dac588d4ef86a8f97731434c96fd96afcc160e52",
    "width": 539,
    "height": 488,
    "bytes": 56618
  },
  "endocrine-adrenal": {
    "sha256": "7f5380bf4157f8fa09e93cc58e42781ea8beca2c2f74e7dff5177498bf35db25",
    "width": 636,
    "height": 661,
    "bytes": 307424
  }
} as const;
