import type { GuidedCheck, GuidedStep } from "../guidedModules/types";
import { crp, row, venous, type Analyte, type GasChart } from "./gasReferences";

// Closed, synthetic examples. No patient input or live interpretation.
// Keep IDs stable for targeted retries. Change the data and the position of choices.
type Exercise = GuidedStep & { check: GuidedCheck };
type Labels = Record<string, string>;
type Directions = Record<string, "low" | "reference" | "high">;
const options = (labels: Labels) => Object.entries(labels).map(([id, text]) => ({ id, text }));
const directions = { low: "Lav", reference: "I intervallet", high: "Høj" };

function rotate<T>(items: T[], offset: number) {
  const n = offset % items.length;
  return [...items.slice(n), ...items.slice(0, n)];
}

function roundTools(prefix: string, variant: number) {
  const id = (name: string) => prefix + "-" + name;
  const task = (name: string, title: string, body: string, gas: GasChart | undefined, check: GuidedCheck): Exercise =>
    ({ id: id(name), title, body: body ? [body] : [], gas, check });
  function select(name: string, title: string, body: string, gas: GasChart | undefined,
    prompt: string, labels: Labels, correct: string | string[], explanation: string) {
    const base = { id: id(name), prompt, options: rotate(options(labels), variant + name.length), explanation };
    return task(name, title, body, gas, typeof correct === "string"
      ? { ...base, kind: "choice", correct }
      : { ...base, kind: "multi", correct });
  }
  function point(name: string, title: string, body: string, gas: GasChart, prompt: string, correct: Analyte, explanation: string) {
    return task(name, title, body, gas, { kind: "printout", prompt, correct, explanation });
  }
  function classify(name: string, title: string, body: string, gas: GasChart | undefined,
    prompt: string, labels: Labels, correct: Directions, explanation: string) {
    return task(name, title, body, gas, {
      id: id(name), kind: "classify", prompt, items: options(labels), categories: options(directions), correct, explanation,
    });
  }
  function order(name: string, title: string, body: string, prompt: string, labels: Labels, explanation: string) {
    const correct = Object.keys(labels);
    const shuffled = rotate(options(labels), 1 + variant % (correct.length - 1));
    return task(name, title, body, undefined, { id: id(name), kind: "order", prompt, options: shuffled, correct, explanation });
  }
  return { select, point, classify, order };
}

// Authored tuples of pH, pCO₂ (kPa), actual bicarbonate and standard BE (mmol/L).
// The independent content check verifies the pairs and rounding in every variant.
const slips = {
  metabolic: [["7,27", "4,0", "14", "−13"], ["7,24", "4,5", "14", "−13"], ["7,26", "4,2", "14", "−13"]],
  respiratory: [["7,22", "8,6", "26", "−2"], ["7,25", "8,4", "27", "0"], ["7,27", "8,2", "28", "+1"]],
  hyperventilation: [["7,49", "4,1", "23", "0"], ["7,46", "4,4", "23", "−1"], ["7,50", "4,0", "23", "0"]],
  excessBase: [["7,47", "6,6", "36", "+12"], ["7,46", "6,4", "34", "+10"], ["7,48", "6,1", "34", "+10"]],
  opposed: [["7,34", "8,5", "34", "+8"], ["7,35", "8,4", "34", "+9"], ["7,33", "9,0", "35", "+9"]],
  combined: [["7,12", "8,1", "20", "−10"], ["7,15", "8,0", "21", "−8"], ["7,11", "8,7", "20", "−9"]],
  ordinary: [["7,37", "5,8", "25", "0"], ["7,38", "6,0", "26", "+1"], ["7,42", "5,3", "25", "+1"]],
} as const;
type Pattern = keyof typeof slips;
function slip(kind: Pattern, variant: number, letter: string) {
  const [ph, co2, bicarbonate, base] = slips[kind][variant % 3];
  return venous(letter, ph, co2, bicarbonate, base);
}
const plasma = (code: string, na: string, potassium: string, glucose: string): GasChart => ({
  sample: code + " · Venøst plasma, ikke fastende",
  rows: [row("sodium", na), row("potassium", potassium), row("glucose", glucose)],
});

export function gasRound(lessonId: string, variant: number): GuidedStep[] {
  const { select, point, classify, order } = roundTools(lessonId + "-practice", variant);
  const i = variant % 3;
  const pattern = (kinds: Pattern[], code: string) => slip(kinds[variant % kinds.length], variant, code);
  const low = slip("metabolic", variant, "A");
  const high = slip("respiratory", variant, "B");
  const mixed = slip("combined", variant, "C");
  const alkalosis = slip("hyperventilation", variant, "D");
  switch (lessonId) {
    case "gas-sample": {
      const first = pattern(["metabolic", "hyperventilation", "ordinary"], "A");
      const second = pattern(["hyperventilation", "ordinary", "respiratory"], "B");
      const direction = ["over", "i", "under"][i];
      const ph = second.rows[0].value;
      const third = pattern(["ordinary", "respiratory", "hyperventilation"], "C");
      return [
        select("specimen", "Læs overskriften", "Du får en udskrift, men svarene er endnu ikke klar.", { ...first, reveal: 0 },
          "Hvilken prøve har du fået?", { arterial: "Arterieblod", venous: "Blod fra en perifer vene", capillary: "Kapillærblod" },
          "venous", "Der står perifert veneblod. Brug referenceintervallet for netop den prøvetype."),
        select("ph", "Læs pH", "", { ...second, reveal: 1 },
          "Hvor ligger pH på denne udskrift?", { below: "Under intervallet", inside: "I intervallet", above: "Over intervallet" },
          ["above", "inside", "below"][i], "pH er " + ph + ". Det er " + direction + " intervallet fra 7,30 til 7,43. pH har ingen enhed."),
        select("limits", "Overlevér det, du ved", "", { ...third, reveal: 1 },
          "Hvilke to udsagn kan du stå inde for?", {
            ph: "Venøs pH er " + third.rows[0].value + ".",
            cause: "Vi kender årsagen til patientens symptomer.",
            oxygen: "Vi mangler oplysninger om den arterielle iltning.",
            arterial: "Prøven er taget fra en arterie.",
          }, ["ph", "oxygen"], "Du kan oplyse prøvetypen og pH. Vi mangler blandt andet patientens tilstand og SpO₂ for at vurdere iltningen."),
      ];
    }
    case "gas-method": {
      const chart = i === 1 ? high : low;
      const respiratory = i === 1;
      const labels = { sample: "Kontrollér prøvetypen", ph: "Vurdér pH", co2: "Læs pCO₂", base: "Læs HCO₃⁻ og BE sammen" };
      return [
        point("next", "Find næste række", "Du har læst pH. Find nu det respiratoriske bidrag.", { ...chart, reveal: 1 },
          "Tryk på den værdi, der angives i kPa.", "pco2", "pCO₂ er " + chart.rows[1].value + " kPa. Gå videre til HCO₃⁻ og BE."),
        classify("compare", "Læs tre rækker", "", chart, "Sammenlign hvert tal med intervallet på samme linje.",
          { co2: "pCO₂", base: "HCO₃⁻", be: "BE" },
          respiratory ? { co2: "high", base: "reference", be: "reference" } : { co2: "low", base: "low", be: "low" },
          respiratory ? "pCO₂ er høj. Både bikarbonat og BE ligger i intervallet." : "Alle tre værdier ligger under deres intervaller. Lav pCO₂ trækker pH opad."),
        order("sequence", "En ny udskrift", "En kollega rækker dig prøve " + (i + 11) + ".", "Læg trinnene i den rækkefølge, du har lært.",
          labels, "Begynd med prøvetypen. Find pH, læs pCO₂, og hold derefter bikarbonat og BE sammen."),
      ];
    }
    case "gas-patterns": {
      const resp = i === 1;
      const pressure = resp ? high : alkalosis;
      const metabolic = slip("excessBase", variant, "E");
      const last = i === 0 ? low : i === 1 ? alkalosis : metabolic;
      return [
        point("driver", "Hvad trækker pH?", "BE ligger i intervallet. Se efter et respiratorisk bidrag.", pressure,
          "Tryk på den værdi, der bedst forklarer pH.", "pco2",
          resp ? "Høj pCO₂ trækker pH ned. Det passer med respiratorisk acidose." : "Lav pCO₂ trækker pH op. Det passer med respiratorisk alkalose."),
        classify("predict", "Forudsig mønstret", "Forestil dig en tydelig metabolisk " + (resp ? "acidose" : "alkalose") + " uden kompensation.",
          undefined, "Hvilken retning forventer du?", { ph: "pH", hco3: "HCO₃⁻", be: "BE" },
          resp ? { ph: "low", hco3: "low", be: "low" } : { ph: "high", hco3: "high", be: "high" },
          resp ? "Underskud af base passer med lavt bikarbonat, lav BE og faldende pH." : "Overskud af base passer med højt bikarbonat, høj BE og stigende pH."),
        select("name", "Dit samlede bud", "", last, "Hvilket grundmønster passer bedst?", {
          acid: "Metabolisk acidose", co2: "Respiratorisk acidose", base: "Metabolisk alkalose", air: "Respiratorisk alkalose",
        }, ["acid", "air", "base"][i], [
          "pH og bikarbonat er lave. Den lave pCO₂ trækker i den modsatte retning.",
          "pH er høj, pCO₂ er lav, og BE ligger i intervallet.",
          "pH er høj ligesom bikarbonat og BE. pCO₂ ligger i intervallet.",
        ][i]),
      ];
    }
    case "gas-compensation": {
      const same = i === 1;
      const chart = same ? low : mixed;
      const opposed = slip("opposed", variant, "D");
      return [
        select("effect", "Følg virkningen på pH", "Bikarbonat er lavt. Se på pCO₂.", { ...(same ? mixed : low), focus: ["pco2"] },
          "Hvilken vej trækker pCO₂ i dette eksempel?", { down: "Nedad", up: "Opad", neither: "Ingen af delene" },
          same ? "down" : "up", same ? "Høj pCO₂ trækker pH ned ligesom lavt bikarbonat." : "Lav pCO₂ trækker pH op og modvirker dermed noget af faldet."),
        select("contributions", "Sammenlign bidragene", "", chart, "Hvordan passer de to bidrag sammen?", {
          mixed: "Begge trækker pH ned.", response: "pCO₂ modvirker faldet i pH.", both: "Begge trækker pH op.",
        }, same ? "response" : "mixed", same ? "Lav pCO₂ kan passe med kompensation. Du kan ikke bedømme graden sikkert ud fra retningen." :
          "Høj pCO₂ og lavt bikarbonat trækker begge pH ned. Overvej en blandet acidose."),
        select("duration", "Patienten har været forpustet", "Du har ingen tidligere prøver.", opposed, "Hvad er den mest præcise konklusion?", {
          none: "pH er i intervallet, så der er ingen påvirkning.",
          certain: "Prøven viser, at patienten har en kronisk tilstand.",
          possible: "Kompensation er mulig. Vi mangler tidsforløbet.",
        }, "possible", "Høj pCO₂ trækker pH ned, mens højt bikarbonat trækker op. Tidligere blodgasser og sygehistorien kan hjælpe med at skelne processerne."),
      ];
    }
    case "gas-context": {
      const chemistry = [
        plasma("A", "126", "4,1", "5,4"), plasma("A", "139", "5,8", "5,1"), plasma("A", "142", "4,2", "14,1"),
      ][i];
      const potassium = plasma("B", "141", ["5,7", "6,1", "5,9"][i], "4,9");
      const lactate: GasChart = {
        sample: "C · Perifert veneblod",
        rows: [row("ph", ["7,34", "7,39", "7,36"][i]), row("lactate", ["4,8", "3,9", "5,3"][i])],
      };
      return [
        point("spot", "Se på plasma", "Sammenlign med intervallet på hver række.", chemistry,
          "Tryk på den værdi, der ligger udenfor.", ["sodium", "potassium", "glucose"][i] as Analyte,
          ["Natrium ligger under intervallet.", "Kalium ligger over intervallet.", "Glukose ligger over intervallet for denne prøve."][i]),
        select("quality", "En besked fra laboratoriet", "Der er tegn på hæmolyse i prøve B.", potassium,
          "Hvad betyder det for dette svar?", {
            ignore: "Vi kan se bort fra kaliumsvaret.",
            consider: "Kalium kan være påvirket af prøvekvaliteten.",
            enough: "Prøven beviser, at patienten har en rytmeforstyrrelse.",
          }, "consider", "Hæmolyse kan give falsk højt kalium. Tag svaret alvorligt, og sammenhold med patienten, EKG og en ny prøve."),
        select("context", "Efter hårdt arbejde", "Patienten er blevet utilpas lige efter " + ["en cykelsprint.", "et løb.", "en lang trappetur."][i], lactate,
          "Hvilke to udsagn kan du forsvare?", {
            exercise: "Muskelarbejde kan have bidraget.",
            proof: "Målingen beviser kredsløbssvigt.",
            examine: "Vi mangler en vurdering af kredsløbet.",
            fine: "pH udelukker alvorlig sygdom.",
          }, ["exercise", "examine"], "Laktat kan stige ved både muskelarbejde og nedsat vævsperfusion. Vi har brug for kliniske fund og udviklingen over tid."),
      ];
    }
    case "gas-crp": {
      const early = crp("B", ["2", "4", "3"][i]);
      const late = crp("C", ["58", "81", "117"][i]);
      const above = i !== 1;
      return [
        select("reference", "Et separat svar", "Læs enheden og laboratoriets grænse.", crp("A", ["35", "2", "24"][i]),
          "Hvad viser prøven?", { high: "CRP er forhøjet i mg/L.", normal: "CRP er under 5 mg/L.", unit: "CRP er opgivet i mmol/L." },
          above ? "high" : "normal", "CRP måles her i mg/L. Laboratoriet i øvelsen angiver under 5 mg/L som reference."),
        select("early", "Kort tid efter debut", "Patienten har haft kulderystelser i " + ["en time.", "to timer.", "halvanden time."][i], early,
          "Hvad er vigtigt ved tidspunktet?", {
            soon: "Prøven kan være taget, før CRP når at stige.",
            viral: "Svaret viser allerede, at det er en virus.",
            clear: "Svaret udelukker en infektion.",
          }, "soon", "CRP stiger med forsinkelse. Et tidligt svar under grænsen udelukker ikke infektion."),
        select("limits", "Tre døgn senere", "En anden patient har haft feber i tre døgn.", late,
          "Hvilke to udsagn hører med i overleveringen?", {
            support: "Svaret støtter mistanken om inflammation.",
            bacteria: "Svaret fastslår en bakteriel infektion.",
            unknown: "Årsagen er stadig uafklaret.",
            acidosis: "Der er tegn på metabolisk acidose ud fra CRP.",
          }, ["support", "unknown"], "CRP kan stige ved både infektion og vævsskade. Du kan hverken aflæse årsagen eller syre-base-status i dette tal."),
      ];
    }
    case "gas-cases": {
      const respiratory = i === 1;
      const chart = respiratory ? high : low;
      const newResult = plasma("A", "139", "4,1", ["22", "17", "26"][i]);
      return [
        select("observation", "Begynd med det målte", "Adskil det, du ser, fra din forklaring.", chart,
          "Hvilket udsagn er en observation?", {
            measured: "Venøs pH er " + chart.rows[0].value + ".",
            cause: "Patienten har en kronisk lungesygdom.",
            mechanism: "Der er en metabolisk acidose.",
          }, "measured", "Prøvetype og pH er direkte oplysninger på udskriften. Forklaringen kræver tolkning."),
        select("interpret", "Forklar dit fund", "", chart, "Hvad passer bedst?", {
          metabolic: "Lavt bikarbonat kan forklare den lave pH.",
          respiratory: "Høj pCO₂ kan forklare den lave pH.",
          both: "Begge bidrag trækker pH ned.",
        }, respiratory ? "respiratory" : "metabolic", respiratory ?
          "Bikarbonat ligger i intervallet, mens pCO₂ er høj." : "pCO₂ er lav og modvirker faldet i pH. Bikarbonat og BE er lave."),
        select("uncertainty", "En ekstra prøve", "En patient med type 1-diabetes har metabolisk acidose og er tørstig.", newResult,
          "Hvilket prøvesvar mangler du især for at vurdere mistanken om ketoacidose?", {
            ketones: "Ketoner i blodet", crp: "CRP", sodium: "En ny måling af natrium",
          }, "ketones", "Høj glukose og metabolisk acidose gør ketoacidose mulig. Vi mangler en ketonmåling og den samlede kliniske vurdering."),
      ];
    }
    default: throw new Error("Ukendt VGAS-lektion: " + lessonId);
  }
}

type Patient = {
  story: string;
  pattern: Pattern;
  lactate: string;
  abnormal: Directions;
  finding: string;
  interpretation: string;
  reason: string;
  extra: GasChart;
  question: string;
  responses: Labels;
  missing: string;
  explanation: string;
  limit: string;
  unsupported: string;
};

// Six authored patients. Each supplemental result stays separate from the blood gas.
function patient(variant: number, code: string): Patient {
  const alternate = variant % 6 >= 3;
  switch (variant % 3) {
    case 0:
      return {
        story: alternate
          ? "En 42-årig med type 1-diabetes har kastet op og trækker vejret dybt. Patienten virker dehydreret."
          : "En 25-årig med type 1-diabetes har været tørstig i et døgn. Patienten er nu sløv og trækker vejret dybt.",
        pattern: "metabolic", lactate: alternate ? "1,8" : "1,6",
        abnormal: { ph: "low", pco2: "low", hco3: "low", be: "low", lactate: "reference" },
        finding: "Bikarbonat og BE er lave.",
        interpretation: "Det passer bedst med metabolisk acidose.",
        reason: "Lavt bikarbonat trækker pH ned. Den lave pCO₂ modvirker faldet og kan passe med kompensation.",
        extra: plasma(code, alternate ? "136" : "139", "4,2", alternate ? "23" : "27"),
        question: "Hvilket svar kan især afklare, om patienten har ketoacidose?",
        responses: { crp: "CRP", ketones: "Blodketoner", lactate: "Endnu en laktatmåling" },
        missing: "ketones",
        explanation: "Glukose er høj i denne prøve. Vi har brug for en ketonmåling for at vurdere mistanken om ketoacidose.",
        limit: "Vi mangler ketoner for at vurdere ketoacidose.",
        unsupported: "Syrepåvirkningen skyldes med sikkerhed ketoacidose.",
      };
    case 1:
      return {
        story: alternate
          ? "En 73-årig med hoste gennem tre døgn er svær at vække. Respirationen er overfladisk, 8 gange i minuttet."
          : "En 58-årig er blevet tiltagende træt efter flere dage med hoste. Vejrtrækningen er nu langsom og overfladisk.",
        pattern: "respiratory", lactate: alternate ? "1,7" : "1,2",
        abnormal: { ph: "low", pco2: "high", hco3: "reference", be: "reference", lactate: "reference" },
        finding: "pCO₂ er høj, og BE er i intervallet.",
        interpretation: "Det passer bedst med respiratorisk acidose.",
        reason: "Høj pCO₂ trækker pH ned. Bikarbonat og BE ligger inden for de viste intervaller.",
        extra: crp(code, alternate ? "73" : "86"),
        question: "Hvad føjer prøven til din vurdering?",
        responses: { inflammation: "Den støtter mistanken om inflammation.", bacteria: "Den bekræfter en bakteriel lungebetændelse.", severity: "Den viser graden af respirationssvigt." },
        missing: "inflammation",
        explanation: "CRP er forhøjet. Tallet fortæller ikke, hvor en eventuel infektion sidder, eller hvad der har udløst den.",
        limit: "Vi mangler at afklare årsagen til påvirkningen.",
        unsupported: "CRP bekræfter en bakteriel lungebetændelse.",
      };
    default:
      return {
        story: alternate
          ? "En 62-årig er blevet sløv efter flere døgn med diarré. Patienten har kold hud og små, langsomme vejrtrækninger."
          : "En 47-årig er konfus og koldsvedende. Den perifere puls er svag. Vejrtrækningen bliver langsommere og mere overfladisk.",
        pattern: "combined", lactate: alternate ? "5,2" : "4,9",
        abnormal: { ph: "low", pco2: "high", hco3: "low", be: "low", lactate: "high" },
        finding: "pCO₂ er høj, og bikarbonat er lavt.",
        interpretation: "Jeg overvejer en blandet acidose.",
        reason: "Høj pCO₂ og lavt bikarbonat trækker begge pH ned. Laktat er også forhøjet, men fastslår ikke årsagen.",
        extra: plasma(code, "140", alternate ? "5,9" : "6,0", "6,1"),
        question: "Laboratoriet melder hæmolyse. Hvordan vil du overlevere kaliumsvaret?",
        responses: { certain: "Der er sikker hyperkaliæmi.", error: "Kalium er højt, men svaret kan være påvirket.", fine: "Prøvefejlen betyder, at patientens kalium er normalt." },
        missing: "error",
        explanation: "Hæmolyse kan frigive kalium. Tag værdien alvorligt, og sammenhold med klinikken, EKG og en ny måling.",
        limit: "Kalium er højt. Hæmolyse kan påvirke svaret.",
        unsupported: "Hæmolyse forklarer hele kaliumstigningen.",
      };
  }
}

export function gasSimulation(variant: number): GuidedStep[] {
  const { classify, select, order } = roundTools("gas-sim", variant);
  const code = "Case " + (variant % 6 + 1);
  const c = patient(variant, code);
  const sample = slip(c.pattern, variant + Math.floor(variant / 3), code);
  sample.rows.push(row("lactate", c.lactate));
  const measured = "Venøs pH er " + sample.rows[0].value + ". " + c.finding;
  return [
    classify("read", "Patienten", c.story, sample,
      "Hvordan ligger værdierne i forhold til de viste intervaller?",
      { ph: "pH", pco2: "pCO₂", hco3: "HCO₃⁻", be: "BE", lactate: "Laktat" }, c.abnormal,
      measured + " Laktat er " + c.lactate + " mmol/L."),
    select("interpret", "Din vurdering", c.story, sample, "Hvilket mønster passer bedst?", {
      metabolic: "Overvejende metabolisk acidose",
      respiratory: "Overvejende respiratorisk acidose",
      combined: "Mulig blandet acidose",
      ordinary: "Ingen tydelig syre-base-forstyrrelse",
    }, c.pattern, c.reason),
    select("extra", "Et nyt prøvesvar", c.story, c.extra, c.question, c.responses, c.missing, c.explanation),
    select("report", "Vælg dine formuleringer", "", sample,
      "Vælg de tre udsagn, du vil give videre.", {
        finding: measured,
        claim: c.unsupported,
        interpretation: c.interpretation,
        oxygen: "Blodgassen viser, at den arterielle iltning er normal.",
        limit: c.limit,
      }, ["finding", "interpretation", "limit"],
      "Hold fast i de målte værdier, dit faglige skøn og det, der stadig er usikkert. En VGAS kan ikke fastslå den arterielle iltning."),
    order("handover", "Giv din overlevering", "Sig den gerne højt, når du har sat sætningerne sammen.",
      "Brug rækkefølgen fra øvelsen. Start med patienten, og slut med det uafklarede.",
      { story: c.story, measured, interpretation: c.interpretation, limit: c.limit },
      "Præsentér patienten og de konkrete målinger, før du giver din vurdering. Fortæl til sidst, hvad du ikke ved endnu."),
  ];
}
