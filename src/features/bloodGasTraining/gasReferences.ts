// Fixed adult teaching intervals. Source scope and local caveats in docs/guided-module-sources.md.
// Only the first five are venous whole blood. No conversion to arterial values.
const measurements = {
  ph: ["pH", "", "7,30–7,43", "Veneblod"],
  pco2: ["pCO₂", "kPa", "5,1–7,7", "Veneblod"],
  hco3: ["HCO₃⁻", "mmol/L", "22–30", "Veneblod"],
  be: ["BE", "mmol/L", "−2 til +4,5", "Veneblod"],
  lactate: ["Laktat", "mmol/L", "0,4–2,0", "Veneblod"],
  sodium: ["Na⁺", "mmol/L", "137–145", "Plasma"],
  potassium: ["K⁺", "mmol/L", "3,5–4,4", "Plasma"],
  chloride: ["Cl⁻", "mmol/L", "98–108", "Plasma fra veneblod"],
  glucose: ["Glukose", "mmol/L", "3,0–7,8", "Plasma, ikke fastende"],
  crp: ["CRP", "mg/L", "< 5", "Separat CRP i plasma"],
  creatinine: ["Kreatinin", "µmol/L", "60–105", "Plasma, mand 18–49 år"],
  urea: ["Karbamid", "mmol/L", "3,2–8,1", "Plasma, mand 18–49 år"],
} as const;

export type Analyte = keyof typeof measurements;

export function gasReference(id: string) {
  if (!Object.hasOwn(measurements, id)) return;
  const [, unit, range, sample] = measurements[id as Analyte];
  return sample + " · " + range + (unit ? " " + unit : "");
}

export function row(id: Analyte, value: string) {
  const [label, unit, range] = measurements[id];
  return { id, label, value, unit, range };
}

export type GasChart = {
  sample: string;
  rows: ReturnType<typeof row>[];
  focus?: Analyte[];
  /** A partially read slip shows the labels but withholds later results. */
  reveal?: number;
};

export function venous(code: string, ph: string, co2: string, bicarbonate: string, be: string): GasChart {
  return {
    sample: code + " · Perifert veneblod",
    rows: [row("ph", ph), row("pco2", co2), row("hco3", bicarbonate), row("be", be)],
  };
}

export function crp(code: string, value: string): GasChart {
  return { sample: code + " · Venøst plasma · Separat CRP", rows: [row("crp", value)] };
}
