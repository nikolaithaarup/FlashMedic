// Original diagrams for the assessment prompts. Only the supplied inputs
// are depicted. Units and labels are native text in visuals/assessment.ts.
const ink = "#173F4B", teal = "#13998D", cyan = "#71CADD", red = "#DC5866";
const white = "#FFFFFF", amber = "#F3B44E", mint = "#A2E3D3", none = "none";
const many = (n, item) => Array.from({ length: n }, (_, i) => item(i)).join("");
const group = (x, y, children, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${children}</g>`;
const path = (d, fill = none, stroke = ink, width = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle = (cx, cy, r, fill, stroke = ink, width = 3) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const box = (x, y, w, h, fill, radius = 4, stroke = ink, width = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dash = d => `<path d="${d}" stroke="${ink}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
const forward = (x, y, w) => path(`M${x} ${y}h${w}m-9 -9l9 9 -9 9`, none, ink, 4);
const heart = path("M0 39C-8 29 -49 5 -46 -19C-43 -45 -11 -47 0 -29C13 -47 43 -45 46 -19C49 5 8 29 0 39Z",red)
  + path("M-30 -15Q-27 -25 -19 -24",none,white,5);
const twoHours = circle(0,0,60,white) + path("M0 0V-56A56 56 0 0 1 48.5 -28Z",mint,none) +
  many(12,i => `<g transform="rotate(${i*30})">${path("M0 -52v7",none,ink,i%3 ? 2 : 4)}</g>`) +
  path("M0 -40V0L34.6 -20",none,ink,5) + circle(0,0,6,amber);
const unit = (value, color) =>
  box(-34,-58,68,116,white,5) + box(-30,54-108*value,60,108*value,color,2,none) +
  many(11,i => path(`M-33 ${54-i*10.8}h${i%5===0?18:9}`,none,ink,2.4)) + path("M-40 -58H40M-38 58H38");

// Left, heart rate. Right, the volume of a single beat on a common scale.
const output = (rate, volume) => group(94,96,
  path("M-66 0A66 66 0 0 1 66 0V34H-66Z",white) +
  many(8,i => `<g transform="rotate(${-90+i*180/7})">${path("M0 -60v10")}</g>`) +
  `<g transform="rotate(${-90+rate*180/140})">${path("M0 3V-44",none,ink,5)}</g>` +
  circle(0,0,6,amber) + group(0,19,heart,.29)) + group(265,90,unit(volume/60,red));

// Compare the *inputs* to a reference level. Do not plot oxygen delivery.
const redCell = circle(0,0,14,red) + circle(0,0,6,"#F7A199",none);
const oxygen = (hb,flow) => {
  const meter = (index,value,color,icon) => {
    const y = 55+index*72;
    return group(51,y,icon) + box(91,y-14,240,28,white) +
      box(94,y-11,180*value,22,color,3,none) + path(`M${94+180*value} ${y-15}v30`);
  };
  return meter(0,hb,red,group(-10,6,redCell)+group(10,-6,redCell)) +
    meter(1,flow,teal,forward(-21,0,42)+path("M-17 -10H0M-17 10H0")) +
    dash("M274 18V162");
};

// The two areas of a breath are proportional. A hatch distinguishes the
// stated dead space without requiring colour vision.
const breath = (tidal,dead) => {
  const w = 298 * dead/ tidal;
  return group(180,46,path("M-6 -26V-1L-21 7M6 -26V-1L21 7",none,ink,5)
    +path("M-17 -17Q-42 -16 -46 15Q-49 32 -29 25L-17 21Q-11 20 -12 7V-11Q-12 -17 -17 -17Z",cyan)
    +path("M17 -17Q42 -16 46 15Q49 32 29 25L17 21Q11 20 12 7V-11Q12 -17 17 -17Z",cyan)) +
    path("M31 100V89H329V100",none,ink,3) +
    box(31,110,298,38,cyan,2) + box(31,110,w,38,amber,2) +
    many(Math.floor((w-10)/13), i=>path(`M${37+13*i} 142l10 -26`,none,ink,2.5));
};

const vehicle = box(0,5,74,34,white,6)+path("M46 6V-7H68L83 9V34H46Z",cyan) +
  path("M20 14V30M12 22H28",none,teal,6) +
  circle(17,39,9,ink)+circle(65,39,9,ink);
const speed = group(40,25,vehicle)+group(40,99,vehicle)+forward(146,46,87)+forward(146,120,174);
// The lap belt and its position, without guessing what lies underneath.
const seatbelt = box(69,14,207,155,"#B2D5DD",16) +
  path("M117 154L121 105L105 59Q101 33 130 23L155 17Q177 51 203 17L225 24Q250 30 242 64L230 106L236 154Z",white) +
  path("M89 9L236 138M106 127L236 139",none,ink,18)+path("M89 9L236 138M106 127L236 139",none,teal,11)+
  box(224,124,27,24,white)+box(230,130,15,12,red,2,ink,2);
const cuff = path("M25 25Q91 24 171 42C213 45 220 54 260 48Q281 35 301 44L329 63Q344 79 323 85L287 81L267 89L195 103Q170 112 149 105L25 121", "#F5C2A2") +
  path("M164 55Q155 71 169 91M277 66L288 80M261 52L275 61") +
  path("M52 22Q95 16 127 32V115Q90 126 52 122Z",teal) +
  path("M70 31V114M109 33V110",none,white,3) +
  path("M97 121C107 172 183 171 222 139",none,ink,6) +
  box(219,112,92,54,white,10)+box(231,122,42,33,mint,4)+circle(291,138,8,teal);

const vial = box(-25,-57,50,18,teal) + path("M-19 -39V-29L-33 -15V48Q-33 57 -24 57H24Q33 57 33 48V-15L19 -29V-39Z",white) +
  box(-29,8,58,45,cyan,4,none) + box(-33,-8,66,33,white) + path("M-9 9H9M0 0V18",none,teal,6);
const unfilledSyringe = path("M-95 0H-57M59 0H93M93 -15V15",none,ink,4) +
  box(-72,-6,15,12,teal) + box(-57,-18,116,36,white) +
  many(9,i=>path(`M${-49+11*i} -18v${i%2 ? 8:14}`,none,ink,2.5)) +
  path("M59 -27V27",none,ink,4);
const distribution = group(92,88,path("M-30 56V17Q-48 21 -49 0V-8Q-49 -21 -30 -21H30Q49 -21 49 -8V0Q48 21 30 17V56Z",mint)+
  circle(0,-43,18,white)+many(6,i=>circle((i%2)*24-12,Math.floor(i/2)*24-8,6,teal,ink,2))) +
  group(248,88,box(-24,-54,48,113,white,19)+box(-28,-60,56,19,red)+
    path("M-20 1H20V36Q20 55 0 55Q-20 55 -20 36Z",amber,none)+
    circle(-7,17,5,teal)+circle(8,33,5,teal));
const interval = group(54,85,vial,.72)+many(3,i=>group(137+82*i,85,twoHours,.47))+
  many(3,i=>forward(85+i*82,85,16));
const travel = group(43,55,box(-25,-13,50,36,white)+path("M-9 -14V-23H9V-14M-9 5H9M0 -4V14",none,teal,5))+
  group(118,34,vehicle)+group(288,55,box(-27,-24,54,49,white)+path("M-9 -10H9M0 -19V-1",none,teal,5)+box(-8,9,16,16,cyan,0))+
  // The three widths correspond to 10, 25 and 15 minutes.
  box(20,103,64,32,amber,2)+box(84,103,160,32,cyan,2)+box(244,103,96,32,mint,2)+
  many(11,i=>path(`M${20+i*32} 135v8`));

const iconArray = (cols,rows,n,pitch,r) => many(rows*cols,i=>{
  const x = (i%cols-(cols-1)/2)*pitch, y=(Math.floor(i/cols)-(rows-1)/2)*pitch;
  return i<n ? box(x-r,y-r,2*r,2*r,red,1,ink,1.3) : circle(x,y,r,white,ink,1.3);
});
const sensitivity = many(50,i=>{
  const x = 45+i%10*30, y=30+Math.floor(i/10)*30;
  return circle(x,y,11.7,i<45?mint:white,ink,2)+
    path(`M${x-6} ${y}h12`+(i<45?"m-6 -6v12":""),none,ink,3);
});

// Only a baseline is shown. Neither the mean nor the range appears in
// the picture. The visible labels give the observations in the same order.
const bars = values => {
  const width = 298 / values.length;
  return path("M21 21V154H340") + values.map((value,i)=>{
    const h = value*125/Math.max(...values);
    return box(32+i*width,154-h,width-12,h,cyan,3);
  }).join("");
};
const axis = (start,count,pitch) => path(`M${start} 123h${count*pitch}`) +
  many(count+1,i=>path(`M${start+i*pitch} 116v14`,none,ink,2));
const quartiles = axis(30,12,25)+box(155,57,100,41,mint,2) +
  path("M155 45V109M255 45V109",none,ink,4);
const outlier = many(2,i=>group(0,i*68,axis(24,8,39)+
  many(6,j=>circle(24+(4+j)*7.8,100,3.25,teal,ink,1.25))+
  group(24+(i===0?10:38)*7.8,100,box(-3,-8,6,16,amber,1,ink,2)+
    path("M0 -15L-7 -26H7Z",amber,ink,2))));
// Centre -1, +2, +5 at the correct distances. Zero has a dashed guide.
const confidence = axis(28,8,38)+dash("M104 27V151") +
  path("M66 64H294M66 47V81M294 47V81",none,ink,5)+circle(180,64,12,amber);

export const assessmentArt = {
  "assessment-pump": output(110,50),
  "assessment-flow": output(100,35),
  "assessment-oxygen": oxygen(.5,1),
  "assessment-anaemia": oxygen(.8,1.25),
  "assessment-transport": oxygen(.8,.75),
  "assessment-breath": breath(350,150),
  "assessment-breath-even": breath(500,250),
  "assessment-breath-low": breath(200,150),
  "assessment-water": group(74,90,unit(1200/1500,cyan)) + group(180,90,unit(1,amber)) + group(286,90,unit(500/1500,teal)),
  "assessment-speed": speed,
  "assessment-seatbelt": seatbelt,
  "assessment-cuff": cuff,
  "assessment-life": interval,
  "assessment-dose": group(63,90,vial)+ group(228,92,unfilledSyringe),
  "assessment-distribution": distribution,
  "assessment-travel": travel,
  "assessment-risk": group(180,90,iconArray(15,10,6,15.5,5.6)),
  "assessment-relative": group(91,90,iconArray(10,10,8,14,5.6))+forward(169,90,22)+group(269,90,iconArray(10,10,6,14,5.6)),
  "assessment-positive": sensitivity,
  "assessment-mean": bars([3,4,5,6,12]),
  "assessment-range": bars([2,3,4,6,15]),
  "assessment-quartiles": quartiles,
  "assessment-outlier": group(0,-47,outlier),
  "assessment-confidence": confidence,
  "assessment-presentation": bars([4,5,6,7,8,9,24]),
};
