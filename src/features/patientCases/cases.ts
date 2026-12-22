import {acuteJourney} from './acuteJourney';
import { scienceCases } from './scienceCases';
import { microbiologyCases } from './microbiologyCases';
import {targetedCases} from './targetedCases';
import { evolveCase } from './evolvingCases';
import { extendToSix } from './caseFollowups';
import { diversifyQuestions } from './interactiveQuestions';
import { addVisualQuestions } from './visualQuestions';
import { enrichSubjects } from './subjectInteractions';
import { addRhythmFollowups } from './rhythmFollowups';
import type { Option, PatientCase } from './caseEngine';
import { additionalCases } from './additionalCases';
import { lupCases } from './lupCases';
import { ecgCases } from './ecgCases';
import { expandFamilies } from './caseFamilies';
import {registerPredecessor} from './caseCheckpoint';
import {ecgJourney} from './ecgJourney';
import {scienceJourney} from './scienceJourney';
const opts=(...texts:string[]):Option[]=>texts.map((text,i)=>({id:String(i+1),text}));
const shock={title:'MSD Manual – Shock',url:'https://www.msdmanuals.com/professional/critical-care-medicine/shock-and-fluid-resuscitation/shock'};
const cardiac={title:'OpenStax – Cardiac physiology',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology'};
const glucose={title:'MSD Manual – Hypoglycemia',url:'https://www.msdmanuals.com/professional/endocrine-and-metabolic-disorders/diabetes-mellitus-and-hypoglycemia/hypoglycemia'};
const allergy={title:'MSD Manual – Anaphylaxis',url:'https://www.msdmanuals.com/professional/immunology-allergic-disorders/allergic-autoimmune-and-other-hypersensitivity-disorders/anaphylaxis'};
const airway={title:'OpenStax – The process of breathing',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing'};
const baseCases: PatientCase[]=[
 {id:'trauma-01',subjects:['Fysiologi','Patofysiologi','Klinisk vurdering','Medicinregning'],objectives:['Forklar sammenhængen mellem blodtab, slagvolumen og perfusion.','Beregn minutvolumen og estimeret MAP.'],title:'Ulykke på byggepladsen',category:'Traumatologi',difficulty:'Elev',status:'draft',intro:'En 34-årig mand er faldet fra en stige. Han er vågen, bleg og klam. Du finder en større blødning fra låret.',vitals:{Puls:'120/min',BT:'92/64 mmHg',RF:'26/min',"SpO₂":'97 %'},sources:[shock,cardiac],takeaway:'Vurder perfusion ud fra flere fund. Takykardi kan kompensere for faldende slagvolumen.',steps:[
  {id:'recognition',kind:'choice',prompt:'Hvilken shockmekanisme passer bedst til fundene?',options:opts('Kardiogent shock','Hypovolæmisk shock','Neurogent shock','Obstruktivt shock'),correct:'2',explanation:'Blodtab reducerer det cirkulerende volumen og dermed venøst tilbageløb og slagvolumen.'},
  {id:'findings',kind:'multi',prompt:'Hvilke fund understøtter nedsat perfusion? Vælg alle relevante.',options:opts('Bleg, klam hud','SpO₂ 97 %','BT 92/64 mmHg','Puls 120/min'),correct:['1','3','4'],explanation:'Hudfund, lavt blodtryk og takykardi kan samlet pege på kredsløbspåvirkning. Normal SpO₂ udelukker ikke shock.'},
  {id:'co',kind:'number',update:'I en forenklet undervisningsmodel antager vi et slagvolumen på 35 ml og puls 120/min.',prompt:'Beregn minutvolumen i L/min.',answer:4.2,tolerance:0.01,unit:'L/min',explanation:'120 × 35 = 4.200 ml/min = 4,2 L/min. Slagvolumen er antaget, ikke målt hos patienten.'},
  {id:'map',kind:'scale',prompt:'Estimér middelarterietrykket med (systolisk + 2 × diastolisk)/3. Placér markøren.',min:40,max:120,step:1,answer:73,tolerance:1,unit:'mmHg',explanation:'(92 + 2 × 64)/3 ≈ 73 mmHg. Det er et estimat, og et enkelt tryk beskriver ikke hele perfusionen.'},
 ]},
 {id:'glucose-01',subjects:['Endokrinologi','Farmakologi','Patofysiologi','Klinisk vurdering'],objectives:['Forklar insulin og glukagons virkning.','Genkend hypoglykæmi og betydningen af vedvarende fokale udfald.'],title:'Forvirret ved morgenbordet',category:'Endokrinologi',difficulty:'Elev',status:'draft',intro:'En 58-årig kvinde med insulinbehandlet diabetes er konfus og sveder. Hun har taget sin sædvanlige insulin, men ikke spist morgenmad.',vitals:{Puls:'108/min',BT:'132/78 mmHg',RF:'18/min'},sources:[glucose],takeaway:'Hypoglykæmi kan give både autonome og neurologiske symptomer. Revurdér ved vedvarende neurologiske fund.',steps:[
  {id:'test',kind:'choice',prompt:'Hvilken måling er særligt relevant for at undersøge den mulige reversible årsag?',options:opts('Temperatur','Blodsukker','Højde','Peakflow'),correct:'2',explanation:'Insulin uden tilstrækkelig føde kan sænke blodglukose. Blodsukkermåling er relevant ved ændret bevidsthed.'},
  {id:'mechanism',kind:'match',update:'Blodsukkeret er 2,4 mmol/L.',prompt:'Forbind stoffet med dets primære effekt i denne sammenhæng.',left:opts('Insulin','Glukagon','Glukose'),right:opts('Substrat for energiproduktion','Øger leverens frigivelse af glukose','Fremmer glukoseoptag og sænker blodglukose'),correct:{'1':'3','2':'2','3':'1'},explanation:'Insulin sænker blodglukose; glukagon mobiliserer leverens glukose, og glukose er et energisubstrat.'},
  {id:'features',kind:'multi',prompt:'Hvilke symptomer kan skyldes hypoglykæmi?',options:opts('Konfusion','Svedtendens','Rysten','Isoleret ankelforstuvning'),correct:['1','2','3'],explanation:'Hjernens mangel på glukose kan påvirke kognition; sympatikusaktivering giver bl.a. sved og tremor.'},
  {id:'reassess',kind:'choice',update:'I det fiktive forløb er blodglukosen normaliseret, men patienten har fortsat ensidig kraftnedsættelse.',prompt:'Hvilken fortolkning er bedst?',options:opts('Hypoglykæmi udelukker apopleksi','Andre årsager, herunder apopleksi, skal stadig overvejes','Normal glukose udelukker neurologisk sygdom'),correct:'2',explanation:'Vedvarende fokale udfald må ikke automatisk tilskrives hypoglykæmi.'},
 ]},
 {id:'allergy-01',subjects:['Immunologi','Farmakologi','Patofysiologi','Klinisk vurdering'],objectives:['Forbind adrenerge receptorer med fysiologisk virkning.','Forklar anafylaktisk shock.'],title:'Pludselig utilpas efter frokost',category:'Akutte tilstande',difficulty:'Behandler',status:'draft',intro:'En 26-årig kvinde får kløe, hævede læber og pibende vejrtrækning kort efter et måltid. Hun er svimmel.',vitals:{Puls:'126/min',BT:'86/54 mmHg',RF:'30/min'},sources:[allergy,shock,{title:"StatPearls – Adrenergic Drugs",url:"https://www.ncbi.nlm.nih.gov/books/NBK534230/"}],takeaway:'Anafylaksi kan påvirke flere organsystemer samtidigt. Adrenalins receptorvirkninger forklarer den centrale rolle.',steps:[
  {id:'recognition',kind:'choice',prompt:'Hvilken tilstand er mest sandsynlig?',options:opts('Isoleret urticaria','Anafylaksi','Isoleret panikanfald','Hypoglykæmi'),correct:'2',explanation:'Akut debut med hud-/slimhindefund, luftvejssymptomer og kredsløbspåvirkning passer med anafylaksi.'},
  {id:'receptors',kind:'match',prompt:'Forbind adrenalins receptor med den typiske virkning.',left:opts('α₁','β₁','β₂'),right:opts('Bronkodilatation','Vasokonstriktion','Øget hjertefrekvens og kontraktilitet'),correct:{'1':'2','2':'3','3':'1'},explanation:'α₁ kontraherer kar, β₁ stimulerer hjertet, og β₂ afslapper bronkiernes glatte muskulatur.'},
  {id:'shock',kind:'choice',prompt:'Hvilken shocktype er anafylaksi primært forbundet med?',options:opts('Obstruktivt','Kardiogent','Distributivt','Rent hypovolæmisk'),correct:'3',explanation:'Vasodilatation og øget karpermeabilitet bidrager til relativ og absolut intravaskulær volumenmangel.'},
  {id:'reassessment',kind:'multi',prompt:'Hvilke parametre er relevante ved gentagen vurdering?',options:opts('Luftvejsfund','Respirationsarbejde','Kredsløb og bevidsthed','Kun hududslættets farve'),correct:['1','2','3'],explanation:'Ændringer i A, B og C samt bevidsthedsniveau er centrale. Hudfund alene afspejler ikke den samlede sværhedsgrad.'},
 ]},
 {id:'resp-01',subjects:['Anatomi','Fysiologi','Patofysiologi','Medicinregning'],objectives:['Beskriv luftens vej og luftvejsmodstand.','Beregn minutventilation og alveolær ventilation.'],title:'Åndenød på trappen',category:'Respiration',difficulty:'Behandler',status:'draft',intro:'En 43-årig mand med astma oplever tiltagende åndenød. Han sidder oprejst og taler i korte sætninger.',vitals:{Puls:'114/min',RF:'30/min',"SpO₂":'93 %'},sources:[airway],takeaway:'Minutventilation og alveolær ventilation er ikke det samme. Kliniske fund skal vurderes sammen.',steps:[
  {id:'resistance',kind:'choice',prompt:'Hvad sker der typisk med luftvejsmodstanden ved bronkokonstriktion?',options:opts('Den falder','Den stiger','Den er altid uændret'),correct:'2',explanation:'En mindre luftvejsradius øger modstanden mod luftstrømmen.'},
  {id:'minute',kind:'number',update:'I en forenklet model antages tidalvolumen at være 350 ml.',prompt:'Beregn minutventilationen ved RF 30/min i L/min.',answer:10.5,tolerance:0.01,unit:'L/min',explanation:'30 × 350 ml = 10.500 ml/min = 10,5 L/min.'},
  {id:'alveolar',kind:'scale',prompt:'Antag et dead space på 150 ml. Hvad er alveolær ventilation i L/min?',min:0,max:15,step:0.5,answer:6,tolerance:0.01,unit:'L/min',explanation:'(350 − 150) × 30 = 6.000 ml/min = 6 L/min. Modellen bruger antagede værdier.'},
  {id:'flow',kind:'order',prompt:'Sæt luftens vej ved inspiration i rækkefølge fra mund til alveoler.',options:opts('Alveoler','Trachea','Bronkioler','Mund','Bronkier'),correct:['4','2','5','3','1'],explanation:'Luften passerer fra mund og øvre luftveje via trachea, bronkier og bronkioler til alveolerne.'},
 ]},
 ...additionalCases,
 ...lupCases,
];

const previous = [...expandFamilies(baseCases), ...ecgCases, ...scienceCases,...microbiologyCases,...targetedCases].map(evolveCase).map(extendToSix).map(diversifyQuestions).map(addVisualQuestions).map(enrichSubjects).map(addRhythmFollowups);

// Apply scene edits after the legacy templates and interaction passes. Register
// the exact predecessor for already-open attempts without rewriting stored data.

export const patientCases=previous.map(original=>{
 const revised=ecgJourney(original)??scienceJourney(original)??acuteJourney(original);
 if(!revised)throw new Error("Missing case review for "+original.id);
 const sources=[...new Map(revised.sources.map(source=>[source.url,source])).values()];
 const item={...revised,sources};
 registerPredecessor(item,original);
 return item;
});
