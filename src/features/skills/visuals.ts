import type { Option } from './model';

type Figure = {
  title: string;
  alt: string;
  credit: string;
  url?: string;
  license: string;
  licenseUrl?: string;
  changes: string;
  options?: Option[];
};

const original = {
  credit: 'FlashMedic',
  license: 'Eget undervisningsmateriale',
  changes: 'Fiktive øvelsesdata. Afventer faglig gennemgang.',
};

const publicDomain = {
  license: 'Public domain',
  licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
};

// Keep alt text and visual comparisons in lockstep as the cases change.
export const comparisons: Record<string, [string, string, string][]> = {
  abcde: [
    ['Kl.', '10.02', '10.05'],
    ['RF/min', '26', '10'],
    ['SpO₂', '94 %', '94 %'],
    ['Puls/min', '106', '120'],
  ],
  bleeding: [
    ['Kl.', '14.10', '14.14'],
    ['Puls/min', '94', '122'],
    ['BT (mmHg)', '118/76', '98/64'],
    ['RF/min', '20', '28'],
    ['Kontakt', 'Vågen', 'Konfus'],
  ],
  splint: [
    ['Højre hånd', 'Før 16.08', 'Efter 16.11'],
    ['Hud', 'Varm', 'Kølig'],
    ['Følesans', 'Normal', 'Prikken'],
    ['Fingre', 'Bevæger selv', 'Bevæger mindre'],
  ],
  'child-breathing': [
    ['Barn, 3 år', 'Start', 'Senere'],
    ['RF/min', '46', '18'],
    ['Bryst', 'Kraftige indtrækninger', 'Løfter sig kun lidt'],
    ['Kontakt', 'Øjenkontakt', 'Svær at vække'],
  ],
  incident: [
    ['ID', 'Sted', 'Første melding'],
    ['A', 'Ved hegnet', 'Ondt i håndleddet. Taler frit.'],
    ['B', 'På asfalten', 'Bløder kraftigt fra låret.'],
    ['C', 'Ved bænken', 'Vågen. Hudafskrabning.'],
  ],
  'after-birth': [
    ['Mor', '04.12', '04.16'],
    ['Puls/min', '90', '124'],
    ['BT (mmHg)', '118/76', '88/56'],
    ['Barn', 'Græder og er aktivt', 'Varmt, aktivt. Trækker vejret regelmæssigt.'],
  ],
};

function comparison(id: string, title: string): Figure {
  const alt = comparisons[id].map(row => row.join(' · ')).join('. ');
  return { ...original, title, alt };
}

export const visuals: Record<string, Figure> = {
  'gi-digestive': {
    title: 'Fra mund til tarm',
    alt: 'Oversigt fra mundhulen via spiserør og mavesæk til tarmene. Lever og bugspytkirtel er også vist. Figuren viser ikke alle organer i bughulen.',
    credit: 'Servier Medical Art / Les Laboratoires Servier · Complete digestive apparatus',
    url: 'https://smart.servier.com/smart_image/complete-overview-digestive-apparatus/',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    changes: 'Uændret illustration med danske markører i teorien. Afventer faglig gennemgang.',
  },
  'locomotor-bone': {
    title: 'Rørknoglen',
    alt: 'Rørknogle i snit med spongiøs knogle i enden, en kompakt væg, marvhule i skaftet og en del af knoglehinden løftet.',
    credit: 'Servier Medical Art / Les Laboratoires Servier · Bone structure',
    url: 'https://smart.servier.com/smart_image/smart-bone/',
    license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    changes: 'Uændret illustration med danske markører i teorien. Afventer faglig gennemgang.',
  },
  'capno-phases': { ...original, title:'Et åndedrag',alt:'I viser luft fra dødt rum nær nul, II den stejle stigning og III det alveolære plateau. Prikken ved slutningen af plateauet viser EtCO₂ på 5,1 kPa før indåndingen.' },
  'capno-shape': {
    ...original, title:'To udåndingskurver',
    alt:'Øverst ses hurtig stigning og et næsten fladt plateau. Nederst stiger kurven langsomt og skråt som en hajfinne. Det kan tyde på modstand under udåndingen.',
  },
  burn9: {
    ...original, title:'9 %-reglen hos voksne',
    alt:'Hoved og hals 9 procent. Hver arm 9, hvert ben 18, kroppens forside og bagside hver 18, mellemkød 1. Tallene er for hele de angivne områder.',
  },
  'rhythm-af': {...original,title:'Atrieflimren',alt:'Seks sekunder med tydeligt varierende RR-intervaller og uden ens P-takker.'},
  'rhythm-flutter_2_1': {...original,title:'Atrieflagren, 2:1',alt:'Savtakkede atriebølger. To atrieimpulser for hvert smalt QRS.'},
  'rhythm-mobitz_i': {...original,title:'AV-blok, Mobitz I',alt:'PR forlænges i en gruppe slag, og så kommer en P-tak uden efterfølgende QRS.'},
  'rhythm-vt': {...original,title:'Monomorf VT',alt:'Hurtige, brede komplekser med ens udseende. Kurven viser ikke, om der er puls.'},
  'rhythm-svt': {...original,title:'Regelmæssig SVT',alt:'Hurtig regelmæssig rytme med smalle komplekser. P-takkerne er svære at skelne.'},
  'rhythm-pvc': {...original,title:'Ventrikulært ekstraslag',alt:'Et for tidligt, bredt kompleks adskiller sig fra de øvrige slag og efterfølges af en pause.'},
  airway: {
    title: 'Tungen og svælget',
    credit: 'Servier Medical Art / Les Laboratoires Servier · Swallowing System',
    url: 'https://smart.servier.com/smart_image/swallowing-system/',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    changes: 'Uændret original fra Faglig teori. Danske navne vises i et separat lag.',
    alt: 'Hovedet i snit fra siden. Tungen fylder det meste af mundhulen. Den smalle passage bag tungen er en del af svælget.',
  },
  bag: {
    ...publicDomain,
    title: 'Maske, ballon og reservoir',
    credit: 'JonnyEMSJD · New Bag Valve Mask.jpg',
    url: 'https://commons.wikimedia.org/wiki/File:New_Bag_Valve_Mask.jpg',
    changes: 'Hvid margen beskåret, JPEG genkodet. Danske markører. Delene er vist løst.',
    alt: 'A er den klare maske til venstre. B er den blå ventilationsballon i midten. C er den tynde reservoirpose til højre. Slangen ligger løst.',
    options: [
      ['mask', 'A · Den klare maske'],
      ['balloon', 'B · Den blå ballon', 'Ballonen er den del, du klemmer om. Den ligger ikke mod ansigtet.'],
      ['reservoir', 'C · Den tynde reservoirpose', 'Posen er et reservoir. Den kan ikke slutte tæt om næse og mund.'],
    ],
  },
  oxygen: {
    title: 'Iltmaske med reservoir',
    credit: 'ICUnurses · Non Rebreather Mask.JPG',
    url: 'https://commons.wikimedia.org/wiki/File:Non_Rebreather_Mask.JPG',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changes: 'Nedskaleret til 800 × 600, JPEG genkodet og metadata fjernet. Billedet deles under samme licens.',
    alt: 'Til venstre ses en klar iltmaske med elastik. Iltslangen går opad. Den store, tomme pose til højre er reservoiret.',
  },
  precordial: {
    ...publicDomain,
    title: 'Tre punkter på brystkassen',
    credit: 'Twisp · Precordial Leads.svg. Skelet af Mariana Ruiz Villarreal (LadyofHats).',
    url: 'https://commons.wikimedia.org/wiki/File:Precordial_Leads.svg',
    changes: 'Udsnit af skelettet gengivet i PNG. Det oprindelige markeringslag er fjernet. A, B og C viser tre punkter i øvelsen.',
    alt: 'Set forfra. A ligger i fjerde mellemrum ved højre kant af patientens brystben. B ligger i fjerde mellemrum ved venstre kant. C ligger i femte mellemrum under midten af venstre kraveben.',
  },
  pvk: {
    ...original,
    title: 'På arbejdsbordet',
    alt: 'To PVK-pakker, den ene med en flænge, en forbinding i pakke, en åben beholder uden mærkat og en kanyleboks.',
  },
  capno: {
    ...original,
    title: 'CO₂ i udåndingsluften',
    alt: 'Tre lige lange udsnit. I A og B ses gentagne udåndinger med et plateau. I C ligger linjen fladt ved nul.',
    options: [
      ['a', 'A · Gentagne kurver med plateau', 'I A kan du stadig følge udåndingerne.'],
      ['b', 'B · Kurverne gentager sig', 'I B ses der fortsat et plateau ved hver udånding.'],
      ['c', 'C · Kun en flad linje'],
    ],
  },
  'capno-return': {
    ...original,
    title: 'Ny CO₂-kurve',
    alt: 'Der er igen gentagne udåndinger med et plateau. Monitoren viser EtCO₂ på 5,1 kPa.',
  },
  ecg: {
    ...original,
    title: 'Én EKG-afledning',
    alt: 'I A ses tydelige takker. I B ligger hurtige, ujævne udsving hen over takkerne. I C ses takkerne tydeligt igen.',
    options: [
      ['a', 'A · Tydelige takker', 'Grundlinjen er rolig mellem takkerne i starten.'],
      ['b', 'B · Ujævne udsving over takkerne'],
      ['c', 'C · Tydelige takker igen', 'Her er den hurtige uro i grundlinjen væk igen.'],
    ],
  },
  'ecg-clean': {
    ...original,
    title: 'Gentaget EKG, én afledning',
    alt: 'Nu kan man følge takkerne i hele udsnittet. De hurtige forstyrrelser ses ikke længere.',
  },
  pleth: {
    ...original,
    title: 'Pulskurve fra fingeren',
    alt: 'Udsvingene er ujævne i A, meget små i B og regelmæssige med ens form og højde i C.',
    options: [
      ['a', 'A · Store, ujævne udsving', 'Store udsving er ikke nok. Bølgerne har forskellig form og afstand.'],
      ['b', 'B · Meget små udsving', 'Signalet er så lille, at du knap kan skelne bølgerne.'],
      ['c', 'C · Ens bølger med fast afstand'],
    ],
  },
  bp: {
    ...original,
    title: 'Manchettryk og bankelyde',
    alt: 'Trykket falder i trin på 2 mmHg. Stilhed ved 122 og 120. Tydelige bank fra 118 til 80. Svage bank fra 78 til 72. Stilhed ved 70 og 68.',
  },
  'bls-aed': {
    ...original,
    title: 'Feedback fra øvedukken',
    alt: '134 tryk i minuttet. Dybde 4 cm. Brystkassen aflastes ikke helt mellem trykkene.',
  },
  'rhythm-sinus': {
    ...original,
    title: 'EKG med forstørret udsnit',
    alt: 'Otte tydelige, regelmæssige komplekser på seks sekunder. I udsnittet ses A, en lille rund tak før B, et højt smalt kompleks. C er den bredere, afrundede tak bagefter.',
  },
  'rhythm-vf': {
    ...original,
    title: 'EKG over seks sekunder',
    alt: 'Hurtige, uregelmæssige udsving af skiftende højde gennem alle seks sekunder. Der er ingen tydelige, gentagne QRS-komplekser.',
  },
  'rhythm-pea': {
    ...original,
    title: 'Nyt EKG over seks sekunder',
    alt: 'Fem regelmæssige, smalle QRS-komplekser på seks sekunder. Mellem komplekserne er grundlinjen rolig.',
  },
  route: {
    ...original,
    title: 'Vejen til båren',
    alt: 'Set oppefra. Patienten er i rummet til venstre. Et løst kabel krydser gulvet på vej til døren. En kasse står i døråbningen. Båren står på et frit område udenfor.',
  },
  label: {
    ...original,
    title: 'Fiktiv etiket',
    alt: 'Øvelse. Stof A. 2 ml. 4 mg/ml. 8 mg i alt. Må ikke gives.',
    options: [
      ['volume', '2 ml', 'Det er væskemængden i hele beholderen. Du mangler stadig mængden af stof pr. ml.'],
      ['strength', '4 mg/ml'],
      ['total', '8 mg i alt', 'Det er den samlede mængde stof i de to ml. Styrken angiver mængden pr. ml.'],
    ],
  },
  stroke: {
    ...original,
    title: 'Ægtefællens tidslinje',
    alt: '07.10 talte hun og brugte begge arme som vanligt. 07.40 var hun alene. 08.05 var højre arm svag og talen ændret.',
    options: [
      ['well', '07.10 · Talte og brugte begge arme som vanligt'],
      ['later', '07.40 · Alene', 'Ingen så hende på det tidspunkt. Vi ved ikke, hvordan hun havde det.'],
      ['found', '08.05 · Svag højre arm og ændret tale', 'Her blev symptomerne opdaget. De kan være begyndt tidligere.'],
    ],
  },
  abcde: comparison('abcde', 'To målinger med tre minutters mellemrum'),
  bleeding: comparison('bleeding', 'Kredsløb og kontakt'),
  splint: comparison('splint', 'Højre hånd før og efter'),
  'child-breathing': comparison('child-breathing', 'Vejrtrækning og kontakt'),
  incident: comparison('incident', 'Holdets første overblik'),
  'after-birth': comparison('after-birth', 'Mor og barn'),
};
