// Ordered substitutions. Keep decimal precision and don't convert clinical units.
const words: [RegExp, string][] = [
  [/f\.eks\.|fx\b/g, "for eksempel"], [/bl\.a\./g, "blandt andet"], [/\bca\./gi, "cirka"],
  [/pr\./g, "per"], [/\bkl\./gi, "klokken"], [/1\.(-| )grads/g, "førstegrads"], [/2\.(-| )grads/g, "andengrads"], [/3\.(-| )grads/g, "tredjegrads"],
  [/3½/g, "tre og en halv"], [/1:1/g, "én til én"], [/8 × 10 =/g, "otte gange ti giver"],
  [/masse\/volumen/g, "masse per volumen"], [/mm\/mV/g, "millimeter per millivolt"], [/mm\/s/g, "millimeter i sekundet"],
  [/mmol\/L/g, "millimol per liter"], [/mg\/L/g, "milligram per liter"], [/\bL\/min/g, "liter i minuttet"],
  [/\/min\b/g, " i minuttet"], [/\/time/g, " i timen"], [/\/kg/g, " per kilo"], [/\/mL/g, " per milliliter"],
  [/\bmg\b/g, "milligram"], [/[µμ]g\b/g, "mikrogram"], [/\bm[Ll]\b/g, "milliliter"], [/\bkg\b/g, "kilo"],
  [/(?<![\p{L}\p{N}])g(?![\p{L}\p{N}])/gu, "gram"], [/(?<![\p{L}\p{N}])L(?![\p{L}\p{N}]|-typen)/gu, "liter"], [/\bms\b/g, "millisekunder"], [/\bmV\b/g, "millivolt"],
  [/\bmmHg\b/g, "millimeter kviksølv"], [/\s?%/g, " procent"], [/(\d)–(?=\d)/g, "$1 til "],
  [/K⁺/g, "kalium"], [/Na⁺/g, "natrium"], [/HCO₃⁻/g, "bikarbonat"], [/pCO₂/g, "p C O to"], [/CO₂/g, "kuldioxid"],
  [/\bBE\b/g, "base excess"], [/\bpH\b/g, "p H"], [/VGAS/g, "V-gas"], [/CRP/g, "C R P"],
  [/α₁|[Aa]lfa-1/g, "alfa et"], [/α₂|[Aa]lfa-2/g, "alfa to"], [/β₁|[Bb]eta-1/g, "beta et"],
  [/β₂|[Bb]eta-2/g, "beta to"], [/β₃|[Bb]eta-3/g, "beta tre"], [/AT₁/g, "A T et"],
  [/angiotensin II/gi, "angiotensin to"], [/angiotensin I/gi, "angiotensin et"], [/II er en del/g, "To er en del"],
  [/\s*\(ARB\)/g, ", også kaldet A R B"], [/\bARB\b/g, "A R B"], [/ACE/g, "A C E"], [/cAMP/g, "cyklisk A M P"],
  [/P2Y12|P2Y₁₂/g, "P to Y tolv"], [/ADP/g, "A D P"], [/PDE-?5/g, "P D E fem"], [/faktor Xa/gi, "faktor ti A"],
  [/RR i rytmestrimlen/g, "RR-intervallerne på strimlen"],
  [/elektroder\/afledning/g, "elektroder og afledning"], [/\(PQ\)/g, "også kaldet P Q"],
  [/\bRAAS\b/g, "renin-angiotensin-aldosteron-systemet"], [/\bGMP\b/g, "G M P"], [/\bNO\b/g, "N O"],
  [/cGMP/g, "cyklisk G M P"], [/\bASA\b/g, "A S A"], [/5-HT₃|5-HT3/g, "fem H T tre"],
  [/\bNSAID\b/g, "N S A I D"], [/\bCOX\b/g, "cyklooxygenase"], [/GABA-A/g, "Gaba A"],
  [/B₁/g, "B et"], [/SpO₂/g, "iltmætningen"], [/\bABCDE\b/g, "A B C D E"], [/\bHLR\b/g, "H L R"],
  [/I\/V6/g, "afledning et og V seks"], [/i I, V1 og V6/g, "i afledning et, V et og V seks"], [/V1\b/g, "V et"], [/V6\b/g, "V seks"],
  [/afledning II\b/gi, "afledning to"], [/Mobitz II/g, "Mobitz to"],
  [/12-aflednings-EKG/g, "tolvaflednings-EKG"], [/ST-T/g, "S T og T"], [/QRS/g, "Q R S"],
  [/;\s*/g, ". "], [/:\s+/g, ". "], [/[»«“”]/g, ""],
];

export function speak(input: string): string {
  // Decimals are spoken digit by digit after the comma, preserving every
  // significant zero. Only the ECG outline has removable list numbers.
  let text = input.trim().replace(/\b(\d+),(\d+)\b/g, (_, integer: string, fraction: string) => {
    const digits = ["nul", "et", "to", "tre", "fire", "fem", "seks", "syv", "otte", "ni"];
    const readDigits = (s: string) => [...s].map(d => digits[Number(d)]).join(" ");
    const whole = integer.length === 1 || integer.startsWith("0") ? readDigits(integer) : integer;
    return whole + " komma " + readDigits(fraction);
  });
  for (const [pattern, word] of words) text = text.replace(pattern, word);
  return text.replace(/\b(SABA|LABA|SAMA|GABA|DOAK|KOL)\b/g, s => s.toLowerCase())
    .replace(/\b(AV|QT|PR|RR|EKG|SVT|VT|PDE|ST|LBBB|RBBB)\b/g, s => s.split("").join(" "))
    .replace(/\s+/g, " ").replace(/(^|\. )([a-zæøå])(?! H\b)/g, s => s.toUpperCase())
    .replace(/([^.!?])$/, "$1.");
}
