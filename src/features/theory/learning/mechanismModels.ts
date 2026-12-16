/**
 * Original teaching schematics. Positions and particle counts are qualitative,
 * never chemical structures, measured concentrations, doses or patient responses.
 * Only the accumulation graph uses a stated dimensionless mathematical model.
 */
export const mechanismCanvas = { width: 360, height: 156 };
export const palette = {
  panel: "#14333D", cell: "#214B58", membrane: "#769DA6", protein: "#44A8B1",
  ligand: "#F5C77C", drug: "#B7A1E7", signal: "#9CE5D3", quiet: "#627C85",
  text: "#E8F4F4", muted: "#B4CDD4", warn: "#F5C77C", wall: "#D18B83",
  lumen: "#112931", fibrin: "#E9C07C", blood: "#B76F78",
} as const;
const C = palette;
export type Shape = {
  id: string; kind: "rect" | "dot" | "line" | "text"; x: number; y: number;
  w: number; h: number; fill?: string; stroke?: string; radius?: number;
  text?: string; font?: number; rotation?: number; opacity?: number;
  motion?: boolean;
};
export type MechanismFrame = { label: string; takeaway: string; description: string; shapes: readonly Shape[] };
export type Mechanism = { title: string; task: string; note: string; frames: readonly MechanismFrame[] };
const box = (id: string, x: number, y: number, w: number, h: number, fill: string, radius = 8, stroke?: string): Shape =>
  ({ id, kind: "rect", x, y, w, h, fill, radius, stroke });
const dot = (id: string, x: number, y: number, size: number, fill: string, motion = false, stroke?: string): Shape =>
  ({ id, kind: "dot", x: x-size/2, y: y-size/2, w: size, h: size, fill, motion, stroke });
const text = (id: string, value: string, x: number, y: number, w: number, color: string = C.text, font = 15): Shape =>
  ({ id, kind: "text", x, y, w, h: 24, text: value, fill: color, font });
const line = (id: string, x1: number, y1: number, x2: number, y2: number, color: string, width = 2): Shape => {
  const dx = x2-x1, dy = y2-y1, w = Math.hypot(dx, dy);
  return { id, kind: "line", x: (x1+x2-w)/2, y: (y1+y2-width)/2, w, h: width, fill: color, rotation: Math.atan2(dy, dx)*180/Math.PI };
};
const arrow = (id: string, x1: number, y1: number, x2: number, y2: number, color: string): Shape[] => {
  const a = Math.atan2(y2-y1, x2-x1);
  return [line(id+"-shaft",x1,y1,x2,y2,color),line(id+"-head-a",x2,y2,x2-9*Math.cos(a-.52),y2-9*Math.sin(a-.52),color),
    line(id+"-head-b",x2,y2,x2-9*Math.cos(a+.52),y2-9*Math.sin(a+.52),color)];
};
const cross = (id: string, x: number, y: number, color: string = C.warn): Shape[] => [
  line(id+"-a",x-8,y-8,x+8,y+8,color,3),line(id+"-b",x-8,y+8,x+8,y-8,color,3),
];
const frame = (label: string, takeaway: string, description: string, shapes: Shape[]): MechanismFrame => ({label,takeaway,description,shapes});

/** Two protein lobes form a symbolic receptor; shown at a membrane, not drawn as molecular structure. */
function receptor(target: string, ligand: string, mode: "active" | "blocked" | "lower-response", drug?: string, effect = "Signal i cellen"): Shape[] {
  const active = mode !== "blocked";
  return [
    box("cell",8,80,344,68,C.cell,12),
    ...Array.from({length: 16},(_,i)=>dot("lipid-a-"+i,15+i*22,72,8,C.membrane)),
    ...Array.from({length: 16},(_,i)=>dot("lipid-b-"+i,15+i*22,83,8,C.membrane)),
    box("membrane",8,74,344,7,C.membrane,2),
    box("receptor-left",151,49,21,48,C.protein,11),
    box("receptor-right",188,49,21,48,C.protein,11),
    box("receptor-bottom",166,83,28,15,C.protein,6),
    text("target",target,222,52,132,C.text,14),
    { ...dot("ligand",mode==="blocked"?72:180,mode==="blocked"?40:56,18,C.ligand,true,"#FFF0C8"), },
    dot("ligand-legend",19,18,11,C.ligand), text("ligand-label",ligand,29,6,138,C.ligand,14),
    { ...box("drug",mode==="blocked"?170:44,mode==="blocked"?45:39,20,20,C.drug,5,"#E4D9FF"), opacity: drug && mode==="blocked"?1:0, motion: true },
    ...(drug ? [box("drug-legend",228,12,12,12,C.drug,3), text("drug-label",drug,244,6,110,mode==="blocked"?C.drug:C.muted,14)] : []),
    ...(active ? arrow("signal",180,102,180,119,C.signal) : cross("no-signal",180,111)),
    ...Array.from({length:3},(_,i)=>dot("signal-"+i,145+i*35,128,10,active && (mode==="active" || i===0)?C.signal:C.quiet)),
    text("effect",active ? effect : "Signal dæmpes",15,131,330,active?C.signal:C.warn,14),
  ];
}

/** Symbolic membrane transport: particles, a gate, and direction of transport. */
function transport(left: string, right: string, gate: string, molecule: string, blocked: boolean, drug: string, coIon?: string): Shape[] {
  const shapes: Shape[] = [
    box("left",5,26,151,121,C.panel,10),box("right",204,26,151,121,C.cell,10),
    text("left-label",left,5,3,155,C.text,14),text("right-label",right,200,3,155,C.text,14),
    box("membrane",164,29,32,115,C.membrane,8),
    ...Array.from({length:6},(_,i)=>dot("phospho-l-"+i,166,35+i*20,8,C.muted)),
    ...Array.from({length:6},(_,i)=>dot("phospho-r-"+i,194,35+i*20,8,C.muted)),
    box("gate",160,62,40,48,C.protein,9),
    box("pore",158,77,44,17,C.lumen,8),
    text("gate-label",gate,109,121,142,C.text,14),
    text("molecule-label",molecule,7,28,143,C.ligand,14),
    ...arrow("travel",95,85,265,85,blocked?C.quiet:C.signal),
    { ...box("inhibitor",blocked?169:117,blocked?72:39,22,22,C.drug,5,"#E4D9FF"), motion:true, opacity:blocked?1:0 },
    ...(blocked ? cross("blocked",180,86) : []),
    text("drug-label",blocked?drug:"Transport",207,28,145,blocked?C.drug:C.signal,14),
  ];
  for (let i=0;i<5;i++) {
    shapes.push(dot("particle-"+i,(blocked?i<4:i===0)?37+i*22:224+(i-1)*23,65+(i%2)*38,13,C.ligand,true,"#FFF0C8"));
    if (coIon && i<3) shapes.push(dot("ion-"+i,(blocked?i<2:i===0)?39+i*34:226+i*34,116,8,C.signal,true));
  }
  if (coIon) shapes.push(text("ion-label",coIon,5,124,145,C.signal,13));
  return shapes;
}

function pathway(nodes: readonly [string,string,string], active: number, blockedAt: number | null = null, drug?: string): Shape[] {
  const positions = [63,180,297];
  const shapes: Shape[] = [
    ...positions.flatMap((x,i)=>[box("node-"+i,x-47,45,94,58,i===active?"#2D6470":C.cell,11,i===active?C.signal:C.quiet),
      {...text("node-label-"+i,nodes[i].replace("Angiotensin ","Angiotensin\n"),x-46,51,92,C.text,13),h:46}]),
    ...arrow("edge-0",112,74,132,74,blockedAt===0?C.quiet:C.signal),
    ...arrow("edge-1",229,74,249,74,blockedAt===1?C.quiet:C.signal),
    dot("moving-signal",positions[active],38,13,C.ligand,true,"#FFF0C8"),
  ];
  if (blockedAt !== null) {
    const x=blockedAt===0?122:239;
    shapes.push(text("block","↓",x-15,84,30,C.warn,18),box("inhibitor",x-10,15,20,20,C.drug,4),text("inhibitor-label",drug??"Hæmning",37,121,286,C.drug,15));
  } else shapes.push(text("flow","Følg pilene",65,122,230,C.muted,14));
  return shapes;
}

/** Cross-sections. Outer band = muscle; inner band = mucosa; dark centre = lumen. */
function airway(muscle: "tight"|"relaxed", swelling: "high"|"low", medication: string): Shape[] {
  const lumen = (muscle==="tight"?56:86) - (swelling==="high"?17:0);
  const mucosa = lumen+(swelling==="high"?32:20);
  return [
    dot("muscle",120,81,muscle==="tight"?124:140,C.wall,true,"#F3B1A6"),
    dot("mucosa",120,81,mucosa,"#E4B88D",true),
    dot("lumen",120,81,lumen,C.lumen,true,"#F6E2C7"),
    ...Array.from({length:5},(_,i)=>dot("mucus-"+i,120+(i-2)*Math.min(11,lumen/7),81+(i%2?7:-7),swelling==="high"?8:4,C.ligand,true)),
    text("muscle-label","Glat muskel",196,20,159,C.wall,15),
    ...arrow("muscle-indicator",197,42,174,43,C.wall),
    text("mucosa-label","Slimhinde",196,54,159,C.ligand,15),
    ...arrow("mucosa-indicator",196,76,120+mucosa/2,76,C.ligand),
    text("lumen-label","Åbning",196,91,159,C.text,15),
    ...arrow("lumen-indicator",197,113,120+lumen/2,91,C.muted),
    text("state",medication,187,129,169,C.signal,14),
  ];
}

function clot(state: "platelets"|"mesh"|"broken"|"protected", drug?: string): Shape[] {
  const shapes: Shape[] = [
    box("vessel",8,26,344,112,C.panel,10,C.wall),
    line("wall-top",14,40,346,40,C.wall,5),line("wall-bottom-a",14,123,136,123,C.wall,5),
    line("wall-bottom-b",224,123,346,123,C.wall,5),
    text("vessel-label","Karskade",108,132,144,C.muted,14),
  ];
  for (let i=0;i<6;i++) shapes.push(dot("rbc-"+i,35+i*56,61+(i%2)*17,18,C.blood,false,"#E5A0A3"));
  for (let i=0;i<7;i++) shapes.push(box("platelet-"+i,143+(i%4)*19,93+Math.floor(i/4)*15,17,10,C.drug,5,"#E6DCFA"));
  const broken=state==="broken";
  if (state!=="platelets") {
    for(let i=0;i<5;i++){
      const x=134+i*23;
      shapes.push(line("fibrin-a-"+i,x,83,broken?x+12:x+39,broken?94:126,C.fibrin,3));
      shapes.push(line("fibrin-b-"+i,x+27,83,broken?x+11:x-12,broken?94:124,C.fibrin,3));
      shapes.push(dot("fragment-"+i,broken?245+i*18:x+5,broken?95:108,6,C.fibrin,true));
    }
  }
  if (drug) shapes.push(text("drug-label",drug,5,2,350,C.drug,15));
  else shapes.push(text("platelet-label","Blodplader · fibrin",5,2,350,C.text,15));
  return shapes;
}

function concentration(count: number, label: string): Shape[] {
  const shapes = [
    box("vial",111,26,138,117,C.panel,12,C.muted),box("water",119,57,122,79,C.cell,6),
    line("same-volume",119,57,241,57,C.signal,2),text("volume","Samme volumen",2,64,108,C.muted,14),
    text("label",label,2,5,356,C.text,15),
  ];
  for(let i=0;i<8;i++) shapes.push({...dot("solute-"+i,139+(i%4)*28,77+Math.floor(i/4)*34,13,C.ligand,true),opacity:i<count?1:0});
  return shapes;
}

/** Dimensionless teaching graph: equal hypothetical additions every half-life. */
export function accumulationPeaks(n: number) {
  const points: number[]=[]; let current=0;
  for(let i=0;i<n;i++){current=current/2+1;points.push(current);}
  return points;
}
function accumulation(n: number): Shape[] {
  const shapes: Shape[] = [
    line("y",42,16,42,125,C.muted),line("x",42,125,345,125,C.muted),
    text("y-label","Relativ mængde",5,1,160,C.muted,13),text("x-label","Tid →",268,130,82,C.muted,14),
  ];
  const peaks=accumulationPeaks(4),dx=73;
  for(let i=0;i<4;i++){
    const x=55+i*dx;
    const prev=i===0?0:peaks[i-1]/2;
    const start=125-prev*48;
    const peak=125-peaks[i]*48;
    const color=i<n?C.signal:C.quiet;
    if(i<n){
      shapes.push(line("addition-"+i,x,start,x,peak,color,2.5),dot("peak-"+i,x,peak,7,C.ligand));
      if(i<n-1) for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12;
        shapes.push(line("curve-"+i+"-"+j,x+a*dx,125-peaks[i]*Math.pow(.5,a)*48,x+b*dx,125-peaks[i]*Math.pow(.5,b)*48,color,2.5));
      }
    }
  }
  shapes.push(dot("current",55+(n-1)*dx,125-peaks[n-1]*48,13,C.ligand,true,"#FFF0C8"));
  return shapes;
}

function elimination(clearance: "normal"|"low", distributed: boolean): Shape[] {
  const shapes=[
    box("plasma",12,40,154,100,C.cell,10,C.membrane),box("tissue",194,40,154,100,C.panel,10,C.membrane),
    text("plasma-label","Plasma",12,8,154,C.text,15),text("tissue-label","Væv",194,8,154,C.text,15),
    ...arrow("distribution",150,78,210,78,C.signal),...arrow("return",210,102,150,102,C.muted),
    ...arrow("out",83,139,83,153,clearance==="normal"?C.signal:C.quiet),
    text("clearance",clearance==="normal"?"Clearance":"Lavere clearance",8,116,150,C.muted,13),
  ];
  for(let i=0;i<8;i++){
    const out=clearance==="normal"&&i===0;
    const inTissue=distributed?i>=2:i>=5;
    const x=out?83:inTissue?218+(i%4)*34:35+(i%4)*32;
    const y=out?147:69+Math.floor(i/4)*31;
    shapes.push(dot("substance-"+i,x,y,12,C.ligand,true));
  }
  return shapes;
}

export const mechanisms = {
  "first-pass": {
    title:"Følg lægemidlet",task:"Følg en tablet fra tarm til blod.",
    note:"Skematisk rute; partiklerne angiver ikke mængde eller tid.",
    frames:[
      frame("Tarm","Stoffet optages gennem tarmvæggen.","Optagelse fra tarm før portåre og lever.",pathway(["Tarmvæg","Lever","Kredsløb"],0)),
      frame("Lever","Noget af stoffet kan omdannes før kredsløbet.","Stoffet når leveren via portåren; førstepassage kan mindske uændret mængde.",pathway(["Tarmvæg","Lever","Kredsløb"],1)),
      frame("Blod","Den uændrede andel når det systemiske kredsløb.","Stoffet er nået til det systemiske kredsløb.",pathway(["Tarmvæg","Lever","Kredsløb"],2)),
    ],
  },
  "agonism": {
    title:"Binding og aktivering",task:"Sammenlign en agonist med en antagonist.",
    note:"Forenklet receptor og ligander, ikke atomstruktur eller relativ styrke.",
    frames:[
      frame("Agonist","Agonisten binder og aktiverer receptoren.","Agonist i receptorens bindingssted; signal går videre ind i cellen.",receptor("Receptor","Agonist","active")),
      frame("Antagonist","Antagonisten optager bindingsstedet uden samme aktivering.","Antagonist i bindingsstedet; agonisten er udenfor, signal dæmpes.",receptor("Receptor","Agonist","blocked","Antagonist")),
    ],
  },
  "accumulation": {
    title:"Tilførsel oven i restmængden",task:"Se hvad der sker, når en ny mængde tilføres.",
    note:"En hypotetisk enhed tilføres efter hver halveringstid. Ingen bestemt medicin eller dosering.",
    frames:[
      frame("1. tilførsel","Første tilførsel giver en top.","En relativ enhed, ingen tidligere rest.",accumulation(1)),
      frame("2. tilførsel","Halvdelen er tilbage, før den næste enhed tilføres.","To toppe; halvering imellem giver en højere anden top.",accumulation(2)),
      frame("4. tilførsel","Toppe og dale nærmer sig en balance ved stabil tilførsel og elimination.","Fire toppe med fald mellem; toppene nærmer sig to relative enheder.",accumulation(4)),
    ],
  },
  "concentration": {
    title:"Mængde i samme rum",task:"Sammenlign koncentrationen, når volumen er ens.",
    note:"Prikker er symbolske enheder, ikke en injektionsanvisning.",
    frames:[
      frame("Mindre stof","Færre stofenheder i samme volumen giver lavere koncentration.","Fire repræsenterede stofenheder i et fast volumen.",concentration(4,"Lavere koncentration")),
      frame("Mere stof","Flere stofenheder i samme volumen giver højere koncentration.","Otte repræsenterede stofenheder i samme volumen.",concentration(8,"Højere koncentration")),
    ],
  },
  "clotting": {
    title:"Fra blodplader til fibrinnet",task:"Se forskellen på proppen og dens stabilisering.",
    note:"Forenklet tværsnit af en karskade; proppens størrelse er ikke en beregnet effekt.",
    frames:[
      frame("Blodplader","Blodplader samles ved skaden.","Blodplader ved skadestedet uden stabiliserende fibrinnet i dette udsnit.",clot("platelets")),
      frame("Fibrin","Fibrin danner et net omkring proppen.","Fibrinnettet forstærker blodpladeproppen.",clot("mesh")),
      frame("Fibrinolyse","Plasmin nedbryder fibrin; det er et andet mål end trombocythæmning.","Fibrinnet brydes i fragmenter. Blodpladerne er stadig vist.",clot("broken")),
    ],
  },
  "clearance": {
    title:"Plasma og væv",task:"Hold ét led fast, og ændr et andet.",
    note:"Illustrativt stof i to rum. Formelrelationen i teksten gælder en afgrænset lineær model; figuren beregner ikke Vd eller clearance.",
    frames:[
      frame("Reference","Stof fordeles mellem plasma og væv, samtidig med elimination.","Partikler i plasma og væv samt en udadgående eliminationspil.",elimination("normal",false)),
      frame("Lavere CL","Lavere clearance giver længere halveringstid, når Vd er uændret.","Mindre fremhævet eliminationspil, stof forbliver længere i kroppen.",elimination("low",false)),
      frame("Større Vd","Mere stof uden for plasma kan give et større beregnet fordelingsvolumen.","Mere stof i vævsrummet ved samme skematiske mængde.",elimination("normal",true)),
    ],
  },
  "atropine": {
    title:"Den vagale bremse",task:"Se hvad der sker med acetylkolins hæmmende signal.",
    note:"Symbolsk muskarinreceptor; ikke en beregning af puls.",
    frames:[
      frame("Vagalt signal","Acetylkolin aktiverer den muskarine receptor og bremser knuderne.","Acetylkolin binder, det hæmmende signal sendes videre.",receptor("Muskarin","Acetylkolin","active","Atropin","Vagal bremse")),
      frame("Atropin","Når det hæmmende signal begrænses, kan frekvensen stige.","Atropin hæmmer receptoraktivering; vagal bremse mindskes.",receptor("Muskarin","Acetylkolin","blocked","Atropin")),
    ],
  },
  "metoprolol": {
    title:"β₁-receptoren i hjertet",task:"Sammenlign adrenerg stimulation med betablokade.",
    note:"Forenklet bindingsbillede. β₁-selektiviteten er ikke absolut; figuren forudsiger ikke puls eller blodtryk.",
    frames:[
      frame("Stimulation","Adrenerg stimulation kan øge hjertets frekvens og kontraktionskraft.","Katekolamin aktiverer beta-1-receptor.",receptor("β₁-receptor","Katekolamin","active","Metoprolol","Adrenerg stimulation")),
      frame("Blokade","Metoprolol dæmper denne stimulation, blandt andet den forventede pulsøgning.","Metoprolol er bundet; adrenerg receptoraktivering dæmpes.",receptor("β₁-receptor","Katekolamin","blocked","Metoprolol")),
    ],
  },
  "tranexamic": {
    title:"Beskyt fibrinnettet",task:"Sammenlign fibrinolyse med hæmmet fibrinolyse.",
    note:"Skematisk udsnit, ingen forudsigelse af blødningskontrol.",
    frames:[
      frame("Fibrinolyse","Plasmin spalter fibrinnettet.","Netfragmenter bevæger sig væk fra proppen.",clot("broken","Plasmin")),
      frame("Tranexamsyre","Tranexamsyre begrænser binding til fibrin og dermed nedbrydningen.","Nettet er mere bevaret i den illustrative sammenligning.",clot("protected","Tranexamsyre")),
    ],
  },
  "cns-targets": {
    title:"Forskellige mål i nervesystemet",task:"Skift mellem to måder at påvirke signalering på.",
    note:"Symbolske receptorproteiner. GABA-A er en ligandstyret ionkanal; midazolam binder et andet sted end GABA og forstærker GABAs virkning. Ingen patientrespons beregnes.",
    frames:[
      frame("Fentanyl","Opioidagonisme ved opioidreceptorer kan give analgesi og respirationshæmning.","Fentanyl som agonist ved opioidreceptor.",receptor("μ-receptor","Fentanyl","active",undefined,"Opioidsignal")),
      frame("Midazolam","Midazolam forstærker GABA-medieret hæmning.","GABA-A-kanal med symbolsk GABA og midazolam ved hvert sit bindingssted.",[
        box("cell",8,80,344,68,C.cell,12),box("membrane",8,74,344,9,C.membrane,2),
        box("channel-a",147,46,22,62,C.protein,7),box("channel-b",192,46,22,62,C.protein,7),
        dot("ligand",157,43,17,C.ligand,true),text("gaba","GABA",12,13,135,C.ligand,15),
        box("drug",197,43,18,18,C.drug,4),text("drug-label","Midazolam",220,13,132,C.drug,14),
        text("target","GABA-A",222,65,132,C.text,14),
        ...arrow("chloride",180,31,180,121,C.signal),dot("ion",180,116,10,C.signal,true),text("ion-type","Cl⁻",98,101,49,C.signal,16),
        text("effect","Hæmmende signal",7,131,346,C.signal,14),
      ]),
    ],
  },
  "airway": {
    title:"Hvad åbner luftvejen?",task:"Sammenlign bronkospasme, bronkodilatation og mindre inflammation.",
    note:"Skematisk bronkietværsnit. Virkningsstørrelse og tidsforløb er ikke til skala.",
    frames:[
      frame("Snæver","Muskel, hævelse og slim kan alle mindske åbningen.","Sammentrukket glat muskulatur, hævet slimhinde og lille lumen.",airway("tight","high","Forsnævret")),
      frame("Bronkodilatation","Salbutamol afslapper bronkiemusklen via β₂; hævelse og slim kan bestå.","Muskel afslappes, åbningen bliver større, slimhinden er stadig hævet.",airway("relaxed","high","β₂-agonist")),
      frame("Inflammation","Dæmpning af inflammation har et andet mål og tidsforløb end direkte bronkodilatation.","Sammenligning med mindre slimhindehævelse; illustrationen er ikke akut respons.",airway("relaxed","low","Mindre hævelse")),
    ],
  },
  "loop": {
    title:"Salttransport i Henles slynge",task:"Se transporten gennem NKCC2 før og under hæmning.",
    note:"Viser retning af transport fra tubulusvæske ind i tubuluscellen; videre transport til blodet er udeladt. Partikler er ikke stoikiometri eller målte tab.",
    frames:[
      frame("Genoptagelse","NKCC2 transporterer Na⁺, K⁺ og Cl⁻ fra tubulusvæsken ind i cellen.","Ioner passerer gennem transportøren i den apikale membran.",transport("Tubulusvæske","Tubuluscelle","NKCC2","Na⁺, K⁺, Cl⁻",false,"Furosemid")),
      frame("Furosemid","Hæmmet genoptagelse øger udskillelsen af salt og vand.","Furosemid hæmmer NKCC2, flere ioner forbliver i tubulusvæsken.",transport("Tubulusvæske","Tubuluscelle","NKCC2","Na⁺, K⁺, Cl⁻",true,"Furosemid")),
    ],
  },
  "raas": {
    title:"Enzym eller receptor?",task:"Se hvor ACE-hæmmer og AT₁-blokker virker.",
    note:"Forenklet RAAS-kæde; øvrige signalveje og effekter er ikke vist.",
    frames:[
      frame("RAAS","ACE bidrager til dannelsen af angiotensin II, som virker ved AT₁-receptoren.","Signalet fortsætter fra angiotensin I gennem ACE til angiotensin II og AT1.",pathway(["Angiotensin I","Angiotensin II","AT₁-receptor"],2)),
      frame("ACE-hæmmer","Dannelsen af angiotensin II mindskes.","Hæmning mellem angiotensin I og II.",pathway(["Angiotensin I","Angiotensin II","AT₁-receptor"],0,0,"ACE-hæmmer")),
      frame("AT₁-blokker","Candesartan begrænser virkningen ved receptoren.","Signal når frem til angiotensin II, men receptorvirkningen begrænses.",pathway(["Angiotensin I","Angiotensin II","AT₁-receptor"],1,1,"Candesartan")),
    ],
  },
  "factor-xa": {
    title:"Faktor Xa og fibrin",task:"Se hvad der sker, når faktor Xa hæmmes.",
    note:"Forenklet udsnit af koagulationen, ikke en målbar størrelsesændring eller opløsning af en trombe.",
    frames:[
      frame("Koagulation","Faktor Xa bidrager til trombindannelse; trombin omdanner fibrinogen til fibrin.","Kæde fra faktor Xa via trombin til fibrindannelse.",pathway(["Faktor Xa","Trombin","Fibrin"],2)),
      frame("Apixaban","Apixaban hæmmer faktor Xa, så der dannes mindre trombin og fibrin.","Faktor Xa hæmmes; de efterfølgende led mindskes.",pathway(["Faktor Xa","Trombin","Fibrin"],0,0,"Apixaban")),
    ],
  },
  "sglt2": {
    title:"Glukosereabsorption i nyren",task:"Følg glukose gennem SGLT2.",
    note:"Apikal transport ind i den proksimale tubuluscelle; videre transport til blodet er udeladt. Symboler viser retning, ikke antal molekyler.",
    frames:[
      frame("Genoptagelse","SGLT2 medvirker til at genoptage glukose sammen med natrium.","Glukose og natrium bevæger sig fra tubulusvæske ind i tubuluscellen.",transport("Tubulusvæske","Tubuluscelle","SGLT2","Glukose",false,"SGLT2-hæmmer","Na⁺")),
      frame("SGLT2-hæmmer","Dapagliflozin og empagliflozin mindsker genoptagelsen; mere glukose udskilles i urinen.","Transporten begrænses, nogle glukosemolekyler forbliver i tubulusvæsken.",transport("Tubulusvæske","Tubuluscelle","SGLT2","Glukose",true,"SGLT2-hæmmer","Na⁺")),
    ],
  },
  "metformin": {
    title:"Leverens glukoseproduktion",task:"Sammenlign leverens glukosebidrag med og uden metformin.",
    note:"Viser kun ét af metformins flere virkningsled; ikke en simulering af patientens blodsukker.",
    frames:[
      frame("Udgangspunkt","Leveren kan danne og frigive glukose til blodet.","Glukoseproduktion i leveren efterfølges af frigivelse til blod.",pathway(["Lever","Glukose","Blod"],2)),
      frame("Metformin","Metformin reducerer blandt andet leverens glukoseproduktion uden direkte at stimulere insulinsekretion.","Metformin begrænser leverens produktion af glukose: ikke total blokade.",pathway(["Lever","Glukose","Blod"],0,0,"Metformin · mindre produktion")),
    ],
  },
  "glp1": {
    title:"GLP-1-receptoren på betacellen",task:"Sammenlign den glukoseafhængige respons.",
    note:"Symbolske ligander og receptorer, ikke molekylær struktur. Viser kun insulinsekretionen, ikke bl.a. glukagon eller ventrikeltømning.",
    frames:[
      frame("Høj glukose","Semaglutid fremmer insulinsekretionen, når glukosen er høj.","GLP-1-receptor aktiveres af semaglutid; insulinsekretionen fremmes ved høj glukose.",receptor("GLP-1R","Semaglutid","active",undefined,"Mere insulinsekretion")),
      frame("Lavere glukose","Den insulinsekretionsstimulerende effekt aftager ved lavere glukose.","Samme receptoragonist, men mindre glukoseafhængig insulinrespons.",receptor("GLP-1R","Semaglutid","lower-response",undefined,"Mindre insulinrespons")),
    ],
  },
  "sert": {
    title:"Serotonin i synapsen",task:"Sammenlign genoptagelse med SERT-hæmning.",
    note:"Symbolsk synapseudsnit. Koncentrationsændring og antidepressiv effekt kan ikke aflæses i modellen.",
    frames:[
      frame("Genoptagelse","SERT fører serotonin tilbage i den præsynaptiske nervecelle.","Serotonin passerer fra synapsespalten tilbage i nerveterminalen gennem SERT.",transport("Synapsespalte","Nerveterminal","SERT","Serotonin",false,"Sertralin")),
      frame("Sertralin","SERT hæmmes, så mere serotonin kan forblive i synapsespalten.","Sertralin hæmmer genoptagelse; serotoninpartikler forbliver i synapsespalten.",transport("Synapsespalte","Nerveterminal","SERT","Serotonin",true,"Sertralin")),
    ],
  },
} as const satisfies Record<string, Mechanism>;

export type MechanismId = keyof typeof mechanisms;
