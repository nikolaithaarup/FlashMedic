import React, { useState } from "react";

// A supervised discussion, deliberately outside station results and the draw.
// No current, frequency, therapy button or delegation is simulated here.
const scenes = [
  {
    finding: "Din vejleder har valgt transkutan pacing i en simulation. Du skal klargøre udstyret. Hvad vil du vise?",
    choices: [
      ["Jeg finder øvepads og afventer apparatets frekvensvisning.", "Hvilken afledning skal du følge, og hvad vil du sammenligne rytmen med?"],
      ["Jeg viser øvepads, EKG-kabel og monitorering af puls og blodtryk.", "Vis forbindelserne på træneren. Aftal, hvem der følger patienten, og hvem der følger kurven."],
    ],
    debrief: "Kontrollér en brugbar EKG-afledning, og aftal et udgangspunkt for puls, blodtryk og klinisk tilstand. Vejlederen kontrollerer opsætningen efter lokal instruks.",
  },
  {
    finding: "Simulatoren viser en pacingspids efterfulgt af et nyt bredt QRS ved hvert stimulus. Hvad kan du melde nu?",
    choices: [
      ["Der er tegn på elektrisk capture. Vi mangler at vurdere kredsløbet.", "Skeln mellem spidsen, som viser stimulus, og det efterfølgende ventrikelsvar."],
      ["Monitorens frekvens bekræfter et effektivt kredsløb.", "En elektrisk frekvens fortæller ikke, hvor meget blod der pumpes ud."],
    ],
    debrief: "Et nyt QRS efter stimulus taler for elektrisk capture. Pacingspidser alene er utilstrækkelige. Kontrollér nu, om en tilsvarende puls kan mærkes, og vurdér blodtryk og perfusion.",
  },
  {
    finding: "Du ser ryk i brystmusklerne. Simulatorens puls er fortsat langsommere end de stimulerede komplekser. Blodtrykket falder. Hvad melder du?",
    choices: [
      ["Muskelrykkene viser, at patienten har mekanisk capture.", "Brystmuskler kan trække sig sammen ved elektrisk stimulation uden et tilsvarende pulsslag."],
      ["Mekanisk capture er ikke bekræftet. Kredsløbet forværres.", "Sig præcist, hvilke fund der ikke stemmer overens, og bed vejlederen revurdere straks."],
    ],
    debrief: "Gentag ABCDE med holdet. Vurdér sammenhængen mellem rytme og puls, blodtryk og øvrige tegn på perfusion. Giv ændringer videre med det samme.",
  },
] as const;

export function PacingRehearsal() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number>();
  const scene = scenes[index];
  return <details data-testid="skills-pacing">
    <summary>Klargør til pacing · simulation med vejleder</summary>
    <p className="muted">Træn på en monitor i demotilstand. Ingen point eller apparatindstillinger.</p>
    <h3>Situation {index + 1} af {scenes.length}</h3>
    <p aria-live="polite">{scene.finding}</p>
    <div className="choices">{scene.choices.map(([text], i) =>
      <button key={text} type="button" aria-pressed={answer === i} onClick={() => setAnswer(i)}>{text}</button>,
    )}</div>
    {answer !== undefined && <>
      <p role="status">{scene.choices[answer][1]} {scene.debrief}</p>
      <button className="link" onClick={() => {
        setAnswer(undefined);
        setIndex((index + 1) % scenes.length);
      }}>{index === scenes.length - 1 ? "Gentag simulationen" : "Vis næste fund"}</button>
    </>}
    <details><summary>Kilder til simulationen</summary>
      <p>U/NORDs undervisningsplan, side 38, omfatter klargøring. Beslutning, betjening og delegation skal afklares lokalt.</p>
      <ul>
        <li><a href="https://unord.dk/files/media/document/LUP%20Ambulancebehandler%20af%2001.08.2024%20vers%201.0.pdf#page=38" target="_blank" rel="noopener noreferrer">U/NORD · valgte mål for udstyr</a></li>
        <li><a href="https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-advanced-life-support-guidelines" target="_blank" rel="noopener noreferrer">RCUK 2025 · bradykardi</a></li>
        <li><a href="https://lms.resus.org.uk/modules/m55-v2-bradycardia/10346/m55/t10/content/m55_t10_010.htm" target="_blank" rel="noopener noreferrer">RCUK · elektrisk og mekanisk capture</a></li>
        <li><a href="https://www.resus.org.uk/sites/default/files/2024-05/RCUK%20Adult%20QRH%202024-05%20v1.pdf#page=10" target="_blank" rel="noopener noreferrer">RCUK · pads, EKG, puls og blodtryk</a></li>
      </ul>
    </details>
  </details>;
}
