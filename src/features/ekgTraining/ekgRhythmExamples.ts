/** Ungraded, image-specific rhythm analysis. Keep the existing rhythm IDs. */
export const ekgRhythmSteps = [
  { key: "rate", title: "Frekvens", prompt: "Hvor hurtigt aktiveres ventriklerne?" },
  { key: "regularity", title: "Regelmæssighed", prompt: "Sammenlign afstanden mellem QRS-komplekserne." },
  { key: "p", title: "P-takker", prompt: "Find P-takkerne, og se hvordan de hænger sammen med QRS." },
  { key: "pr", title: "PR-interval", prompt: "Vurder tiden fra P-takkens start til QRS-start." },
  { key: "qrs", title: "QRS-bredde", prompt: "Vurder hele QRS-komplekset, ikke kun R-takken." },
  { key: "rhythm", title: "Rytmeforslag", prompt: "Saml dine observationer. Hvad passer bedst til dette EKG?" },
  { key: "clinical", title: "Patienten", prompt: "Hvad betyder fundene for din vurdering af patienten?" },
] as const;
export type EkgRhythmStepKey = typeof ekgRhythmSteps[number]["key"];
export type RhythmCheck = {
  options: readonly string[];
  correct: number;
  explanation: string;
  hint: string;
  prompt?: string;
};
export type EkgRhythmExample = {
  id: string;
  title: string;
  context: string;
  checks: Record<EkgRhythmStepKey, RhythmCheck>;
  commonPitfall: string;
};
const check = (options: readonly string[], correct: number, explanation: string, hint: string, prompt?: string): RhythmCheck => ({ options, correct, explanation, hint, prompt });

const rates = ["Under 60/min", "60–100/min", "Over 100/min", "Ingen organiserede QRS"] as const;
const reg = ["Regelmæssig", "Uregelmæssig uden fast mønster", "Regelmæssige slag med mønster af pauser", "Ingen organiseret rytme"] as const;
const ps = ["Ensartet P-tak før hvert QRS", "Ingen sikre, ensartede P-takker", "P-takker uden efterfølgende QRS"] as const;
const prs = ["120–200 ms og konstant", "Over 200 ms og konstant", "Ingen målelig, fast PR-relation"] as const;
const widths = ["Smalt (under 120 ms)", "Bredt (mindst 120 ms)", "Intet QRS at måle"] as const;
const rateHint = "Tæl QRS, ikke P- eller T-takker. Brug den viste varighed; ved uregelmæssig rytme skal frekvensen estimeres over længere tid.";
const regHint = "Sammenlign flere afstande fra samme punkt i ét QRS til det næste.";
const pHint = "Se på grundlinjen før QRS, også mellem slagene. T-takken efter QRS er ikke en P-tak.";
const prHint = "Mål fra starten af P til starten af QRS. Er der en P-tak med en fast relation?";
const widthHint = "Find den første og sidste afvigelse i QRS, og brug gitteret. Mål ikke ST-segmentet eller T-takken med.";
const clinicalHint = "EKG beskriver elektrisk aktivitet; kredsløbspåvirkning og symptomer skal vurderes hos patienten.";
const rhythmHint = "Brug dine fund fra frekvens, regelmæssighed, P/PR og QRS i sammenhæng.";
const clinical = (options: string[], correct: number, explanation: string) => check(options, correct, explanation, clinicalHint);
const regCheck = (correct: number, explanation: string) => check(reg, correct, explanation, regHint);
const pCheck = (correct: number, explanation: string) => check(ps, correct, explanation, pHint);
const prCheck = (correct: number, explanation: string) => check(prs, correct, explanation, prHint);
const widthCheck = (correct: number, explanation: string) => check(widths, correct, explanation, widthHint);
const rateCheck = (correct: number, explanation: string) => check(rates, correct, explanation, rateHint);
const rhythm = (options: string[], correct: number, explanation: string) => check(options, correct, explanation, rhythmHint);

export const ekgRhythmExamples: EkgRhythmExample[] = [
  {
    id: "sinus-rhythm", title: "Sinusrytme",
    context: "En vågen voksen patient. Der er endnu ikke oplysninger om symptomer eller vitale værdier.",
    checks: {
      rate: rateCheck(1, "Der er otte QRS på seks sekunder: 8 × 10 = ca. 80/min."),
      regularity: regCheck(0, "RR-intervallerne er omtrent lige lange."),
      p: pCheck(0, "Positiv P-tak i afledning II før hvert QRS, med ensartet udseende."),
      pr: prCheck(0, "PR er ca. 165 ms. Overledningen er stabil og ligger inden for det normale interval."),
      qrs: widthCheck(0, "QRS er ca. 100 ms. Ventriklerne aktiveres hurtigt via det normale ledningssystem."),
      rhythm: rhythm(["Sinustakykardi", "Sinusrytme", "Atrieflimren"], 1, "Ca. 80/min, regelmæssige RR, ensartet positiv P før QRS og stabilt PR passer med sinusrytme."),
      clinical: clinical(["Rytmen beviser normal perfusion", "Afslut vurderingen; EKG er normalt", "Vurdér symptomer, puls, blodtryk og udvikling"], 2, "Sinusrytme fortæller om impulsens oprindelse, ikke om patientens samlede tilstand eller et normalt 12-aflednings-EKG."),
    },
    commonPitfall: "En normal rytme er ikke ensbetydende med en rask patient.",
  },
  {
    id: "sinus-tachycardia", title: "Sinustakykardi",
    context: "En voksen patient er utilpas og har gået rundt inden ambulancen kom.",
    checks: {
      rate: rateCheck(2, "Tolv QRS på seks sekunder giver ca. 120/min."),
      regularity: regCheck(0, "Afstandene mellem QRS-komplekserne er næsten ens."),
      p: pCheck(0, "En positiv, ensartet P-tak ses før hvert QRS. Se tæt på grundlinjen mellem T og næste QRS."),
      pr: prCheck(0, "PR er stabilt og ligger rundt regnet inden for normalområdet. Der er ikke stigende PR eller udfald."),
      qrs: widthCheck(0, "QRS-komplekserne er smalle på denne strimmel. Ved høj frekvens kan ledningen i en gren dog blive forsinket, så QRS bliver bredere."),
      rhythm: rhythm(["Atrieflimren", "Sinusbradykardi", "Sinustakykardi"], 2, "En hurtig, regelmæssig rytme med sinus-P-takker taler for sinustakykardi."),
      clinical: clinical(["Vurdér mulige årsager og tegn på kredsløbspåvirkning", "Antag at rytmen alene forklarer alle symptomer", "En regelmæssig rytme kan ikke være alvorlig"], 0, "Sinustakykardi kan være kompensation, fx ved smerte, feber eller hypovolæmi. Undersøg årsagen og udviklingen."),
    },
    commonPitfall: "Se ikke kun på pulstallet: vurder årsagen til den øgede frekvens.",
  },
  {
    id: "sinus-bradycardia", title: "Sinusbradykardi",
    context: "En voksen patient har oplevet svimmelhed.",
    checks: {
      rate: rateCheck(0, "Fem QRS på seks sekunder giver ca. 50/min."),
      regularity: regCheck(0, "Komplekserne står med lange, men ensartede intervaller."),
      p: pCheck(0, "Der ses positive P-takker før hvert QRS; der er ikke ekstra ikke-overledte P-takker."),
      pr: prCheck(0, "PR er omtrent konstant og inden for normalområdet i dette eksempel."),
      qrs: widthCheck(0, "QRS er smalt til trods for den lave frekvens."),
      rhythm: rhythm(["Sinusbradykardi", "Atrieflimren", "3. grads AV-blok"], 0, "Lav frekvens med bevaret, regelmæssig P-QRS-relation taler her for sinusbradykardi."),
      clinical: clinical(["50/min er altid farligt", "Sammenhold svimmelhed, perfusion og vitale værdier med rytmen", "Ignorér symptomerne ved sinusrytme"], 1, "En lav sinusfrekvens kan være fysiologisk; symptomer og kredsløbspåvirkning er afgørende."),
    },
    commonPitfall: "Bradykardi beskriver frekvensen, ikke i sig selv behandlingens nødvendighed.",
  },
  {
    id: "atrial-fibrillation", title: "Atrieflimren",
    context: "En voksen patient fortæller om hjertebanken.",
    checks: {
      rate: check(["Ca. 40/min", "Ca. 100/min, groft estimat", "Ca. 200/min"], 1, "Fem QRS i det publicerede tresekunders eksempel giver et groft estimat på 100/min. Brug længere optagelse for en mere pålidelig frekvens.", "Tæl alle QRS i tre sekunder og gang med 20; ved uregelmæssig rytme er estimatet usikkert."),
      regularity: regCheck(1, "RR-intervallerne skifter uden et gentagende kort-langt mønster."),
      p: pCheck(1, "Grundlinjen varierer, men der er ingen ensartede P-takker koblet til hvert QRS."),
      pr: prCheck(2, "Uden sikre P-takker med fast relation til QRS kan PR ikke måles."),
      qrs: check(["Omtrent tre små tern, tæt på grænsen", "Ingen QRS-komplekser", "Mere end fem små tern"], 0, "Ved 25 mm/s svarer tre små tern til 120 ms. Stregtykkelsen gør det svært at afgøre, på hvilken side af grænsen de tegnede QRS ligger. Atrieflimren kan ses med både smalle og brede komplekser.", widthHint),
      rhythm: rhythm(["Sinusrytme med faste RR-intervaller", "Atrieflimren", "Regelmæssig SVT"], 1, "Uregelmæssigt uregelmæssige RR uden organiserede P-takker passer med atrieflimren."),
      clinical: clinical(["Frekvensen alene afgør stabilitet", "Rytmen giver altid akut kredsløbssvigt", "Afklar debut, symptomer, frekvens og perfusion"], 2, "Atrieflimren kan være kendt eller nyopstået, og patientens tilstand skal vurderes selvstændigt."),
    },
    commonPitfall: "En uregelmæssig rytme er ikke automatisk atrieflimren; se også efter P-takker.",
  },
  {
    id: "svt", title: "Regelmæssig smalkomplekset takykardi (mulig SVT)",
    context: "En voksen patient fortæller, at hjertebanken begyndte pludseligt.",
    checks: {
      rate: rateCheck(2, "Omtrent ni QRS på tre sekunder svarer til ca. 180/min."),
      regularity: regCheck(0, "QRS følger hinanden med meget ens RR-afstande."),
      p: pCheck(1, "Sikre, adskilte P-takker før QRS kan ikke identificeres i eksemplet. De kan være skjult i andre takker."),
      pr: prCheck(2, "Når P-takken ikke kan afgrænses, kan PR ikke måles sikkert."),
      qrs: widthCheck(0, "De stejle QRS-komplekser er smalle; T-takken efter komplekset må ikke regnes med."),
      rhythm: rhythm(["Atrieflimren", "Regelmæssig smalkomplekset takykardi (mulig SVT)", "Sinusbradykardi"], 1, "Hurtig regelmæssig smalkomplekset takykardi uden sikre P-takker taler for SVT. Denne korte strimmel afgør ikke den præcise mekanisme."),
      clinical: clinical(["Vurdér påvirkning, symptomer og tidspunkt for debut", "Antag altid AVNRT fra strimlen", "Se bort fra blodtrykket"], 0, "Den præcise mekanisme kræver mere information. Patientens tilstand og overlevering af rytmefundene er centrale."),
    },
    commonPitfall: "Smal takykardi er en beskrivelse, ikke i sig selv en sikker specifik arytmidiagnose.",
  },
  {
    id: "wide-complex-tachycardia", title: "Bredkomplekset takykardi (mistanke om VT)",
    context: "En voksen patient er pludselig blevet svimmel og utilpas.",
    checks: {
      rate: rateCheck(2, "De ventrikulære komplekser følger meget hurtigt efter hinanden i denne tresekunders strimmel."),
      regularity: regCheck(0, "De gentagne brede komplekser har næsten samme afstand og form."),
      p: pCheck(1, "Der ses ingen sikre P-takker med fast relation til QRS i dette udsnit."),
      pr: prCheck(2, "P-QRS-relationen kan ikke identificeres, så PR er ikke sikkert måleligt."),
      qrs: widthCheck(1, "Komplekserne er brede og ensartede; QRS og repolarisering kan være svære at adskille."),
      rhythm: rhythm(["Sinustakykardi med smalt QRS", "Bredkomplekset takykardi (mistanke om VT)", "Sinusbradykardi"], 1, "Regelmæssig hurtig bredkomplekset rytme giver mistanke om ventrikulær takykardi. Korte strimler kan ikke altid skelne VT fra supraventrikulær takykardi med aberrans."),
      clinical: clinical(["En regelmæssig rytme er betryggende", "Vurder kun EKG uden at se patienten", "Hurtig klinisk vurdering af bevidsthed, perfusion og symptomer"], 2, "Fundet kan være alvorligt. Puls, bevidsthed og kredsløbspåvirkning skal vurderes, og den lokale instruks følges."),
    },
    commonPitfall: "Antag ikke, at en bred takykardi er ufarlig, blot fordi den er regelmæssig.",
  },
  {
    id: "asystole", title: "Asystoli (ved validt signal)",
    context: "En voksen patient er bevidstløs og trækker ikke vejret normalt.",
    checks: {
      rate: rateCheck(3, "Der ses ingen organiserede ventrikulære komplekser og derfor ingen ventrikulær frekvens at tælle."),
      regularity: regCheck(3, "Der er ingen QRS at sammenligne RR-afstanden imellem."),
      p: pCheck(1, "Der er ikke sikre P-takker på denne strimmel."),
      pr: prCheck(2, "Hverken en sikker P-tak eller et QRS kan identificeres."),
      qrs: widthCheck(2, "Der er ingen organiserede QRS-komplekser at måle."),
      rhythm: rhythm(["Normal sinusrytme", "Asystoli, forudsat teknisk validt signal", "Regelmæssig SVT"], 1, "Den næsten flade linje passer med asystoli, hvis signalet er validt. Teknisk svigt og meget fin ventrikelflimren kan være faldgruber."),
      clinical: clinical(["Hjertestopvurdering og behandling må ikke forsinkes; kontrollér samtidig signalet", "Vent på et nyt EKG før vurdering af patienten", "En flad linje er alene bevis for sikker diagnose"], 0, "Bevidstløshed og unormal vejrtrækning kræver akut hjertestopvurdering. Kontrollér elektroder/afledning og følg lokal genoplivningsinstruks uden unødig forsinkelse."),
    },
    commonPitfall: "En flad linje kan skyldes signaltab. Vurder patienten og optagelsen, ikke skærmen alene.",
  },
  {
    id: "first-degree-av-block", title: "Sinusrytme med 1. grads AV-blok",
    context: "En voksen patient har fået optaget EKG under den præhospitale vurdering.",
    checks: {
      rate: rateCheck(1, "Tre QRS på tre sekunder giver et skøn på 60/min. RR er knap ét sekund, så målt mellem slagene ligger frekvensen lidt over 60/min."),
      regularity: regCheck(0, "RR-intervallerne er ensartede, selv om overledningen er forsinket."),
      p: pCheck(0, "Der er én P-tak før hvert QRS; ingen P-takker falder ud."),
      pr: prCheck(1, "PR spænder over mere end fem små tern ved standardhastighed. Det er over 200 ms og omtrent konstant."),
      qrs: check(["Omtrent tre små tern; tæt på grænsen", "Ingen QRS-komplekser", "Hele P-QRS-T forløbet er QRS"], 0, "Det tegnede QRS spænder over omtrent tre små tern. Stregtykkelsen gør en præcis grænsemåling usikker; det centrale fund er det forlængede PR.", widthHint),
      rhythm: rhythm(["Sinusrytme med 1. grads AV-blok", "Atrieflimren", "3. grads AV-blok"], 0, "Alle P-takker overledes, men PR er forlænget. Det er karakteristisk for 1. grads AV-blok."),
      clinical: clinical(["Alle AV-blok er ens", "Beskriv fundet, symptomer og eventuel tidligere optagelse", "Rytmen beviser at ingen vurdering er nødvendig"], 1, "1. grads AV-blok er et ledningsfund. Vurder hele EKG'et og patientens klinik; det er ikke det samme som manglende overledning."),
    },
    commonPitfall: "En P-tak før hvert QRS udelukker ikke 1. grads AV-blok.",
  },
  {
    id: "av-block", title: "2. grads AV-blok, foreneligt med Mobitz II",
    context: "En voksen patient beskriver episoder med nærbesvimelse.",
    checks: {
      rate: check(["Tæl P-takker og kald det ventrikelfrekvens", "Ventrikelfrekvensen vurderes fra QRS; hastighed mangler", "Ventrikelfrekvensen er altid den samme som atriefrekvensen"], 1, "Nogle atrieimpulser fører ikke til QRS. Frekvensen skal vurderes fra QRS over kendt tid; den oprindelige strimmels hastighed er ikke angivet.", "Tæl P og QRS hver for sig, og kontrollér tidsskalaen."),
      regularity: regCheck(2, "Der ses slagpar med længere pauser, svarende til manglende overledning af enkelte impulser."),
      p: pCheck(2, "Små P-takker kan ses mellem komplekserne, herunder P-takker uden efterfølgende QRS."),
      pr: check(["PR forlænges tydeligt slag for slag", "Omtrent konstant ved overledte slag", "PR kan aldrig vurderes ved AV-blok"], 1, "Overledte slag har omtrent samme PR; nogle P-takker efterfølges ikke af QRS. Den manglende tidskalibrering begrænser absolut måling.", "Sammenlign afstanden ved slagene, der faktisk overledes."),
      qrs: check(["QRS ser bredt ud, men præcis varighed kræver kendt hastighed", "Alle P-takker er brede QRS", "Der er ingen QRS"], 0, "Komplekserne har bredt udseende; strimlen alene giver ikke sikker millisekundmåling uden kalibrering.", "Find de store negative ventrikulære komplekser."),
      rhythm: rhythm(["Sinusrytme uden ledningsforstyrrelse", "2. grads AV-blok, foreneligt med Mobitz II", "Atrieflimren"], 1, "P-takker uden overledning og forholdsvis stabilt PR ved overledte slag passer med kildens Mobitz II-eksempel. En længere og kalibreret optagelse kan afklare mønstret."),
      clinical: clinical(["Ignorér pauserne", "Diagnosen afgør alle handlinger uden patientvurdering", "Vurdér symptomer, perfusion og betydningen af pauserne"], 2, "Forsinket eller manglende overledning kan give nedsat minutvolumen. Overlever rytmefund og klinisk påvirkning tydeligt."),
    },
    commonPitfall: "Tæl ikke atriernes P-takker som ventrikulære slag. Se både P-P og RR.",
  },
  {
    id: "lbbb", title: "Sinusrytme med venstresidigt grenblok (LBBB)",
    context: "En voksen patient har fået optaget et 12-aflednings-EKG.",
    checks: {
      rate: check(["Ca. 35/min ved 25 mm/s", "Ca. 70/min ved 25 mm/s", "Ca. 150/min ved 25 mm/s"], 1, "RR i afledning II spænder over lidt over fire store tern. Ved 25 mm/s svarer det til ca. 70/min. Kildens hastighed er ikke trykt, så tallet er betinget.", "Ved 25 mm/s: 300 divideret med antal store tern mellem to R-takker."),
      regularity: regCheck(0, "RR i rytmestrimlen (afledning II) er regelmæssige."),
      p: pCheck(0, "Små ensartede P-takker er synlige foran QRS i afledning II. Ventrikelmorfologien ændrer ikke sinusoprindelsen."),
      pr: check(["Forløbet fra P til QRS varierer tydeligt", "P før QRS med omtrent konstant PR", "Ingen forbindelse mellem P og QRS"], 1, "I afledning II ligger P foran QRS med stabil relation. Hastighedens fravær begrænser absolut PR-måling.", prHint),
      qrs: widthCheck(1, "Kilden beskriver QRS over 120 ms. I flere afledninger er komplekserne brede; i V1 er de overvejende negative, og I/V6 har dominerende R."),
      rhythm: rhythm(["Ventrikulær takykardi", "Sinusrytme uden ledningsfund", "Sinusrytme med venstresidigt grenblok"], 2, "Sinus-P og regelmæssig frekvens bevares. Det brede QRS med karakteristisk morfologi i I, V1 og V6 taler for LBBB i dette 12-aflednings-EKG."),
      clinical: clinical(["Beskriv fund, symptomer og om grenblokken er kendt", "Kald ethvert bredt QRS for VT", "Betragt det som normalt uden klinisk sammenhæng"], 0, "Grenblok er en ledningsforstyrrelse. Nyt eller ukendt mønster kræver klinisk vurdering og kan gøre iskæmifund sværere at tolke."),
    },
    commonPitfall: "Et enkelt bredt kompleks eller én afledning er ikke nok til at typebestemme grenblok.",
  },
  {
    id: "rbbb", title: "Sinusrytme med højresidigt grenblok og venstre anteriort fascikelblok",
    context: "En voksen patient har fået optaget et 12-aflednings-EKG.",
    checks: {
      rate: check(["Ca. 85/min ved 25 mm/s", "Ca. 30/min ved 25 mm/s", "Ca. 180/min ved 25 mm/s"], 0, "RR i afledning II spænder over ca. 3½ store tern; ved 25 mm/s giver det ca. 85/min. Kildens hastighed er ikke trykt.", "Ved 25 mm/s: 300 divideret med antal store tern mellem komplekserne."),
      regularity: regCheck(0, "De ventrikulære komplekser følger med ensartede intervaller."),
      p: pCheck(0, "P-takkerne ses foran QRS i afledning II, selv om QRS overvejende vender nedad."),
      pr: check(["Ingen P-takker", "Omtrent konstant P-QRS-relation", "Tydeligt stigende PR med udfald"], 1, "P ligger foran QRS med omtrent samme afstand. Absolut PR-måling kræver bekræftet hastighed.", prHint),
      qrs: widthCheck(1, "Kilden beskriver QRS over 120 ms. Se terminal positivitet i V1 og bred terminal S-tak lateralt samt de overvejende negative inferiore komplekser."),
      rhythm: rhythm(["Sinusrytme med RBBB og venstre anteriort fascikelblok", "Sinusbradykardi uden ledningsfund", "Ventrikelflimren"], 0, "Kildens 12-aflednings-EKG viser sinusrytme, RBBB og udtalt venstreakse med venstre anteriort fascikelblok. Grenblok og rytme beskrives hver for sig."),
      clinical: clinical(["Kald fundet isoleret RBBB og udelad øvrige fund", "Beskriv begge ledningsfund og sammenhold med klinikken", "Se bort fra tidligere EKG'er"], 1, "Det er vigtigt at overlevere både RBBB og det samtidige fascikelblok, symptomer og eventuelle kendte tidligere fund."),
    },
    commonPitfall: "Undgå at reducere RBBB med yderligere ledningsforstyrrelse til blot RBBB.",
  },
];
