import { painModels } from "./painMedicines";
import { neuroModels } from "./neuroMedicines";
import { airwayModels } from "./airwayMedicines";
import { vascularModels } from "./vascularMedicines";
import { fluidModels } from "./infusionFluids";
import { metabolicModels } from "./metabolicMedicines";
import type { IllustrationId } from "./types";

/** Externally published source images with independent focus overlays; no generated medical artwork.
 * The only geometric shapes below plot a mathematical accumulation curve. */
export const mechanismCanvas = { width: 360, height: 156 };
export const palette = { signal: "#9CE5D3", muted: "#B4CDD4", ligand: "#F5C77C" } as const;
const C = palette;
export type Shape = {
  id: string; kind: "rect" | "dot" | "line" | "text"; x: number; y: number;
  w: number; h: number; fill?: string; stroke?: string; radius?: number;
  text?: string; font?: number; rotation?: number; opacity?: number;
  motion?: boolean;
};
const dot = (id: string, x: number, y: number, size: number, fill: string, motion = false, stroke?: string): Shape =>
  ({ id, kind: "dot", x: x-size/2, y: y-size/2, w: size, h: size, fill, motion, stroke });
const text = (id: string, value: string, x: number, y: number, w: number, color: string = C.muted, font = 15): Shape =>
  ({ id, kind: "text", x, y, w, h: 24, text: value, fill: color, font });
const line = (id: string, x1: number, y1: number, x2: number, y2: number, color: string, width = 2): Shape => {
  const dx = x2-x1, dy = y2-y1, w = Math.hypot(dx, dy);
  return { id, kind: "line", x: (x1+x2-w)/2, y: (y1+y2-width)/2, w, h: width, fill: color, rotation: Math.atan2(dy, dx)*180/Math.PI };
};

/** Dimensionless teaching graph: equal hypothetical additions every half-life. */
export function accumulationPeaks(n: number) {
  const points: number[]=[]; let current=0;
  for(let i=0;i<n;i++){current=current/2+1;points.push(current);}
  return points;
}
export function accumulation(n: number): Shape[] {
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
    const color=C.signal;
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


export type FrameVisual =
  | { kind: "art"; id: IllustrationId; caption: string; sourceNote?: string; focus?: { x: number; y: number; radius: number; label?: string } }
  | { kind: "accumulation"; additions: 1 | 2 | 4 };
export type MechanismFrame = { label: string; takeaway: string; description: string; visual: FrameVisual };
export type Mechanism = { title: string; task: string; note: string; frames: readonly MechanismFrame[] };

/** Fit a readable detail on a phone. Keep the complete source in the enlarged view.
 * The outer keyline extends 5 pt beyond the ring, even on a target near an edge. */
export function mechanismView(
  asset: { width: number; height: number },
  width: number,
  height: number,
  focus: Extract<FrameVisual, { kind: "art" }>["focus"],
  overview: boolean,
) {
  const radius = focus ? Math.min(asset.width, asset.height) * focus.radius / 100 : 0;
  const fit = (space: number, length: number, position = 50) => {
    const distance = Math.min(position, 100 - position) / 100 * length;
    return focus ? Math.min(space / length, Math.max(0, space - 12) / (length + 2 * (radius - distance))) : space / length;
  };
  const full = Math.min(fit(width, asset.width, focus?.x), fit(height, asset.height, focus?.y));
  const scale = overview || !radius ? full : Math.min(full * 3, Math.max(full, 13 / radius));
  const r = radius * scale;
  const axis = (space: number, length: number, position = 50) => {
    const size = length * scale;
    const target = size * position / 100;
    const first = Math.min(0, target - r - 6);
    const last = Math.max(size, target + r + 6);
    const viewport = Math.min(space, last - first);
    const offset = -Math.max(first, Math.min(last - viewport, target - viewport / 2));
    return { viewport, size, offset, ringStart: target + offset - r };
  };
  return {
    x: axis(width, asset.width, focus?.x),
    y: axis(height, asset.height, focus?.y),
    diameter: 2 * r,
  };
}

// Coordinates use the uncropped source file. On PDB ribbon diagrams the ring
// identifies a visible region of the target protein, never a guessed drug
// binding site. PDB-101 explicitly colours lisinopril yellow in its ACE plate.
export const mechanisms = {
  ...painModels,
  ...neuroModels,
  ...airwayModels,
  ...vascularModels,
  ...metabolicModels,
  ...fluidModels,

  "adrenergic-sites": {
    title: "Beta i tre organer",
    task: "Vælg et organ og følg signalet.",
    note: "Markeringerne viser vævet, hvor signalet virker. Selve receptorerne er mikroskopiske.",
    frames: [
      {
        label: "Hjerte", takeaway: "β₁ kan få sinusknuden til at danne impulser oftere.",
        description: "Sinusknuden i højre atrium.",
        visual: { kind: "art", id: "heart-conduction", caption: "Sinusknuden sætter normalt tempoet.", focus: { x: 19, y: 46, radius: 6, label: "Sinusknuden" } },
      },
      {
        label: "Nyre", takeaway: "β₁ kan øge frigivelsen af renin fra celler ved glomerulus.",
        description: "Det røde kar, der fører blod ind i glomerulus.",
        visual: { kind: "art", id: "renal-nephron", caption: "Renin frigives fra celler i væggen af det tilførende kar.", focus: { x: 25, y: 23, radius: 7, label: "Tilførende kar ved glomerulus" } },
      },
      {
        label: "Bronkiole", takeaway: "β₂ kan få musklerne i luftvejens væg til at slappe af.",
        description: "En bronkiole før forgreningen ud til alveolerne.",
        visual: { kind: "art", id: "resp-alveoli", caption: "Luftvejen udvider sig, så luften lettere passerer.", focus: { x: 22, y: 31, radius: 10, label: "Bronkiole" } },
      },
    ],
  },
  "cardiac-sites": {
    title: "Fra sinusknude til AV-knude",
    task: "Skift mellem de to knuder.",
    note: "Figuren viser, hvor impulsen dannes og ledes. Hastigheden kan ikke aflæses på tegningen.",
    frames: [
      {
        label: "Sinusknude", takeaway: "Kronotropi handler om frekvens. Adrenalin kan øge den via β₁.",
        description: "Sinusknuden øverst i højre atrium.",
        visual: { kind: "art", id: "heart-conduction", caption: "Her starter en normal sinusimpuls.", focus: { x: 19, y: 46, radius: 6, label: "Sinusknuden" } },
      },
      {
        label: "AV-knude", takeaway: "Dromotropi handler om ledning. Adenosin kan bremse den her.",
        description: "AV-knuden ved overgangen fra atrier til ventrikler.",
        visual: { kind: "art", id: "heart-conduction", caption: "Her forsinkes impulsen normalt på vej mod ventriklerne.", focus: { x: 32, y: 56, radius: 5, label: "AV-knuden" } },
      },
    ],
  },
  "calcium-sites": {
    title: "Calciumkanaler i hjertet",
    task: "Vælg, hvor blokaden virker.",
    note: "De tre steder viser mulige hjertevirkninger af verapamil og diltiazem ved sædvanlige doser.",
    frames: [
      {
        label: "Frekvens", takeaway: "Sinusknuden kan danne færre impulser pr. minut.",
        description: "Sinusknuden i højre atrium.",
        visual: { kind: "art", id: "heart-conduction", caption: "Negativ kronotropi", focus: { x: 19, y: 46, radius: 6, label: "Sinusknuden" } },
      },
      {
        label: "Ledning", takeaway: "I AV-knuden kan en impuls blive forsinket eller blokeret.",
        description: "AV-knuden i hjertets ledningssystem.",
        visual: { kind: "art", id: "heart-conduction", caption: "Negativ dromotropi", focus: { x: 32, y: 56, radius: 5, label: "AV-knuden" } },
      },
      {
        label: "Kraft", takeaway: "Ventriklernes muskulatur kan trække sig mindre kraftigt sammen.",
        description: "Hjertet i snit med de to ventrikler nederst.",
        visual: { kind: "art", id: "heart-internal", caption: "Negativ inotropi, især ved verapamil", focus: { x: 84, y: 92, radius: 6, label: "Venstre ventrikels muskelvæg" } },
      },
    ],
  },
  "first-pass": {
    "title": "Følg lægemidlet",
    "task": "Følg lægemidlets vej efter optagelse fra tarmen.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Tarm",
        "takeaway": "Stoffet optages gennem tarmvæggen.",
        "description": "Blod fra tarmen samles i portåren.",
        "visual": {
          "kind": "art",
          "id": "pharm-portal",
          "focus": { "x": 44, "y": 62, "radius": 10, "label": "Vene fra tarmen" },
          "caption": "Blod fra tarmen samles i portåren."
        }
      },
      {
        "label": "Lever",
        "takeaway": "Noget af stoffet kan omdannes før kredsløbet.",
        "description": "Portåren leder blodet til leveren.",
        "visual": {
          "kind": "art",
          "id": "pharm-portal",
          "focus": { "x": 42, "y": 18, "radius": 10, "label": "Portåren" },
          "caption": "Portåren leder blodet til leveren."
        }
      },
      {
        "label": "Blod",
        "takeaway": "Den uændrede andel når det systemiske kredsløb.",
        "description": "Efter leveren løber blodet via levervener og nedre hulvene til hjertet.",
        "visual": {
          "kind": "art",
          "id": "heart-internal",
          "focus": { "x": 20, "y": 54, "radius": 10, "label": "Højre atrium" },
          "caption": "Efter leveren løber blodet via levervener og nedre hulvene til hjertet."
        }
      }
    ]
  },
  "agonism": {
    "title": "Binding og aktivering",
    "task": "Sammenlign en aktiverende ligand med en receptorblokker.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Agonist",
        "takeaway": "Agonisten binder og aktiverer receptoren.",
        "description": "Hjertets beta-1-receptor med det aktiverende signalstof noradrenalin.",
        "visual": {
          "kind": "art",
          "id": "pdb-beta1-agonist",
          "focus": { "x": 52, "y": 51, "radius": 19, "label": "β₁-receptorens spiraler" },
          "caption": "Hjertets beta-1-receptor med det aktiverende signalstof noradrenalin.",
          "sourceNote": "PDB 7BU6: β₁ med noradrenalin og stabiliserende nanobody."
        }
      },
      {
        "label": "Antagonist",
        "takeaway": "Antagonisten optager bindingsstedet uden samme aktivering.",
        "description": "Hjertets beta-1-receptor med et blokerende stof. Et andet forsøg end aktiveringen.",
        "visual": {
          "kind": "art",
          "id": "pdb-beta1-antagonist",
          "focus": { "x": 52, "y": 35, "radius": 22, "label": "β₁-receptorens spiraler" },
          "caption": "Hjertets beta-1-receptor med et blokerende stof. Et andet forsøg end aktiveringen.",
          "sourceNote": "PDB 7BVQ: β₁ med carazolol, en antagonist; ikke samme forsøg."
        }
      }
    ]
  },
  "accumulation": {
    "title": "Tilførsel oven i restmængden",
    "task": "Se hvad der sker, når en ny mængde tilføres.",
    "note": "En hypotetisk enhed tilføres efter hver halveringstid. Ingen bestemt medicin eller dosering.",
    "frames": [
      {
        "label": "1. tilførsel",
        "takeaway": "Første tilførsel giver en top.",
        "description": "En relativ enhed, ingen tidligere rest.",
        "visual": {
          "kind": "accumulation",
          "additions": 1
        }
      },
      {
        "label": "2. tilførsel",
        "takeaway": "Halvdelen er tilbage, før den næste enhed tilføres.",
        "description": "To toppe; halvering imellem giver en højere anden top.",
        "visual": {
          "kind": "accumulation",
          "additions": 2
        }
      },
      {
        "label": "4. tilførsel",
        "takeaway": "Toppe og dale nærmer sig en balance ved stabil tilførsel og elimination.",
        "description": "Fire toppe med fald mellem; toppene nærmer sig to relative enheder.",
        "visual": {
          "kind": "accumulation",
          "additions": 4
        }
      }
    ]
  },
  "concentration": {
    "title": "Mængde i samme rum",
    "task": "Sammenlign koncentrationen, når volumen er ens.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Mindre stof",
        "takeaway": "Færre stofenheder i samme volumen giver lavere koncentration.",
        "description": "Den lysere opløsning: lavere koncentration. Kemisk forsøg, ikke medicin.",
        "visual": {
          "kind": "art",
          "id": "pharm-concentration",
          "focus": { "x": 75, "y": 73, "radius": 18, "label": "Lys opløsning" },
          "caption": "Den lysere opløsning: lavere koncentration. Kemisk forsøg, ikke medicin."
        }
      },
      {
        "label": "Mere stof",
        "takeaway": "Flere stofenheder i samme volumen giver højere koncentration.",
        "description": "Den mørkere opløsning: højere koncentration ved samme volumen.",
        "visual": {
          "kind": "art",
          "id": "pharm-concentration",
          "focus": { "x": 24, "y": 73, "radius": 18, "label": "Mørk opløsning" },
          "caption": "Den mørkere opløsning: højere koncentration ved samme volumen."
        }
      }
    ]
  },
  "clotting": {
    "title": "Fra blodplader til fibrinnet",
    "task": "Se blodpladen, proppen og fibrinets molekylære struktur.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Blodplader",
        "takeaway": "Blodplader samles ved skaden.",
        "description": "En enkelt blodplade; ikke en dannet prop.",
        "visual": {
          "kind": "art",
          "id": "pharm-platelet",
          "focus": { "x": 86, "y": 62, "radius": 12, "label": "Blodpladens udløber" },
          "caption": "En enkelt blodplade; ikke en dannet prop."
        }
      },
      {
        "label": "Fibrin",
        "takeaway": "Fibrin danner et net omkring proppen.",
        "description": "Blodplader forbundet af fibrintråde.",
        "visual": {
          "kind": "art",
          "id": "pharm-platelet-aggregation",
          "focus": { "x": 64, "y": 40, "radius": 12, "label": "Fibrintråde" },
          "caption": "Blodplader forbundet af fibrintråde."
        }
      },
      {
        "label": "Fibrinolyse",
        "takeaway": "Plasmin nedbryder fibrin; det er et andet mål end trombocythæmning.",
        "description": "Molekylær illustration af fibrinfibre, som plasmin kan nedbryde.",
        "visual": {
          "kind": "art",
          "id": "pdb-fibrin",
          "focus": { "x": 50, "y": 50, "radius": 17, "label": "Forbindelse mellem molekyler" },
          "caption": "Molekylær illustration af fibrinfibre, som plasmin kan nedbryde."
        }
      }
    ]
  },
  "clearance": {
    "title": "Plasma og væv",
    "task": "Sammenlign fordeling og elimination.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Reference",
        "takeaway": "Stof fordeles mellem plasma og væv, samtidig med elimination.",
        "description": "Vaskulær anatomi: plasma fordeler stof gennem blodet.",
        "visual": {
          "kind": "art",
          "id": "pharm-portal",
          "focus": { "x": 39, "y": 49, "radius": 10, "label": "Vene fra tarmen" },
          "caption": "Vaskulær anatomi: plasma fordeler stof gennem blodet."
        }
      },
      {
        "label": "Lavere CL",
        "takeaway": "Lavere clearance giver længere halveringstid, når Vd er uændret.",
        "description": "Nefronet er et af kroppens eliminationssteder.",
        "visual": {
          "kind": "art",
          "id": "renal-nephron",
          "focus": { "x": 26, "y": 18, "radius": 9, "label": "Glomerulus" },
          "caption": "Nefronet er et af kroppens eliminationssteder."
        }
      },
      {
        "label": "Større Vd",
        "takeaway": "Mere stof uden for plasma kan give et større beregnet fordelingsvolumen.",
        "description": "En cellemembran adskiller celle og omgivelser; fordeling afhænger af stoffets egenskaber.",
        "visual": {
          "kind": "art",
          "id": "body-membrane",
          "focus": { "x": 50, "y": 60, "radius": 38, "label": "Dobbeltlag" },
          "caption": "En cellemembran adskiller celle og omgivelser; fordeling afhænger af stoffets egenskaber."
        }
      }
    ]
  },
  "atropine": {
    "title": "Den vagale bremse",
    "task": "Se hvad der sker med acetylkolins hæmmende signal.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Vagalt signal",
        "takeaway": "Acetylkolin aktiverer den muskarine receptor og bremser knuderne.",
        "description": "Sinusknuden og AV-knuden påvirkes af vagus via især M₂.",
        "visual": {
          "kind": "art",
          "id": "heart-conduction",
          "focus": { "x": 25.5, "y": 50.5, "radius": 14, "label": "Sinus- og AV-knuden" },
          "caption": "Sinusknuden og AV-knuden påvirkes af vagus via især M₂."
        }
      },
      {
        "label": "Atropin",
        "takeaway": "Når det hæmmende signal begrænses, kan frekvensen stige.",
        "description": "Atropin bundet til en muskarinreceptor (M₁). Hjertets vagale bremse virker især via M₂.",
        "visual": {
          "kind": "art",
          "id": "pdb-atropine",
          "focus": { "x": 47, "y": 33, "radius": 22, "label": "M₁-receptorens spiraler" },
          "caption": "Atropin bundet til en muskarinreceptor (M₁). Hjertets vagale bremse virker især via M₂.",
          "sourceNote": "PDB 9JEA: atropin bundet til M₁. Hjertets vagale bremse virker især via den beslægtede M₂."
        }
      }
    ]
  },
  "metoprolol": {
    "title": "β₁-receptoren i hjertet",
    "task": "Sammenlign to publicerede β₁-receptorstrukturer.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Stimulation",
        "takeaway": "Adrenerg stimulation kan øge hjertets frekvens og kontraktionskraft.",
        "description": "Hjertets beta-1-receptor med noradrenalin.",
        "visual": {
          "kind": "art",
          "id": "pdb-beta1-agonist",
          "focus": { "x": 52, "y": 51, "radius": 19, "label": "β₁-receptorens spiraler" },
          "caption": "Hjertets beta-1-receptor med noradrenalin.",
          "sourceNote": "PDB 7BU6: β₁-receptor med noradrenalin; omfatter stabiliserende nanobody."
        }
      },
      {
        "label": "Blokade",
        "takeaway": "Metoprolol dæmper denne stimulation, blandt andet den forventede pulsøgning.",
        "description": "Beta-1-receptor med en anden betablokker, ikke metoprolol.",
        "visual": {
          "kind": "art",
          "id": "pdb-beta1-antagonist",
          "focus": { "x": 52, "y": 35, "radius": 22, "label": "β₁-receptorens spiraler" },
          "caption": "Beta-1-receptor med en anden betablokker, ikke metoprolol.",
          "sourceNote": "PDB 7BVQ: β₁ med carazolol, ikke metoprolol. Samme receptortype, andet stof."
        }
      }
    ]
  },
  "tranexamic": {
    "title": "Beskyt fibrinnettet",
    "task": "Undersøg fibrin på molekylært og mikroskopisk niveau.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Fibrinolyse",
        "takeaway": "Plasmin spalter fibrinnettet.",
        "description": "Fibrinfibre: det materiale plasmin nedbryder.",
        "visual": {
          "kind": "art",
          "id": "pdb-fibrin",
          "focus": { "x": 50, "y": 50, "radius": 17, "label": "Forbindelse mellem molekyler" },
          "caption": "Fibrinfibre: det materiale plasmin nedbryder."
        }
      },
      {
        "label": "Tranexamsyre",
        "takeaway": "Tranexamsyre begrænser binding til fibrin og dermed nedbrydningen.",
        "description": "Elektronmikroskopi af røde blodlegemer i fibrinnet på et kateter; ikke efter tranexamsyre.",
        "visual": {
          "kind": "art",
          "id": "pharm-clot-sem",
          "focus": { "x": 51, "y": 64, "radius": 8, "label": "Fibrintråde" },
          "caption": "Elektronmikroskopi af røde blodlegemer i fibrinnet på et kateter; ikke efter tranexamsyre.",
          "sourceNote": "SEM af erytrocytter i fibrinnet på et kateter; ikke efter tranexamsyre."
        }
      }
    ]
  },
  "cns-targets": {
    "title": "Forskellige mål i nervesystemet",
    "task": "Skift mellem to måder at påvirke signalering på.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Fentanyl",
        "takeaway": "Opioidagonisme ved opioidreceptorer kan give analgesi og respirationshæmning.",
        "description": "Opioidreceptor med fentanyl og det tilknyttede signalprotein.",
        "visual": {
          "kind": "art",
          "id": "pdb-fentanyl",
          "focus": { "x": 51, "y": 30, "radius": 22, "label": "Receptordelen" },
          "caption": "Opioidreceptor med fentanyl og det tilknyttede signalprotein.",
          "sourceNote": "PDB 8EF5: μ-opioidreceptor med fentanyl og Gi-protein."
        }
      },
      {
        "label": "Midazolam",
        "takeaway": "Midazolam forstærker GABA-medieret hæmning.",
        "description": "GABA-A-receptoren med diazepam (ikke midazolam).",
        "visual": {
          "kind": "art",
          "id": "pdb-gaba",
          "focus": { "x": 46, "y": 72, "radius": 19, "label": "Kanalens spiraler" },
          "caption": "GABA-A-receptoren med diazepam (ikke midazolam).",
          "sourceNote": "PDB 6HUP: GABA-A med GABA og diazepam (ikke midazolam) samt stabiliserende megabody."
        }
      }
    ]
  },
  "airway": {
    "title": "Hvad åbner luftvejen?",
    "task": "Find muskel, luftvej og slimhinde i den medicinske illustration.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Snæver",
        "takeaway": "Muskel, hævelse og slim kan alle mindske åbningen.",
        "description": "Astma: indsnævret åbning og fortykket slimhinde.",
        "visual": {
          "kind": "art",
          "id": "pharm-asthma",
          "focus": { "x": 89.3, "y": 78, "radius": 7, "label": "Snæver åbning" },
          "caption": "Astma: indsnævret åbning og fortykket slimhinde."
        }
      },
      {
        "label": "Bronkodilatation",
        "takeaway": "Salbutamol afslapper bronkiemusklen via β₂; hævelse og slim kan bestå.",
        "description": "Normal luftvej til sammenligning: salbutamol virker på glat muskulatur.",
        "visual": {
          "kind": "art",
          "id": "pharm-asthma",
          "focus": { "x": 62.5, "y": 30, "radius": 7, "label": "Glat muskulatur" },
          "caption": "Normal luftvej til sammenligning: salbutamol virker på glat muskulatur."
        }
      },
      {
        "label": "Inflammation",
        "takeaway": "Dæmpning af inflammation har et andet mål og tidsforløb end direkte bronkodilatation.",
        "description": "Ved astma bidrager også slimhindehævelse; den dæmpes ikke straks af β₂-stimulation.",
        "visual": {
          "kind": "art",
          "id": "pharm-asthma",
          "focus": { "x": 84, "y": 40, "radius": 7, "label": "Hævet slimhinde" },
          "caption": "Ved astma bidrager også slimhindehævelse; den dæmpes ikke straks af β₂-stimulation."
        }
      }
    ]
  },
  "loop": {
    "title": "Salttransport i Henles slynge",
    "task": "Find virkningsstedet og følg tubulus mod samlerøret.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Genoptagelse",
        "takeaway": "NKCC2 transporterer Na⁺, K⁺ og Cl⁻ fra tubulusvæsken ind i cellen.",
        "description": "Henles slynge: NKCC2 findes i det tykke opadgående afsnit.",
        "visual": {
          "kind": "art",
          "id": "renal-nephron",
          "caption": "Henles slynge: NKCC2 findes i det tykke opadgående afsnit.",
          "focus": {
            "label": "Virkningssted",
            "x": 61,
            "y": 35,
            "radius": 4.5
          }
        }
      },
      {
        "label": "Furosemid",
        "takeaway": "Hæmmet genoptagelse øger udskillelsen af salt og vand.",
        "description": "Mere salt og vand fortsætter i tubulus mod samlerøret, når genoptagelsen hæmmes.",
        "visual": {
          "kind": "art",
          "id": "renal-nephron",
          "caption": "Mere salt og vand fortsætter i tubulus mod samlerøret, når genoptagelsen hæmmes.",
          "focus": {
            "label": "Videre til samlerøret",
            "x": 92,
            "y": 79,
            "radius": 9
          }
        }
      }
    ]
  },
  "raas": {
    "title": "Enzym eller receptor?",
    "task": "Se hvor ACE-hæmmer og AT₁-blokker virker.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "RAAS",
        "takeaway": "ACE bidrager til dannelsen af angiotensin II, som virker ved AT₁-receptoren.",
        "description": "Renin, angiotensin I, ACE, angiotensin II og aldosteron.",
        "visual": {
          "kind": "art",
          "id": "pharm-raas",
          "focus": { "x": 24, "y": 43.5, "radius": 11, "label": "ACE omdanner angiotensin I" },
          "caption": "Renin, angiotensin I, ACE, angiotensin II og aldosteron."
        }
      },
      {
        "label": "ACE-hæmmer",
        "takeaway": "Dannelsen af angiotensin II mindskes.",
        "description": "ACE med lisinopril, et eksempel på en ACE-hæmmer.",
        "visual": {
          "kind": "art",
          "id": "pdb-ace",
          "focus": { "x": 53, "y": 47, "radius": 15, "label": "Lisinopril i gult" },
          "caption": "ACE med lisinopril, et eksempel på en ACE-hæmmer."
        }
      },
      {
        "label": "AT₁-blokker",
        "takeaway": "Candesartan begrænser virkningen ved receptoren.",
        "description": "Angiotensin II og receptoren nederst; ikke et kompleks med candesartan.",
        "visual": {
          "kind": "art",
          "id": "pdb-angiotensin",
          "focus": { "x": 63, "y": 73, "radius": 18, "label": "AT₁-receptoren" },
          "caption": "Angiotensin II og receptoren nederst; ikke et kompleks med candesartan."
        }
      }
    ]
  },
  "factor-xa": {
    "title": "Faktor Xa og fibrin",
    "task": "Se hvad der sker, når faktor Xa hæmmes.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Koagulation",
        "takeaway": "Faktor Xa bidrager til trombindannelse; trombin omdanner fibrinogen til fibrin.",
        "description": "Fibrinnet i en elektronmikroskopisk optagelse af et kateter.",
        "visual": {
          "kind": "art",
          "id": "pharm-clot-sem",
          "focus": { "x": 51, "y": 64, "radius": 8, "label": "Fibrintråde" },
          "caption": "Fibrinnet i en elektronmikroskopisk optagelse af et kateter."
        }
      },
      {
        "label": "Apixaban",
        "takeaway": "Apixaban hæmmer faktor Xa, så der dannes mindre trombin og fibrin.",
        "description": "Et mål for blodfortyndende medicin: koagulationsfaktor Xa med apixaban.",
        "visual": {
          "kind": "art",
          "id": "pdb-apixaban",
          "focus": { "x": 51, "y": 40, "radius": 29, "label": "Faktor Xa, tung kæde" },
          "caption": "Et mål for blodfortyndende medicin: koagulationsfaktor Xa med apixaban.",
          "sourceNote": "PDB 2P16: faktor Xa i kompleks med apixaban."
        }
      }
    ]
  },
  "sglt2": {
    "title": "Glukosereabsorption i nyren",
    "task": "Find virkningsstedet i nefronet og se transportproteinets struktur.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Genoptagelse",
        "takeaway": "SGLT2 medvirker til at genoptage glukose sammen med natrium.",
        "description": "SGLT2 findes i den proksimale tubulus.",
        "visual": {
          "kind": "art",
          "id": "renal-nephron",
          "focus": { "x": 35, "y": 3.8, "radius": 9, "label": "Proksimal tubulus" },
          "caption": "SGLT2 findes i den proksimale tubulus."
        }
      },
      {
        "label": "SGLT2-hæmmer",
        "takeaway": "SGLT2-hæmmere mindsker genoptagelsen af glukose, så mere glukose udskilles i urinen.",
        "description": "Nyrens glukosetransportør SGLT2 med en SGLT2-hæmmer.",
        "visual": {
          "kind": "art",
          "id": "pdb-sglt2",
          "focus": { "x": 44, "y": 49, "radius": 22, "label": "Transportørens spiraler" },
          "caption": "Nyrens glukosetransportør SGLT2 med en SGLT2-hæmmer.",
          "sourceNote": "PDB 7VSI: human SGLT2–MAP17 med empagliflozin."
        }
      }
    ]
  },
  "metformin": {
    "title": "Leverens glukoseproduktion",
    "task": "Sammenlign leverens glukosebidrag med og uden metformin.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Udgangspunkt",
        "takeaway": "Leveren kan danne og frigive glukose til blodet.",
        "description": "Leveren har blodforsyning og stofskiftefunktioner.",
        "visual": {
          "kind": "art",
          "id": "gi-liver",
          "focus": { "x": 31, "y": 27, "radius": 17, "label": "Levervæv" },
          "caption": "Leveren har blodforsyning og stofskiftefunktioner."
        }
      },
      {
        "label": "Metformin",
        "takeaway": "Metformin reducerer blandt andet leverens glukoseproduktion uden direkte at stimulere insulinsekretion.",
        "description": "Leveren frigiver mindre glukose under metformins virkning; billedet viser kun blodkarrene.",
        "visual": {
          "kind": "art",
          "id": "pharm-portal",
          "focus": { "x": 42, "y": 18, "radius": 10, "label": "Portåren ved leveren" },
          "caption": "Leveren frigiver mindre glukose under metformins virkning; billedet viser kun blodkarrene."
        }
      }
    ]
  },
  "glp1": {
    "title": "GLP-1-receptoren på betacellen",
    "task": "Sammenlign den glukoseafhængige respons.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Høj glukose",
        "takeaway": "Semaglutid fremmer insulinsekretionen, når glukosen er høj.",
        "description": "Tarmhormonets receptor (GLP-1) med semaglutid og et signalprotein.",
        "visual": {
          "kind": "art",
          "id": "pdb-semaglutide",
          "focus": { "x": 52, "y": 56, "radius": 17, "label": "GLP-1-receptorens spiraler" },
          "caption": "Tarmhormonets receptor (GLP-1) med semaglutid og et signalprotein.",
          "sourceNote": "PDB 7KI0: semaglutid, GLP-1-receptor og Gs-protein."
        }
      },
      {
        "label": "Lavere glukose",
        "takeaway": "Den insulinsekretionsstimulerende effekt aftager ved lavere glukose.",
        "description": "Langerhansk ø: insulinsekretion afhænger af glukose; receptorens struktur er ikke vist her.",
        "visual": {
          "kind": "art",
          "id": "endocrine-islet",
          "focus": { "x": 48, "y": 52, "radius": 24, "label": "Langerhansk ø" },
          "caption": "Langerhansk ø: insulinsekretion afhænger af glukose; receptorens struktur er ikke vist her."
        }
      }
    ]
  },
  "sert": {
    "title": "Serotonin i synapsen",
    "task": "Sammenlign genoptagelse med SERT-hæmning.",
    "note": "Publicerede originalbilleder; skift mellem forklaringer. Ikke en film, effektmåling eller før/efter-undersøgelse.",
    "frames": [
      {
        "label": "Genoptagelse",
        "takeaway": "SERT fører serotonin tilbage i den præsynaptiske nervecelle.",
        "description": "Kemisk synapse: signalstoffer frigives til synapsespalten; SERT er ikke tegnet specifikt.",
        "visual": {
          "kind": "art",
          "id": "pharm-synapse",
          "focus": { "x": 40, "y": 71, "radius": 10, "label": "Signalstoffer i spalten" },
          "caption": "Kemisk synapse: signalstoffer frigives til synapsespalten; SERT er ikke tegnet specifikt."
        }
      },
      {
        "label": "Sertralin",
        "takeaway": "SERT hæmmes, så mere serotonin kan forblive i synapsespalten.",
        "description": "Serotonintransportøren med det antidepressive lægemiddel sertralin.",
        "visual": {
          "kind": "art",
          "id": "pdb-sertraline",
          "focus": { "x": 53, "y": 28, "radius": 22, "label": "Serotonintransportør" },
          "caption": "Serotonintransportøren med det antidepressive lægemiddel sertralin.",
          "sourceNote": "PDB 6AWO: serotonintransportør med sertralin i bindingsstedet."
        }
      }
    ]
  }
} as const satisfies Record<string, Mechanism>;

export type MechanismId = keyof typeof mechanisms;
