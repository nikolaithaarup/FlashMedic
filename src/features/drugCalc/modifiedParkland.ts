/**
 * Adult, fictional arithmetic exercises only. All inputs are supplied by the
 * exercise. The percentage is already assessed and is entered as e.g. 25.
 * See docs/drug-rounds.md for the educational model and its limitations.
 */
export const modifiedParklandRule =
  "I denne øvelse bruges modificeret Parkland med 3 mL × vægt i kg × forbrændt areal i procent for det første døgn (24 timer). Arealet er oplyst og omfatter kun 2. og 3. grad. Halvdelen regnes til de første 8 timer efter skaden. Lokale instrukser kan afvige.";

export function parklandExample(weightKg: number, percent: number) {
  const total = 3 * weightKg * percent;
  return { total, first: total / 2 };
}
