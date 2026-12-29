import type { GuidedStep } from "../guidedModules/types";
import type { DrugGraphic } from "./guidedDrug";
import { parklandExample } from "./modifiedParkland";
import { syringeSpec } from "./syringeGeometry";

// Replaying a step must give the learner a fresh case without advancing the
// unrestricted trainer's family deck. Each reviewed row contains inputs only.
const fmt = (n: number) => n.toLocaleString("da-DK", { maximumFractionDigits: 4, useGrouping: false });

type Details = { hint?: string; drug?: DrugGraphic };
const label = (name: string, strength: string, detail: string): DrugGraphic => ({ kind: "label", name, strength, detail });
const panel = (title: string, rows: [string, string][]): DrugGraphic => ({ kind: "readings", title, rows });

function numeric(
  id: string, title: string, prompt: string, answer: number, unit: string, decimals: number,
  units: string[], explanation: string, { hint, drug }: Details = {},
): GuidedStep {
  return { id, title, body: hint ? [hint] : [], drug,
    check: { kind: "numeric", prompt, answer, unit, decimals, units, explanation } };
}

function draw(
  id: string, title: string, prompt: string, answer: number, capacity: 1 | 2 | 5 | 10,
  explanation: string, { hint, drug }: Details = {},
): GuidedStep {
  return { id, title, body: hint ? [hint] : [], drug,
    check: { kind: "syringe", prompt, answer, spec: syringeSpec(capacity), explanation } };
}

function choice(
  id: string, title: string, prompt: string, options: string[], correctIndex: number,
  explanation: string, { hint, drug }: Details = {},
): GuidedStep {
  return { id, title, body: hint ? [hint] : [], drug, check: {
    id, kind: "choice", prompt, options: options.map((text, i) => ({ id: String(i), text })),
    correct: String(correctIndex), explanation,
  } };
}

const mass = ["µg", "mg", "g"];
const volume = ["mg", "mL", "mg/mL"];
const rate = ["mL/min", "mL/time", "mg/time"];
const minutes = ["timer", "mL", "min"];
const drips = ["dr/min", "dr/mL", "mL/min"];

export function drugRound(lessonId: string, variant: number): GuidedStep[] {
  const turn = Math.max(0, Math.trunc(variant));
  const pick = <T>(rows: T[]) => rows[turn % rows.length];

  switch (lessonId) {
    case "drug-units": {
      const [mg, ug, first, second] = pick([
        [0.45, 820, 0.6, 250], [0.12, 340, 0.2, 550], [0.75, 960, 0.4, 125],
        [0.63, 180, 0.5, 725], [0.25, 490, 0.7, 420], [0.38, 730, 0.8, 310],
      ]);
      return [
        numeric("units-micro", "Fra mg til µg", `Hvor mange mikrogram er ${fmt(mg)} mg?`,
          mg * 1000, "µg", 0, mass, `${fmt(mg)} × 1000 = ${fmt(mg * 1000)} µg. Det er stadig under ét milligram.`,
          { hint: "Når du går fra mg til µg, har du 1000 af de små enheder for hver stor enhed." }),
        numeric("units-milli", "Læs etiketten", "Hvor mange milligram er der i hele glasset?",
          ug / 1000, "mg", 2, mass, `Divider ${ug} µg med 1000 for at få ${fmt(ug / 1000)} mg.`,
          { drug: label("Træningsetiket", ug + " µg", "Samlet indhold i ét hætteglas") }),
        numeric("units-combine", "To portioner",
          `Den ene portion indeholder ${fmt(first)} mg og den anden ${second} µg af samme stof. Hvor mange mikrogram er der i alt?`,
          first * 1000 + second, "µg", 0, mass,
          `Den første portion svarer til ${fmt(first * 1000)} µg. Læg ${second} µg til, så får du ${fmt(first * 1000 + second)} µg.`),
      ];
    }
    case "drug-strength": {
      const [mg, ml, ug, vial, count, amount, size] = pick([
        [30, 5, 800, 4, 3, 54, 6], [36, 4, 750, 3, 2, 32, 4], [28, 7, 900, 2, 4, 42, 3],
        [24, 3, 650, 5, 2, 30, 6], [60, 5, 450, 3, 3, 28, 4], [21, 3, 680, 4, 2, 50, 5],
      ]);
      return [
        numeric("strength-vial", "Styrken i én mL", "Hvad er styrken i mg/mL?", mg / ml, "mg/mL", 0, volume,
          `${mg} mg ÷ ${ml} mL = ${mg / ml} mg/mL. Gang med ${ml} mL for at kontrollere indholdet i glasset.`,
          { hint: "Fordel det samlede antal mg på de mL, du ser på etiketten.",
            drug: label("Træningsetiket", mg + " mg i " + ml + " mL", "Hele glasset") }),
        numeric("strength-prefix", "En anden enhed", "Hvad er styrken i mg/mL?",
          ug / vial / 1000, "mg/mL", 2, volume,
          `Hver mL indeholder ${ug / vial} µg. Det svarer til ${fmt(ug / vial / 1000)} mg/mL.`,
          { drug: label("Træningsetiket", ug + " µg i " + vial + " mL", "Én ampul") }),
        numeric("strength-pool", "Samme styrke",
          `Du samler ${count} ens ampuller med hver ${amount} mg i ${size} mL. Hvad bliver styrken i mg/mL?`,
          amount / size, "mg/mL", 0, volume,
          `Samlet har du ${count * amount} mg i ${count * size} mL. Stofmængden og volumen vokser lige meget, så styrken er uændret.`),
      ];
    }
    case "drug-percentage": {
      const [pct, concentration, size, content, ml] = pick([
        [1.5, 4, 250, 12, 400], [0.8, 2, 350, 15, 250], [0.3, 8, 125, 10, 500],
        [2.4, 6, 250, 25, 500], [0.6, 3, 400, 6, 250], [1.2, 5, 300, 9, 200],
      ]);
      return [
        numeric("percent-strength", "Én mL", "Hvad er styrken i mg/mL?", pct * 10, "mg/mL", 0, volume,
          `${fmt(pct)} g i 100 mL svarer til ${fmt(pct * 1000)} mg i 100 mL. Hver mL indeholder ${fmt(pct * 10)} mg.`,
          { hint: "Procent for masse/volumen angiver gram pr. 100 mL færdig opløsning.",
            drug: label("Opløsning", fmt(pct) + " %", "Masse/volumen") }),
        numeric("percent-bag", "Indholdet i posen", "Hvor mange gram er der i posen?",
          concentration * size / 100, "g", 0, mass,
          `Der er ${concentration} g i hver 100 mL. Gang med ${fmt(size / 100)}, så får du mængden i hele posen.`,
          { drug: label("Infusionspose", concentration + " %", "Masse/volumen · " + size + " mL") }),
        numeric("percent-inverse", "Udfyld etiketten",
          `Der er ${content} g i ${ml} mL færdig opløsning. Hvilket procenttal skal stå på etiketten for masse/volumen?`,
          content * 100 / ml, "%", 1, ["mg/mL", "%", "g"],
          `${content} g ÷ ${ml} mL × 100 mL giver ${fmt(content * 100 / ml)} g pr. 100 mL. Det er ${fmt(content * 100 / ml)} %.`),
      ];
    }
    case "drug-dose": {
      const [kg, per, weight, amount, c, micro, massKg, strength] = pick([
        [65, 0.2, 80, 0.3, 6, 50, 60, 2], [80, 0.1, 60, 0.2, 5, 40, 75, 1],
        [70, 0.3, 75, 0.4, 10, 60, 80, 4], [55, 0.4, 70, 0.1, 2, 80, 65, 2],
        [90, 0.2, 65, 0.4, 5, 20, 85, 1], [60, 0.4, 50, 0.3, 6, 50, 80, 2],
      ]);
      return [
        numeric("dose-mg", "Dosis i alt", `På patientkortet står ${kg} kg og en dosis på ${fmt(per)} mg/kg. Hvor mange mg er det?`,
          kg * per, "mg", 0, ["mg/kg", "mg", "mL"], `${kg} kg × ${fmt(per)} mg/kg = ${fmt(kg * per)} mg i alt.`,
          { hint: "Gang vægten med mængden pr. kg. Vent med at regne på volumen." }),
        numeric("dose-volume", "Fra ordination til volumen",
          `På ordinationskortet står ${fmt(amount)} mg/kg til en voksen på ${weight} kg. Hvor mange mL skal du bruge?`,
          amount * weight / c, "mL", 1, volume,
          `Dosis er ${fmt(amount * weight)} mg. Del med ${c} mg/mL for at få ${fmt(amount * weight / c)} mL.`,
          { drug: label("Træningsetiket", c + " mg/mL", "Øvelsesglas · 10 mL") }),
        numeric("dose-prefix", "Skift enhed",
          `I øvelsen er dosis ${micro} µg/kg, vægten ${massKg} kg og styrken ${strength} mg/mL. Hvilket volumen i mL svarer det til?`,
          micro * massKg / (1000 * strength), "mL", 1, volume,
          `${micro * massKg} µg er ${fmt(micro * massKg / 1000)} mg. Hver mL indeholder ${strength} mg.`),
      ];
    }
    case "drug-syringe": {
      const [first, c, second, strength, kg, per, vial] = pick([
        [0.6, 4, 2.4, 5, 60, 0.2, 10], [0.3, 5, 3.2, 4, 70, 0.2, 10],
        [0.8, 2, 1.8, 2, 80, 0.1, 5], [0.5, 8, 4.2, 2, 65, 0.1, 5],
        [0.7, 5, 3.6, 5, 75, 0.2, 10], [0.4, 2, 2.8, 4, 90, 0.1, 5],
      ]);
      return [
        draw("syringe-small", "Brug skalaen", `Træk ${fmt(first * c)} mg op. Styrken er ${c} mg/mL.`, first, 1,
          `Del ${fmt(first * c)} mg med ${c} mg/mL. Det giver ${Math.round(first * 10)} små intervaller fra nul.`,
          { hint: "Hvert interval på denne sprøjte er 0,1 mL. Flyt stempelkanten nærmest spidsen." }),
        draw("syringe-medium", "Skift sprøjte", `Træk ${fmt(second * strength)} mg op med denne sprøjte.`, second, 5,
          `Hvert interval er 0,2 mL. ${Math.round(second * 5)} intervaller giver ${fmt(second)} mL. Det svarer til ${fmt(second * strength)} mg.`,
          { drug: label("Træningsetiket", strength + " mg/mL", "5 mL pr. glas") }),
        draw("syringe-weight", "Brug vægten",
          `På patientkortet står ${kg} kg. Den ordinerede mængde er ${fmt(per)} mg/kg; styrken er ${vial} mg/mL. Hvor meget trækker du op?`,
          kg * per / vial, 2, `Dosis er ${fmt(kg * per)} mg. ${fmt(kg * per / vial)} mL × ${vial} mg/mL giver netop den dosis.`),
      ];
    }
    case "drug-dilution": {
      const [start, target, ml, c, final, amount, stock, added] = pick([
        [3, 15, 4, 10, 20, 3, 12, 6], [2, 20, 5, 12, 15, 4, 10, 12],
        [5, 25, 3, 8, 12, 5, 6, 15], [6, 30, 6, 10, 24, 2, 8, 6],
        [4, 10, 4, 15, 10, 6, 9, 12], [8, 16, 8, 8, 20, 3, 10, 12],
      ]);
      return [
        numeric("dilution-add", "Til det ønskede volumen",
          `Du har ${start} mL og skal fortynde til ${target} mL. Hvor mange mL væske skal du tilsætte?`,
          target - start, "mL", 0, volume, `${start} + ${target - start} = ${target} mL. Det er hele blandingen, der skal fylde ${target} mL.`,
          { hint: "Træk det volumen, du allerede har, fra det ønskede slutvolumen." }),
        numeric("dilution-target", "Find slutstyrken", `Du fortynder ${ml} mL til i alt ${final} mL. Hvad bliver styrken i mg/mL?`,
          ml * c / final, "mg/mL", 1, volume,
          `De ${ml} mL indeholder ${ml * c} mg. Det er stadig ${ml * c} mg efter fortyndingen, nu i ${final} mL.`,
          { drug: label("Træningsetiket", c + " mg/mL", "Stamopløsning") }),
        numeric("dilution-added", "Læs blandingskortet",
          `Du har ${amount} mL med en styrke på ${stock} mg/mL. Du tilsætter ${added} mL væske uden stof. Hvad bliver styrken i mg/mL?`,
          amount * stock / (amount + added), "mg/mL", 1, volume,
          `Blandingen fylder ${amount + added} mL. De ${amount * stock} mg skal fordeles i hele den mængde.`),
      ];
    }
    case "drug-infusion": {
      const [ml, duration, volumeMl, time, total, used, left] = pick([
        [80, 30, 180, 45, 500, 140, 95], [100, 15, 210, 90, 400, 180, 70],
        [125, 30, 300, 75, 600, 320, 90], [90, 15, 240, 40, 350, 130, 85],
        [75, 30, 160, 30, 500, 160, 105], [120, 15, 180, 80, 600, 240, 110],
      ]);
      return [
        numeric("infusion-start-rate", "En del af en time",
          `${ml} mL skal løbe ind på ${duration} minutter. Hvad svarer det til i mL/time?`, ml * 60 / duration, "mL/time", 0, rate,
          `Der går ${60 / duration} perioder på ${duration} minutter på en time. ${ml} × ${60 / duration} giver ${ml * 60 / duration} mL/time.`,
          { hint: "Del volumen med tiden i minutter. Gang med 60 for at få mL pr. time." }),
        numeric("infusion-pump", "Indstil øvelsespumpen", "Hvilken hastighed i mL/time passer til planen?",
          volumeMl * 60 / time, "mL/time", 0, rate, `${volumeMl} mL ÷ ${time} min × 60 = ${volumeMl * 60 / time} mL/time.`,
          { drug: panel("Infusionsplan", [["Volumen", volumeMl + " mL"], ["Varighed", time + " min"]]) }),
        numeric("infusion-rest", "En ny tidsplan",
          `Posen indeholdt ${total} mL. Der er løbet ${used} mL ind. Resten skal løbe ind på ${left} minutter. Hvad bliver hastigheden i mL/time?`,
          (total - used) * 60 / left, "mL/time", 1, rate,
          `Der er ${total - used} mL tilbage. Regn ${total - used} × 60 ÷ ${left}, og afrund først til én decimal til sidst.`),
      ];
    }
    case "drug-time": {
      const [ml, speed, total, used, next, full, initial, elapsed, last] = pick([
        [75, 150, 500, 200, 200, 600, 300, 30, 225], [150, 200, 300, 120, 180, 450, 200, 45, 180],
        [225, 150, 450, 250, 150, 500, 240, 25, 300], [50, 150, 250, 100, 120, 300, 240, 30, 180],
        [125, 100, 400, 120, 210, 750, 300, 40, 200], [80, 120, 600, 150, 270, 500, 240, 50, 200],
      ]);
      return [
        numeric("time-remaining", "Fra timer til minutter",
          `Der er ${ml} mL tilbage. Pumpen kører med ${speed} mL/time. Hvor mange minutter er der tilbage?`,
          ml * 60 / speed, "min", 0, minutes,
          `Ved ${speed} mL/time løber der ${fmt(speed / 60)} mL ind hvert minut. Det tager ${ml * 60 / speed} minutter.`,
          { hint: "Del restvolumen med hastigheden for at få timer. Gang med 60 for at få minutter." }),
        numeric("time-used", "Aflæs pumpen", "Hvor mange minutter går der, før posen er tom ved samme hastighed?",
          (total - used) * 60 / next, "min", 0, minutes,
          `Brug de resterende ${total - used} mL. ${total - used} ÷ ${next} × 60 = ${(total - used) * 60 / next} minutter.`,
          { drug: panel("Øvelsespumpe", [["Fra start", total + " mL"], ["Løbet ind", used + " mL"], ["Hastighed", next + " mL/time"]]) }),
        numeric("time-changed", "Efter en ændring",
          `En pose på ${full} mL har løbet med ${initial} mL/time i ${elapsed} minutter. Hastigheden ændres til ${last} mL/time. Hvor mange minutter er der nu tilbage?`,
          (full * 60 - initial * elapsed) / last, "min", 0, minutes,
          `Før ændringen løb der ${initial * elapsed / 60} mL ind. Tilbage er ${full - initial * elapsed / 60} mL. Brug den nye hastighed til resttiden.`),
      ];
    }
    case "drug-drops": {
      const [ml, factor, time, set, speed, total, used, last, duration] = pick([
        [120, 20, 60, 15, 180, 250, 65, 20, 60], [100, 15, 30, 20, 210, 300, 125, 15, 45],
        [135, 20, 60, 15, 220, 500, 250, 20, 75], [80, 15, 20, 20, 120, 250, 80, 15, 90],
        [180, 15, 60, 20, 165, 400, 160, 20, 70], [63, 20, 30, 15, 120, 450, 140, 15, 80],
      ]);
      return [
        numeric("drops-factor", "Tæl dråberne",
          `${ml} mL skal løbe ind på ${time} minutter. Sættet giver ${factor} dr/mL. Hvor mange dråber pr. minut svarer det til?`,
          ml * factor / time, "dr/min", 0, drips, `${ml} × ${factor} giver ${ml * factor} dråber i alt. Del med ${time} minutter.`,
          { hint: "Find først det samlede antal dråber. Fordel dem bagefter over tiden i minutter." }),
        numeric("drops-set", "Et nyt sæt", `Hastigheden er ${speed} mL/time. Hvor mange dråber pr. minut er det?`,
          speed * set / 60, "dr/min", 0, drips, `På én time løber der ${speed * set} dråber ind. Del med 60 for at få dråber pr. minut.`,
          { drug: label("Infusionssæt", set + " dr/mL", "Dråbefaktor") }),
        numeric("drops-remainder", "Regn på resten",
          `Af ${total} mL er ${used} mL løbet ind. Sættet giver ${last} dr/mL. Resten skal løbe ind på ${duration} minutter. Hvor mange dråber pr. minut?`,
          (total - used) * last / duration, "dr/min", 0, drips,
          `${total - used} mL × ${last} dr/mL giver ${(total - used) * last} dråber. Del med ${duration}, og afrund til nærmeste hele dråbe.`),
      ];
    }
    case "drug-oxygen": {
      const [size, pressure, reserve, bottle, bar, keep, flow, litres, start, margin, early, elapsed, late] = pick([
        [2, 160, 40, 5, 180, 40, 10, 2, 180, 50, 8, 10, 6],
        [5, 180, 50, 2, 200, 50, 6, 5, 160, 40, 10, 15, 5],
        [2, 200, 50, 5, 140, 50, 5, 2, 170, 40, 6, 10, 10],
        [5, 150, 40, 2, 170, 50, 8, 5, 190, 50, 10, 20, 8],
        [2, 180, 50, 5, 160, 40, 8, 2, 200, 50, 10, 12, 6],
        [5, 200, 40, 2, 190, 40, 10, 5, 170, 50, 5, 20, 10],
      ]);
      const remaining = litres * (start - margin) - early * elapsed;
      return [
        numeric("oxygen-litres", "Før du regner på tiden",
          `En ${size} L flaske viser ${pressure} bar. Reserven i øvelsen er ${reserve} bar. Hvor mange liter ilt er der cirka frem til reserven?`,
          size * (pressure - reserve), "L", 0, ["bar", "L/min", "L"],
          `Der er ${pressure - reserve} bar at regne med. Gang med ${size} L for at få det omtrentlige antal liter.`,
          { hint: "Træk først øvelsens reserve fra trykket. Tallene er kun til regnetræning." }),
        numeric("oxygen-time", "Aflæs flasken", "Hvor mange minutter er der cirka til reserven ved det viste flow?",
          bottle * (bar - keep) / flow, "min", 0, ["bar", "min", "L"],
          `Der er cirka ${bottle * (bar - keep)} L frem til reserven. Del med ${flow} L/min for at få tiden.`,
          { drug: panel("Øvelsesflaske", [["Flaskevolumen", bottle + " L"], ["Tryk", bar + " bar"], ["Reserve", keep + " bar"], ["Konstant flow", flow + " L/min"]]) }),
        numeric("oxygen-switch", "Flowet ændres",
          `En ${litres} L øvelsesflaske starter ved ${start} bar. Reserven er ${margin} bar. Efter ${elapsed} minutter ved ${early} L/min ændres flowet til ${late} L/min. Hvor mange minutter er der cirka tilbage til reserven?`,
          remaining / late, "min", 0, ["L", "min", "L/min"],
          `Der var cirka ${litres * (start - margin)} L til rådighed. Der er brugt ${early * elapsed} L. Del de resterende ${remaining} L med ${late} L/min. Det er kun et regneeksempel.`),
      ];
    }
    case "drug-mixed": {
      const [weight, micro, kg, per, c, dose, massKg, strength, time] = pick([
        [75, 4, 60, 5, 0.12, 8, 75, 0.2, 45], [80, 3, 80, 3, 0.2, 6, 80, 0.12, 30],
        [60, 7, 75, 4, 0.15, 5, 60, 0.1, 60], [90, 5, 90, 4, 0.1, 3, 90, 0.15, 45],
        [70, 8, 70, 6, 0.15, 6, 70, 0.2, 30], [65, 6, 50, 9, 0.1, 8, 65, 0.16, 15],
      ]);
      const ml = dose * massKg / (strength * 1000);
      return [
        numeric("mixed-mass", "Start med mængden", `Vægten er ${weight} kg. Dosis er ${micro} µg/kg. Hvor mange mg er det?`,
          weight * micro / 1000, "mg", 2, mass,
          `${weight} × ${micro} = ${weight * micro} µg. Det svarer til ${fmt(weight * micro / 1000)} mg.`,
          { hint: "Find den samlede dosis i mikrogram, før du skifter til milligram." }),
        numeric("mixed-volume", "Ordination og glas", `Den angivne dosis er ${per} µg/kg til en voksen på ${kg} kg. Hvor mange mL skal du bruge?`,
          per * kg / (c * 1000), "mL", 1, volume,
          `Styrken er ${fmt(c * 1000)} µg/mL. Divider ${per * kg} µg med styrken for at finde volumen.`,
          { drug: label("Træningsetiket", fmt(c) + " mg/mL", "5 mL pr. glas") }),
        numeric("mixed-rate", "Hele ordinationen", "Hvilken hastighed i mL/time svarer ordinationen til?",
          ml * 60 / time, "mL/time", 1, rate,
          `${dose * massKg} µg svarer til ${fmt(ml)} mL. Fordel det over ${fmt(time / 60)} timer. Gang tilbage med tiden og styrken for at kontrollere dosis.`,
          { drug: panel("Ordinationskort", [["Dosis", dose + " µg/kg"], ["Vægt", massKg + " kg"], ["Styrke", fmt(strength) + " mg/mL"], ["Varighed", time + " min"]]) }),
      ];
    }
    case "drug-errors": {
      const [dose, c, ml, stock, add, kg, per, strength] = pick([
        [18, 3, 2, 10, 8, 60, 0.2, 4], [24, 6, 4, 9, 8, 80, 0.1, 5],
        [16, 8, 5, 8, 5, 75, 0.2, 6], [30, 10, 2, 12, 6, 90, 0.1, 5],
        [28, 4, 3, 8, 9, 70, 0.3, 5], [25, 5, 3, 12, 6, 50, 0.4, 8],
      ]);
      const wrong = turn % 2;
      const lines = wrong === 0
        ? [`Volumen er ${dose} × ${c} = ${dose * c} mL`, `Kontrol giver ${dose * c} × ${c} = ${dose * c * c} mg`, "Resultatet er godkendt"]
        : [`Volumen er ${dose} ÷ ${c} = ${dose / c} mL`, `Volumen skrives som ${dose * 10 / c} mL`, "Resultatet er godkendt"];
      const suggested = kg * per * 10 / strength;
      return [
        choice("errors-first", "Find den første fejl",
          `En kollega regner på ${dose} mg ved en styrke på ${c} mg/mL. Hvilken linje er den første med en fejl?`,
          lines, wrong, `Volumen er ${dose / c} mL. Gang med ${c} mg/mL, så får du ${dose} mg tilbage.`,
          { hint: "Læs linjerne oppefra. Kontrollér både regnetegnet og kommaet." }),
        numeric("errors-mixture", "Tjek blandingen",
          `En kollega vil bruge ${add} mL som slutvolumen. Blandingen består af ${ml} mL med ${stock} mg/mL og ${add} mL tilsat væske uden stof. Hvad er den rigtige slutstyrke i mg/mL?`,
          ml * stock / (ml + add), "mg/mL", 0, volume,
          `Det tilsatte volumen er kun en del af blandingen. Fordel ${ml * stock} mg i ${ml + add} mL.`),
        numeric("errors-dose", "Efterprøv beregningen",
          `En kollega foreslår ${fmt(suggested)} mL. I øvelsen er vægten ${kg} kg, dosis ${fmt(per)} mg/kg og styrken ${strength} mg/mL. Hvad er det korrekte volumen i mL?`,
          kg * per / strength, "mL", 1, volume,
          `Kollegaens volumen er ti gange for stort. Med ${fmt(kg * per / strength)} mL får du ${fmt(kg * per)} mg, præcis ${fmt(per)} mg/kg.`),
      ];
    }
    case "drug-parkland": {
      const [kg, pct, weight, percent, given, massKg, area, elapsed, used] = pick([
        [70, 30, 80, 25, 500, 60, 25, 3, 500], [60, 25, 70, 30, 450, 80, 30, 2, 600],
        [80, 35, 60, 35, 650, 70, 30, 4, 750], [90, 30, 90, 25, 375, 90, 25, 3, 625],
        [75, 28, 80, 35, 700, 75, 32, 5, 600], [65, 32, 75, 32, 600, 80, 35, 2, 900],
      ]);
      const first = parklandExample(weight, percent).first;
      const last = parklandExample(massKg, area).first - used;
      return [
        numeric("parkland-day", "Modificeret Parkland",
          `En voksen i scenariet vejer ${kg} kg. Det forbrændte areal er ${pct} %. Hvad er døgnestimatet i mL?`,
          parklandExample(kg, pct).total, "mL", 0, ["mL/time", "L", "mL"],
          `Brug procenttallet ${pct}. Døgnestimatet er 3 × ${kg} × ${pct} mL. Det er et regneeksempel, og lokale instrukser kan afvige.`,
          { hint: "I denne øvelse ganger du 3 mL med vægten i kg og det forbrændte areal i procent." }),
        numeric("parkland-fluid", "Det første tidsrum", "Brug modificeret Parkland. Hvor mange mL mangler frem til 8 timer efter skaden?",
          first - given, "mL", 0, ["mL", "mL/time", "L"],
          `Af de første ${fmt(first)} mL er der givet ${given} mL. Træk dem fra den første halvdel af døgnestimatet.`,
          { drug: panel("Patientoplysninger", [["Vægt", weight + " kg"], ["Forbrændt areal", percent + " %"], ["Allerede givet", given + " mL"]]) }),
        numeric("parkland-time", "Tid siden skaden",
          `En voksen på ${massKg} kg har en forbrænding på ${area} %. Der er gået ${elapsed} timer siden skaden og givet ${used} mL. Hvad bliver den gennemsnitlige hastighed i mL/time i resten af den første periode efter modificeret Parkland?`,
          last / (8 - elapsed), "mL/time", 0, rate,
          `Halvdelen af døgnestimatet er ${last + used} mL. Efter fradrag af ${used} mL er der ${last} mL til ${8 - elapsed} timer. Beregningen gælder kun for øvelsen.`),
      ];
    }
    default: return [];
  }
}

// A learner who makes an error gets a correction before the next task. Each
// new step shows authoritative case data, so an earlier error cannot cascade.
type Preparation = {
  drug: string; kg: number; mgPerKg: number; strength: number; pack: number;
  otherStrength: number; otherPack: number; distractor: string; distractorStrength: number; distractorPack: number;
  context: string; route: string;
};

// Fixed, source-reviewed teaching cards; no random combinations of real
// medication, dose or concentration. See docs/DRUG_CALC_SCENARIOS.md.
// These are supplied physician orders in simulated supervised cases, not protocols.
const preparations: Preparation[] = [
  { drug: "Morfin", kg: 40, mgPerKg: 0.05, strength: 10, pack: 1, otherStrength: 20, otherPack: 1,
    distractor: "Ketamin", distractorStrength: 10, distractorPack: 5, context: "En voksen med opioidkrævende smerter ved lægeledsaget overflytning fra neurointensiv.", route: "i.v." },
  { drug: "Midazolam", kg: 20, mgPerKg: 0.1, strength: 5, pack: 1, otherStrength: 1, otherPack: 5,
    distractor: "Morfin", distractorStrength: 5, distractorPack: 2, context: "Et barn ved intensiv transport med anæstesilæge; lægen har ordineret sedation.", route: "i.v." },
  { drug: "Esketamin", kg: 50, mgPerKg: 1, strength: 25, pack: 2, otherStrength: 5, otherPack: 5,
    distractor: "Ketamin", distractorStrength: 50, distractorPack: 5, context: "En voksen med hovedtraume og klinisk truende inkarceration; akutlægen har ordineret supplerende medicin.", route: "i.v." },
  { drug: "Morfin", kg: 80, mgPerKg: 0.05, strength: 10, pack: 1, otherStrength: 5, otherPack: 2,
    distractor: "Ketamin", distractorStrength: 10, distractorPack: 5, context: "En voksen med opioidkrævende smerter ved lægeledsaget overflytning fra neurointensiv.", route: "i.v." },
  { drug: "Midazolam", kg: 30, mgPerKg: 0.1, strength: 1, pack: 5, otherStrength: 5, otherPack: 3,
    distractor: "Morfin", distractorStrength: 5, distractorPack: 2, context: "Et barn ved intensiv transport med anæstesilæge; lægen har ordineret sedation.", route: "i.v." },
  { drug: "Esketamin", kg: 40, mgPerKg: 1, strength: 5, pack: 5, otherStrength: 25, otherPack: 2,
    distractor: "Ketamin", distractorStrength: 50, distractorPack: 5, context: "En voksen med hovedtraume og klinisk truende inkarceration; akutlægen har ordineret supplerende medicin. Der er flere uåbnede ampuller til rådighed.", route: "i.v." },
];

export function drugSimulation(variant: number): GuidedStep[] {
  const turn = Math.max(0, Math.trunc(variant));
  const { drug, kg, mgPerKg, strength, pack, otherStrength, otherPack, distractor, distractorStrength, distractorPack, context, route } = preparations[turn % preparations.length];
  const dose = kg * mgPerKg;
  const ml = dose / strength;
  const sizes = [1, 2, 5, 10] as const;
  const syringes = sizes.map(syringeSpec);
  const index = syringes.findIndex(spec => ml <= spec.capacity &&
    Math.abs(ml / spec.increment - Math.round(ml / spec.increment)) < 1e-8);
  const capacity = sizes[index];
  const order = `Øvelse – ikke klinisk vejledning. ${context} Lægens ordination: ${drug} ${fmt(mgPerKg)} mg/kg ${route}, patienten vejer ${kg} kg. Brug ${strength} mg/mL.`;
  const target = [1, 0, 2, 0, 1, 2][turn % preparations.length];
  const wrongDrug = (target + (turn % 2 ? 1 : 2)) % 3;
  const contents = (c: number, v: number) => fmt(c * v) + " mg i " + fmt(v) + " mL";
  const labels = ["A", "B", "C"].map((code, i) => ({
    code,
    name: i === wrongDrug ? distractor : drug,
    strength: i === target ? contents(strength, pack) : i === wrongDrug ? contents(distractorStrength, distractorPack) : contents(otherStrength, otherPack),
  }));
  return [
    choice("prep-label", "Find det rigtige glas", "Hvilken injektionsvæske passer præcist til lægens ordination?",
      labels.map(item => "Etiket " + item.code), target,
      `Etiket ${labels[target].code} viser ${drug}, ${contents(strength, pack)}. Det svarer til ${strength} mg/mL. Kontrollér både lægemidlets navn og styrke. Stop, hvis de ikke stemmer.`,
      { hint: order, drug: { kind: "tray", labels } }),
    numeric("prep-dose", "Kontrollér ordinationen", "Hvor mange mg er der ordineret i alt?", dose, "mg", 0,
      ["mL", "mg", "mg/kg"], `${kg} kg × ${fmt(mgPerKg)} mg/kg = ${fmt(dose)} mg. Det er den samlede ordinerede mængde.`,
      { hint: order }),
    choice("prep-select", "Vælg sprøjte",
      "Hvilken sprøjte er den mindste, der både rummer hele volumen og kan måle det præcist?",
      syringes.map(s => s.capacity + " mL · trin på " + fmt(s.increment) + " mL"), index,
      `På sprøjten på ${capacity} mL kan du måle hele volumen i trin på ${fmt(syringes[index].increment)} mL. Skalaerne gælder kun for øvelsen.`,
      { hint: `${drug} · Dosis ${fmt(dose)} mg. Styrke ${strength} mg/mL.` }),
    draw("prep-draw", "Træk op", `Indstil stemplet til den mængde, der svarer til ${fmt(dose)} mg.`,
      ml, capacity, `${fmt(ml)} mL × ${strength} mg/mL giver ${fmt(dose)} mg. Det passer til den angivne ordination.`,
      { drug: label(drug, contents(strength, pack), ml > pack ? "Injektionsvæske · flere ampuller" : "Injektionsvæske") }),
    numeric("prep-verify", "Dobbelttjek en kollegas sprøjte",
      `En kollega har trukket ${fmt(ml)} mL op med forkert styrke til samme ordination på ${fmt(dose)} mg. Præparatet må ikke gives. Hvor mange mg indeholder sprøjten faktisk?`,
      ml * otherStrength, "mg", 2, volume,
      `${fmt(ml)} mL × ${fmt(otherStrength)} mg/mL = ${fmt(ml * otherStrength)} mg. Den ordinerede mængde er ${fmt(dose)} mg. Stop og afklar afvigelsen før klargøring eller administration.`,
      { drug: label(drug, contents(otherStrength, otherPack), "Kollegaens injektionsvæske") }),
  ];
}

// Legacy in-flight rounds must finish against their original case, never against a new order.
const legacyPreparations = [
  { substance: "K", kg: 70, mgPerKg: 0.2, strength: 10 },
  { substance: "N", kg: 60, mgPerKg: 0.2, strength: 5 },
  { substance: "R", kg: 80, mgPerKg: 0.1, strength: 10 },
  { substance: "D", kg: 75, mgPerKg: 0.4, strength: 4 },
  { substance: "S", kg: 60, mgPerKg: 0.3, strength: 10 },
  { substance: "B", kg: 80, mgPerKg: 0.2, strength: 5 },
];

export function legacyDrugSimulation(variant: number): GuidedStep[] {
  const turn = Math.max(0, Math.trunc(variant));
  const { substance, kg, mgPerKg, strength } = legacyPreparations[turn % legacyPreparations.length];
  const dose = kg * mgPerKg;
  const ml = dose / strength;
  const sizes = [1, 2, 5, 10] as const;
  const syringes = sizes.map(syringeSpec);
  const index = syringes.findIndex(spec => ml <= spec.capacity &&
    Math.abs(ml / spec.increment - Math.round(ml / spec.increment)) < 1e-8);
  const capacity = sizes[index];
  const drug = "Stof " + substance;
  const order = `Fiktiv ordination · ${drug}, ${fmt(mgPerKg)} mg/kg til en voksen på ${kg} kg. Brug styrken ${strength} mg/mL.`;
  const target = [1, 0, 2, 0, 1, 2][turn % legacyPreparations.length];
  const wrongDrug = (target + (turn % 2 ? 1 : 2)) % 3;
  const labels = ["A", "B", "C"].map((code, i) => ({
    code,
    name: i === wrongDrug ? "Stof T" : drug,
    strength: (i === target || i === wrongDrug ? strength * 10 : strength) + " mg i 10 mL",
  }));
  const otherStrength = turn % 2 ? strength / 2 : strength * 2;
  return [
    choice("prep-label", "Find det rigtige glas", "Hvilken etiket passer til ordinationen?",
      labels.map(item => "Etiket " + item.code), target,
      `Etiket ${labels[target].code} viser både ${drug} og ${strength * 10} mg i 10 mL. Det svarer til ${strength} mg/mL. Kontrollér både navnet og styrken.`,
      { hint: order, drug: { kind: "tray", labels } }),
    numeric("prep-dose", "Kontrollér ordinationen", "Hvor mange mg er den samlede dosis?", dose, "mg", 0,
      ["mL", "mg", "mg/kg"], `${kg} kg × ${fmt(mgPerKg)} mg/kg = ${fmt(dose)} mg. Det er den samlede stofmængde.`,
      { hint: order }),
    choice("prep-select", "Vælg en øvelsessprøjte",
      "Hvilken af disse sprøjter er den mindste, der kan rumme hele dit volumen og måle det præcist på skalaen?",
      syringes.map(s => s.capacity + " mL · trin på " + fmt(s.increment) + " mL"), index,
      `På sprøjten på ${capacity} mL kan du måle hele volumen i trin på ${fmt(syringes[index].increment)} mL. Skalaerne gælder kun for øvelsen.`,
      { hint: `${drug} · Dosis ${fmt(dose)} mg. Styrke ${strength} mg/mL.` }),
    draw("prep-draw", "Træk op", `Indstil stemplet til den mængde, der svarer til ${fmt(dose)} mg.`,
      ml, capacity, `${fmt(ml)} mL × ${strength} mg/mL giver ${fmt(dose)} mg. Det passer til ordinationen på ${fmt(mgPerKg)} mg/kg ved ${kg} kg.`,
      { drug: label(drug, strength * 10 + " mg i 10 mL", "Det valgte øvelsesglas") }),
    numeric("prep-verify", "Kontrollér en anden sprøjte",
      `En kollega har trukket ${fmt(ml)} mL op fra et andet glas til samme ordination på ${fmt(dose)} mg. Hvor mange mg er der faktisk i kollegaens sprøjte?`,
      ml * otherStrength, "mg", 1, volume,
      `${fmt(ml)} mL × ${fmt(otherStrength)} mg/mL giver ${fmt(ml * otherStrength)} mg. Det er ${turn % 2 ? "halvdelen af" : "dobbelt så meget som"} den ordinerede mængde. Samme volumen giver kun samme dosis, når styrken er ens.`,
      { drug: label(drug, fmt(otherStrength) + " mg/mL", "Kollegaens øvelsesglas") }),
  ];
}
