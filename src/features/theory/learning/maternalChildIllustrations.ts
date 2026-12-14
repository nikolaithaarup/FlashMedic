import type { MedicalIllustration } from "./illustrations";

const credit = (title: string, slug: string) => ({
  creator: "Servier Medical Art / Les Laboratoires Servier",
  title,
  sourceUrl: `https://smart.servier.com/smart_image/${slug}/`,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  changes: "Originalillustrationen er uændret. Danske markeringer og forklaringer er tilføjet i FlashMedic.",
});

/** Individually licensed, unchanged originals; see docs/THEORY_MATERNAL_CHILD_ILLUSTRATIONS.md. */
export const maternalChildIllustrations = {
  "obstetric-uterus": {
    id: "obstetric-uterus", title: "Uterus, æggeledere og cervix",
    image: require("../../../../assets/theory/obstetric-uterus.png"),
    width: 601, height: 449,
    alt: "Frontalt, skematisk snit gennem en ikke-gravid livmoder. Et mørkt trekantet indre rum ligger mellem tykke rosa vægge. Smalle buede rør løber ud til siderne over to ovale strukturer. Nederst fortsætter en smal kanal gennem livmoderhalsen til skeden. Figuren er ikke målfast og viser ikke graviditet eller sygdom.",
    attribution: credit("Uterus", "uterus"),
    regions: [
      { id: "tube", label: "Tuba uterina · æggeleder", x: 17, y: 17, description: "Det smalle, buede rosa rør øverst til venstre i figuren.", detail: "Æggelederen forbinder området ved æggestokken med livmoderhulen. En ekstrauterin graviditet kan udvikles her; den normale figur viser ikke en sådan graviditet." },
      { id: "cavity", label: "Livmoderhule", x: 50, y: 29, description: "Det mørke trekantede område midt i den øverste brede struktur.", detail: "En normal intrauterin graviditet implanteres i livmoderens slimhinde. Hulens form og størrelse ændres under graviditeten; denne tegning viser en ikke-gravid uterus." },
      { id: "myometrium", label: "Myometrium · muskelvæg", x: 39, y: 34, description: "Det tykke rosa lag til venstre for det mørke indre rum.", detail: "Myometriet består af glat muskulatur. Sammentrækninger medvirker ved fødslen og komprimerer efterfølgende kar ved placentas tilhæftningssted." },
      { id: "cervix", label: "Cervix · livmoderhals", x: 52, y: 58, description: "Den nederste smalle del af den glatte rosa struktur, lige over passagen med tværgående folder.", detail: "Cervix er livmoderens nedre del. Kanalen forbinder livmoderhulen med vagina. I fødslens udvidningsfase afkortes cervix, og livmodermunden åbner sig." },
      { id: "ovary", label: "Ovarium · æggestok", x: 12, y: 35, description: "Den lyse ovale struktur under det buede rør til venstre.", detail: "Æggestokken rummer follikler og danner kønshormoner. Den er et andet organ end æggelederen, som ligger tæt ved." },
      { id: "vagina", label: "Vagina · skede", x: 50, y: 81, description: "Den lodrette mørkrosa passage med tværgående folder nederst i figuren.", detail: "Vagina forbinder området ved cervix med kroppens ydre og indgår i fødselsvejen. Den er ikke selve livmoderhulen." },
    ],
  },
  "obstetric-placenta": {
    id: "obstetric-placenta", title: "Placenta: to adskilte kredsløb",
    image: require("../../../../assets/theory/obstetric-placenta.png"),
    width: 398, height: 669,
    alt: "Forstørret skematisk udsnit af placenta. Moderens røde og blå kar ligger øverst og åbner til et lilla blodfyldt rum. Forgrenede lyserøde villi med fosterets egne kar ligger i rummet. Nederst løber karrene videre i navlesnoren. Farverne forenkler iltindhold; tegningen viser ikke en direkte åbning mellem de to blodbaner.",
    attribution: credit("Placenta", "placenta"),
    regions: [
      { id: "maternal-inflow", label: "Moderens arterielle tilførsel", x: 56, y: 17, description: "Det røde kar, som bøjer ned fra den øverste røde stribe nær midten.", detail: "Moderens arterier tilfører blod til det intervilløse rum. Blodet strømmer omkring villi, mens fosterets blod forbliver inde i villiernes kapillærer." },
      { id: "maternal-return", label: "Moderens venøse afløb", x: 81, y: 25, description: "Det blå kar med opadrettet pil til højre i figurens øverste del.", detail: "Moderens blod forlader det intervilløse rum gennem vener. Blodet returnerer til moderens eget kredsløb, ikke til fosterets navlevene." },
      { id: "intervillous-space", label: "Intervilløst rum", x: 85, y: 49, description: "Det lilla område til højre for den centrale forgrenede struktur.", detail: "Rummet rummer moderens blod. Ilt og andre stoffer passerer over placentabarrieren til fosterets blod; kuldioxid transporteres den modsatte vej." },
      { id: "fetal-villi", label: "Villi med fosterets kapillærer", x: 39, y: 49, description: "De fingerformede rosa forgreninger omkring de røde og blå kar i midten.", detail: "Villi giver en stor udvekslingsflade. Fosterets kar ligger inde i villi, adskilt fra moderens blod af væv. Figuren er forenklet og viser ikke barrierens enkelte cellelag." },
      { id: "umbilical-vein", label: "Navlevene", x: 47, y: 92, description: "Det store røde kar i navlesnorens nederste snit.", detail: "Navlevenen fører relativt iltrigt blod fra placenta mod fosteret. Vene betyder, at blodet løber mod fosterets hjerte; det betyder ikke nødvendigvis iltfattigt blod." },
      { id: "umbilical-arteries", label: "Navlearterier", x: 44, y: 87, description: "De to mindre blå kar i navlesnorens nederste snit.", detail: "De to navlearterier fører blod fra fosteret til placenta. Farverne er en undervisningskonvention og angiver ikke en målt saturation." },
    ],
  },
  "obstetric-fetus": {
    id: "obstetric-fetus", title: "Foster, placenta og fødselsvej",
    image: require("../../../../assets/theory/obstetric-fetus.png"),
    width: 589, height: 673,
    alt: "Skematisk snit gennem en gravid livmoder og bækken. Fosteret ligger med hovedet nedad. En mørk halvmåne ved livmoderens øverste væg viser placenta. Den nedre passage fortsætter til vagina. Navlesnoren og naborganer er udeladt; billedet kan ikke afgøre fødslens fase eller vise alle placentaplaceringer.",
    attribution: credit("Fetus in utero", "fetus-in-utero"),
    regions: [
      { id: "placenta", label: "Placenta · moderkage", x: 31, y: 15, description: "Det mørkerøde, buede område langs den øverste indvendige væg.", detail: "Placenta hæfter til livmodervæggen og forbinder moderens forsyning med fosterets udveksling. Placering varierer; denne tegning viser ikke placenta prævia." },
      { id: "fetus", label: "Foster", x: 38, y: 43, description: "Den sammenkrummede figur med arme og ben i det store indre rum.", detail: "Fosteret ligger her i hovedstilling. Figuren er en normal oversigt, ikke en metode til at bedømme fosterstilling eller trivsel hos en patient." },
      { id: "head", label: "Fosterets hoved", x: 54, y: 56, description: "Den afrundede del nederst til højre i livmoderens indre rum.", detail: "Ved en hovedstilling vender hovedet mod fødselsvejen. Den viste placering fastlægger ikke, om fødslen er nært forestående." },
      { id: "vagina", label: "Vagina · skede", x: 66, y: 74, description: "Den smalle rosa passage med folder under det store indre rum.", detail: "Vagina indgår i fødselsvejen. Cervix ligger mellem livmoderhulen og vagina, men dens åbningsgrad kan ikke aflæses sikkert i denne skematiske tegning." },
    ],
  },
  "obstetric-fetal-circulation": {
    id: "obstetric-fetal-circulation", title: "Fosterets kredsløb og navlesnor",
    image: require("../../../../assets/theory/obstetric-fetal-circulation.png"),
    width: 948, height: 962,
    alt: "Skematisk fosterkredsløb med placenta til venstre og fosteret til højre. En navlesnor forbinder dem. Pile viser blodretninger; hjertet og udvalgte store kar er tegnet gennem kroppen. Lunger og detaljer i fosterets shunts er ikke tilstrækkeligt adskilt til udpegning. Røde og lilla farver forenkler blodets blandede iltindhold.",
    attribution: credit("Fetal circulation", "fetal-circulation"),
    regions: [
      { id: "placenta", label: "Placenta", x: 16, y: 57, description: "Den flade, røde og rosa struktur til venstre for kroppen.", detail: "Før fødslen er placenta stedet for gasudveksling. Billedet viser forbindelsen til fosteret; moderens kredsløb er kun skematisk antydet." },
      { id: "umbilical-vein", label: "Navlevene mod fosteret", x: 44, y: 51, description: "Det røde kar i navlesnorens øvre del nær den røde pil mod højre.", detail: "Navlevenen leder blod fra placenta mod fosteret. Noget af blodet passerer leveren, og noget ledes via ductus venosus mod det centrale venøse kredsløb." },
      { id: "umbilical-arteries", label: "Navlearterier mod placenta", x: 41, y: 55, description: "De lilla kar i navlesnoren nær den lilla pil mod venstre.", detail: "De to navlearterier returnerer blod til placenta. Der er fortsat blanding af blod med forskelligt iltindhold i fosterets kredsløb; farverne er en forenkling." },
      { id: "heart", label: "Fosterets hjerte", x: 66, y: 33, description: "Den røde og lilla struktur midt på brystkassen.", detail: "Foramen ovale og ductus arteriosus omfordeler blod før fødslen. De små forbindelser er ikke præcist udpeget her; detaljer læres gennem kredsløbets funktion." },
      { id: "liver", label: "Fosterets lever", x: 61, y: 43, description: "Det brede mørkrosa organ lige under brystkassens centrale struktur.", detail: "Navlevenens blod når leveren. Ductus venosus tillader en del at passere uden om leverens kapillærnet. Figuren viser kun hovedforbindelser." },
    ],
  },
} satisfies Record<string, MedicalIllustration>;

export type MaternalChildIllustrationId = keyof typeof maternalChildIllustrations;

export const maternalChildIllustrationIntegrity = {
  "obstetric-uterus": { sha256: "12bb9954434ec5e233fcc90fa8fe2b9181fbcc1224f2ce9a9a36b0be4352ca9a", width: 601, height: 449, bytes: 68492 },
  "obstetric-placenta": { sha256: "2e32e152e11b14eea7e4491f07dafb99f5664a5c8d9acb8d1f8c51289ade05c9", width: 398, height: 669, bytes: 105859 },
  "obstetric-fetus": { sha256: "9925621807c9e51fed29c4126ab4bc6427374e32630b60c515b83a62a4b0e986", width: 589, height: 673, bytes: 88825 },
  "obstetric-fetal-circulation": { sha256: "fe90eb25bd5e052fd2e1fa169561299c4581013dc919cdda22152a121696b66a", width: 948, height: 962, bytes: 180389 },
} as const;
