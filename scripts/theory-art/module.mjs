// Original schematics for the fixed VGAS and drug calculation checks.
// Labels/units are native text in guidedModules/moduleScenes.ts. No results
// or worked calculations in the drawings, even on zoom.
const ink = "#163D4B", white = "#FFFFFF", teal = "#108D84", mint = "#A2E3D3";
const amber = "#F5BE59", red = "#CE4657", blush = "#F99B9F", cyan = "#81CFE1";
const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const path = (d, fill = "none", stroke = ink, w = 3.5) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const box = (x, y, w, h, fill, r = 5, stroke = ink) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3.5"/>`;
const circle = (x, y, r, fill, stroke = ink, w = 3.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const at = (x, y, markup, scale = 1, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${markup}</g>`;
const drop = path("M0 -21C-5 -12 -15 -3 -15 5A15 15 0 0 0 15 5C15 -3 5 -12 0 -21Z", cyan) +
  path("M-8 6Q-8 11 -3 12", "none", white, 3);

// Capped specimen and syringe silhouettes. No needle or technique is shown.
const syringe = filled => box(-93,-8,26,16,white) + box(-72,-21,130,42,white,3) +
  (filled ? box(-68,-17,110,34,red,1,"none") + box(-99,-12,21,24,teal) : "") +
  many(8,i=>path(`M${-58+12*i} -20v${i%2 ? 10 : 16}`, "none", ink, 3)) +
  path("M58 -32V32M58 0H93M93 -20V20", "none", ink, 5) +
  (filled ? box(39,-18,14,36,ink,1) : "");
const redCell = circle(0,0,24,red) + circle(0,0,12,blush,"none") +
  path("M-16 -7Q-12 -16 -4 -17", "none", white, 3);
const sample = at(113,88,syringe(true),.96,-26) +
  circle(268,91,62,white) + at(247,73,redCell,.9) + at(286,100,redCell) + at(244,119,redCell,.7);
const sequence = at(180,46,syringe(true),.82) + path("M50 124H310", "none", ink, 5) +
  many(4,i=>circle(51+i*86,124,25,white)+circle(51+i*86,124,6,teal));
// A generic interval, deliberately without a pointer for any of the values.
const predict = at(180,49,
  path("M-6 -30V-6L-23 5M6 -30V-6L23 5", "none", ink, 5) +
  path("M-20 -19Q-54 -18 -54 22Q-54 42 -21 29Q-10 26 -11 9V-10Q-11 -19 -20 -19Z", cyan) +
  path("M20 -19Q54 -18 54 22Q54 42 21 29Q10 26 11 9V-10Q11 -19 20 -19Z", cyan)) +
  box(30,114,300,30,white) + box(130,114,100,30,mint,1) +
  path("M130 101V157M230 101V157", "none", ink, 4);
const haemolysis = box(25,34,310,112,white,55) +
  at(74,76,redCell,1.05) + at(129,106,redCell,.97) + at(282,94,redCell,1.3) +
  at(202,82,
    path("M-11 -34A36 36 0 0 0 -10 34L-17 19L-5 12L-17 0L-8 -12L-18 -21Z",red) +
    path("M4 -34A35 35 0 0 1 4 34L-2 23L13 13L4 2L15 -12L4 -17Z",red) +
    path("M-4 44L1 54L8 43Z",red));

// Mock labels are unsigned. The readings below each image carry the actual
// exercise data, so they remain legible on a small screen and with text zoom.
const vial = box(-25,-60,50,18,teal) +
  path("M-18 -42V-31L-33 -16V46Q-33 58 -23 58H23Q33 58 33 46V-16L18 -31V-42Z",white) +
  box(-29,4,58,50,cyan,4,"none") + box(-33,-9,66,34,white) + at(0,8,drop,.6);
const label = box(-57,-37,114,74,white,7) + path("M-43 -17H-6M-43 0H-16","none",teal,7) +
  path("M-43 18H-11","none",ink,4) + at(30,0,drop);
const mockLabel = at(92,93,vial,1.12) + path("M122 94L180 55M122 122L180 133","none",ink,2.5) +
  at(250,94,label,1.25);
const scale = box(-47,-51,94,102,white,17) +
  path("M-27 -25Q0 -47 27 -25L17 -8H-17Z",mint) +
  path("M0 -10L10 -29","none",ink,4) + box(-32,5,21,31,cyan,9) + box(11,5,21,31,cyan,9);
const order = box(-40,-52,80,108,white,7) + box(-20,-59,40,17,teal) +
  path("M-24 -20H22M-24 0H9M-24 20H18","none",ink,5);
const setup = at(211,77,order,.98,9) + at(138,100,scale,1.05) + at(258,113,vial,.80);
const dose = at(66,91,scale) + at(180,91,order) + at(292,91,vial);
// Same 10 mL scale for both components. The patterned stock and unpatterned
// diluent are shown separately, so only the inputs are pictured.
const component = (ml, hatched) => {
  const height = 11 * ml;
  return box(-37,-60,74,120,white,4) + box(-33,55-height,66,height,hatched ? amber : cyan,1,"none") +
    (hatched ? many(4,i=>path(`M${-18+i*13} 51l10 -25`, "none", ink, 2.7)) : "") +
    many(11,i=>path(`M-36 ${55-i*11}h${i%5 ? 10 : 17}`, "none", ink, 2.8)) +
    path("M-45 60H45M-43 -60H43");
};
const dilution = at(83,90,component(3,true)) + at(277,90,component(9,false)) +
  path("M162 90H198M180 72V108","none",ink,7);

// A stopwatch with no time indicated avoids solving conversions visually.
const stopwatch = box(-12,-63,24,16,teal,3) + circle(0,0,49,white) +
  many(12,i=>at(0,0,path("M0 -41v8", "none",ink,i%3 ? 2.6 : 4),1,i*30)) +
  circle(0,0,5,ink);
const bag = fraction => path("M-16 -48V-56Q-16 -68 0 -68Q16 -68 16 -56V-48", white) +
  box(-42,-51,84,108,white,13) + box(-38,53-100*fraction,76,100*fraction,cyan,9,"none") +
  many(5,i=>path(`M-41 ${3+(2-i)*20}h${i%2 ? 10 : 15}`, "none",ink,3)) +
  box(-8,57,16,13,teal,2);
const infusion = at(95,89,bag(1)+at(0,5,drop,1.16)) + at(257,98,stopwatch,1.11);
const remaining = at(87,89,bag(.5)) +
  path("M87 159Q87 168 104 168H146Q163 168 163 151V91Q163 79 174 79H206", "none", ink, 4) +
  at(253,91,box(-53,-52,106,104,white,10)+box(-39,-38,78,50,mint)+at(0,-12,drop,.86)+
    circle(-24,32,8,teal)+path("M3 32H31","none",ink,5));
// 0–200 bar, 20 bar per interval. Hatched reserve spans the first two
// intervals. The needle shows the given pressure, without subtracting it.
const pressure = circle(0,0,69,white) +
  path("M-51.96 30A60 60 0 0 1 -57.06 -18.54L-38.04 -12.36A40 40 0 0 0 -34.64 20Z",amber) +
  many(2,i=>at(0,0,path("M-4 -57L4 -43","none",ink,2.5),1,-108+i*24)) +
  many(11,i=>at(0,0,path("M0 -60v18","none",ink,3.8),1,-120+i*24)) +
  at(0,0,path("M0 10V-51","none",ink,6),1,-120+7*24)+circle(0,0,8,teal);
const oxygen = at(87,91,box(-17,-67,34,26,mint)+path("M-31 -66H31","none",ink,7)+
  box(-35,-44,70,113,white,23)+box(-35,-12,70,42,mint,3)+path("M-16 9H16","none",teal,6)) +
  path("M118 25H143Q158 25 158 40V82H177","none",ink,4)+at(245,91,pressure);
const audit = at(67,89,order,.94) + at(181,94,stopwatch,.92) + at(293,89,vial,.93);
const verify = at(73,91,vial,1.05) + at(224,90,syringe(false),1.04,-18);

export const moduleArt = {
  "module-sample": sample,
  "module-sequence": sequence,
  "module-prediction": predict,
  "module-haemolysis": haemolysis,
  "module-label": mockLabel,
  "module-setup": setup,
  "module-dose": dose,
  "module-dilution": dilution,
  "module-infusion": infusion,
  "module-remaining": remaining,
  "module-oxygen": oxygen,
  "module-audit": audit,
  "module-verify": verify,
};
