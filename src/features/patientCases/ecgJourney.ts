import type { Option, PatientCase, Step } from './caseEngine';

// Author against the final encounter, after interactive substitutions and ECG
// follow-ups. Keep the existing step order, identifiers and ECG asset bindings.
// A retained exercise inherits its original grading data, never its old update.
type Edit = (original: Step) => Step;
type Encounter = {
  title: string;
  dispatch: string;
  intro: string;
  sources: PatientCase['sources'];
};
type Version = {
  scene: Encounter;
  change: string;
  pending?: string;
  images: string;
  takeaway: string;
  steps: Record<string, Edit>;
  sources?: PatientCase['sources'];
};
const opts = (labels: string[]): Option[] => labels.map((text, i) => ({ id: String(i), text }));
const retain = (prompt: string, explanation: string, update?: string): Edit =>
  original => ({ ...original, prompt, explanation, update });
const choice = (prompt: string, labels: string[], answer: number, explanation: string, update?: string): Edit =>
  ({id}) => ({ id, prompt, kind: 'choice', options: opts(labels), correct: String(answer), explanation, update });
const select = (prompt: string, labels: string[], answers: number[], explanation: string, update?: string, kind: 'multi' | 'clues' = 'clues'): Edit =>
  ({id}) => ({ id, prompt, kind, options: opts(labels), correct: answers.map(String), explanation, update });
const sort = (prompt: string, groups: string[], rows: [string, number][], explanation: string, update?: string): Edit =>
  ({id}) => ({
    id, prompt, kind: 'classify', categories: opts(groups), items: opts(rows.map(([label]) => label)),
    correct: Object.fromEntries(rows.map(([,group],i) => [String(i),String(group)])), explanation, update,
  });
const sequence = (prompt: string, labels: string[], answers: number[], explanation: string, update?: string): Edit =>
  ({id}) => ({ id, prompt, kind: 'order', options: opts(labels), correct: answers.map(String), explanation, update });
const reading = (values: Record<string, string>, edit: Edit): Edit =>
  original => ({ ...edit(original), vitalsUpdate: values });

const als = { title: 'Resuscitation Council UK 2025 · ALS, taky- og bradyarytmier', url: 'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines' };
const tachy = { title: 'Dansk Råd for Genoplivning 2025 · Takyarytmi hos voksne', url: 'https://genoplivning.dk/wp-content/uploads/2025/10/9-Tachyarrhythmia_A_DA_V1.0-1.pdf' };
const output = { title: 'OpenStax · Minutvolumen og hjertets fyldning', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology' };
const afGuide = { title: 'Lægehåndbogen · Atrieflimren og -flagren', url: 'https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/tilstande-og-sygdomme/arytmier/atrieflimren-og-flagren/' };
const af: Encounter = {
  title: 'Hjertebanken i lejligheden',
  dispatch: '72-årig kvinde med hjertebanken og åndenød. Hun har selv ringet fra sin lejlighed.',
  intro: 'Hun sidder i sofaen og virker let forpustet. Hun taler i hele sætninger og peger på brystet. »Det banker helt underligt herinde.«',
  sources: [afGuide, als, tachy],
};
const pulse = 'Pulsen ved håndleddet er uregelmæssig. Hun har hverken brystsmerter eller svimmelhed.';
const onset = 'Hun har mærket hjertebanken til og fra i flere dage. Hun ved ikke, hvornår det blev vedvarende.';
const history = 'Hun er i behandling for forhøjet blodtryk. Hun får ikke blodfortyndende medicin.';
const afImage = 'Atrieflimren med hurtig ventrikelaktion';
const flutter: Encounter = {
  title: 'En pause på gåturen',
  dispatch: '66-årig mand med hjertebanken. Han venter på en bænk ved indgangen til parken.',
  intro: 'Han sidder med albuerne på knæene. Han svarer uden besvær, men fortæller, at han måtte stoppe midt på sin sædvanlige rute.',
  sources: [afGuide, als, tachy, output, { title: 'ESC · Supraventrikulær takykardi og typisk atrieflagren, afsnit 11.1.4', url: 'https://academic.oup.com/eurheartj/article/41/5/655/5556821' }],
};
const regular = 'Pulsen er hurtig og regelmæssig, selv om han har siddet stille i flere minutter. Han har ingen brystsmerter.';
const exertion = 'Han plejer at gå hele vejen uden pause. Den sidste uge har han været usædvanligt træt på turen.';
const dizzy = 'Mens I taler sammen, bliver han svimmel. Han sidder stadig på bænken.';
const flutterImage = 'Atrieflagren med fast overledning';
const block: Encounter = {
  title: 'Tæt på at besvime i køkkenet',
  dispatch: '79-årig kvinde var ved at besvime. Hun er vågen. Ægtefællen er hos hende.',
  intro: 'Hun ligger på køkkengulvet og er bleg. Hun svarer på tiltale. Hendes mand fortæller, at han nåede at gribe hende og hjælpe hende ned at ligge.',
  sources: [als, output, { title: 'Lægehåndbogen · Ledningsforstyrrelser på EKG', url: 'https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/hjerte-kar/undersoegelser/ekg-ledningsforstyrrelser/' }],
};
const slow = 'Hun har en langsom, regelmæssig puls. Hun føler sig stadig svag. Din makker tilkalder akut hjælp.';
const worse = 'Hun bliver igen svimmel, selv om hun ligger stille. Hun er kold på hænderne og svarer langsommere.';
const blockImage = 'Komplet blok med P- og R-markeringer';
const comparison = 'Til sammenligning får du her en kurve fra en anden patient.';
const versions: Record<string, Version> = {
  'ekg-af-elev': {
    scene: af, images: afImage,
    change: 'Debut og medicin var givet på forhånd. Nu kommer anamnesen efter rytmen, og sinusknudens placering vises på et hjertediagram.',
    takeaway: 'Ved atrieflimren varierer afstanden mellem hjerteslagene uden et fast mønster. Mærk pulsen, vurder patienten, og fortæl ved overleveringen, hvis tidspunktet for debut er usikkert.',
    steps: {
      rhythm: choice('Hvilken rytme passer bedst til kurven og den puls, du mærker?',
        ['Atrieflagren med fast overledning', 'Atrieflimren', 'Sinusrytme med enkelte ekstraslag', 'Komplet AV-blok'], 1,
        'Afstanden mellem QRS-komplekserne skifter uden et fast mønster, og der ses ingen ensartede P-takker. Det taler for atrieflimren. Et 12-aflednings-EKG kan hjælpe med at afklare rytmen.', pulse),
      p: ({id}) => ({ id, kind: 'hotspot', diagram: 'heart', correct: 'ra',
        prompt: 'Den normale impuls starter i sinusknuden. Markér den del af hjertet, hvor den sidder.',
        explanation: 'Sinusknuden sidder højt i højre forkammer. Ved atrieflimren er den samlede elektriske aktivitet i forkamrene uorganiseret.' }),
      pulse: choice('Hvad får afstanden mellem hendes pulsslag til at variere?',
        ['AV-knuden leder impulserne videre med skiftende mellemrum', 'Hver anden impuls fra atrierne ledes videre i fast takt', 'Ventriklerne styres af en regelmæssig erstatningsrytme'], 0,
        'AV-knuden har brug for tid til at blive klar til næste impuls. Ved atrieflimren når kun en del af de mange impulser videre, med skiftende mellemrum.'),
      findings: select('Hvilke oplysninger hjælper jer især med at afklare varigheden og risikoen for blodpropper?',
        ['Hvornår hun først mærkede hjertebanken', 'Om hun får blodfortyndende medicin', 'Om hun kan tælle pulsen i et helt minut', 'Om hun tidligere har haft en blodprop i hjernen'], [0,1,3],
        'Spørg både til forløbet, medicin og tidligere sygdom. En pulstælling her og nu fortæller ikke, hvor længe rytmen har været unormal.', undefined, 'multi'),
      'followup-1': sort('Hvad ved du om symptomernes og rytmeforstyrrelsens varighed?', ['Kendt', 'Ukendt'],
        [['Symptomer i flere dage', 0], ['Præcis start på den nuværende rytme', 1], ['Hvor længe rytmen har været uafbrudt', 1]],
        'Symptomerne kan komme og gå. Patienten kan også have atrieflimren uden at mærke det.', onset),
      'followup-2': retain('Sortér fundene. Hvad aflæser du på EKG, og hvad fortæller om kredsløbet?',
        'QRS viser elektrisk aktivitet i ventriklerne. Sammenhold det med puls, blodtryk og hendes almentilstand for at vurdere, hvor godt hun er perfunderet.',
        'Ved næste vurdering mærker hun stadig hjertebanken. Hun er vågen, og du kan fortsat mærke pulsen ved håndleddet.'),
    },
  },
  'ekg-af-behandler': {
    scene: af, images: afImage,
    change: 'De samme opfølgningsspørgsmål gik igen på flere niveauer. Her kobles tromberisiko og medicin til en konkret overlevering og ny åndenød.',
    takeaway: 'Skeln mellem frekvenskontrol, rytmekontrol og forebyggelse af blodpropper. Beskriv, hvordan hun har det nu, og hvor usikker debuten er.',
    steps: {
      mechanism: choice('Hvilken mekanisme forklarer bedst afstanden mellem QRS-komplekserne?',
        ['Fast overledning af hver anden atrieimpuls', 'Uorganiseret atrieaktivitet med varierende AV-overledning', 'En langsom, regelmæssig erstatningsrytme'], 1,
        'Ved atrieflimren rammer impulser AV-knuden på skiftende tidspunkter. Om en impuls når videre, afhænger blandt andet af, om AV-knuden stadig er refraktær.', pulse),
      clot: sequence('Hun spørger, hvorfor I taler om blodpropper. Sæt den mulige forklaring i rækkefølge.',
        ['Atriet trækker sig mindre effektivt sammen', 'Blodet står mere stille i venstre aurikel', 'Der dannes en trombe', 'En del af tromben føres ud i kroppen'], [0,1,2,3],
        'Blodet kan stå stille i udposningen på venstre forkammer. Her kan der dannes en trombe, som kan give en emboli. Det er en risiko, ikke et konstateret fund hos hende.', history),
      risk: original => {
        if (original.kind !== 'short') throw new Error('Expected stroke terminology exercise');
        return { ...original, prompt: 'En embolus lukker en hjernearterie og medfører varig vævsskade. Hvad kaldes denne akutte tilstand? Skriv diagnosen.',
          accepted: [...original.accepted, 'iskæmisk apoplexi', 'apoplexi', 'iskæmisk slagtilfælde', 'slagtilfælde', 'iskæmisk hjerneinfarkt', 'apoplexia cerebri'],
          explanation: 'En embolus kan afbryde blodforsyningen og give et iskæmisk stroke. Spørg til nye udfald som talebesvær eller nedsat kraft i den ene side.' };
      },
      drug: retain('Hun har hørt om flere måder at behandle atrieflimren på. Forbind hver behandling med dens primære mål.',
        'En betablokker kan sænke ventrikelfrekvensen. DC-konvertering sigter mod sinusrytme, og en DOAK mindsker risikoen for blodpropper. Valget kræver lægelig vurdering.'),
      'followup-1': choice('Hvad vil du melde om varigheden?',
        ['Flere dages symptomer, usikker varighed af den aktuelle rytme', 'Vedvarende atrieflimren siden første episode', 'Sikker debut af atrieflimren ved jeres første optagelse'], 0,
        'Et EKG dokumenterer rytmen på optagelsestidspunktet. Usikker debut er vigtig, når lægen vurderer risikoen ved en planlagt konvertering.', onset),
      'followup-2': reading({'SpO₂':'94 %', RF:'26/min', BT:'112/70 mmHg'}, select('Hvilke dele af din revurdering har højeste prioritet?',
        ['Respirationsarbejde og iltmætning', 'Bevidsthed, puls og blodtryk', 'Rytme og eventuelle nye brystsmerter', 'Vægtudviklingen det sidste år'], [0,1,2],
        'Gå tilbage til ABCDE. Ny åndenød kan skyldes kredsløbspåvirkning eller anden akut sygdom, selv om første blodtryk var acceptabelt.',
        'På båren bliver hun mere forpustet. Hun holder nu små pauser, når hun taler.')),
    },
  },
  'ekg-af-paramediciner': {
    scene: af, images: afImage,
    sources: [
      { title: 'EMA · Apixaban', url: 'https://www.ema.europa.eu/en/documents/product-information/eliquis-epar-product-information_en.pdf' },
      { title: 'EMA · Dabigatran', url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/pradaxa' },
      { title: 'StatPearls · Metoprolol', url: 'https://www.ncbi.nlm.nih.gov/books/NBK532923/' },
    ],
    change: 'Ukendt debut og stabilitet blev gentaget. Beregningen er afgrænset til to risikofaktorer, og akut instabilitet er tydeligt hypotetisk.',
    takeaway: 'Hun er stabil, men debut er usikker. Vurder tromberisikoen før planlagt konvertering. Ved akut kredsløbssvigt udløst af rytmen ændres prioriteringen.',
    steps: {
      'rhythm-differential': choice('Hvilket fund på strimlen taler mest for atrieflimren frem for atrieflagren med fast overledning?',
        ['Ens P-takker og fast PR-interval', 'Skiftende RR-intervaller uden mønster og uden sikre P-takker', 'Regelmæssige atriebølger med konstant forhold til QRS'], 1,
        'Her varierer RR-intervallerne, og der er ingen tydelig, organiseret atrieaktivitet. Ved variabel overledning kan flagren også give en uregelmæssig ventrikelrytme. Se efter regelmæssige flagrebølger i flere afledninger.', pulse),
      score: retain('Beregn CHA₂DS₂-VA for den 72-årige kvinde med hypertension. Antag, at hun ikke har andre risikofaktorer i scoren.',
        'Alder 65–74 år og hypertension giver ét point hver. ESC anbefaler som udgangspunkt oral antikoagulation ved mindst to point hos egnede patienter. Det kræver individuel lægelig vurdering.', history),
      targets: retain('Hvilke receptorer eller koagulationsfaktorer hæmmer de tre lægemidler?',
        'Apixaban hæmmer faktor Xa, og dabigatran hæmmer trombin. Metoprolol virker primært på β₁-receptorer og kan bremse AV-overledningen.'),
      stable: choice('Hun er fortsat kredsløbsstabil. Hvad anbefaler ESC før planlagt DC-konvertering ved usikker debut?',
        ['Antikoagulation fra i dag og konvertering i morgen uden billeddiagnostik', 'Mindst tre ugers effektiv antikoagulation eller udelukkelse af trombe med transøsofageal ekkokardiografi', 'Et nyt 12-aflednings-EKG og konvertering, hvis frekvensen er faldet'], 1,
        'Usikker varighed giver risiko for en eksisterende trombe. En enkelt dosis antikoagulans eller en lavere puls fjerner ikke den risiko. Hospitalet skal også planlægge antikoagulation i forbindelse med og efter indgrebet.', onset),
      unstable: choice('Forestil dig i stedet, at en hurtig atrieflimren udløser akut shock. Hvilket behandlingsprincip har da prioritet hos et kvalificeret ALS-hold?',
        ['Akut synkroniseret DC-konvertering', 'Først transøsofageal ekkokardiografi', 'Usynkroniseret stød trods bevaret puls og mulighed for synkronisering'], 0,
        'Ved livstruende påvirkning forårsaget af takyarytmien er akut synkroniseret konvertering indiceret. Vurder andre årsager til shock, og følg lokal instruks og kompetencefordeling.'),
      'followup-1': sort('Tilbage til patienten. Hvad er dokumenteret, og hvad er fortsat uafklaret?', ['Dokumenteret', 'Uafklaret'],
        [['Forhøjet blodtryk i sygehistorien', 0], ['Varigheden af uafbrudt atrieflimren', 1], ['Fravær af trombe i venstre atrium', 1], ['Ingen aktuel antikoagulationsbehandling', 0]],
        'Meld det kendte og det usikre hver for sig. Hverken symptomer, risikoscore eller et almindeligt EKG kan udelukke en trombe.',
        'Hun er fortsat vågen og upåvirket i hvile. Medicinlisten bekræfter det, hun har fortalt.'),
    },
  },
  'ekg-flutter-elev': {
    scene: flutter, images: flutterImage,
    change: 'Seks enkeltvalg og en svimmelhed uden forvarsel. Nu følger eleven udviklingen med kort svar, udvælgelse af fund og en årsagskæde.',
    takeaway: 'En regelmæssig puls kan godt skyldes atrieflagren. Hvis patienten bliver svimmel, så undersøg ham igen. Første blodtryk fortæller ikke, hvordan han har det nu.',
    steps: {
      rhythm: choice('Se på afstanden mellem QRS-komplekserne og på aktiviteten imellem dem. Hvilken rytme passer bedst?',
        ['Sinustakykardi', 'Atrieflimren', 'Atrieflagren'], 2,
        'Se efter små, gentagne savtakker. Ved atrieflagren med fast overledning kan ventriklerne slå regelmæssigt. Frekvensen alene kan ikke afgøre rytmen.', regular),
      location: sort('Hvor kommer de to slags elektrisk aktivitet på kurven fra?', ['Forkamre', 'Hjertekamre'],
        [['De små, gentagne flagrebølger', 0], ['QRS-komplekserne', 1]],
        'De hurtige bølger stammer fra forkamrene. QRS viser, hvornår hjertekamrene depolariseres. Der kan være flere flagrebølger pr. QRS.'),
      conduction: ({id}) => ({ id, kind: 'short',
        prompt: 'Hvilken knude i ledningssystemet begrænser normalt, hvor mange af impulserne der når hjertekamrene?',
        correct: 'AV-knuden', accepted: ['AV knude', 'AVknuden', 'AVknude', 'AV', 'atrioventrikulærknuden', 'atrioventrikulærknude', 'den atrioventrikulære knude', 'atrioventrikulære knude', 'nodus atrioventricularis', 'AV node', 'AV noden'],
        explanation: 'AV-knuden kan ikke lede en ny impuls videre med det samme. Ved 2:1-overledning når hver anden impuls fra forkamrene frem.' }),
      assessment: select('Blodtrykket ser umiddelbart acceptabelt ud. Hvilke nye fund ville gøre dig bekymret for akut påvirkning?',
        ['Besvimelse', 'Tiltagende åndenød i hvile', 'Uændret hurtig puls uden nye symptomer', 'Trykken i brystet'], [0,1,3],
        'Besvimelse, åndenød eller brystsmerter kan være tegn på alvorlig påvirkning. En fortsat hurtig puls skal følges, men viser ikke alene, at patienten er blevet dårligere.'),
      'followup-1': sequence('Hvordan kan den hurtige rytme bidrage til hans træthed? Sæt leddene i rækkefølge.',
        ['Mindre tid til at fylde hjertekamrene', 'Kortere tid mellem hjerteslagene', 'Mindre blod pumpes ud pr. slag'], [1,0,2],
        'Når diastolen forkortes, kan fyldningen og dermed slagvolumen falde. Det kan mærkes ved belastning. Trætheden kan også have andre årsager.', exertion),
      'followup-2': choice('Hvad gør du først, nu hvor han er blevet svimmel?',
        ['Forebyg fald, og vurder straks bevidsthed, vejrtrækning og kredsløb igen', 'Lad ham gå et par skridt for at se, om det går over', 'Afklar hele medicinlisten, før du måler blodtrykket igen'], 0,
        'Et nyt symptom kræver ny vurdering. Hold ham støttet, gentag ABCDE og få akut hjælp ved tegn på kredsløbssvigt.', dizzy),
    },
  },
  'ekg-flutter-behandler': {
    scene: flutter, images: 'Atrieflagren med fast og variabel overledning',
    change: 'Regnemodellen kunne ligne en målt frekvens. Den er nu adskilt fra EKG, og en ujævn puls afprøves mod en ny kurve og et nyt tryk.',
    takeaway: 'Ved en hurtig, regelmæssig rytme omkring 150 i minuttet bør du lede efter flagrebølger. En ændring i overledningen kan gøre pulsen uregelmæssig, mens atrierne fortsat aktiveres regelmæssigt.',
    steps: {
      ratio: retain('Brug en regnemodel med 300 atrieimpulser i minuttet. Indstil overledningen, så der kommer 150 ventrikelslag i minuttet.',
        'Ved 2:1-overledning når hver anden impuls ventriklerne. 300 divideret med 2 giver 150. Tallene er afrundede modelværdier og skal ikke måles på billedet.', regular),
      reentry: choice('Der ses regelmæssige flagrebølger på optagelsen. Hvad holder typisk atrieflagren i gang?',
        ['En elektrisk impuls cirkulerer i en stor bane i højre atrium', 'Sinusknuden reagerer på iltbehovet ved gang', 'Impulsen cirkulerer mellem to baner i AV-knuden'], 0,
        'Ved typisk atrieflagren løber en impuls rundt i højre atrium. En bane i eller omkring AV-knuden peger i stedet mod AV-nodal reentrytakykardi.'),
      regular: choice('Hvad kan få denne rytme til at ligne en anden regelmæssig, smalkomplekset takykardi?',
        ['Bredden af QRS viser direkte, hvor hurtigt atrierne aktiveres', 'AV-knuden overtager dannelsen af flagrebølger', 'Fast overledning giver regelmæssige QRS, og flagrebølger kan gemme sig i QRS eller T'], 2,
        'Led efter ensartede atriebølger i flere afledninger. Ved 2:1-overledning kan en del af atrieaktiviteten være skjult.'),
      risk: select('Hvilke to komplikationer er relevante ved længerevarende hurtig atrieflagren?',
        ['Takykardiudløst kardiomyopati', 'Systemisk emboli', 'Udvikling af en ekstra ledningsbane mellem atrier og ventrikler', 'Forkalkning af aortaklappen'], [0,1],
        'Høj ventrikelfrekvens over tid kan svække pumpefunktionen. Der er også øget risiko for blodpropper. Træthed alene påviser ingen af delene.', exertion, 'multi'),
      'followup-1': sort('Hvis frekvensen stiger yderligere og fyldningen begrænses, hvad forventer du så?', ['Stiger', 'Falder'],
        [['Tid til fyldning pr. slag', 1], ['Antal ventrikelslag pr. minut', 0], ['Slagvolumen ved uændret kontraktilitet og efterbelastning', 1]],
        'Kortere diastole kan begrænse fyldningen. Du kan ikke afgøre det samlede minutvolumen ud fra frekvensen alene.'),
      'followup-2': select('Hvilke oplysninger har du brug for nu for at vurdere, om kredsløbet svigter?',
        ['Nyt blodtryk', 'Kontakt, hud og perifer puls', 'Brystsmerter og åndenød', 'Præcist antal atrieimpulser gennem det sidste minut'], [0,1,2],
        'Sammenhold den ændrede klinik med nye målinger. Atriefrekvensen siger ikke i sig selv, om han opretholder kredsløbet.', dizzy),
      'flutter-variable': reading({BT:'104/68 mmHg', RF:'22/min'}, choice('Hvad taler på den nye optagelse for variabel overledning ved atrieflagren frem for atrieflimren?',
        ['Regelmæssige atriebølger trods skiftende RR-intervaller', 'Uregelmæssige RR-intervaller uden organiseret atrieaktivitet', 'En ens P-tak foran hvert QRS med fast PR-interval'], 0,
        'Flagrebølgerne fortsætter i samme takt, mens antallet mellem QRS-komplekserne skifter. Følg svimmelheden og det lavere blodtryk, også selv om ventrikelfrekvensen er faldet.',
        'Han er stadig svimmel og svarer klart. Pulsen føles nu ujævn. I får en ny optagelse og nye målinger.')),
    },
  },
  'ekg-flutter-paramediciner': {
    scene: flutter, images: flutterImage,
    change: 'Spørgsmålet forudsatte, at sinusrytmen var genoprettet. Nu er det en hypotese. Ny svimmelhed og faldende tryk udløser en konkret prioritering.',
    takeaway: 'Typisk atrieflagren kan behandles med ablation, men det er en senere beslutning. Ved nye tegn på shock skal I straks revurdere patienten og sikre akut hjælp.',
    steps: {
      mechanism: choice('Hvilken mekanisme passer bedst til en regelmæssig takykardi med de gentagne atriebølger, der ses her?',
        ['Typisk atrieflagren med reentry i højre atrium', 'Atrieflimren med skiftende AV-overledning', 'Sinustakykardi med én P-tak pr. QRS'], 0,
        'Mønstret passer med atrieflagren. Ved den typiske form cirkulerer impulsen gennem vævet mellem nedre hulvene og trikuspidalklappen. EKG kan ikke alene bevise den præcise bane.', regular),
      therapy: retain('Han spørger, hvad man kan gøre ved rytmen. Forbind de mulige behandlinger på hospitalet med deres primære mål.',
        'Ablation kan afbryde kredsløbet i atriet. Hæmning af AV-overledningen kan sænke ventrikelfrekvensen. Antikoagulation bruges til at forebygge tromboemboli.'),
      conversion: select('Hvilke oplysninger har særlig betydning for tromberisikoen før en planlagt konvertering?',
        ['Mulig varighed af rytmeforstyrrelsen', 'Antikoagulation, dosis og glemte doser', 'Tidligere apopleksi', 'Om AV-overledningen er 2:1 eller 3:1 på den seneste strimmel'], [0,1,2],
        'Overledningsforholdet kan forklare frekvensen. Det afgør ikke tromberisikoen. Ved usikker varighed skal hospitalet blandt andet afklare, om patienten er tilstrækkeligt antikoaguleret.',
        'Han har først bemærket hjertebanken i dag, men ved ikke, hvornår den hurtige rytme begyndte.'),
      reassess: choice('Hvis han senere får sinusrytme igen, hvad afgør så behovet for længerevarende antikoagulation?',
        ['At den første kontrol viser sinusrytme', 'At ventrikelfrekvensen er under 100 i minuttet', 'En samlet vurdering af tromboembolirisiko, blødning og det videre forløb'], 2,
        'En enkelt normal optagelse udelukker hverken nye episoder eller samtidig atrieflimren. Langtidsbehandling afgøres ved lægelig vurdering.'),
      'followup-1': sort('Hvilke udsagn kan du underbygge ved overleveringen?', ['Underbygget', 'Uafklaret'],
        [['Nedsat fysisk formåen gennem en uge', 0], ['Vedvarende atrieflagren gennem hele ugen', 1], ['Takykardiudløst kardiomyopati', 1]],
        'Hans belastningstolerance er ændret. Kortere fyldningstid kan bidrage, men hverken rytmens varighed eller ventrikelfunktionen kan aflæses af sygehistorien.', exertion),
      'followup-2': reading({BT:'84/52 mmHg', RF:'28/min'}, select('Hvad prioriterer du nu?',
        ['Revurdér straks ABCDE og tilkald akut assistance', 'Undersøg, om rytmen eller en anden årsag forklarer kredsløbssvigtet', 'Forbered synkroniseret konvertering med kvalificeret hold, hvis rytmen driver shock', 'Afvent afklaring af den præcise debut før akut vurdering'], [0,1,2],
        'Klinikken og trykfaldet taler for shock. Ved livstruende påvirkning udløst af takyarytmien har akut synkroniseret konvertering prioritet efter gældende instrukser og kompetence.',
        'Han bliver pludselig svimmel og klamtsvedende. Han svarer langsomt. Pulsen er fortsat hurtig og regelmæssig.')),
    },
  },
  'ekg-block-elev': {
    scene: block, images: blockImage,
    change: 'En forværring blev vist sammen med en normal skitse. Nu kommer kredsløbsvurderingen først, og patientens kurve og øvelsesfiguren holdes adskilt.',
    takeaway: 'Ved komplet AV-blok følger P-takker og QRS hver sin rytme. En langsom rytme kan give utilstrækkelig blodforsyning til hjernen. Reagér på nærbesvimelsen, og følg bevidsthed og kredsløb tæt.',
    steps: {
      rhythm: choice('Følg først P-takkerne og derefter QRS-komplekserne. Hvilken rytme passer bedst?',
        ['3. grads AV-blok', 'Sinusbradykardi', '1. grads AV-blok'], 0,
        'P-takkerne kommer hurtigere end QRS-komplekserne, uden fast relation mellem dem. Det passer med komplet blok. Nærbesvimelse og langsom puls kræver akut vurdering.', slow),
      parts: retain('Hvor i den normale ledningsvej hører hver funktion til?',
        'Sinusknuden starter impulsen. AV-knuden forsinker den kort, og Purkinjefibrene fordeler den hurtigt i ventriklerne. Ved komplet blok når atriernes impulser ikke frem til ventriklerne.'),
      symptom: retain('Hvad sker der, hvis ventriklerne slår langsommere, og slagvolumen ikke stiger nok til at kompensere?',
        'Minutvolumen afhænger af både hjertefrekvens og slagvolumen. Hvis hjernen får for lidt blod, kan patienten blive svimmel eller besvime.'),
      check: reading({BT:'82/50 mmHg', RF:'24/min'}, select('Hvilke nye fund viser, at hun er mere påvirket?',
        ['Hun svarer langsommere', 'Blodtrykket er faldet', 'Hun har kolde hænder', 'Hun ligger fortsat på gulvet'], [0,1,2],
        'Lavere tryk, kolde hænder og ændret kontakt peger på dårligere perfusion. Gentag ABCDE og meld forværringen straks til den tilkaldte hjælp.', worse)),
      'followup-1': retain('Markér den del på den normale referencekurve, der viser forkamrenes depolarisering.',
        'P-takken viser elektrisk aktivering af forkamrene. Hos patienten fortsætter P-takkerne uafhængigt af ventriklernes rytme.'),
      'followup-2': retain('Hvad observerede I på hendes EKG, og hvad brugte I til at vurdere hendes perfusion?',
        'P-takker er elektriske signaler. Følg også kontakten, pulsen og blodtrykket. Et elektrisk signal dokumenterer ikke i sig selv effektivt kredsløb.'),
    },
  },
  'ekg-block-behandler': {
    scene: block, images: 'Komplet blok og Mobitz I',
    change: 'Den observerede rytme og et regneeksempel kunne forveksles. Erstatningsrytmen navngives af eleven, og nye kliniske fund kommer før en separat sammenligningskurve.',
    takeaway: 'Sammenhold den langsomme erstatningsrytme med symptomer og blodtryk. Ved komplet blok når atriernes impulser ikke igennem. Ved Mobitz I ses stadig overledte slag.',
    steps: {
      dissociation: choice('Hvilken relation ser du mellem P-takker og QRS hos hende?',
        ['P-takker og QRS følger hver sin rytme', 'Hver P-tak efterfølges af QRS med samme lange PR-interval', 'PR-intervallet forlænges gradvist før et bortfald af QRS'], 0,
        'Her ses flere P-takker end QRS uden fast kobling. Det passer med komplet AV-blok. At ventriklerne fortsat aktiveres, betyder ikke, at patienten er stabil.', slow),
      escape: original => {
        if (original.kind !== 'short') throw new Error('Expected escape rhythm exercise');
        return { ...original, prompt: 'Hvad er fællesbetegnelsen for den rytme, der tager over fra et sekundært fokus, når impulserne fra atrierne ikke når frem?',
          accepted: [...original.accepted, 'escaperytme', 'ventrikulær erstatningsrytme', 'ventrikulær escaperytme', 'ventrikulær escape rytme', 'ventrikulær escape', 'idioventrikulær rytme', 'erstatnings rytme'],
          explanation: 'En erstatningsrytme kan opretholde en vis pumpefunktion. Ved brede QRS og lav frekvens kan impulserne komme fra et fokus langt nede i ledningssystemet.' };
      },
      co: retain('Brug et regneeksempel med 35 ventrikelslag i minuttet og et slagvolumen på 70 ml. Beregn minutvolumen i liter pr. minut.',
        '35 × 70 ml giver 2.450 ml eller 2,45 liter pr. minut. Slagvolumen er antaget. Regnestykket beskriver ikke en måling hos hende.'),
      causes: select('Hvilke mulige årsager til AV-blok skal I have med i overvejelserne?',
        ['Myokardieiskæmi', 'Medicin, der hæmmer AV-overledningen', 'Isoleret svigt af sinusknuden med intakt AV-overledning', 'Degeneration af ledningssystemet'], [0,1,3],
        'Afklar blandt andet brystsmerter og medicin. En langsom sinusrytme med intakt overledning forklarer ikke, at P-takkerne fortsætter uden at styre ventriklerne.', undefined, 'multi'),
      'followup-1': reading({BT:'82/50 mmHg', RF:'24/min'}, choice('Hvad har højeste prioritet nu?',
        ['Gentag ABCDE, meld forværringen og gør klar til avanceret behandling efter lokal instruks', 'Afklar præcis bloklokalisation, før du melder ændringen', 'Mål stående blodtryk for at afklare svimmelheden'], 0,
        'Hun er kredsløbspåvirket trods den bevarede puls. Forværringen kræver hurtig hjælp og vurdering af blandt andet pacing. Undgå at stille hende op.', worse)),
      'followup-2': retain('På den normale skitse skal du markere ventriklernes depolarisering.',
        'QRS-komplekset viser elektrisk aktivering af ventriklerne. Kurven viser ikke, hvor meget blod der pumpes ud ved hvert slag.'),
      'mobitz-reference': choice('Hvilken ledningsforstyrrelse passer bedst til denne separate referencekurve?',
        ['Komplet AV-blok', '2. grads AV-blok, Mobitz I', '1. grads AV-blok'], 1,
        'Se efter gradvis forlængelse af PR frem mod en P-tak uden efterfølgende QRS. Efter pausen bliver PR kortere. Der er bevaret overledning på en del af slagene.', comparison),
    },
  },
  'ekg-block-paramediciner': {
    scene: block, images: 'Komplet blok og Mobitz II',
    sources: [
      { title: 'ERC 2025 · Adult Advanced Life Support, side 10, højgradig blok med brede QRS', url: 'https://www.erc.edu/media/vedoa2ga/gl2025-05-als-e.pdf#page=10' },
      { title: 'Dansk Råd for Genoplivning 2025 · Bradykardi hos voksne', url: 'https://genoplivning.dk/wp-content/uploads/2025/10/10-Bradycardia_A_DA_V1.0-1.pdf' },
      { title: 'NHS Retrieve · Kontrol af mekanisk capture ved pacing', url: 'https://retrieve.nhs.uk/wp-content/uploads/2024/01/bradycardia.pdf' },
    ],
    change: 'Den tidligere formulering om begrænset atropineffekt var ufuldstændig. Undtagelsen i ERC 2025 er præciseret. Pacing er en overvejelse, ikke et udført indgreb.',
    pending: 'Afstem med den lokale lægefagligt ansvarlige, hvordan ERC-tekstens atropinforbehold ved højgradig blok med brede QRS håndteres i forhold til den korte danske algoritme.',
    takeaway: 'Komplet AV-blok med brede QRS og tegn på shock kræver hurtig ekspertvurdering med henblik på pacing. Ved pacing skal elektrisk capture følges op med en selvstændig vurdering af kredsløbet.',
    steps: {
      width: choice('Hvilken forklaring passer til brede QRS ved en distal erstatningsrytme?',
        ['Forlænget ledning i AV-knuden gør selve ventrikelaktiveringen langsommere', 'Aktiveringen breder sig langsomt gennem ventrikelmuskulaturen', 'Atrierne har en længere refraktærperiode end ventriklerne'], 1,
        'En distal impuls kan aktivere ventriklerne uden normal, hurtig udbredelse via His-Purkinje-systemet. Brede QRS støtter mistanken, men lokaliserer ikke blokken sikkert.', slow),
      capture: sort('Hvis transkutan pacing bliver nødvendig, hvad viser så henholdsvis elektrisk og mekanisk respons?', ['Elektrisk', 'Mekanisk'],
        [['Nyt QRS med T-tak efter hver pacingspids', 0], ['Trykbølge i en arteriekurve i takt med QRS', 1], ['Tilsvarende central puls bekræftet med blodtryk', 1]],
        'En pacingspids alene dokumenterer ikke elektrisk capture. Vurder også central puls, blodtryk og perfusion. Muskeltrækninger kan forveksles med puls.'),
      atropine: choice('Hvorfor er atropin problematisk ved højgradig AV-blok med brede QRS?',
        ['Det påvirker især vagusvirkningen i sinus- og AV-knuden og kan svigte ved distal blok', 'Det hæmmer direkte natriumkanaler i ventrikelmusklen', 'Det blokerer hjertets β₁-receptorer'], 0,
        'ERC 2025 fraråder atropin ved højgradig AV-blok med brede QRS, da det kan være uden effekt og forværre blokken. Følg lokal instruks og inddrag læge akut.'),
      escalate: reading({BT:'82/50 mmHg', RF:'24/min'}, select('Hvad prioriterer du, mens akut hjælp er på vej?',
        ['Meld tegn på shock og behov for akut stillingtagen til pacing', 'Gentag ABCDE, og sørg for fortsat monitorering', 'Afklar mulige reversible årsager sideløbende', 'Afvent en ny besvimelse før eskalation'], [0,1,2],
        'Den langsomme rytme og nye tegn på utilstrækkelig perfusion kræver handling med det samme. Arbejd efter lokal instruks og kompetence, og vent ikke på en sikker årsag.', worse)),
      'followup-1': sequence('Hvordan kan den lave ventrikelfrekvens bidrage til, at hun svarer langsommere?',
        ['Nedsat blodforsyning til hjernen', 'Faldende ventrikelfrekvens ved uændret slagvolumen', 'Fald i minutvolumen'], [1,2,0],
        'Hvis hjertet ikke kan øge slagvolumen tilstrækkeligt, falder minutvolumen. Det kan påvirke hjernens blodforsyning. Vurder også andre årsager til den ændrede kontakt.'),
      'followup-2': retain('Hvilke fund beskriver elektrisk aktivitet, og hvilke hjælper med at vurdere perfusion?',
        'Atrial aktivitet kan fortsætte trods svært nedsat kredsløb. Følg bevidsthed, puls og blodtryk, også hvis der ses flere QRS.'),
      'visual-rate-co': retain('I en separat regnemodel er slagvolumen fast på 70 ml. Find den frekvens, der giver et minutvolumen på 4,2 liter i minuttet.',
        '4.200 ml divideret med 70 ml giver 60 slag i minuttet. Patientens slagvolumen er ukendt. Brug ikke resultatet som mål for pacing.'),
      'mobitz-reference': choice('Hvilket mønster på denne separate optagelse taler for Mobitz II?',
        ['Tiltagende PR-interval op til en blokeret P-tak', 'P-takker og QRS helt uden indbyrdes relation', 'Konstant PR ved overledte slag og pludseligt bortfald af overledning'], 2,
        'De overledte slag har samme PR før og efter bortfald. Ved isoleret 2:1-overledning kan man ikke på det grundlag skelne sikkert mellem Mobitz I og II.', comparison),
    },
  },
  'ekg-stemi-01': {
    scene: {
      title: 'Ubehag ved morgenbordet',
      dispatch: '61-årig mand med trykken i brystet og kvalme. Hans kone ringer fra hjemmet.',
      intro: 'Han sidder foroverbøjet ved bordet, er koldsvedende og holder en hånd mod brystet. Han svarer på dine spørgsmål.',
      sources: [
        { title: 'Sundhed.dk · ST-elevation og afledningsgrupper', url: 'https://www.sundhed.dk/borger/patienthaandbogen/hjerte-og-blodkar/illustrationer/ekg/st-segment-elevation/' },
        { title: 'MSD Manual · Koronararterier og dominans', url: 'https://www.msdmanuals.com/professional/cardiovascular-disorders/coronary-artery-disease/overview-of-coronary-artery-disease' },
      ],
    },
    images: 'Inferiort ST-elevationsmønster på 12-aflednings-EKG',
    change: 'Opgaveteksten røbede ST-elevationerne, og alle svar var enkeltvalg eller par. Nu skal man udpege fund, prioritere akut kontakt, vælge supplerende afledninger og revurdere.',
    takeaway: 'Ved vedvarende brystsmerter og ST-elevation i de inferiore afledninger skal der handles hurtigt. Overvej højre ventrikel, og lad supplerende optagelser foregå uden at forsinke akut visitation.',
    steps: {
      region: choice('Se på hans 12-aflednings-EKG. Hvilket mønster passer bedst til ændringerne i ekstremitetsafledningerne?',
        ['Inferiore ST-elevationer med reciprok ST-depression i aVL', 'Laterale ST-elevationer med reciprok ST-depression i III', 'Diffus ST-elevation i både I, II, III og aVL'], 0,
        'Der er ST-elevation i II, III og aVF samt ST-depression i aVL. Sammen med vedvarende brystsmerter giver det stærk mistanke om akut koronar okklusion. Kontakt straks den relevante modtagende enhed efter lokal instruks.',
        'Trykket kom i hvile for en halv time siden og er der stadig. I har nu et 12-aflednings-EKG.'),
      leads: ({id}) => ({
        id, kind: 'match', prompt: 'Hvilke områder hjælper de forskellige afledningsgrupper jer med at vurdere?',
        left: opts(['II, III og aVF', 'V3R og V4R', 'V7–V9']),
        right: opts(['Bagvæg', 'Undervæg', 'Højre ventrikel']), correct: {'0':'1','1':'2','2':'0'},
        explanation: 'Ved mistanke om inferiort infarkt anbefaler ESC højresidige afledninger. V7–V9 kan bidrage ved mistanke om samtidig posterior iskæmi. Supplerende optagelser må ikke forsinke akut behandling.',
      }),
      artery: choice('Hvilket kar forsyner oftest den inferiore væg og kan også være involveret ved samtidig højre ventrikelinfarkt?',
        ['Ramus interventricularis anterior, LAD', 'Højre koronararterie, RCA', 'Ramus circumflexus, LCx'], 1,
        'RCA forsyner oftest undervæggen og højre ventrikel. Ved venstredominans kan LCx forsyne undervæggen. EKG kan ikke alene afgøre, hvilket kar der er lukket.'),
      necrosis: sort('Hvilke fund kan du dokumentere nu, og hvad kræver flere undersøgelser?', ['Påvist', 'Uafklaret'],
        [['Vedvarende trykken i brystet', 0], ['Inferior ST-elevation', 0], ['Det præcise sted for en eventuel okklusion', 1], ['Omfanget af irreversibel vævsskade', 1]],
        'Ved vedvarende iskæmi kan hjertemuskelceller gå til grunde. Mistanken er tilstrækkelig til akut handling. I skal ikke vente på, at omfanget af et infarkt er afklaret.'),
      'followup-1': reading({BT:'92/60 mmHg', RF:'25/min'}, select('Hvilke handlinger har prioritet ved denne ændring?',
        ['Gentag ABCDE og vurder perfusionen', 'Giv det faldende tryk videre med det samme', 'Gentag EKG uden at forsinke transporten', 'Afvent ændringer på endnu et EKG før kontakt til hospitalet'], [0,1,2],
        'Blodtrykket falder, og symptomerne tiltager. Revurdér patienten og meld ændringen. Et nyt EKG kan vise udvikling i iskæmien, men må ikke blive en betingelse for akut kontakt.',
        'Under transporten bliver han svimmel. Trykket i brystet tager til. I gentager målingerne.')),
      'followup-2': select('Hvilke oplysninger fra netop dette forløb kan du stå inde for i en kort overlevering?',
        ['Smerterne begyndte i hvile', 'Han har kvalme og koldsved', 'Blodtrykket er faldet undervejs', 'Der er påvist en blodprop i højre koronararterie'], [0,1,2],
        'Giv symptomer, tidspunkt, EKG og udviklingen i blodtryk videre. Kvalme og koldsved kan ledsage iskæmi, men hverken de eller EKG fastslår med sikkerhed, hvilket kar der er ramt.', undefined, 'multi'),
    },
  },
  'ekg-vt-01': {
    scene: {
      title: 'Pludselig svimmel på værkstedet',
      dispatch: '68-årig mand med pludselig hjertebanken og svimmelhed. En kollega er hos ham på værkstedet.',
      intro: 'Han sidder op ad væggen, bleg og svedende. Han svarer med korte sætninger. »Det sortner næsten for øjnene.«',
      sources: [als, output, tachy],
    },
    images: 'Monomorf VT og efterfølgende smalkomplekset rytme',
    change: 'En ny kurve blev vist efter uspecificeret behandling med uændret tryk på monitoren. Nu beskrives et lægeligt indgreb, efterfølgende målinger og den fortsatte usikkerhed om perfusionen.',
    takeaway: 'En bred, hurtig rytme med puls kan stadig medføre shock. Reagér på hans lave blodtryk og ændrede kontakt. Efter en rytmeændring skal kredsløbet vurderes igen hos patienten.',
    steps: {
      rhythm: choice('Hvilken rytme giver kurven og hans sygehistorie størst mistanke om?',
        ['Supraventrikulær takykardi med grenblok', 'Monomorf ventrikulær takykardi', 'Atrieflimren med aberrant overledning'], 1,
        'En regelmæssig, bred takykardi med ensartede komplekser efter et tidligere infarkt skal give stærk mistanke om VT. Han har puls, men også tegn på shock. Akut hjælp og behandling har prioritet over præcis rytmediagnose.',
        'Du mærker en hurtig, svag puls. Han fortæller om et tidligere hjerteinfarkt. Din makker tilkalder akutlægen.'),
      scar: sequence('Hvordan kan et gammelt infarkt gøre det muligt for den samme impuls at cirkulere igen og igen?',
        ['Impulsen vender tilbage til væv, der igen kan aktiveres', 'Der opstår arvæv med overlevende muskelfibre', 'Impulsen ledes langsomt ad en vej omkring arret og blokeres i én retning ad en anden'], [1,2,0],
        'Uens ledning og ensrettet blok kan give reentry omkring arvæv. Det er en mulig mekanisme hos ham. I praksis skal I ikke udrede den før akut behandling.'),
      perfusion: choice('Han har en palpabel puls. Hvad kan forklare, at blodtrykket alligevel er lavt?',
        ['Diastolen er kort, så slagvolumen kan falde', 'Flere slag giver længere tid til fyldning mellem slagene', 'Den brede QRS-form viser, at hvert slag sender meget blod ud'], 0,
        'Meget hurtig rytme reducerer fyldningstiden. Sammen med en mindre effektiv ventrikelkontraktion kan det sænke minutvolumen trods høj frekvens.'),
      pulse: sort('Hvilken indsats skal et kvalificeret ALS-hold prioritere i de to situationer med VT?', ['Synkroniseret stød', 'HLR og defibrillering'],
        [['Monomorf VT med puls og shock udløst af rytmen', 0], ['Ingen normal vejrtrækning, ingen livstegn og ingen sikker puls ved hurtig kontrol', 1]],
        'Rytmen alene skelner ikke. Ved hjertestop med pulsløs VT skal genoplivning og defibrillering prioriteres. Ved ustabil VT med puls er synkroniseret konvertering et ALS-princip.'),
      'followup-1': retain('Sammenlign med før anfaldet. Hvad forventer du ved meget hurtig VT med nedsat fyldning?',
        'Den højere ventrikelfrekvens forkorter diastolen. Ved utilstrækkelig fyldning kan slagvolumen falde så meget, at det samlede minutvolumen falder.'),
      'followup-2': reading({BT:'76/46 mmHg', RF:'30/min'}, select('Hvilke ændringer skal du straks gøre akutlægen opmærksom på?',
        ['Mere udtalt svimmelhed', 'Yderligere fald i blodtryk', 'Tiltagende bevidsthedspåvirkning', 'Ny uregelmæssig rytme'], [0,1,2],
        'Det er en akut forværring med bevaret puls. Ved shock udløst af monomorf VT med puls er synkroniseret DC-konvertering indiceret ved kvalificeret hold. Følg lokale instrukser.',
        'Akutlægen er fremme. Patienten er mere svimmel og bliver sløv. Pulsen kan stadig mærkes, og rytmen er uændret.')),
      'post-conversion': reading({BT:'102/68 mmHg', RF:'22/min'}, select('Hvad taler for klinisk bedring, når du sammenligner med lige før indgrebet?',
        ['Et højere blodtryk', 'Han svarer igen klart', 'Smallere QRS alene som bevis på tilstrækkelig perfusion', 'Kraftigere puls ved håndleddet'], [0,1,3],
        'Blodtryk, puls og kontakt er bedret. Den smalle rytme alene dokumenterer ikke tilstrækkelig perfusion. Revurdér fortsat svimmelheden, og hold øje med tilbagefald.',
        'Akutlægen har foretaget synkroniseret konvertering i kortvarig bedøvelse. Patienten er vågen igen og svarer klart. Pulsen er kraftigere ved håndleddet, men han er stadig svimmel.')),
    },
  },
  'ekg-potassium-01': {
    scene: {
      title: 'Benene svigter',
      dispatch: '63-årig mand på en klinik. Han føler sig kraftesløs og har svært ved at gå.',
      intro: 'Han sidder i en stol hos egen læge og taler ubesværet. »Mine ben føles som gelé, når jeg prøver at rejse mig.«',
      sources: [
        { title: 'Lægehåndbogen · Hyperkaliæmi', url: 'https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/generelt/tilstande-og-sygdomme/elektrolytforstyrrelser/hyperkaliaemi/' },
        { title: 'UK Kidney Association · Akut behandling ved hæmodialyse, 18.1–18.4', url: 'https://guidelines.ukkidney.org/hyperkalaemia/11-1-ii-hyperkalaemia-in-hospital/11-1-6-ii-hyperkalaemia-in-hospital-18-1-18-4/' },
        { title: 'Hyperkalemia Revisited · Membranpotentiale og impulsledning', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1413606/' },
      ],
    },
    images: 'Høje, spidse T-takker på 12-aflednings-EKG',
    change: 'Titlen nævnte dialyse, og svaret stod i indledningen. Kaliumsvaret kommer nu fra klinikken efter EKG-tolkning. Der skelnes mellem mistanke, dokumentation og behandling.',
    takeaway: 'Høje, spidse T-takker kan styrke mistanken om hyperkaliæmi. Et normalt EKG kan ikke afkræfte den. Svær hyperkaliæmi hos en patient i hæmodialyse kræver overvågning, hurtig lægelig behandling og akut dialyse.',
    steps: {
      ekg: choice('Hvilken elektrolytforstyrrelse skal du især mistænke ud fra EKG og sygehistorie?',
        ['Hypokaliæmi', 'Hypokalcæmi', 'Hyperkaliæmi'], 2,
        'Se de høje, spidse T-takker i flere brystafledninger. Sammen med nyresvigt og muskelsvaghed giver de mistanke om hyperkaliæmi. Reagér akut på mistanken. EKG kan ikke fastslå kaliumværdien.',
        'Han er i hæmodialyse, men måtte springe den seneste behandling over. Klinikken afventer svar på en blodprøve fra i morges. I tager et EKG.'),
      potential: reading({'P-kalium':'7,0 mmol/L'}, choice('Hvad sker der typisk med hjertemuskelcellernes hvilemembranpotentiale, når mængden af kalium uden for cellerne stiger?',
        ['Det bliver mindre negativt', 'Det bliver mere negativt', 'Det er uændret, fordi kun natrium påvirker hvilepotentialet'], 0,
        'Kaliumgradienten bliver mindre. Ved udtalt depolarisering kan natriumkanaler inaktiveres, så impulsledningen hæmmes. Her kræver det høje kalium akut lægelig behandling og overvågning.',
        'Lægen har netop fået svar på morgenens blodprøve.')),
      therapy: retain('Forbind hver behandling af svær hyperkaliæmi med dens primære formål i det videre lægelige forløb.',
        'Calcium beskytter hjertet uden at sænke kalium. Insulin flytter kalium ind i cellerne, og glukose mindsker risikoen for hypoglykæmi. Dialyse fjerner kalium fra kroppen. Følg lokal instruks og kompetence.'),
      normal: choice('Hvis en ny optagelse ser normal ud, hvad betyder det så for vurderingen af hans blodprøve?',
        ['Højt kalium er udelukket', 'Svær hyperkaliæmi er stadig mulig og skal håndteres akut', 'Et normalt EKG viser, at prøven er hæmolyseret'], 1,
        'Et normalt EKG kan forekomme selv ved farligt højt kalium. Mulig prøvefejl vurderes ud fra prøven og klinikken. EKG alene afgør det ikke.'),
      'followup-1': select('Hvilke oplysninger skal med i den akutte melding til den modtagende afdeling?',
        ['Tidspunkt for sidste gennemførte dialyse', 'Dagens kaliumværdi og prøvetidspunkt', 'Muskelsvaghed og EKG-forandringer', 'At kaliumniveauet nu er normaliseret'], [0,1,2],
        'Manglende dialyse kan give ophobning af kalium og væske. Afdelingen har brug for prøvesvar, klinik og tidspunkt for sidste behandling for hurtigt at kunne planlægge det videre forløb.',
        'Han får normalt dialyse tre gange om ugen. Det er fire dage siden, han sidst var i dialyse.'),
      'followup-2': select('Hvad skal I fortsat holde særligt øje med under transporten?',
        ['Ændringer i rytme og QRS-bredde', 'Puls, blodtryk og bevidsthed', 'Ændringer i vejrtrækningen', 'Den præcise kaliumværdi beregnet ud fra T-takkernes højde'], [0,1,2],
        'Alvorlige rytme- og ledningsforstyrrelser kan opstå pludseligt. Følg både monitor og patient. Kun en ny blodprøve kan vise den aktuelle kaliumværdi.',
        'På båren siger han, at han har det lidt bedre. I har endnu ikke et nyt blodprøvesvar.', 'multi'),
    },
  },
};

export function ecgJourney(c: PatientCase): PatientCase | undefined {
  const version = versions[c.id];
  if (!version) return undefined;
  const {scene, steps, change, pending, images, takeaway} = version;
  if (Object.keys(steps).length !== c.steps.length) throw new Error('Review ECG step count: '+c.id);
  return {
    ...c, ...scene, takeaway,
    sources: [...c.sources, ...scene.sources, ...(version.sources ?? [])],
    review: {
      change, ...(pending ? {pending} : {}),
      visual: images + '. Få billedfacit og licens bekræftet for de eksisterende EKG-filer før frigivelse.',
    },
    steps: c.steps.map(original => {
      const revise = steps[original.id];
      if (!revise) throw new Error('Missing ECG journey: '+c.id+'/'+original.id);
      const revised = revise(original);
      return original.imageKey ? { ...revised, imageKey:original.imageKey } : revised;
    }),
  };
}
