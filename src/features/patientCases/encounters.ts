// Protected teaching material. Findings, time courses and speech are fictional.
// A branch changes what the crew investigates, never a predicted treatment effect.
const abcde=["ABCDE og gentagen vurdering · Resuscitation Council UK","https://www.resus.org.uk/library/abcde-approach"];
const spine=["National klinisk retningslinje · spinal stabilisering ved traume, afsnit 7","https://www.sst.dk/media/anldheui/p2-puljenkr-for-spinal-stabilisering-af-voksne-traumepatienter.pdf?hash=F6E0FFAD5C25C5B9535C1B6B24DB0ACA&sc_lang=da#page=16"];
const trauma=["Primær traumegennemgang · NICE NG39","https://www.nice.org.uk/guidance/ng39/resources/major-trauma-assessment-and-initial-management-pdf-1837400761285#page=23"];
const paediatric=["Vurdering og vægt · RCUK 2025","https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines"];
const skin=["Ætsning af hud · NHS","https://www.nhs.uk/conditions/acid-and-chemical-burns/"];
const eye=["Ætsskade på øjet · Lægehåndbogen","https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/oeje/tilstande-og-sygdomme/oejentraumer/aetsskade-paa-oejet/"];
const poison=["Alkohol og medicin · Patienthåndbogen","https://www.sundhed.dk/borger/patienthaandbogen/akutte-sygdomme/foerstehjaelp/forgiftninger/alkohol-og-medicinforgiftning/"];
const elderly=["Akut forvirring · Lægehåndbogen","https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/forvirringstilstand-uro-akut/"];
const consent=["Habile patienter · Styrelsen for Patientsikkerhed","https://stps.dk/sundhedsfaglig/ansvar-og-retningslinjer/patienters-retsstilling/informeret-samtykke/habile-patienter"];
const crisis=["Vurdering af selvmordsrisiko · Lægehåndbogen","https://www.sundhed.dk/sundhedsfaglig/laegehaandbogen/psykiatri/symptomer-og-tegn/selvmord-og-selvmordsforsoeg/"];
export const isbar=["ISBAR · Dansk Selskab for Patientsikkerhed","https://patientsikkerhed.dk/wp/wp-content/uploads/2023/04/isbar-a6blokke-patientsikkerhed-2020.pdf"];
export type FirstAction={
 actions:[string,string]; immediate:0|1; feedback:string;
};
export type Encounter={
 id:string; title:string; objective:string; topic:string; caseId:string;
 early?:Partial<Record<"A"|"B"|"C"|"D",FirstAction>>;
 dispatch:string; arrival:string; survey:[string,string,string,string,string];
 decision:[string,string]; priority:0|1; reason:string; recovery:string;
 change:string; check:[string,string]; repeat:0|1; rationale:string;
 handover:[string,string,string,string,string]; sources:string[][];
};
export const encounters:Encounter[]=[
 {
  id:"collision",title:"Cyklist påkørt",objective:"TR1.2 · TR3.2",topic:"trauma-haemorrhage",caseId:"trauma-01",
  dispatch:"En cyklist på 76 år er ramt af en bil. Et vidne holder tryk på en blødning fra låret.",
  arrival:"Skadestedet er sikret. Blødningen er under kontrol ved fortsat tryk. En makker overtager trykket. Patienten nævner blodfortyndende medicin.",
  early:{
   A:{actions:["Beskyt nakken efter lokal instruks uden at forsinke ABC-indsatser eller transport","Vent med at kontrollere vejrtrækningen, til patienten er færdigpakket"],immediate:0,feedback:"Vær opmærksom på nakkesmerterne under vurdering og flytning. Beskyttelse af nakken må ikke hindre akutte indsatser."},
   B:{actions:["Vurdér straks thorax og vejrtrækning, mens blødningskontrollen fortsætter","Vent med thorax, til benet er undersøgt i detaljer"],immediate:0,feedback:"Patienten taler kort og har thoraxsmerter. Vurdér og håndtér aktuelle trusler mod vejrtrækningen med det samme. Bed tidligt om hjælp."},
   C:{actions:["Vent med at melde kredsløbspåvirkning, til der er en ny måling","Meld kredsløbspåvirkningen og revurdér blødning og perfusion nu"],immediate:1,feedback:"Tryk på det synlige sår udelukker ikke andre blødningskilder. Håndtér akutte fund og koordinér videre hjælp parallelt."}
  },
  survey:["Taler kort, har nakkesmerter","RF 28/min, smerter i venstre side af thorax","Puls 118/min, BT 94/60 mmHg, klam hud","Svarene er forsinkede","Kold og våd. Mærke over venstre flanke"],
  decision:["Færdiggør undersøgelsen af benet før ny vurdering","Fasthold blødningskontrol, gentag ABCDE og koordinér hurtig transport"],
  priority:1,reason:"Der er både påvirket kredsløb og tegn på anden skade. Fortsat kontrol af livstruende blødning går hånd i hånd med den systematiske primære vurdering.",
  recovery:"Din makker melder, at forbindingen er tør, men kontakten bliver dårligere. Hvilke andre fund skal vurderes igen før en detaljeret benundersøgelse?",
  change:"Ved flytning taler patienten nu i enkelte ord. RF 34/min, puls 126/min, BT 86/54 mmHg. Den synlige blødning er fortsat under kontrol.",
  check:["Gentag den primære vurdering fra starten og meld forværringen","Afvent den næste blodtryksværdi før en ny klinisk vurdering"],repeat:0,
  rationale:"Den ændrede kontakt og vejrtrækning kræver en ny vurdering af luftvej, respiration og perfusion. Gennemgå også D og E igen og begræns varmetab.",
  handover:["Ambulancehold, 76-årig cyklist","Tiltagende respiratorisk og kredsløbsmæssig påvirkning","Påkørsel, nakkesmerter, blodfortyndende medicin og tryk på sår","RF 28 til 34, BT 94/60 til 86/54, dårligere kontakt","Anmoder om akut traumemodtagelse og bekræftelse af planen"],sources:[trauma,spine,abcde]
 },
 {
  id:"splash",title:"Rengøringsmiddel i ansigtet",objective:"TR3.1",topic:"environment-burns",caseId:"burn-01",
  dispatch:"En medarbejder har fået flydende, vandopløselig lud på højre øje og underarm. Skylning med vand er i gang.",
  arrival:"Området er afspærret. I har relevante værnemidler på. Øje og hud skylles fortsat under vurderingen. Sikkerhedsdatabladet angiver skylning med vand. Der er intet tørt pulver.",
  survey:["Taler frit, ingen hæshed","RF 18/min, ubesværet","Hud varm, puls 90/min","Vågen med sløret syn på højre øje","Vådt ærme og rød underarm"],
  decision:["Fortsæt øjenskylning, fjern forurenet tøj sikkert og skyl huden parallelt","Afbryd skylning kort for først at undersøge synet og finde produktnavnet"],
  priority:0,reason:"Tidlig og vedvarende skylning har høj prioritet ved denne eksponering. Fordel opgaverne, beskyt det raske øje og forebyg, at stoffet spredes.",
  recovery:"En kollega kan finde produktdata. Hvilken indsats kan fortsætte, mens oplysningerne indhentes?",
  change:"Under skylningen aftager svien. Synet er fortsat sløret. Patienten spørger, om I nu kan stoppe.",
  check:["Brug smertefrihed som afslutningskriterium","Fortsæt skylning og koordinér akut øjenvurdering"],repeat:1,
  rationale:"Symptomerne kan undervurdere skaden. Afklar den videre skylning og overlevering efter gældende instrukser. Andre stoffer kan kræve anden håndtering.",
  handover:["Ambulancehold, voksen medarbejder","Lud på højre øje og underarm","Flydende produkt, skylning startet før ankomst","Mindre svie, vedvarende synspåvirkning","Anmoder om akut vurdering og plan for fortsat skylning"],sources:[eye,skin]
 },
 {
  id:"child",title:"Barnet bliver stille",objective:"S4.6 · S5.1 · F3.2",topic:"child-respiratory",caseId:"peds-01",
  dispatch:"Forældrene til et fireårigt barn ringer på grund af besværet vejrtrækning.",
  arrival:"Barnet sidder hos sin far. Han fortæller, at barnet plejer at være livligt, og at det for nylig blev vejet til 16 kg.",
  early:{B:{
   actions:["Tilkald hjælp nu og vurder behov for respirationsstøtte efter lokal instruks","Afvent en ny saturation, før der tilkaldes hjælp"],
   immediate:0,feedback:"Indtrækninger og hurtig vejrtrækning kræver handling med det samme. Vurdér vejrtrækning og effekt løbende, mens en kollega kan indsamle flere fund."
  }},
  survey:["Græder med lyd","RF 44/min, indtrækninger, SpO₂ 93 %","Puls 148/min, kølige hænder","Reagerer på tiltale","Ingen synlige skader"],
  decision:["Prioritér respirationsarbejde, kontakt og perfusion, og tilkald relevant hjælp","Brug den første tid på at beregne samtlige tænkelige medicindoser"],priority:0,
  reason:"En enkelt saturation viser ikke, hvor meget arbejde barnet bruger på at trække vejret. Vægt og medicinoplysninger kan afklares parallelt.",
  recovery:"Faderen afbryder og siger, at barnet ikke længere følger ham med øjnene. Hvilken del af ABCDE kan ikke vente?",
  change:"Barnet er nu svært at få kontakt med. RF 24/min med overfladiske bevægelser, SpO₂ 89 % med stabil målekurve.",
  check:["Den lavere RF viser, at barnet er ved at falde til ro","Mistænk udtrætning, gentag ABCDE straks og eskalér hjælpen"],repeat:1,
  rationale:"Fald i respirationsfrekvens samtidig med mindre bevægelse, lavere saturation og vigende kontakt kan være et faresignal. Brug lokale pædiatriske instrukser.",
  handover:["Ambulancehold, barn på fire år","Respiratorisk forværring med nedsat kontakt","Nylig vægt ifølge far 16 kg","RF 44 til 24, mere overfladisk, SpO₂ 93 til 89 %","Anmoder om akut pædiatrisk hjælp og gentager aftalen"],sources:[paediatric,abcde]
 },
 {
  id:"mixed",title:"Svært at vække efter en fest",objective:"F3.1 · S2.6",topic:"tox-systematic-assessment",caseId:"toxic-01",
  dispatch:"En ven har svært ved at vække en 24-årig efter en fest.",
  arrival:"Der ligger en tom medicinpakning og flasker ved siden af patienten. Præparat, indtaget mængde og tidspunkt er ukendte.",
  early:{
   A:{actions:["Find først ud af, hvilken medicin der mangler","Tilkald hjælp og skab straks fri luftvej efter lokal instruks"],immediate:1,feedback:"Snorken kan skyldes en delvist blokeret luftvej. Håndtér A nu og kontrollér straks effekten og vejrtrækningen."},
   B:{actions:["Vurdér og understøt ventilationen nu efter lokal instruks","Lad saturationen afgøre, om ventilationen kan vente"],immediate:0,feedback:"SpO₂ fortæller ikke, om luftskiftet er tilstrækkeligt. Fortsæt kun vurderingen, mens de akutte problemer håndteres og revurderes."}
  },
  survey:["Snorkende lyd","RF 8/min med små bevægelser, SpO₂ 96 %","Puls 92/min","Reagerer kort ved kraftig stimulation","Ingen oplagt ydre forklaring"],
  decision:["Fastslå først præparat og mængde ved at tælle tabletter","Prioritér luftvej og ventilation, og lad makkeren indsamle oplysninger"],priority:1,
  reason:"Snorken og utilstrækkelig vejrtrækning kræver umiddelbar vurdering og hjælp inden for kompetence og lokal instruks. Pakningen dokumenterer ikke, hvad der er taget.",
  recovery:"Din makker har ikke fundet et præparatnavn. Hvad betyder det, at du hører snorken og kun ser små bevægelser?",
  change:"Ved revurdering er patientens egen RF fortsat 8/min. SpO₂ er 97 %. Patienten reagerer mindre end før.",
  check:["Revurdér straks fri luftvej og effektiv ventilation samt andre årsager til bevidsthedspåvirkning","Nedprioritér luftvejen, fordi SpO₂ er steget ét procentpoint"],repeat:0,
  rationale:"Saturation er ikke et direkte mål for ventilation. Vurdér patienten igen, inklusive mulige samtidige sygdomme og skader.",
  handover:["Ambulancehold, 24-årig","Nedsat bevidsthed og sparsom vejrtrækning","Mulig blandingsforgiftning, tidspunkt og mængde ukendt","Snorken, RF 8, SpO₂ 97 %, aftagende reaktion","Anmoder om øjeblikkelig assistance til luftvej og ventilation"],sources:[poison,abcde]
 },
 {
  id:"fall",title:"Et fald og en ny forvirring",objective:"S5.3 · TR3.2",topic:"ger-delirium",caseId:"geriatric-01",
  dispatch:"En 84-årig er faldet på badeværelset. Pårørende beskriver personen som mere stille end normalt.",
  arrival:"Patienten har hjertesvigt og diabetes og får antikoagulerende behandling. Hovedtraume kan ikke afklares. Ingen synlig stor blødning.",
  early:{B:{
   actions:["Undersøg hoftebevægelighed før respiration","Revurdér straks luftvej og vejrtrækning, og inddrag relevant hjælp"],
   immediate:1,feedback:"Patienten kan tale, men respirationsfrekvens og saturation gør en nærmere vurdering nødvendig nu. Håndtér akutte fund efter lokal instruks."
  }},
  survey:["Taler i hele sætninger","RF 26/min, SpO₂ 92 %","Puls 106/min, BT 104/68 mmHg","Ny desorientering, glukose 6,4 mmol/L","Temperatur 38,5 °C og øm hofte"],
  decision:["Fastlæg vanligt funktionsniveau, og vurdér både akut sygdom og skade","Afgræns vurderingen til hoften, da faldet er sikkert"],priority:0,
  reason:"Faldet kan være både følge af akut sygdom og anledning til skade. Medicin og tidsforløb har betydning. Fundene fastslår ikke én diagnose.",
  recovery:"Den pårørende siger, at adfærden ændrede sig allerede i morges. Hvilken oplysning passer dårligt med hoften som eneste problem?",
  change:"Patienten lukker nu øjnene under samtalen. RF 30/min, BT 90/56 mmHg. Hoftesmerten er uændret.",
  check:["Færdiggør medicinlisten før fornyet undersøgelse","Gentag ABCDE og gør modtageren opmærksom på både fald og akut forværring"],repeat:1,
  rationale:"Ændring i kontakt og kredsløb har høj prioritet. En normal glukoseværdi forklarer ikke den nye forvirring.",
  handover:["Ambulancehold, 84-årig","Tiltagende sløvhed efter fald","Ny forvirring med uafklaret debut i forhold til faldet. Hjertesvigt, diabetes og antikoagulation","Feber, stigende RF og faldende BT, muligt hovedtraume","Anmoder om akut vurdering af både sygdom og skade"],sources:[elderly,trauma,abcde]
 },
 {
  id:"conversation",title:"Vil helst være alene",objective:"S4.1 · K2.1",topic:"psy-contact",caseId:"psyche-01",
  dispatch:"En pårørende har ringet om en voksen i krise, som ikke vil med på hospitalet.",
  arrival:"Der er roligt og sikkert. Personen ønsker at tale uden familien. En makker er inden for rækkevidde.",
  survey:["Taler frit","Rolig vejrtrækning","Varm hud og regelmæssig puls","Vågen og orienteret, virker fortvivlet","Ingen synlige skader, mulig indtagelse endnu uafklaret"],
  decision:["Lad den pårørende beslutte, om patienten skal undersøges","Skab ro, forklar formålet og spørg patienten direkte om tanker om selvskade og mulig indtagelse"],priority:1,
  reason:"Tal med patienten og afklar konkret risiko og somatiske forhold. En habil voksen tager selv stilling på et informeret grundlag. Orientering alene afgør ikke habilitet.",
  recovery:"Patienten siger, at det er svært at tale foran familien. Hvordan kan du gøre det muligt at svare frit og samtidigt bevare sikkerheden?",
  change:"Personen fortæller om aktuelle selvmordstanker og usikkerhed om, hvorvidt der er taget medicin. Patienten accepterer samtale med en læge.",
  check:["Bliv hos personen, revurdér sikkerhed og ABCDE, og inddrag akut lægefaglig hjælp","Afslut kontakten på grundlag af det oprindelige nej til transport"],repeat:0,
  rationale:"De nye oplysninger ændrer risikovurderingen. Afklar, hvad patienten har givet samtykke til. Casen giver ingen selvstændig hjemmel til tvang.",
  handover:["Ambulancehold, voksen patient i krise","Aktuelle selvmordstanker, mulig indtagelse","Ønskede først ikke transport, accepterer nu lægesamtale","Vågen, somatisk risiko fortsat uafklaret","Anmoder om akut lægelig vurdering og aftale om sikkerhed"],sources:[consent,crisis,poison]
 }
];
export function firstAction(item:Encounter,observed:number){
 if(observed<1||observed>4)return;
 return item.early?.[(["A","B","C","D"] as const)[observed-1]];
}
export const labels=["Identifikation","Situation","Baggrund","Analyse","Råd"];
export function nextPhase(item:Encounter,phase:"decision"|"check",option:number){
 if(option!==0&&option!==1)throw Error("Invalid encounter choice");
 return phase==="decision"?(option===item.priority?"reassess":"recover"):(option===item.repeat?"handover":"compare");
}
