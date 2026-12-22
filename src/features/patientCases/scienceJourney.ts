import { reviewedScienceCalculation, scienceMonthlyIds } from './scienceCases';
import { levels, type PatientCase, type Step, type Option } from './caseEngine';

// The exercise builders also serve legacy checkpoints. Work on the fully assembled
// cases so that a later illustration or follow-up cannot undo a clinical correction.
type Source = PatientCase['sources'][number];
type Scene = {
  title: string;
  dispatch?: string;
  intro: string;
  history?: string;
  takeaway: string;
  references: Source[];
  // Same encounter, different reasoning tasks, in levels order.
  changes: [string, string, string];
  visual?: string;
  revise: (question: Step, level: PatientCase['difficulty']) => Step;
};

const handbook = (title: string, page: string): Source => ({
  title: 'Lægehåndbogen – ' + title,
  url: 'https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/' + page + '/',
});
const sepsis = handbook('Sepsis', 'infektioner/tilstande-og-sygdomme/bakteriesygdomme/sepsis');
const als = {title: 'Resuscitation Council UK – Adult advanced life support 2025', url: 'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines'};
const map = {title: 'NCBI MedGen – Mean arterial pressure', url: 'https://www.ncbi.nlm.nih.gov/medgen/1830648'};
const shockIndex = {title:'Shockindeks – definition og begrænsninger',url:'https://pubmed.ncbi.nlm.nih.gov/24712642/'};
const hygiene = {title: 'SSI – Nationale Infektionshygiejniske Retningslinjer, supplerende forholdsregler', url: 'https://antibiotika.ssi.dk/-/media/arkiv/subsites/infektionshygiejne/retningslinjer/nir/nir-supplerende.pdf'};

const release = (s: Step, update: string, vitalsUpdate?: PatientCase['vitals']): Step =>
  ({...s, update, vitalsUpdate});

// Replace display labels by stable option ID, never by shuffled display position.
function wording(s: Step, prompt: string, labels: string[], explanation = s.explanation): Step {
  const change = (o: Option): Option => ({...o, text: labels[Number(o.id)] ?? o.text});
  if ('options' in s) return {...s, prompt, explanation, options: s.options.map(change)};
  if (s.kind === 'classify') return {...s, prompt, explanation, items: s.items.map(change)};
  if (s.kind === 'match') return {...s, prompt, explanation, right: s.right.map(change)};
  return {...s, prompt, explanation};
}

function select(s: Step, prompt: string, relevant: string[], distractors: string[], explanation: string): Step {
  const options = [...relevant, ...distractors].map((text, i) => ({id: String(i), text}));
  return {id: s.id, kind: 'clues', prompt, options, correct: options.slice(0, relevant.length).map(o => o.id), explanation};
}

const scenes: Record<string, Scene> = {
  'science-pe': {
    title: 'Åndenød ved busstationen',
    dispatch: 'En 58-årig har pludselig fået svært ved at trække vejret. Venter ved busstationens hovedindgang.',
    intro: 'Patienten sidder foroverbøjet på en bænk og holder sig om brystet. Det stikker ved hver indånding.',
    history: 'Patienten har siddet i en bus det meste af dagen. Venstre læg har været hævet siden i går.',
    takeaway: 'Pludselig åndenød og ensidig benhævelse giver mistanke om lungeemboli. Ny svimmelhed kan skyldes faldende minutvolumen. Gentag vurderingen af vejrtrækning, kredsløb og bevidsthed.',
    references: [handbook('Lungeemboli', 'hjerte-kar/tilstande-og-sygdomme/tromboembolisk-sygdom/lungeemboli'),shockIndex],
    changes: [
      'Fjernet hårfarve som valgmulighed. Lægfundet knyttes til blodets vej og højre ventrikels belastning.',
      'Erstattet generelt ja/nej-spørgsmål med en fortolkning af iltmætning. Ny svimmelhed kræver en konkret revurdering.',
      'Skilt det første shockindeks fra senere symptomer. Den gentagne tromberækkefølge er erstattet af en klinisk prioritering.',
    ],
    revise(s, level) {
      switch (s.id) {
        case 'vessel': return select(s, 'Hvilke oplysninger om patientens vejrtrækning giver dig grund til bekymring?', ['Åndenøden begyndte pludseligt','Respirationsfrekvensen er forhøjet','Iltmætningen er nedsat'], ['Patienten kan selv fortælle, hvad der skete','Patienten sidder på en bænk i stedet for at stå'], 'Akut åndenød, øget respirationsfrekvens og lav iltmætning kræver en hurtig vurdering af respiration og kredsløb. Der kan være flere årsager.');
        case 'rv': return {...s, prompt:'Hvis en stor blodprop hæmmer gennemstrømningen i lungerne, hvordan kan det så føre til et blodtryksfald?'};
        case 'signs': return wording(s, 'Hvilke oplysninger styrker mistanken om lungeemboli?', ['Akut åndenød','Ensidig hævelse af læggen','Mange timer i samme sæde','At patienten er vågen']);
        case 'path': return {...s, prompt:'Hvis en blodprop løsner sig i benets dybe vener, hvilken vej tager den så til lungerne?'};
        case 'vq': return {...s, prompt:'Hvad sker der lokalt, hvis blodtilførslen til et ventileret lungeafsnit falder kraftigt?'};
        case 'triad': return wording(s, 'Hvilke eksempler passer til de tre dele af Virchows triade?', ['Aktiv kræftsygdom','Lang rejse uden bevægelse','Skade på karvæggen']);
        case 'normal': return wording(s, 'Hvordan ville en normal iltmætning ændre din vurdering?', ['Den ville udelukke lungeemboli','Lungeemboli ville stadig være en mulighed','Den ville tale for en isoleret blodprop i læggen uden påvirkning af lungerne']);
        case 'drug': return wording(s, s.prompt, ['Hurtig opløsning af den eksisterende trombe','Forebyggelse af trombevækst og nye tromber','Direkte udvidelse af lungekarrene'], 'Antikoagulation dæmper koagulationen. Det er en anden mekanisme end ved trombolyse.');
        case 'co2': return wording(s, 'Hvordan kan en stor lungeemboli få EtCO₂ til at falde?', ['Mindre blod fører CO₂ frem til de ventilerede alveoler','Mere CO₂ føres frem til alle alveoler','Alveoleventilationen falder ved uændret perfusion']);
        case 'followup-1':
          if (level === 'Behandler') return release({...s, prompt:'Hvordan kan en blodprop i læggen føre til patientens åndenød?'}, 'Du ser, at venstre læg også er spændt. Patienten havde svært ved at gå fra bussen.');
          return release(select(s, 'Hvad skal vurderes igen med det samme?', ['Vejrtrækning og iltmætning','Blodtryk, puls og hud','Bevidsthedsniveau'], ['Præcis varighed af hvert stop på rejsen','Læggens omkreds før og efter gang'], 'Svimmelhed kan være et tidligt tegn på svigtende kredsløb. Gentag ABCDE og reagér på ændringer frem for at afvente en sikker diagnose.'), 'Patienten bliver svimmel og må lægge sig ned.');
        case 'followup-2':
          if (level === 'Elev') return {...s,update:undefined,prompt:'Markér det hjertekammer, der skal pumpe mod den øgede modstand ved en stor lungeemboli.'};
          if (level === 'Behandler') return release(select(s,'Hvilke ændringer vil især bekymre dig ved den næste måling?', ['Faldende blodtryk','Tiltagende respirationsarbejde','Sløvere kontakt'], ['Aftagende smerter ved indånding','Bedre perifer gennemblødning'], 'Svimmelhed sammen med tiltagende respirations- eller kredsløbspåvirkning kan være tegn på akut forværring.'), 'Patienten bliver svimmel og må lægge sig ned.');
          return {...s,update:undefined, prompt:'Hvordan kan en stor lungeemboli forklare patientens svimmelhed?'};
        default: return s;
      }
    },
  },
  'science-resistance': {
    title: 'Kulderystelser i hjemmet',
    dispatch: 'En 69-årig har fået feber og kulderystelser. Ægtefællen fortæller, at det er blevet værre i nat.',
    intro: 'Patienten sidder med en dyne om sig og fryser. På bordet ligger en åben pakke antibiotika.',
    history: 'Der har været svie ved vandladning i tre dage. Patienten begyndte på antibiotika i går.',
    takeaway: 'Feber og flankesmerter kan skyldes en øvre urinvejsinfektion. Hold øje med tegn på sepsis. Videregiv præparat, behandlingsstart og tidligere prøvesvar uden at antage, at samme bakterie er årsagen nu.',
    references: [handbook('Pyelonefritis','nyrer-og-urinveje/tilstande-og-sygdomme/infektioner/pyelonefritis'), sepsis, hygiene],
    changes: [
      'Resistens stod i indledningen og blev spurgt om to gange. Begrebet kommer før det gamle prøvesvar, og eleven vælger tegn på forværring.',
      'Et hypotetisk dyrkningssvar kunne læses som patientens aktuelle svar. Den tidligere prøve er dateret og holdt adskilt fra nye symptomer.',
      'Udskiftet gentaget begrebstræning med vurdering af et tidligere ESBL-fund, medicinindtag og ny kredsløbspåvirkning.',
    ],
    revise(s) {
      switch (s.id) {
        case 'targets': return {...s, prompt:'Du læser navnet på pakken. Hvad rammer de forskellige antibiotikagrupper i bakterien?'};
        case 'mechanisms': return {...s, prompt:'Du vil skelne mellem manglende klinisk effekt og bakteriel resistens. Hvordan virker de forskellige resistensmekanismer?'};
        case 'selection': return {...s,prompt:'Hvilke beskrivelser passer typisk på følsomme og mindre følsomme bakterier under behandling?'};
        case 'organism': return wording(s, 'Patienten spørger, om alle mikroorganismer er celler. Hvordan vil du skelne?', ['Bakterie','Influenzavirus','Gærsvamp']);
        case 'hygiene': return release(s, 'Ved en tidligere urinvejsinfektion viste prøven bakterier med resistens over for flere antibiotika.');
        case 'plasmid': return select(s, 'Hvad vil du afklare om den aktuelle behandling, før du vurderer effekten?', ['Hvilket præparat der er ordineret','Hvornår første dosis blev taget','Om patienten har kastet tabletter op'], ['Om en pårørende har fået det samme præparat'], 'Kort behandlingsvarighed eller manglende optagelse kan forklare manglende effekt. Afklar det faktiske indtag.');
        case 'failure': return wording(s,s.prompt,['Der kan være et andet fokus eller utilstrækkelig optagelse','Feber det første døgn viser, at bakterien er følsom','Symptomerne kan bruges som et direkte mål for følsomhed']);
        case 'esbl': return release(wording(s, 'Hvilken betydning har det tidligere prøvesvar i dag?', ['Visse antibiotika kan have utilstrækkelig effekt','Det identificerer bakterien bag de nye symptomer','Det viser, at der stadig er en aktiv urinvejsinfektion']), 'I et halvt år gammelt prøvesvar står der, at bakterierne i urinen dannede ESBL.');
        case 'susceptibility': return release(wording(s, 'Hvad betyder det gamle svar for dagens vurdering?', ['Videregiv fundet, så behandlingen kan revurderes','Regn med, at samme bakterie er på spil igen','Se bort fra prøven, fordi den er mere end en måned gammel']), 'Et prøvesvar fra sidste vinter viser resistens over for det præparat, patienten nu tager.');
        case 'followup-1': return release(select(s, 'Hvilke oplysninger peger på, at det kan være mere end en blærebetændelse?', ['Kulderystelser med feber','Nye flankesmerter','Tiltagende almen påvirkning'], ['Svie ved vandladning alene','En tidligere positiv urinprøve i sig selv'], 'Feber, kulderystelser og flankesmerter giver mistanke om pyelonefritis. Vurdér systemisk påvirkning og overvej også andre årsager.'), 'Patienten fortæller nu om smerter i højre flanke og føler sig mere medtaget end i går.');
        case 'followup-2': return release(select(s, 'Hvad prioriterer du nu?', ['Gentag ABCDE med fokus på perfusion og bevidsthed','Formidl mistanke om alvorlig infektion og udviklingen i vitalværdier'], ['Afvent et nyt dyrkningssvar før videre vurdering','Vurdér alvoren ud fra resistenssvaret fra sidste infektion'], 'Ny konfusion og faldende blodtryk ved infektion giver mistanke om sepsis. Det kræver akut vurdering og eskalation efter lokal instruks.'), 'Ved næste kontrol virker patienten konfus og kan ikke længere gøre rede for dagen.', {Puls:'118/min',BT:'92/56 mmHg',RF:'26/min'});
        case 'microbe-compare': return select(s, 'Hvad vil du fremhæve i overleveringen sammen med de nye målinger?', ['Nye flankesmerter og konfusion','Antibiotikum og tidspunkt for første dosis','Tidligere fund af resistente bakterier'], ['En sikker artsbestemmelse ud fra symptomerne'], 'Videregiv forløbet og skeln mellem aktuelle fund og tidligere prøvesvar.');
        default: return s;
      }
    },
  },
  'science-immune': {
    title: 'Feber efter en behandling',
    dispatch: 'En 51-årig har fået feber og ryster over hele kroppen. Patienten er i behandling for kræft.',
    intro: 'Patienten ligger på sofaen og ryster under et tæppe. Du får øjenkontakt, og patienten kan svare sammenhængende.',
    history: 'Det er en uge siden sidste kemoterapi. Ved en tidligere kur var antallet af hvide blodlegemer lavt.',
    takeaway: 'Feber efter kemoterapi kræver akut vurdering. Neutropeni kan dæmpe lokale infektionstegn. Meld tidspunktet for sidste kur og patientens tilstand videre med det samme, også uden et aktuelt blodprøvesvar.',
    references: [handbook('Neutropeni','blod/tilstande-og-sygdomme/oevrige-sygdomme/neutropeni'), {title:'NICE CG151 – Neutropenic sepsis',url:'https://www.nice.org.uk/guidance/cg151'}],
    changes: [
      'Tidsangivelsen for kemoterapi blev gentaget. Den frigives én gang og indgår i akut prioritering.',
      'Alternativerne til akut vurdering var usandsynlige. Fravær af lokale symptomer stilles nu over for risikoen ved at afvente et nyt neutrofiltal.',
      'Adskilt et regneeksempel på neutrofiltal fra patientens prøvesvar. Akut vurdering afhænger ikke af en ny blodprøve.',
    ],
    revise(s, level) {
      switch (s.id) {
        case 'cells': return {...s, prompt:'Patienten er bekymret for de lave blodtal. Hvad bidrager de forskellige celler med?'};
        case 'barrier': return release({...s, prompt:'Hvilke dele af forsvaret fungerer som en barriere, og hvilke bygger på aktive immunceller?'}, 'Patienten fortæller om sår på slimhinden i munden efter sidste kur.');
        case 'systems': return {...s, prompt:'Hvilke dele af forsvaret mod infektion står for de forskellige funktioner?'};
        case 'opsonin': return {...s, prompt:'Hvordan bliver en mikroorganisme mærket, genkendt og optaget af en fagocyt?'};
        case 'complement': return {...s, prompt:'Hvilke dele af immunforsvaret kan hjælpe med at genkende eller fjerne en mikroorganisme?'};
        case 'mhc': return {...s, prompt:'Hvilke funktioner knytter sig til antistoffer, og hvilke til cytotoksiske T-celler?'};
        case 'risk': return wording(s, 'Hvorfor giver feberen særlig grund til bekymring?', ['Antallet af neutrofile kan være faldet','Feberen viser, at antallet af neutrofile er normalt','Den gamle blodprøve fortæller, hvor mange neutrofile patienten har i dag']);
        case 'signs': return wording(s, s.prompt, ['Færre neutrofile kan nå infektionsstedet','En høj temperatur hæmmer lokal blodtilførsel','Manglende pus viser, at det er en virusinfektion']);
        case 'anc': return {...s, prompt:'I et regneeksempel er leukocyttallet 1,2 × 10⁹/L, heraf 25 % neutrofile. Hvad er det absolutte neutrofiltal?', explanation:'1,2 × 0,25 = 0,3 × 10⁹/L. Det er svær neutropeni. Eksemplet viser, hvorfor leukocyttallet alene ikke er nok.'};
        case 'followup-1': return release(wording(s, 'Hvilken vurdering skal styre det videre forløb?', ['Mistænk alvorlig infektion og sørg for akut vurdering','Vent på et nyt neutrofiltal før vurdering af hastegrad','Lad fravær af lokale symptomer afgøre hastegraden'], 'Ved mulig neutropen sepsis kan feber være det eneste tydelige tegn. Manglende fokus eller normalt blodtryk gør det ikke forsvarligt at vente.'), 'Patienten har hverken hoste eller svie ved vandladning. Du ser heller ingen tydelige hudforandringer.');
        case 'followup-2': return select(s, level === 'Paramediciner' ? 'Hvilke oplysninger om risiko og udvikling kan du give videre som patientdata?' : 'Hvilke oplysninger er centrale i din akutte overlevering?', ['Feber og kulderystelser','Tidspunkt for sidste kemoterapi','Tidligere lave leukocyttal'], [level === 'Paramediciner' ? 'Neutrofiltallet fra regneeksemplet' : 'Sikker neutropeni ved dagens kontakt','Fravær af infektion, fordi der ikke er hoste'], 'Et tidligere lavt leukocyttal er et risikosignal. Fortæl, hvad du faktisk har målt, og hvad der stadig er uvist.');
        default: return s;
      }
    },
  },
  'science-thyroid': {
    title: 'Hjertebanken i hvile',
    dispatch: 'En 42-årig har hjertebanken og feber. Familien fortæller, at patienten er usædvanligt urolig.',
    intro: 'Vinduet står åbent. Patienten sidder i en tynd trøje, sveder og ryster på hænderne.',
    history: 'Hjertebanken har stået på i flere uger. Patienten har tabt sig og har det varmt, når andre fryser.',
    takeaway: 'Vægttab, varmeintolerance og hjertebanken kan skyldes højt stofskifte. Feber og ny forvirring kræver akut vurdering. Overvej både thyreotoksisk krise og andre årsager som infektion.',
    references: [handbook('Hyperthyreose','endokrinologi/tilstande-og-sygdomme/thyreoideasygdomme/hyperthyreose')],
    changes: [
      'Erstattet irrelevante svar om knoglevækst med tegn på højt eller lavt stofskifte. Ny konfusion bliver en beslutning.',
      'Skilt teoretisk betablokade fra behandling i ambulancen. Symptomerne skal samles i en akut vurdering.',
      'En lav TSH kunne dominere casen. Ny konfusion og feber vægtes højere end et tænkt isoleret prøvesvar.',
    ],
    revise(s) {
      switch (s.id) {
        case 'hormones': return {...s,prompt:'Hvilke hormoner påvirker henholdsvis stofskifte, blodsukker og vandbalance?'};
        case 'graves': return {...s,prompt:'Hvis patienten har Graves’ sygdom, hvordan kan antistoffer så få stofskiftet til at stige?'};
        case 'treatment': return {...s,prompt:'Ved thyreotoksisk krise kan hospitalet behandle på flere måder. Hvad er målet med de enkelte lægemidler?'};
        case 'site': return wording(s, 'Du overvejer en stofskiftesygdom. Hvor vil du se efter en forstørret skjoldbruskkirtel?', ['Fortil på halsen ved luftrøret','Bag kæbevinklen ved øret','I mundbunden under tungen']);
        case 'symptoms': return wording(s, 'Hvilke oplysninger hos patienten passer til højt stofskifte?', ['Vægttab','Varmeintolerance','Hjertebanken','Kuldeintolerance']);
        case 'axis': return {...s, prompt:'Følg signalerne fra hypothalamus til skjoldbruskkirtlen.'};
        case 'beta': return wording(s, 'Hvilken effekt søger man typisk ved betablokade som led i lægelig behandling af højt stofskifte?', ['Mindre rysten og langsommere puls','Blokering af jodoptagelsen','Hæmning af dannelsen af antistoffer'], 'Betablokade kan dæmpe hjertebanken og tremor. Valg af behandling kræver lægelig vurdering af blandt andet kredsløbet.');
        case 'storm': return wording(s, 'Hvilket fund taler især for en thyreotoksisk krise frem for ukompliceret højt stofskifte?', ['Akut påvirkning af bevidsthed og kredsløb','Et isoleret lavt TSH','Længerevarende vægttab uden akut ændring']);
        case 'risk': return wording(s, 'Hvorfor er det vigtigt også at spørge til infektion?', ['Infektion kan udløse akut forværring','Infektion gør en stofskiftesygdom usandsynlig','Infektion nedsætter følsomheden for stresshormoner']);
        case 'followup-1': return release({...s,prompt:'Hvordan kan et højt niveau af stofskiftehormoner forklare vægttabet?'}, 'Patienten spiser som sædvanligt, men tøjet er blevet for stort.');
        case 'followup-2': return release(select(s,'Hvad skal du prioritere nu?', ['Gentag ABCDE med fokus på rytme, kredsløb og bevidsthed','Meld den akutte ændring og behovet for hurtig vurdering videre'], ['Afvent svar på stofskifteprøver før du reagerer','Brug blodtrykket alene til at afgøre, om patienten er stabil'], 'Ny konfusion sammen med feber og udtalt takykardi kan betyde alvorlig organpåvirkning. Den præcise årsag er stadig åben.'), 'Nu svarer patienten usammenhængende. Familien genkender ikke den adfærd.', {Puls:'144/min',BT:'118/68 mmHg'});
        default: return s;
      }
    },
  },
  'science-calcium': {
    title: 'Hænderne kramper',
    dispatch: 'En 48-årig har smertefulde kramper i hænderne. Patienten er vågen og kan tale.',
    intro: 'Patienten holder begge hænder tæt ind til kroppen. Fingrene er bøjede, og det prikker omkring munden.',
    history: 'For to dage siden blev patienten opereret i skjoldbruskkirtlen. Stemmen er klar, og der er ingen synlig hævelse på halsen.',
    takeaway: 'Prikken og spasmer efter kirurgi på halsen kan skyldes lavt ioniseret calcium. Gentag luftvejsvurderingen ved stemmeændring eller stridor. Et EKG kan vise påvirkning, men årsagen skal afklares med blodprøver.',
    references: [handbook('Hypocalcæmi','endokrinologi/symptomer-og-tegn/hypocalcaemi'),{title:'Difficult Airway Society – Haematoma after thyroid surgery',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9291554/'}],
    changes: [
      'Et meningsløst svar om DNA er udskiftet. Tiltagende spasmer kobles til nervepåvirkning og mulig påvirkning af QT-intervallet.',
      'Den månedlige laboratorieværdi er tydeligt et regneeksempel. Skilt en forskel i koncentration fra en behandlingsdosis.',
      'QT-svaret blev afsløret tidligere i casen. Et spørgsmål om at gentage samme svar er erstattet af prioritering ved ny hæshed.',
    ],
    revise(s, level) {
      switch (s.id) {
        case 'organ': return {...s, prompt:'Hvordan påvirker parathyroideahormon de forskellige organer?'};
        case 'qt': return {...s,prompt:'Hvilken tak på den normale referencekurve afspejler ventriklernes repolarisering?'};
        case 'function': return wording(s, 'Hvilke funktioner afhænger direkte af calcium?', ['Muskelkontraktion','Frigivelse af signalstoffer ved synapser','Blodets koagulation','Binding af ilt til hæmoglobinets jern']);
        case 'tetany': return wording(s, 'Hvad kendetegner tetani som forklaring på patientens håndstilling?', ['Ufrivillige spasmer på grund af øget nerve- og muskelirritabilitet','Slap parese efter en perifer nerveskade','Langsomt tiltagende stivhed i fingerleddene']);
        case 'pth': return {...s, prompt:'Hvordan ville intakte biskjoldbruskkirtler og nyrer normalt reagere på faldende ioniseret calcium?'};
        case 'magnesium': return wording(s, 'Hvorfor måler man også magnesium ved vedvarende hypokalcæmi?', ['Svær mangel kan hæmme frigivelsen og virkningen af PTH','Magnesium binder alt frit calcium i blodet','Magnesium erstatter PTH i nyrerne']);
        case 'ph': return {...s, prompt:'En anden mulig årsag til prikken er hyperventilation. Hvilken kæde kan forklare dette ved akut respiratorisk alkalose?'};
        case 'excite': return wording(s, s.prompt, ['Spændingsstyrede natriumkanaler aktiveres lettere','Tærsklen for at udløse et aktionspotentiale stiger','Åbning af natriumkanaler hæmmes']);
        case 'lab': return wording(s, s.prompt, ['PTH, magnesium og fosfat','Hæmoglobin og ferritin','Troponin og kreatinkinase']);
        case 'followup-1': return release(wording(s, 'Hvad passer med lavt ioniseret calcium?', ['Prikken omkring munden','Muskelspasmer','Højere tærskel for nerveaktivering som årsag til spasmer']), 'Spasmerne varer længere, og patienten har nu svært ved at strække fingrene.');
        case 'followup-2':
          if (level !== 'Paramediciner') return {...s, prompt:'Hvilket interval vil du især se efter en forlængelse af på et EKG ved mistanke om hypokalcæmi?'};
          return release(select(s, 'Hvad haster mest nu?', ['Vurdér straks luftvejen igen og lyt efter stridor','Undersøg halsen for hævelse og tilkald relevant hjælp efter lokal instruks'], ['Afvent et calciumresultat før du vurderer stemmen','Forklar hæsheden med angst og fokusér på håndkramperne'], 'Ny hæshed efter halskirurgi kan varsle en truet luftvej. Overvej blandt andet en postoperativ blødning. Spasmerne forklarer ikke nødvendigvis alle symptomer.'), 'Mens I taler sammen, bliver patienten pludselig hæs.');
        case 'calcium-clues': return wording(s,'Hvilke fund i sygehistorien vil du give videre som grund til at undersøge calcium?', ['Nylig operation i skjoldbruskkirtlen','Prikken omkring munden','Håndspasmer','Blodtrykket ved første kontrol']);
        default: return s;
      }
    },
  },
  'science-renal': {
    title: 'Svimmel på en varm dag',
    dispatch: 'En 75-årig er tæt på at besvime, hver gang patienten rejser sig. Er nu vågen og ligger ned.',
    intro: 'Der er varmt i stuen. Patienten ligger på sofaen med tørre læber og taler ubesværet.',
    history: 'Patienten har drukket meget lidt i varmen, men har fortsat taget sin vanddrivende medicin.',
    takeaway: 'Sammenhold svimmelhed, væskeindtag, urinproduktion og medicin. Nedsat blodtilførsel til nyrerne kan sænke filtrationen. Et enkelt blodtryk og urinens farve kan ikke afgøre, om der er akut nyreskade.',
    references: [handbook('Dehydrering hos voksne','undersoegelser-og-proever/skemaer/akut/dehydrering-hos-voksne-vurdering'),map,{title:'StatPearls – ACE inhibitors',url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK430896/'}],
    changes: [
      'Adskilt gårsdagens væskeregnskab fra dagens sparsomme urin. Den negative balance kræver fortegn i alle seks varianter.',
      'Præciseret MAP som et estimat og undgået et gentaget spørgsmål om ADH. Svimmelhed udløser en praktisk revurdering.',
      'Den konkrete medicinliste kommer før spørgsmålet om Henles slynge. Tilføjet vurdering af perfusion ved lav diurese.',
    ],
    revise(s, level) {
      switch (s.id) {
        case 'raas': return {...s,prompt:'Hvordan kan lav blodtilførsel til nyrerne aktivere renin-angiotensin-aldosteronsystemet?'};
        case 'hormones': return {...s,prompt:'Hvilke mekanismer kan hjælpe patienten med at holde på vand, salt og blodtryk?'};
        case 'nephron': return wording(s,'For at forstå patientens væsketab skal du følge urindannelsen. Hvad kaldes nyrens funktionelle enhed?', ['Nefronet','Nyrebækkenet','Nyrekapslen']);
        case 'urine': return wording(s, 'Hvilket fund kan tyde på, at nyrerne forsøger at spare på vandet?', ['Mere koncentreret urin','Større mængder fortyndet urin','Uændret urinvolumen med faldende osmolalitet']);
        case 'diuretic': return release({...s, prompt:'Hvordan kan furosemid påvirke væskebalancen, når indtaget er lavt?'}, 'På medicinlisten står der furosemid. Patienten tog den sædvanlige dosis i morges.');
        case 'pre': return wording(s, 'Hvilken mekanisme kan give prærenal nyrepåvirkning hos patienten?', ['Nedsat blodtilførsel til nyrerne','Afløbshindring i urinvejene','Inflammation i glomeruli']);
        case 'loop': return release({...s, prompt:'Markér den del af nefronet, hvor furosemid hæmmer salttransporten.'}, 'Medicinlisten viser både furosemid og en ACE-hæmmer.');
        case 'ace': return wording(s, s.prompt, ['Mindre angiotensin II kan mindske den efferente karkontraktion','Mindre angiotensin II kan øge den efferente karkontraktion','ACE-hæmning øger direkte trykket i urinvejene']);
        case 'followup-1': {
          const history = 'I dag er der kun kommet lidt mørk urin. Patienten bliver igen svimmel, selv i siddende stilling.';
          if (level === 'Elev') return release(s,history);
          return release(select(s, 'Hvad prioriterer du ved den nye svimmelhed?', ['Hjælp patienten til en sikker stilling','Kontrollér puls, blodtryk, hud og bevidsthed igen'], ['Lad patienten gå alene for at fremprovokere symptomer','Vurdér nyrefunktionen alene ud fra urinens farve'], 'Nye symptomer i siddende stilling kan skyldes forværret kredsløb. Forebyg fald, og vurdér også andre årsager.'), history);
        }
        case 'followup-2':
          if (level === 'Paramediciner') return wording(s, 'Hvilke oplysninger støtter mistanken om væskemangel?', ['Lavt væskeindtag i varmen','Svimmelhed ved oprejsning','Mørk og sparsom urin','Normal temperatur i sig selv']);
          if (level === 'Elev') return {...s, explanation:'ADH gør samlerørene mere gennemtrængelige for vand. Den nye svimmelhed kræver også, at du sikrer patienten mod fald og revurderer kredsløbet.'};
          return s;
        default: return s;
      }
    },
  },
  'science-svt': {
    title: 'Det begyndte fra det ene sekund til det andet',
    dispatch: 'En 36-årig har fået meget hurtig hjertebanken og føler sig svimmel.',
    intro: 'Patienten sidder i en kontorstol og taler i hele sætninger. Du mærker en hurtig, regelmæssig puls ved håndleddet.',
    history: 'Hjertebanken begyndte brat, mens patienten sad ved skrivebordet. Der er ingen brystsmerter.',
    takeaway: 'Beskriv rytmen og vurder, om patienten er kredsløbspåvirket. En regelmæssig smalkomplekset takykardi kan have flere mekanismer. Registrér ændringer i både symptomer, blodtryk og rytme.',
    references: [als],
    changes: [
      'Udskiftet spørgsmål om højde og håndethed med debut og symptomforløb. Ved ny svimmelhed ses et nyt blodtryk.',
      'EKG-opgaven skelner mellem en mulig AVNRT og et sikkert mekanistisk bevis. Fiktiv behandlingsrespons undgås.',
      'Scenariet skelner mellem en hypotetisk ustabil takykardi med puls og den faktiske udvikling i blodtryk og symptomer.',
    ],
    visual:'Bekræft morfologi og brugsret til det oprindelige AVNRT-billede, også hvor det kun bruges som reserve for den simulerede kurve.',
    revise(s) {
      switch (s.id) {
        case 'targets': return {...s,prompt:'Flere lægemidler påvirker AV-overledningen. Hvordan adskiller mekanismerne sig?'};
        case 'conduction': return {...s,prompt:'Sammenlign med et normalt hjerteslag. Hvilken vej følger impulsen fra sinusknuden?'};
        case 'adenosine': return {...s,prompt:'Hvordan påvirker adenosin midlertidigt ledningshastigheden og refraktærperioden i AV-knuden?'};
        case 'rhythm': return wording(s, 'Hvordan vil du beskrive rytmen?', ['Regelmæssig takykardi med smalle komplekser','Uregelmæssig takykardi med smalle komplekser','Regelmæssig takykardi med brede komplekser']);
        case 'onset': return wording(s, 'Hvad i sygehistorien hjælper især med at skelne en anfaldsvis reentrytakykardi fra sinustakykardi?', ['Om hjertebanken begyndte pludseligt eller gradvist','Om patienten kan mærke pulsen ved håndleddet','Om patienten sidder ned lige nu']);
        case 'reentry': return wording(s, 'En mulig forklaring på rytmen er AVNRT. Hvad kan holde den i gang?', ['Et elektrisk kredsløb ved AV-knuden','Øget impulsdannelse i sinusknuden','Et stort elektrisk kredsløb i højre atrium ved trikuspidalklappen']);
        case 'p': return wording(s, s.prompt,['Atrier og ventrikler aktiveres næsten samtidigt','Atrierne er elektrisk inaktive','Alle atrieimpulser blokeres før AV-knuden']);
        case 'vagal': return wording(s, s.prompt,['Øge den parasympatiske påvirkning af AV-knuden','Fremme sympatisk stimulation af sinusknuden','Øge ledningshastigheden i AV-knuden']);
        case 'diff': return wording(s, 'Hvorfor er kurven ikke tilstrækkelig til at fastslå AVNRT?', ['Atrieflagren med fast overledning kan ligne den','Smalle QRS-komplekser udelukker reentry','Ved AVNRT skal ventrikelfrekvensen være uregelmæssig']);
        case 'unmask': return wording(s, s.prompt, ['Kredsløbet i atriet kan fortsætte uafhængigt af AV-knuden','Impulsen skal gennem ventriklerne for at holde flagren i gang','AV-blok fordobler frekvensen i atrierne']);
        case 'unstable': return wording(s, 'Hvis denne regelmæssige takykardi giver livstruende kredsløbspåvirkning, og patienten stadig har puls, hvilket ALS-princip gælder så?', ['Akut synkroniseret elektrisk konvertering','Usynkroniseret stød som ved ventrikelflimren','Vent med konvertering, til mekanismen er sikkert bestemt'], 'Ved livstruende påvirkning på grund af denne takykardi med puls er synkroniseret konvertering relevant i ALS-regi. Det kræver rette kompetencer og vurdering af sedation. Følg lokal instruks.');
        case 'followup-1': return release({...s,prompt:'Hvordan kan den hurtige rytme påvirke fyldning og blodforsyning til hjertet?'}, 'Patienten bliver mere svimmel og må lægge sig. Pulsen føles stadig hurtig og regelmæssig.', {BT:'100/64 mmHg'});
        case 'followup-2': return select(s, 'Hvilke oplysninger skal følges tæt for at opdage yderligere forværring?', ['Bevidsthed, hud og blodtryk','Brystsmerter og åndenød','Puls og EKG-rytme'], ['Fravær af synlige P-takker som eneste mål for kredsløbet'], 'Sammenhold rytmen med tegn på utilstrækkelig perfusion, iskæmi eller hjertesvigt. En kurve viser ikke i sig selv, hvor godt patienten tåler takykardien.');
        default: return s;
      }
    },
  },
  'science-tdp': {
    title: 'Et kortvarigt kollaps',
    dispatch: 'En 62-årig er faldet om på badeværelset. Er vågen igen og trækker vejret normalt.',
    intro: 'Patienten ligger på gulvet og ser bleg ud. Du får kontakt og mærker puls. Den pårørende fortæller om flere dage med opkastninger.',
    history: 'Der kommer kortvarigt en hurtig rytme på monitoren. Den går over af sig selv. Eksempelkurven viser et lignende anfald hos en anden patient. Tallene på billedet hører til eksemplet.',
    takeaway: 'Ved kollaps skal du straks vurdere bevidsthed, vejrtrækning og cirkulation. Polymorf ventrikulær takykardi med forlænget QT giver mistanke om torsades de pointes. Gennemgå medicin og mulige elektrolyttab.',
    references: [als],
    changes: [
      'Billedets egne tal blev let forvekslet med patientens. Den hurtige sekvens er nu tydeligt et separat eksempel.',
      'Adskilt eksempelkurve, tænkt QTc-beregning og faktisk medicinanamnese. Ny vurdering ved kollaps erstatter gentaget QT-spørgsmål.',
      'Pulsløs VT er et særskilt scenarie i spørgsmålet. Gentaget bevidsthedstab fremgår som pårørendeoplysning, ikke som effekt af et valg.',
    ],
    visual:'Eksempelkurven har egne tal. Bevar adskillelsen fra monitoren, og få morfologi, billedkilde og licens bekræftet.',
    revise(s, level) {
      switch (s.id) {
        case 'principles': return {...s,prompt:'Ved mistanke om torsades de pointes kan et ALS- eller hospitalsteam rette behandling mod forskellige årsager. Hvilke mål hører sammen?'};
        case 'qtc': return {...s,prompt:'Brug en separat øvelsesmåling mellem anfald. QT er 480 ms, og RR er 0,64 s. Beregn QTc i ms med Bazetts formel, QT/√RR.'};
        case 'rhythm': return wording(s, 'Hvilken rytme passer bedst til den hurtige sekvens på eksempelkurven?', ['Polymorf ventrikulær takykardi','Monomorf ventrikulær takykardi','Regelmæssig smalkomplekset takykardi']);
        case 'torsades': return wording(s, 'Hvilken kombination skal være til stede, før den hurtige sekvens kan betegnes som torsades de pointes?', ['Polymorf ventrikulær takykardi og forlænget QT uden for anfaldet','Monomorf ventrikulær takykardi og kort QT','Atrieflagren og skiftende overledning']);
        case 'ead': return wording(s, 'Hvis QT er forlænget mellem anfaldene, hvad vil du især være bekymret for ved denne kurve?', ['En ny episode med alvorlig ventrikulær arytmi','Et isoleret førstegrads AV-blok','Atrieflimren med langsom overledning']);
        case 'electrolyte': return wording(s, 'Hvad kan langvarige opkastninger føre til, som øger risikoen for forlænget QT?', ['Lavt kalium','Højt kalium','Højt calcium']);
        case 'reserve': return release(wording(s, s.prompt, ['Begge kan forsinke ventriklernes repolarisering','Kombinationen sænker alene overledningen i AV-knuden','Virkningerne på QT ophæver typisk hinanden']), 'Et af præparaterne på medicinlisten kan forlænge QT. Der foreligger endnu ingen blodprøver.');
        case 'pulse': return wording(s, 'Hvad vil du straks vurdere ved et nyt kollaps?', ['Bevidsthed, normal vejrtrækning og tegn på cirkulation','Den præcise QT-tid på den seneste kurve','Hvilken medicin patienten tog i går']);
        case 'risks': return wording(s, s.prompt,['Hypokaliæmi','Hypomagnesiæmi','Visse lægemidler','Normalt blodsukker alene']);
        case 'med': return release(wording(s,s.prompt,['Nogle præparater hæmmer repolariserende ionstrømme','QT kan beregnes ud fra den ordinerede dosis','Medicinlisten viser, om patienten har kaliumtab']), 'Et af præparaterne på medicinlisten kan forlænge QT. Der foreligger endnu ingen blodprøver.');
        case 'arrest': return wording(s, 'Hvis patienten får hjertestop med pulsløs polymorf VT, hvilket princip gælder i ALS?', ['HLR og hurtig defibrillering','HLR efter algoritmen for ikke-stødbare rytmer','Synkroniseret konvertering som ved organiseret takykardi med puls'], 'Pulsløs VT er en stødbar hjertestoprytme. Iværksæt HLR og defibrillér hurtigst muligt efter gældende genoplivningsinstruks.');
        case 'followup-1': return release({...s,prompt:'Hvilke faktorer kan øge risikoen for erhvervet QT-forlængelse?'}, level === 'Elev' ? 'Medicinlisten viser et præparat, som kan forlænge QT. Den pårørende har set to korte kollaps i dag.' : 'Den pårørende har set to korte kollaps i dag. Patienten er vågen ved den nye vurdering.');
        case 'followup-2':
          if (level === 'Elev') return s;
          return select(s,'Hvilke oplysninger er særligt vigtige at få med i den akutte overlevering?', ['Gentagne kollaps og registreret hurtig rytme','Medicin med risiko for QT-forlængelse','Flere dage med opkast'], ['Sikkert påvist hypokaliæmi','Målinger fra eksempelkurven som patientens egne'], 'Fremhæv recidivrisikoen. Kaliumtab er muligt, men endnu ikke dokumenteret. Videregiv patientens egne observationer og rytmeregistreringer.');
        default: return s;
      }
    },
  },
  'micro-influenza': {
    title: 'Flere er syge derhjemme',
    dispatch: 'En 58-årig med astma har feber og hoste. Vejrtrækningen er blevet mere besværet.',
    intro: 'Patienten sidder op i sengen og hoster mellem sætningerne. Fra stuen kan du høre et barn hoste.',
    history: 'Flere i familien har fået feber og muskelsmerter inden for få dage. Patienten spørger, om det kan være influenza.',
    takeaway: 'Smitte i familien giver et spor. Vurdér vejrtrækningen igen ved forværring, især ved astma. Ny feber efter bedring kan skyldes en komplikation, men fortæller ikke, hvilket smitstof der er årsagen.',
    references: [handbook('Astma','lunger/tilstande-og-sygdomme/obstruktive-lungesygdomme/astma'),handbook('Influenza','infektioner/tilstande-og-sygdomme/virusinfektioner/influenza-saesoninfluenza'),{title:'CDC – Influenza og faresignaler',url:'https://www.cdc.gov/flu/signs-symptoms/'},hygiene],
    changes: [
      'Præciseret forskellen på kapsid og kapsel. Patientens spørgsmål kobles til smitteforebyggelse ved tæt kontakt.',
      'Manglende sammenhæng mellem forværring og monitor er rettet med nye respirationsmålinger. Syn og briller er fjernet.',
      'En påstået stigning i iltbehov og et udokumenteret trykfald er erstattet af faktisk målt fald i saturation og øget respirationsarbejde.',
    ],
    revise(s) {
      switch (s.id) {
        case 'spread': return {...s,prompt:'Hvordan kan hoste bidrage til, at flere i familien bliver smittet?'};
        case 'replication': return select(s, 'Hvilke observationer skal du især følge hos en patient med astma og feber?', ['Evne til at tale i hele sætninger','Respirationsarbejde og luftskifte','Udvikling i iltmætning'], ['Om temperaturen er ens hos alle i familien','Rækkefølgen af familiens sygedage'], 'Vær opmærksom på øget respirationsarbejde, kortere sætninger og faldende iltmætning. En luftvejsinfektion kan udløse en forværring af astma.');
        case 'immune': return {...s,prompt:'Hvilke dele af immunforsvaret hjælper med at begrænse en virusinfektion?'};
        case 'complications': return {...s,prompt:'Hvad adskiller direkte viruspåvirkning af lungerne fra en sekundær infektion?'};
        case 'superinfection': return {...s,prompt:'Hvordan kan influenza bane vej for en efterfølgende bakteriel lungebetændelse?'};
        case 'targets': return {...s,prompt:'Hvad er forskellen på at rette behandlingen mod virus, bakterier eller sammentrækning af bronkierne?'};
        case 'structure': return wording(s, 'Hvordan vil du forklare forskellen på virus og bakterier?', ['Arvemateriale omgivet af et proteinkapsid','Har egne ribosomer','Bruger en værtscelle til at danne nye viruspartikler']);
        case 'hygiene': return release(wording(s,'Hvilke tiltag kan begrænse smitte under kontakten?', ['Håndhygiejne','Hoste i ærmet','Relevante værnemidler efter lokal instruks','Beholde samme handsker på ved kontakt med rent udstyr']), 'En pårørende vil gerne hjælpe med at få patienten ud af sengen.');
        case 'complication': return release(wording(s,'Hvilke ændringer tyder på respiratorisk forværring?', ['Tiltagende åndenød','Faldende iltmætning','Øget respirationsarbejde','Færre hosteanfald alene']), 'Patienten må nu holde flere pauser under samtalen og bruger halsmusklerne for at trække vejret.', {RF:'28/min','SpO₂':'91 %'});
        case 'treatment': return wording(s, 'Hvilken type medicin retter sig mod de forskellige mål?', ['Hæmning af virussets frigivelse','Behandling af en følsom bakteriel infektion','Hæmning af bakteriers cellevægssyntese'], 'Antibiotika kan behandle en følsom bakterie. De behandler ikke selve influenzavirus, og åndenød kræver selvstændig vurdering.');
        case 'test': return select(s,'Hvad bør du fremhæve i overleveringen?', ['Kendt astma og forløbets varighed','Fald i iltmætning og øget vejrtrækningsarbejde','Flere syge i husstanden'], ['Sikker influenza på baggrund af muskelsmerter','Sikker bakteriel pneumoni på baggrund af iltmætningen'], 'Forværring kan skyldes astma, pneumoni eller flere samtidige tilstande. Giv målingerne og ændringen over tid videre.');
        case 'drift': return {...s, prompt:'Hvad kaldes gradvise ændringer af influenzavirussets antigener over tid?'};
        case 'worse': return release(wording(s,'Hvilke nye oplysninger har særlig betydning for din overlevering?', ['Ny feber efter kortvarig bedring','Tiltagende åndenød','Faldende iltmætning','Andre syge i familien som tegn på patientens akutte forværring']), 'I går var feberen væk. Den kom tilbage i nat, og nu bliver vejrtrækningen mere anstrengt.', {RF:'28/min','SpO₂':'91 %'});
        case 'interpret': return wording(s,'Hvad kan du slutte af, at feberen er vendt tilbage?', ['Det er tilstrækkeligt til at diagnosticere bakteriel pneumoni','Mistænk en komplikation, men hold årsagen åben','Det passer kun med et ukompliceret virusforløb']);
        case 'drug': return {...s,update:'Patienten spørger, om antibiotika kan hjælpe, hvis det er influenza.',prompt:'Hvad angriber antibiotika og antivirale lægemidler hver især?'};
        default: return s;
      }
    },
  },
  'micro-candida': {
    title: 'Kan næsten ikke spise',
    dispatch: 'En 69-årig med diabetes er blevet afkræftet. Har næsten ikke kunnet spise eller drikke siden i går.',
    intro: 'Patienten er vågen og kan tale. Da patienten åbner munden, ser du hvide belægninger og rød slimhinde.',
    history: 'Det svier i munden. Generne begyndte kort efter en antibiotikakur. Patienten har haft en lignende episode med Candida før.',
    takeaway: 'Candida kan være en del af den normale mikrobiota. Spørg til synkning og væskeindtag, og kontrollér blodsukkeret ved diabetes og lavt fødeindtag. Ny konfusion eller hypotension kræver en bredere akut vurdering.',
    references: [{title:'CDC – Risiko for candidiasis',url:'https://www.cdc.gov/candidiasis/risk-factors/index.html'},sepsis],
    changes: [
      'Immunsvækkelse stod som kendt risikofaktor uden belæg. Opgaven skelner nu mellem oplyste forhold og antagelser.',
      'Nye synkesmerter følges af vurdering af synkning, væske og glukose frem for et irrelevant svar om skostørrelse.',
      'Korrigeret monitor ved akut konfusion og hypotension. Mundfundet og nylig indlæggelse beviser ikke invasiv infektion.',
    ],
    revise(s) {
      switch (s.id) {
        case 'flora': return {...s, prompt:'Patienten spørger, om Candida også kan findes hos raske. Hvad kaldes de mikroorganismer, som normalt lever på og i kroppen?'};
        case 'cell': return {...s,prompt:'Hvordan adskiller Candida sig fra en bakterie og et virus?'};
        case 'overgrowth': return {...s,prompt:'Hvordan kan en antibiotikakur hænge sammen med generne i munden?'};
        case 'colonization': return {...s,prompt:'Hvornår er et fund af Candida tegn på infektion, og hvornår kan det være kolonisering?'};
        case 'structure': return {...s,prompt:'Hvilken struktur hører til svampe, bakterier og virus?'};
        case 'spread': return {...s,prompt:'Hvilke fund tyder på lokal sygdom, og hvad giver mistanke om invasiv infektion?'};
        case 'drugtarget': return {...s,prompt:'Patienten spørger, om samme antibiotikum kan bruges mod mundgenerne. Hvad virker de forskellige lægemiddelgrupper på?'};
        case 'barrier': return {...s,prompt:'Hvordan kan en svækket barriere i enkelte tilfælde føre til invasiv infektion?'};
        case 'sample': return {...s,prompt:'Hvorfor har fund af Candida på huden og i en bloddyrkning forskellig betydning?'};
        case 'risk': return release(select(s,'Hvilke kendte forhold hos patienten kan øge risikoen for oral candidiasis?', ['Nylig behandling med antibiotika','Diabetes','Brug af tandprotese'], ['Dokumenteret svær immunsuppression','Et centralt venekateter som bevis på mundinfektion'], 'Antibiotika, diabetes og tandprotese er kendte risikofaktorer. Det er ikke oplyst, at patienten har svær immunsuppression.'), 'Patienten tager sin tandprotese ud. Slimhinden under den er også øm.');
        case 'treatment': return {...s,prompt:'Patienten spørger, hvad man kalder lægemidler mod svampeinfektion. Hvad er fagudtrykket?',explanation:'Antimykotika virker mod svampe. Ved svigtende indtag og diabetes er det samtidig vigtigt at vurdere væskebalance og blodsukker.'};
        case 'symptoms': return release(select(s, 'Hvad vil du især undersøge nu?', ['Om patienten kan synke sit eget spyt og holde luftvejen fri','Hvor meget væske patienten har fået','Blodsukker og almen tilstand'], ['Om belægningens farve alene kan identificere svampearten'], 'Synkesmerter kan begrænse væskeindtaget. Ved diabetes og nedsat fødeindtag bør du samtidig afklare, om blodsukkeret er påvirket.'), 'Det gør også ondt at synke. Patienten har kun drukket et halvt glas vand siden i går.');
        case 'invasive': return release(wording(s,'Hvilke forhold vil du spørge til for at vurdere risikoen for invasiv candidiasis?', ['Centralt venekateter','Svær immunsuppression','Større maveoperation','Brug af tandprotese som eneste fund']), 'Patienten har været indlagt for nylig. Du kender endnu ikke årsagen til indlæggelsen.');
        case 'clinical': return release(wording(s, 'Hvordan vil du reagere på ændringen?', ['Fokusér først på at afklare typen af mundinfektion','Gentag ABCDE straks, kontrollér glukose og meld akut kredsløbspåvirkning','Betragt det som bekræftet candidæmi og afslut den øvrige vurdering'], 'Konfusion og hypotension kan skyldes blandt andet væskemangel, sepsis eller samtidige stofskifteproblemer. Et lokalt mundfund identificerer ikke årsagen.'), 'Under den videre vurdering bliver patienten konfus. Huden føles kold, og pulsen er svag.', {BT:'86/54 mmHg',Puls:'116/min',RF:'25/min'});
        default: return s;
      }
    },
  },
  'micro-malaria': {
    title: 'Feber efter hjemkomst',
    dispatch: 'En 34-årig har høj feber, hovedpine og kulderystelser. Er for nylig kommet hjem fra en udlandsrejse.',
    intro: 'Du finder patienten i sengen, gennemblødt af sved. Patienten svarer på spørgsmål og husker hele forløbet.',
    history: 'Det er ti dage siden hjemkomsten fra Ghana. Feberen begyndte i går aftes. Patienten tog forebyggende medicin mod malaria på rejsen.',
    takeaway: 'Feber kort efter et ophold i et malariaområde kræver akut udredning, også efter forebyggende medicin. Giv rejsemål, datoer og symptomer videre. Reagér straks på påvirket bevidsthed eller kredsløb.',
    references: [handbook('Malaria','infektioner/tilstande-og-sygdomme/importsygdomme/malaria'),handbook('Hypoglykæmi uden diabetes','endokrinologi/tilstande-og-sygdomme/oevrige-sygdomme/hypoglycaemi-hos-voksne-uden-diabetes')],
    changes: [
      'Rejsemål og hjemkomstdato oplyses efter ankomst. Erstattet yndlingsfarve med en konkret faldgrube om profylakse.',
      'En uspecificeret forværring er erstattet af ændret kontakt, hurtigere vejrtrækning og nyt blodtryk.',
      'Blodtryk og glukose stod kun i svarmuligheder. De frigives nu ved den rigtige revurdering, før eleven skal tage stilling.',
    ],
    revise(s) {
      switch (s.id) {
        case 'roles': return {...s,prompt:'Hvordan hænger myg, mennesker og parasitter sammen ved malaria?'};
        case 'cycle': return {...s,prompt:'Hvad sker der i kroppen fra et smitteførende myggestik, til de røde blodlegemer rammes?'};
        case 'fever': return {...s,prompt:'Hvis det er malaria, hvordan kan påvirkningen af blodet så udløse kulderystelser?'};
        case 'transmission': return {...s,prompt:'Den pårørende spørger, hvordan malaria smitter. Hvad er typisk, og hvad er ikke?'};
        case 'tests': return {...s,prompt:'Hvad kan de forskellige undersøgelser på hospitalet fortælle jer?'};
        case 'perfusion': return {...s,prompt:'Hvordan kan svær falciparum-malaria hæmme blodtilførslen til organerne?'};
        case 'complications': return {...s,prompt:'Hvilken funktion er især påvirket ved hvert af disse mulige fund?'};
        case 'cells': return release({...s,prompt:'Hvad er den faglige betegnelse for de røde blodlegemer, der kan påvirkes ved malaria?'}, 'Patienten spørger, om det kan være malaria trods de forebyggende tabletter.');
        case 'history': return select(s, 'Hvad skal den modtagende afdeling især vide om rejsen?', ['Hvor i Ghana patienten har opholdt sig','Datoer for hjemkomst og symptomdebut','Hvilken profylakse patienten har taget og hvordan'], ['At profylaksen udelukker malaria','At fravær af et kendt myggestik udelukker smitte'], 'Oplys rejsemål, tidspunkter og profylakse. Selv korrekt profylakse kan ikke udelukke malaria.');
        case 'redflags': return release(wording(s,'Hvilke nye fund giver mistanke om alvorlig sygdom?', ['Ændret bevidsthedsniveau','Faldende blodtryk','Mere anstrengt vejrtrækning','At temperaturen er uændret i sig selv']), 'Patienten skal nu tiltales flere gange for at svare og trækker vejret mere anstrengt.',{BT:'92/58 mmHg',RF:'30/min',Puls:'126/min'});
        case 'critical': return release(wording(s,'Hvilke fund kræver særlig opmærksomhed med det samme?', ['Faldende bevidsthedsniveau','Lavt blodsukker','Faldende blodtryk','At patienten har taget forebyggende medicin som tegn på akut forværring'],'Gentag ABCDE, reagér på hypoglykæmien efter lokal instruks, og sørg for akut vurdering. Lavt blodsukker kan bidrage til sløvheden og kan forekomme ved alvorlig malaria.'), 'Ved næste kontrol åbner patienten kun øjnene ved tiltale. Du får også et svar på blodsukkermålingen.', {Glukose:'2,6 mmol/L',BT:'88/56 mmHg',Puls:'128/min'});
        case 'reactivation': return select(s, 'Hvad er afgørende at få med under den akutte overlevering?', ['Ophold i Ghana og hjemkomstdato','Feber, ændret bevidsthed og udvikling i blodtryk','Målt hypoglykæmi'], ['En sikker artsdiagnose ud fra febermønstret','En påstand om normaliseret blodsukker uden ny måling'], 'Rejseoplysninger styrer den akutte udredning. Videregiv de faktiske fund og skeln mellem mistanke og bekræftet diagnose.');
        case 'priority': return wording(s,'Hvordan påvirker de forebyggende tabletter behovet for malariaudredning?', ['Vent på et klassisk febermønster','Fasthold behovet for akut specifik udredning','Lad profylaksen alene afgøre, om malaria er sandsynlig']);
        default: return s;
      }
    },
  },
  'target-cdiff': {
    title: 'Svimmel på badeværelset',
    dispatch: 'En 73-årig med diarré og mavesmerter bliver svimmel ved oprejsning. Er vågen og sidder ned.',
    intro: 'Patienten sidder på en skammel ved håndvasken og støtter sig til væggen. Der er spor af afføring på gulvet.',
    history: 'Patienten har haft vandtynd diarré siden i går og har næsten ikke fået noget at drikke. En antibiotikakur sluttede for fire dage siden.',
    takeaway: 'Efter antibiotika er Clostridioides difficile én mulig årsag til diarré. Følg lokale hygiejneinstrukser ved mistanke om sporer. Tiltagende mavesmerter, konfusion eller faldende blodtryk kræver akut revurdering.',
    references: [handbook('Antibiotikaassocieret diarré','mave-tarm/tilstande-og-sygdomme/tarminfektioner/antibiotika-associeret-diarre'),hygiene,map],
    changes: [
      'Manglende væskeindtag er nu oplyst. Væskeunderskuddet er en afgrænset model, ingen måling af det samlede tab.',
      'Skelner mellem kolonisering og sygdom. Smitteforebyggelse indeholder håndvask, desinfektion og henvisning til lokal instruks.',
      'Det faldende tryk fandtes kun i svarmuligheder og regnestykke. Ny måling og klinisk forværring kommer nu samtidig.',
    ],
    revise(s) {
      switch (s.id) {
        case 'types': return {...s,prompt:'Hvad kendetegner sporen sammenlignet med den aktive bakterie?'};
        case 'chain': return {...s,prompt:'Hvordan kan en forurenet kontaktflade på badeværelset blive et led i smittekæden?'};
        case 'microbiota': return {...s,prompt:'Hvordan kan en antibiotikakur efterfølges af diarré med C. difficile?'};
        case 'mechanism': return {...s,prompt:'Hvordan bidrager sporer, toksiner og den normale tarmflora hver især?'};
        case 'diagnosis': return {...s,prompt:'Hvad adskiller en symptomgivende infektion fra kolonisering?'};
        case 'renal': return {...s,prompt:'Hvordan kan patientens væsketab påvirke nyrernes filtration?'};
        case 'spore': return {...s,prompt:'Du overvejer Clostridioides difficile. Hvad hedder bakteriens modstandsdygtige hvileform?'};
        case 'risk': return wording(s,'Hvad vil du fremhæve ved vurdering af årsag og risiko for væsketab?', ['Nylig antibiotikakur','Vandig diarré','Lavt væskeindtag','At patienten er vågen som bevis for normal væskebalance']);
        case 'balance': return release({...s,prompt:'I et regneeksempel er indtaget 700 ml og tabet med afføring 1.200 ml i samme periode. Hvor stort er underskuddet, hvis vi kun tæller disse poster med?'}, 'Patienten fortæller, at der har været mange ture på toilettet i løbet af natten.');
        case 'control': return release(wording(s,'Hvilke forholdsregler er relevante ved mistanke om sporer fra C. difficile?', ['Korrekt brug og aftagning af handsker','Håndvask efterfulgt af hånddesinfektion efter lokal instruks','Rengøring og egnet sporedræbende desinfektion efter lokal instruks','Håndsprit som eneste tiltag efter synlig forurening'], 'Alkohol alene dræber ikke pålideligt sporer. Håndvask hjælper med at fjerne dem. Følg den lokale instruks for håndhygiejne, værnemidler og rengøring.'), 'Patienten har taget fat i håndtaget på toiletdøren på vej tilbage til skamlen.');
        case 'lossrate': return {...s,prompt:'I et regneeksempel er væsketabet 900 ml på 3 timer. Hvad er det gennemsnitlige tab pr. time?'};
        case 'deterioration': return release(wording(s, 'Hvilke ændringer gør dig især bekymret?', ['Ny konfusion','Tiltagende udspiling af maven og smerter','Faldende blodtryk','At antibiotikakuren sluttede for fire dage siden'], 'Kombinationen af konfusion, faldende tryk og tiltagende mavesymptomer kræver straks en ny ABCDE-vurdering og akut hjælp. Overvej både volumenmangel og alvorlig infektion.'), 'Nu svarer patienten forvirret. Maven virker mere udspilet, og smerterne har taget til.', {BT:'82/50 mmHg',Puls:'124/min',RF:'27/min'});
        case 'test': return {...s,prompt:'Hvad kan de forskellige undersøgelser bidrage med ved den videre udredning?'};
        case 'map': return {...s,prompt:'Brug det seneste blodtryk på monitoren. Beregn (systolisk + 2 × diastolisk)/3, og afrund til hele mmHg.',explanation:'(82 + 2 × 50)/3 ≈ 61 mmHg. Det er et groft estimat, især ved takykardi. Reagér på patientens tilstand uden at afvente beregningen.'};
        case 'complication': return {...s,prompt:'Ved svær colitis kan tyktarmen blive akut udvidet med svær almen påvirkning. Hvad hedder den komplikation?',explanation:'Toksisk megacolon kræver akut vurdering. De nye symptomer er alarmsignaler, men diagnosen kan ikke fastslås ud fra dem alene.'};
        default: return s;
      }
    },
  },
  'target-biofilm': {
    title: 'Trættere end i går',
    dispatch: 'Hjemmeplejen ringer om en 78-årig med ny feber. Patienten er mere træt end sædvanligt.',
    intro: 'Patienten ligger i sengen og svarer roligt. Der hænger en urinpose på sengekanten. Urinen ser grumset ud.',
    history: 'Hjemmeplejen fortæller, at patienten har haft blærekateter i flere måneder. I går var patienten oppe og gå som vanligt.',
    takeaway: 'Der er ofte bakterier i urinen hos patienter med fast kateter. Grumset urin eller en positiv prøve forklarer ikke alene ny feber. Se efter andre infektionsfoci, og reagér på tegn på organpåvirkning.',
    references: [handbook('Urinvejsinfektion hos patienter med kateter','nyrer-og-urinveje/tilstande-og-sygdomme/infektioner/urinvejsinfektion-kateter'),sepsis],
    changes: [
      'Kateteret opdages ved ankomst. Hjemmeplejens beskrivelse af funktionsniveau erstatter uvedkommende oplysninger om sport.',
      'Tidligere bakteriefund uden symptomer er skilt fra ny feber. Der spørges konkret til risikoen ved at låse sig fast på kateteret.',
      'Koblet omtalt trykfald og vejrtrækningsarbejde til nye målinger. Et spørgsmål om en forkortelse er erstattet af akut prioritering.',
    ],
    revise(s) {
      switch (s.id) {
        case 'formation': return {...s,prompt:'Hvordan kan der med tiden opstå biofilm på et blærekateter?'};
        case 'cell': return {...s,prompt:'Hvordan skelner du mellem bakterier og virus ud fra deres opbygning?'};
        case 'gram': return {...s,prompt:'I et tidligere svar beskrives gramnegative bakterier. Hvad kendetegner de to gruppers cellevægge?'};
        case 'targets': return {...s,prompt:'Hvilken målstruktur påvirker betalaktamer, og hvilke påvirkes af andre typer antibiotika?'};
        case 'matrix': return {...s,prompt:'Hvordan kan biofilm være en del af forklaringen på vedvarende bakteriefund?'};
        case 'tolerance': return {...s,prompt:'Der har tidligere været bakterier i urinen. Hvordan adskiller tolerance sig fra resistens? MIC er den mindste hæmmende koncentration.'};
        case 'sample': return {...s,prompt:'Hvad kan du få svar på i laboratoriet, og hvad skal du vurdere hos patienten?'};
        case 'inflammation': return {...s,prompt:'Hvis patienten udvikler sepsis, hvordan kan immunreaktionen så påvirke organerne?'};
        case 'biofilm': return {...s, prompt:'På et kateter kan mikroorganismer sidde sammen i et lag af materiale, de selv danner. Hvad kaldes dette samfund?'};
        case 'shape': return {...s, prompt:'Hjemmeplejen har tidligere hørt om stave i en urinprøve. Hvordan passer de forskellige bakterienavne til formen?'};
        case 'history': return release(wording(s, 'Hvilke oplysninger er centrale i din overlevering?', ['Hvor længe patienten har haft kateter','Ny feber','Ændring fra vanligt funktionsniveau','Grumset urin som sikker forklaring på feberen']), 'Hjemmeplejen har flere gange set grumset urin, også på dage hvor patienten havde det godt.');
        case 'urine': return {...s, prompt:'Hvad kaldes det, når der er bakterier i urinen?',explanation:'Bakteriuri kan forekomme uden symptomgivende infektion. Den nye feber kræver en vurdering af hele patienten.'};
        case 'source': return release(wording(s, 'Hvad vil du afklare for at vurdere, hvor feberen kan stamme fra?', ['Ændring i almentilstand','Nye flankesmerter eller smerter over blæren','Tegn på andre infektionsfoci','En gammel positiv urindyrkning som eneste bevis']), 'Ved en tidligere kontrol var der bakterier i urinen, selv om patienten havde det godt.');
        case 'defense': return select(s, 'Hvilke ændringer vil især få dig til at mistænke alvorlig infektion ved revurdering?', ['Tiltagende konfusion','Faldende blodtryk','Hurtigere, mere anstrengt vejrtrækning'], ['Uændret grumset urin alene','Uændret varighed af kateterbehandlingen'], 'Bevidsthed, kredsløb og respiration hjælper dig med at opdage organpåvirkning. Kateterfund alene gør ikke.');
        case 'mic': return select(s, 'Hvad kan du slutte af et tidligere fund af bakterier i urinen?', ['Det kan afspejle kolonisering','Det kan være relevant at kende tidligere prøvesvar'], ['Det beviser, at feberen stammer fra urinvejene','Det afgør, om patienten har sepsis i dag'], 'Tidligere prøver kan have betydning for den videre vurdering. Fokus og sværhedsgrad afgøres på baggrund af den aktuelle klinik.');
        case 'revision': return release(wording(s,'Hvilke nye fund tyder på mulig organpåvirkning?', ['Faldende blodtryk','Ny konfusion','Øget vejrtrækningsarbejde','Grumset urin alene']), 'Ved næste kontrol ved patienten ikke længere, hvor vi er. Vejrtrækningen er blevet mere anstrengt.', {Puls:'120/min',BT:'88/56 mmHg',RF:'29/min'});
        case 'lps': return select(s,'Hvad skal prioriteres nu?', ['Gentag ABCDE og reager på truede funktioner','Meld mistanke om sepsis og ændringerne i vitalværdier videre','Hold andre mulige infektionsfoci åbne'], ['Afvent en ny urinprøve før eskalation','Betragt urinvejene som sikkert fokus'], 'Ny konfusion, hypotension og takypnø giver mistanke om alvorlig infektion og kræver akut vurdering. Følg lokal instruks for hjælp og transport.');
        default: return s;
      }
    },
  },
  'target-di': {
    title: 'Tørsten vil ikke slippe',
    dispatch: 'En 42-årig er blevet svimmel og kan ikke slukke tørsten. Har været på toilettet mange gange i nat.',
    intro: 'Der står flere tomme vandflasker ved sengen. Patienten er vågen, svarer klart og beder om mere vand.',
    history: 'Efter en operation i hypofysen er patienten begyndt at lade meget store mængder lys urin. Du får den første blodsukkermåling.',
    takeaway: 'Et normalt blodsukker forklarer ikke de store urinmængder. Efter hypofysekirurgi kan mangel på vasopressin medføre store vandtab. Vurdér indtag, diurese, kredsløb og bevidsthed. Natrium skal måles for at afklare en mulig forstyrrelse.',
    references: [handbook('Diabetes insipidus og polydipsi','endokrinologi/tilstande-og-sygdomme/hypofysesygdomme/diabetes-insipidus')],
    changes: [
      'Blodsukkeret kommer ved undersøgelsen. Væskeunderskuddet er afgrænset til ét tidsrum, og polyuri sættes i klinisk sammenhæng.',
      'Samlerør beskrives som en del af nyrens rørsystem. Urinmængden bygger på en tidsafgrænset opgørelse, og lithium er kun et spørgsmål.',
      'Samtidig konfusion og lavt blodtryk ses nu også i monitoren. En mulig natriumforstyrrelse fremstilles som en hypotese.',
    ],
    revise(s) {
      switch (s.id) {
        case 'roles': return {...s,prompt:'Hvilke hormoner regulerer vandbalancen, og hvilke regulerer blodsukkeret?'};
        case 'dehydration': return {...s,prompt:'Hvordan kan en stor urinmængde give svimmelhed, når patienten ikke får drukket nok?'};
        case 'types': return {...s,prompt:'Hvordan kan vandtabet skyldes enten hypofysen eller nyrerne?'};
        case 'feedback': return {...s,prompt:'Hvordan ville en stigning i plasmaosmolalitet normalt få kroppen til at holde på vand?'};
        case 'comparison': return {...s,prompt:'Hvad adskiller mekanismerne bag polyuri ved diabetes mellitus og diabetes insipidus?'};
        case 'drug': return {...s,prompt:'Hvorfor er det relevant at spørge om desmopressin og lithium? Forbind hvert begreb med dets virkning.'};
        case 'adh': return {...s,prompt:'Hvilket hormon hjælper nyrerne med at holde på vandet? Skriv navn eller forkortelse.',explanation:'Vasopressin kaldes også antidiuretisk hormon eller ADH. Det øger samlerørenes gennemtrængelighed for vand.',...(s.kind==='short' ? {accepted:[...s.accepted,'antidiuretisk hormon','argininvasopressin']} : {})};
        case 'balance': return release({...s,prompt:'I løbet af natten har patienten drukket 1.500 ml og udskilt 2.400 ml urin. Hvor stort er underskuddet, hvis vi ser bort fra andre tab?'},'Patienten viser dig et skema med væskeindtag og urinmængder fra i nat.');
        case 'polyuria': return {...s,explanation:'Polyuri betyder stor samlet urinmængde. Hyppige små vandladninger er noget andet. Vurdér også, om patienten kan drikke nok til at erstatte tabet.'};
        case 'site': return {...s,prompt:'Hvor i nyrens rørsystem virker ADH især på vandpermeabiliteten i den sidste del af urindannelsen?'};
        case 'rate': return release({...s,prompt:'Der er målt 1.800 ml urin på 4 timer. Hvad er det gennemsnitlige volumen pr. time?'},'Patienten viser dig en opgørelse over de seneste fire timer.');
        case 'history': return wording(s, 'Hvilke oplysninger vil du indhente eller uddybe for at afklare årsagen til vandtabet?', ['Tidspunkt for hypofysekirurgi','Debut af tørst og store urinmængder','Brug af medicin, herunder lithium','Normal blodglukose som bevis på intakt væskebalance']);
        case 'net': return release({...s,prompt:'I den opgjorte periode er indtaget 2,1 L og urinmængden 3,6 L. Hvor stort er underskuddet i ml, hvis vi ser bort fra andre tab?'},'Patienten har forsøgt at holde regnskab med, hvor meget der er drukket og tisset det sidste døgn.');
        case 'changes': return release(wording(s, 'Hvilke ændringer kræver hurtig revurdering?', ['Ny konfusion','Faldende blodtryk','Patienten kan ikke længere drikke tilstrækkeligt','Det første blodsukker som tegn på stabil væskebalance'], 'Gentag ABCDE og sørg for akut vurdering. Kredsløbet og bevidstheden er påvirket. Ved nedsat bevidsthed skal du også vurdere, om patienten kan synke sikkert.'), 'Nu svarer patienten forvirret. Det er ikke længere muligt at drikke nok til at følge med væsketabet.', {BT:'88/54 mmHg',Puls:'120/min'});
        case 'cellwater': return {...s,prompt:'Hvis patientens natriumkoncentration er steget, hvordan kan det påvirke cellernes vandindhold?',explanation:'Øget tonicitet i væsken uden for cellerne trækker vand ud af cellerne. En forhøjet natriumkoncentration er en mulighed, som kræver en blodprøve.'};
        default: return s;
      }
    },
  },
  'target-gi': {
    title: 'Svimmel på vej fra toilettet',
    dispatch: 'En 65-årig er blevet svimmel på vej fra toilettet og måtte sætte sig på gulvet.',
    intro: 'Patienten sidder op ad væggen, er bleg og svarer relevant. Der ligger sort, tjæreagtig afføring i toilettet.',
    history: 'Patienten har taget ibuprofen dagligt mod ledsmerter den seneste uge. Der har tidligere været sår i mavesækken.',
    takeaway: 'Sort, tjæreagtig afføring og svimmelhed giver mistanke om blødning i mave-tarm-kanalen. Følg kredsløbet tæt. Et tidligt normalt hæmoglobin udelukker ikke større blodtab. Spørg til smertestillende og blodfortyndende medicin.',
    references: [{title:'Gastrointestinal blødning og fortolkning af tidligt hæmoglobin',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9519983/'},handbook('Mavesår, komplikationer','mave-tarm/tilstande-og-sygdomme/mavesaek/mavesaar-komplikationer'),map,shockIndex,{title:'StatPearls – Anemia',url:'https://www.ncbi.nlm.nih.gov/books/NBK499994/'}],
    changes: [
      'En uforklaret stigning fra puls 88 er erstattet med to faktiske målinger i forløbet. Differencen er fortsat 20 slag i minuttet.',
      'Tidlig estimeret MAP holdes adskilt fra næste måling. Ny bleghed og svimmelhed kobles til ændring i kredsløbet.',
      'Trykfald og takykardi frigives før shockindeks, også på monitoren. Cirrose og varicer er en differentialdiagnose, ikke patienthistorik.',
    ],
    revise(s) {
      switch (s.id) {
        case 'terms': return {...s,prompt:'Hvilke fagudtryk beskriver de forskellige former for synlig blødning?'};
        case 'sites': return {...s,prompt:'Hvor går skellet mellem øvre og nedre blødning i disse eksempler?'};
        case 'risk': return {...s,prompt:'Hvad kan øge risikoen for et nyt mavesår eller for, at såret bløder?'};
        case 'barrier': return {...s,prompt:'Ibuprofen er et NSAID. Hvordan kan det svække slimhindens beskyttelse?'};
        case 'drugs': return {...s,prompt:'Hvilken medicin på en medicinliste påvirker blødningstendensen, og hvilken dæmper syreproduktionen?'};
        case 'hemostasis': return {...s,prompt:'Hvad bidrager henholdsvis trombocytter, fibrin og hæmoglobin med ved en blødning?'};
        case 'history': return wording(s,'Hvilke oplysninger styrker mistanken om en blødning fra mave-tarm-kanalen?', ['Tidligere mavesår','Brug af ibuprofen','Svimmelhed og sort, tjæreagtig afføring','Ledsmerter uden andre fund']);
        case 'blood': return {...s,prompt:'Hvordan kan et blodtab føre til den hurtige puls?'};
        case 'pulse': return release({...s,prompt:'Den første puls var 108/min. Hvor meget er pulsen steget ved den nye måling?',explanation:'128 − 108 = 20 slag i minuttet. Sammen med svimmelhed og faldende blodtryk giver stigningen mistanke om tiltagende kredsløbspåvirkning.'}, 'Ved revurderingen er patienten blevet mere svimmel og koldsvedende.',{Puls:'128/min',BT:'90/58 mmHg'});
        case 'ulcus': return {...s,prompt:'Hvad er den latinske betegnelse for et sår i mavesækkens eller tolvfingertarmens slimhinde?'};
        case 'map': return {...s,prompt:'Estimér middelarterietrykket ud fra den første måling på monitoren. Brug (systolisk + 2 × diastolisk)/3, og afrund til hele mmHg.',explanation:'(104 + 2 × 68)/3 = 80 mmHg. Et enkelt estimat udelukker ikke betydeligt blodtab.'};
        case 'worse': return release(wording(s, 'Hvilke ændringer tyder her på forværret kredsløb?', ['Tiltagende svimmelhed','Bleg og kold hud','Faldende blodtryk','Uændrede ledsmerter'], 'Hud, svimmelhed og blodtryksfald giver tilsammen mistanke om utilstrækkelig perfusion. Gentag straks ABCDE og reagér efter lokal instruks.'), 'Patienten bliver mere svimmel og ser blegere ud. Hænderne føles kolde.',{Puls:'122/min',BT:'90/58 mmHg'});
        case 'portal': return {...s,prompt:'Du vil også spørge til leversygdom. Hvordan kan cirrose føre til en anden type øvre blødning?'};
        case 'hb': return wording(s,'Hvordan kan hæmoglobinkoncentrationen ændre sig under et akut blodtab?', ['Kan ligge nær udgangsværdien trods blodtab','Kan falde, når væske trækkes ind i blodbanen']);
        case 'shock': return release({...s,prompt:'Beregn shockindeks ud fra de seneste værdier på monitoren. Divider puls med systolisk blodtryk, og afrund til én decimal.',explanation:'126 / 90 = 1,4. Det passer med den kliniske forværring. Vurdér straks patientens perfusion og reagér på de nye tegn uanset indekset.'}, 'Patienten bliver koldsvedende og svarer langsommere end før. Der er nye målinger på monitoren.', {Puls:'126/min',BT:'90/58 mmHg',RF:'26/min'});
        case 'handover': return {...s,update:undefined,prompt:'Hvilke oplysninger skal du afklare og fremhæve i overleveringen?'};
        default: return s;
      }
    },
  },
  'target-immunity': {
    title: 'Hoste efter et familiebesøg',
    dispatch: 'En 46-årig hoster og har feber. En pårørende er bekymret for vejrtrækningen.',
    intro: 'Patienten åbner selv døren. Du kan høre tør hoste, men patienten taler i hele sætninger uden synligt besvær.',
    history: 'Flere i familien har været syge. Patienten spørger, hvordan man kan blive syg, når man er vaccineret mod influenza.',
    takeaway: 'Vaccination kan mindske risikoen for alvorlig sygdom, selv om man bliver smittet. Andre infektioner kan give lignende symptomer. Vurdér patienten ud fra vejrtrækning, almentilstand og risikofaktorer.',
    references: [{title:'SSI – Influenzavaccination',url:'https://www.ssi.dk/vaccinationer/influenzavaccination'}],
    changes: [
      'Vaccinespørgsmålet kommer fra patienten. En gentaget test om plasmaceller er erstattet med patientkommunikation.',
      'Høj alder er et generelt risikoforhold, ikke et fund hos den 46-årige. Tilføjet oplysninger fra patienten om lungesygdom.',
      'Fjernet absolutte svar om beskyttelse. Opgaven afsluttes med klinisk revurdering og rådgivning frem for en løsrevet definition.',
    ],
    revise(s) {
      switch (s.id) {
        case 'cells': return {...s,prompt:'Hvordan bidrager disse celler til at bekæmpe en infektion?'};
        case 'defense': return {...s,prompt:'Hvilke forsvarsmekanismer er medfødte, og hvilke er adaptive?'};
        case 'memory':
          if(s.kind === 'order') return {...s,prompt:'Hvordan kan vaccination forberede immunforsvaret på senere smitte?'};
          return s;
        case 'immunity': return {...s,prompt:'Hvad adskiller vaccination fra tilførsel af færdige antistoffer?'};
        case 'functions': return {...s,prompt:'Hvordan kan antistoffer beskytte patienten på forskellige måder?'};
        case 'recall': return {...s,prompt:'Hvad kan ske, når immunforsvaret møder et kendt antigen igen?'};
        case 'antigen':
          if(s.kind === 'classify') return {...s,prompt:'Hvad kendetegner henholdsvis et antigen og et antistof?'};
          return s;
        case 'platform': return {...s,prompt:'Hvordan præsenterer forskellige vacciner et antigen for immunforsvaret?'};
        case 'protection': return {...s,prompt:'Hvad kan styrke eller svække patientens beskyttelse?'};
        case 'tcell': return {...s,prompt:'Hvordan kan en cytotoksisk T-celle fjerne en virusinficeret celle?'};
        case 'antibody': return release(select(s, 'Hvordan kan du svare uden at love for meget?', ['Man kan blive syg, selv om man er vaccineret','Andre luftvejsinfektioner kan give lignende symptomer','Vaccinen kan mindske risikoen for et alvorligt forløb'], ['Vaccination betyder, at man ikke kan smitte andre','Feber viser, at vaccinen slet ikke har haft effekt'], 'Beskyttelse mod infektion og beskyttelse mod alvorlig sygdom er forskellige. Vi kender endnu ikke årsagen til hosten.'), 'Patienten spørger, om det så overhovedet var umagen værd at blive vaccineret.');
        case 'risk': return release(select(s,'Hvad vil du især spørge ind til for at vurdere risikoen for et alvorligt forløb?', ['Vanlig lungefunktion og ændring i åndenød','Tidligere alvorlige anfald','Eventuel immundæmpende medicin'], ['Den præcise alder på alle ved familiebesøget','Et tidligere godt vaccinerespons som sikker prognose'], 'Ved astma giver ændringen fra den vanlige vejrtrækning vigtig information. Vaccinationsstatus kan ikke erstatte en aktuel vurdering.'), 'Patienten fortæller om astma og hyppigere brug af sin anfaldsmedicin de seneste to dage.');
        case 'interpret': return release(wording(s, 'Hvilke forklaringer kan du give patienten?', ['Infektion kan forekomme trods vaccination','Risikoen for alvorlig sygdom kan stadig være lavere','Beskyttelsen afhænger blandt andet af, hvilke virus der cirkulerer','Hoste og feber viser, at vaccinen ikke har virket'], 'Vaccinebeskyttelse er ikke alt eller intet. Det er også muligt, at andre luftvejsvirus er årsagen.'), 'Patienten er især bekymret for, om feber betyder, at vaccinen har været uden effekt.');
        case 'neutral': return select(s,'Hvilke ændringer vil du bede patienten reagere på med det samme?', ['Ny åndenød i hvile','Tiltagende sløvhed eller forvirring','Ny forværring efter kortvarig bedring'], ['At en pårørende også er vaccineret','Uændret let hoste uden andre nye fund'], 'Ny respirations- eller bevidsthedspåvirkning kræver hurtig vurdering. Fornyet forværring kan skyldes en komplikation uanset vaccinationsstatus.');
        default: return s;
      }
    },
  },
  'target-dose': {
    title: 'Kontrol ved medicinbordet',
    intro: 'Du står ved øvelsesbordet. Kontrollér enheder, styrke og den mængde, der skal måles op. Opløsninger og ordinationer er fiktive.',
    takeaway: 'Hold den ønskede mængde adskilt fra koncentration og volumen. Regn tilbage fra sprøjten til den oprindelige mængde som kontrol. Ved en infusion skal tidsenhederne også passe sammen.',
    references: [{title:'Open RN – Nursing Skills, Math Calculations',url:'https://www.ncbi.nlm.nih.gov/books/NBK596732/'}],
    changes: [
      'Skift mellem øvelsesopløsninger markeres. Sprøjten har nu en kapacitet på 5 ml med trin på 0,2 ml, og svaret er fortsat 3 ml.',
      'Koblet vægtberegningen til opmåling af 3 ml. Fortynding og hastighed er adskilte eksempler. Rækkefølgen er en regnemetode.',
      'Koblet mikrogram, koncentration og sprøjtevolumen i én øvelse. Den separate hastighedsberegning beskriver ingen behandling.',
    ],
    revise(s,level) {
      switch (s.id) {
        case 'units': return {...s,prompt:'Læs enhederne på en øvelsesampul. Hvilken størrelse angiver hver af dem?'};
        case 'checks': return {...s,prompt:'Hvilke tal angiver masse, og hvilke angiver volumen?'};
        case 'conversion': return {...s,prompt:'En kollega har skrevet tre omregninger. Hvilke er korrekte?'};
        case 'errors': return {...s,prompt:'Hvordan kan disse fejl påvirke den endelige mængde?'};
        case 'amount': return {...s,prompt:'Den første opløsning har styrken 2 mg/ml. Hvor mange mg er der i 4 ml?'};
        case 'weight': return {...s,prompt:'Øvelsesordinationen er 0,2 mg/kg ved en vægt på 60 kg. Beregn den samlede mængde i mg.'};
        case 'microgram': return {...s,prompt:'Øvelsesordinationen er 5 µg/kg ved en vægt på 80 kg. Hvad svarer den samlede mængde til i mg?'};
        case 'volume':
          if (s.kind === 'model') return {...s, max:5,increment:0.2,prompt:'Skift til opløsningen på 4 mg/ml. Mål 12 mg op i øvelsessprøjten.',explanation:'12 mg / 4 mg pr. ml = 3 ml. Tjek den anden vej ved at gange 3 ml med 4 mg/ml.'};
          return {...s,prompt:level === 'Behandler' ? 'Mål de 12 mg op fra opløsningen på 4 mg/ml. Hvor mange ml skal du bruge?' : 'Mål 400 µg op fra opløsningen på 100 µg/ml. Hvor mange ml skal du bruge?'};
        case 'dilute': return {...s,prompt:'Ny opløsning. Der er 20 mg i et samlet volumen på 10 ml efter fortynding. Hvad er koncentrationen?'};
        case 'sequence': return wording(s,'Følg regnemetoden fra vægt til mg og videre til ml. Hvilken rækkefølge passer til denne metode?', ['Find vægt og ordination i mg/kg','Beregn samlet mængde i mg','Divider antal mg med styrken i mg/ml','Kontrollér ved at gange det beregnede volumen med styrken'], 'Det er én måde at kontrollere regnestykket på. Gennemgå også ordinationen, præparatet og styrken efter lokale procedurer.');
        case 'rate': return {...s,prompt:'En ny øvelsesinfusion på 120 ml skal løbe over 2 timer. Hvilken hastighed svarer det til?'};
        case 'total': return {...s,prompt:'Ny øvelsesinfusion. Styrken er 2 mg/ml, og hastigheden er 15 ml/time. Hvor mange mg passerer på 40 minutter?',explanation:'40 minutter er 2/3 time. Ved 15 ml/time bliver det 10 ml. Med 2 mg/ml svarer det til 20 mg.'};
        case 'check': return wording(s,'Hvilke oplysninger skal du sammenholde ved en vægtbaseret infusion?', ['Enheder for dosis og tid','Samlet volumen og styrke','Vægten som ordinationen bygger på','En tidligere hastighed uden kontrol af styrken']);
        default: return s;
      }
    },
  },
};

export function scienceJourney(c: PatientCase): PatientCase | undefined {
  const scene = c.familyId && scenes[c.familyId];
  if (!scene) return undefined;
  const {title, dispatch, intro, history, takeaway, references, changes, visual} = scene;
  const steps = c.steps.map((original, i) => {
    const reviewed = scene.revise(original, c.difficulty);
    const step = scienceMonthlyIds.some(id => id === c.familyId) ? reviewedScienceCalculation(reviewed, 0) : reviewed;
    if (i === 0 && history) return {...step,update:history};
    return step;
  });
  const sources = [...references, ...c.sources.filter(s => !references.some(r => r.url === s.url))];
  return {
    ...c, title, dispatch, intro, steps, sources, takeaway,
    objectives:c.id === 'science-resistance-paramediciner'
      ? ['Forklar resistensmekanismer.', 'Skeln resistens fra andre årsager til manglende bedring.']
      : c.objectives,
    review:{change:changes[levels.indexOf(c.difficulty)], ...(visual ? {visual} : {})},
  };
}
