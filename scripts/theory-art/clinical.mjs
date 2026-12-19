// Original line drawings for the FlashMedic clinical topics. The renderer adds
// the interactive key in Danish. Coordinates are in the same 360×180 frame.
// Comparisons are schematic, not clinical waveforms or calibrated instruments.
const ink = "#173F4B", green = "#13998D", mint = "#A7E6D8", blue = "#71CADD";
const white = "#FFFFFF", red = "#DC5866", pink = "#FFB5A9", gold = "#F3B44E";
const sand = "#F8D2AF", plum = "#784C6E", grey = "#9BB6BC", navy = "#265C6A";

const path = (d, fill = "none", stroke = ink, w = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const dot = (x, y, r, fill, stroke = "none", w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const oval = (x, y, rx, ry, fill, stroke = ink, w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const box = (x, y, w, h, radius, fill, stroke = ink, width = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const at = (x, y, drawing, scale = 1, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${drawing}</g>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const arrow = (x, y, length, angle = 0, stroke = ink) =>
  at(x, y, path(`M0 0H${length}m-9 -8 9 8-9 8`, "none", stroke, 4), 1, angle);
const divider = path("M180 18V162", "none", grey, 2);
const split = (a, b) => divider + at(90, 90, a, 1.18) + at(270, 90, b, 1.18);
const strip = (a, b, c) => at(60, 90, a) + at(180, 90, b) + at(300, 90, c);
const triad = (a, b, c) => strip(a, b, c) + repeat(2, i => dot(120 + i * 120, 90, 3, grey));
const orbit = (a, b, c) => strip(a, b, c) + arrow(108, 90, 20) + arrow(228, 90, 20);
const pulse = path("M-43 0h8q5-9 10 0h7l5 8 6-37 8 49 6-20h7q9-19 18 0h11", "none", mint, 3.6);
const monitor = box(-50,-37,100,74,9,navy) + box(-43,-30,86,48,4,ink,"none")
  + at(0,-4,pulse,.88) + dot(34,27,4,gold) + path("M-37 27h18m8 0h8","none",white,4);
const eye = (size = 8) => path("M-45 0Q0-51 45 0Q0 51-45 0Z",white) +
  dot(0,0,20,blue,ink) + dot(0,0,size,ink) + dot(6,-6,4,white) + path("M-31-23Q-6-40 24-29");
const speak = path("M-39-32H28Q41-32 41-18V7Q41 21 29 21H2L-15 36V21H-29Q-41 21-41 7V-19Q-41-32-39-32Z",white)
  + repeat(3, i => dot(-18+18*i,-5,5,green));
const response = at(-13,-12,speak,.78) + at(12,14,speak.replace(white,mint),.82);
const record = box(-34,-43,68,88,6,white) + box(-15,-48,30,13,4,blue)
  + repeat(3,i => at(-21,-17+21*i,dot(0,0,4,i===1?red:green)+path("M12 0H42")));
const phone = box(-26,-46,52,92,9,navy) + box(-21,-39,42,70,4,white)
  + path("M-16-18l8-5 7 11-5 5Q-4 0 5 4l5-5 9 8-7 8Q-12 9-16-18Z",green)
  + path("M-5 38h10","none",white);
const clock = (hour = 10, minute = 0) => dot(0,0,40,white,ink) +
  repeat(12,i => at(0,0,path("M0-34v5","none",grey,2.4),1,i*30)) +
  at(0,0,path("M0 0V-21","none",ink,5),1,hour*30+minute/2) +
  at(0,0,path("M0 0V-29","none",red,4),1,minute*6) + dot(0,0,4,ink);
const stopwatch = box(-8,-52,16,13,3,gold) + path("M29-29l8-8") + clock(12,7);
const lens = dot(-9,-7,31,white,ink,4) + path("M12 16l25 24","none",ink,11) +
  path("M-30-10Q-28-25-14-26","none",blue,5);
const drop = (colour = blue) => path("M0-25C-7-10-19 2-17 11C-14 30 14 30 17 11C19 2 7-10 0-25Z",colour)
  + path("M-10 9q0 6 6 8","none",white,3);
const disc = oval(0,0,17,11,red,"#893745",2) + oval(0,0,10,5,"#A5364B","none")
  + path("M-11-4Q-4-10 6-7","none",pink,2);
const lungs = path("M-8-28Q-12-43-25-30C-37-19-49 14-44 32Q-42 45-28 38L-12 32Q-4 30-5 18Z",pink)
  + path("M8-28Q12-43 25-30C37-19 49 14 44 32Q42 45 25 39L12 34Q4 33 11 22Q20 11 6 4Z",pink)
  + path("M-5-48V-12L-27 4L-21 11L0-4L21 11L27 4L5-12V-48Z",mint)
  + path("M-4-40h8m-8 9h8m-8 9h8m-28 28-11-3m11 3-2 17m50-17 11-3M24 6l2 17","none",ink,2.3);
const heart = path("M0 38C-5 32-43 7-42-17C-41-40-14-45 0-25C14-45 41-40 42-17C43 7 5 32 0 38Z",red)
  + path("M-31-15Q-29-28-19-28","none",white,4);
const aed = path("M-22-35V-49H22V-35","none",ink,7) + box(-47,-37,94,83,12,green)
  + at(0,4,heart.replace(red,white),.78) + path("M1-16H16L5 0H13L-8 23L-3 6H-12Z",gold,ink,2);
const sheet = box(-52,-36,104,72,5,white) + repeat(6,i=>path(`M-50 ${-25+10*i}h100`,"none",pink,1))
  + repeat(9,i=>path(`M${-40+10*i} -35v70`,"none",pink,1)) + at(0,3,pulse.replace(mint,ink));
const profile = (skin = sand) => path("M-28 45V28C-46 6-34-37-2-41C21-43 31-23 30-11L40 6L30 9L29 21Q28 30 10 28L9 45Z",skin)
  + dot(18,-10,3.8,ink) + path("M-9-4Q-19-9-15 2L-9 9M30 15H20");
const ampoule = path("M-8-47H8Q13-39 6-25V-14Q6-10 14-5L15 41Q14 46 8 46H-8Q-15 46-15 41V-5Q-6-10-6-14V-25Q-13-39-8-47Z",white)
  + path("M-7-22H7","none",red,4) + box(-11,1,22,40,3,blue,"none")
  + box(-15,8,30,20,1,white) + path("M-8 17H8","none",green,4);
const tablet = dot(0,0,14,white,ink,2.5) + path("M-8 8L8-8","none",grey,2.5);
const blister = (remaining = 3) => box(-35,-48,70,96,6,white)
  + repeat(6,i=>at(-16+i%2*32,-31+Math.floor(i/2)*31,i<remaining?tablet:dot(0,0,13,grey,navy,2),.9));
const bottle = box(-16,-42,32,20,3,white) + box(-22,-47,44,16,4,green) + box(-32,-26,64,69,11,"#875038")
  + box(-31,-13,62,38,1,white) + path("M-19-2h38m-38 13h25","none",navy,4);
const thermometer = path("M-9 13V-36A9 9 0 0 1 9-36V13A17 17 0 1 1-9 13Z",white)
  + dot(0,27,12,red) + path("M0 24V-19","none",red,7)
  + path("M13-34h11M13-19h7M13-4h11");
const infant = path("M-37 6Q-29-18 17-12C52-8 49 31 16 48Q-2 60-22 44Q-42 25-37 6Z",mint)
  + dot(-2,-18,27,sand,ink) + path("M-13-40C-5-52 10-44 1-39M-12-13q3-4 7 0m5 0q4-4 8 0")
  + oval(-1,-3,4,3,white) + path("M-35-2L23 40M35-6L-14 39", "none", navy, 4);
const child = (eyesClosed=false) => path("M-36 45Q-38 20-12 18H14Q38 22 36 45Z",blue)
  + dot(-30,-4,7,sand,ink) + dot(30,-4,7,sand,ink) + dot(0,-9,32,sand,ink)
  + path("M-32-11Q-42-49 0-45Q36-47 32-12Q15-14 6-27Q2-18-10-22Q-23-11-32-11Z",navy)
  + (eyesClosed ? path("M-20-4q6 5 12 0M8-4q6 5 12 0") : dot(-13,-5,4,ink)+dot(13,-5,4,ink))
  + path("M-6 10q5-3 12 0");
const cell = dot(0,0,40,"#DBD9F0",plum) + dot(-5,-1,26,plum)
  + repeat(8,i=>at(0,0,dot(0,-33,2.8,white),1,i*45));
const antibody = path("M-10-10L0 0L10-10M0 0v15","none",ink,5);
const rod = box(-17,-8,34,16,8,mint) + dot(-8,0,2,navy)+dot(1,-1,2,navy)
  + path("M17 0q6-7 9-1t10-1","none",green,2);
const colony = at(-22,-19,rod,.92,25)+at(10,-6,rod,1,-29)+at(-14,15,rod,.84,30)+at(19,24,rod,.76,-27);
const glove = path("M-25 43V31L-43-6Q-47-17-35-14L-25 0V-31Q-24-44-14-37L-11-9V-42Q-5-53 1-43L3-10L6-37Q11-46 17-35L16-6L23-27Q30-36 34-25L29 15Q29 23 22 32V43Z",blue)
  + path("M-24 32H22M-23 2Q-8-2-5 13");
const pump = box(-36,-20,53,64,8,white) + box(-19,-34,19,14,1,mint)
  + path("M-10-34v-10h34v6","none",ink,5) + at(26,-15,drop(),.48)
  + path("M-9-3v29M-23 11h28","none",green,7);
const bed = path("M-59 24H59M-56 7V39M56 19V39","none",ink,6)
  + path("M-50-19L-5 11H57V20H-4L-55-11Z",blue)
  + dot(-33,-23,10,sand,ink) + path("M-26-16L-13-24L12-4H50Q56-3 56 10H-4Z",white);
const receptor = path("M-47 5H-20L-18 23Q0 40 18 23L20 5H47V27H29L22 40H-22L-29 27H-47Z",mint)
 + path("M-19-6V14Q0 38 19 14V-6L12 0V12Q0 26-12 12V0Z",blue) + dot(0,-22,13,gold,ink);
const microbes = path("M-51 11h102v21h-102Z",sand)
  + repeat(4,i=>box(-51+i*25.5,26,25.5,19,6,pink))
  + at(-31,0,rod,.94) + at(15,-3,rod,.92,-22) + at(-5,-30,rod,.91,12);

// Cross sections, specific observations and time series.
const tube = (d, colour, w) => path(d,"none",ink,w+5) + path(d,"none",colour,w);
const smallGrid = repeat(9,i=>path(`M${18+40*i} 24v132`,"none","#B4DAD9",1.5))
  + repeat(4,i=>path(`M18 ${30+40*i}h320`,"none","#B4DAD9",1.5));
const rhythmRows = (a,b) => box(-63,-50,126,100,10,ink)
  + path(`M-53 -22${a}`,"none",mint,2.7) + path(`M-53 24${b}`,"none",white,2.7);
const trace = (segments, slope) => segments.map((n,i)=>`l${slope} ${n-(segments[i-1]??0)}`).join("");
const bronchus = radius => dot(0,0,57,pink,ink) + repeat(12,i=>at(0,0,oval(0,-49,7,3,red,"none"),1,i*30))
  + dot(0,0,41,sand,ink,2) + dot(0,0,radius,white,ink) + dot(0,0,Math.max(3,radius*.32),blue,navy,2);
const flowBed = (narrow, wide) => tube("M26 90H135L215 47H327",pink,narrow)
  + tube("M135 90L215 133H327",pink,wide) + path("M28 90H135L161 76M135 90L160 104","none",pink,narrow)
  + at(57,90,disc,.86) + at(106,90,disc,.86,18) + at(213,47,disc,.83,-13)
  + at(247,133,disc,.8,17) + at(294,133,disc,.82,-24);
const cprTrace = (recoil) => smallGrid + path("M18 45H342","none",navy)
  + path("M18 135H342","none",grey,2) +
  path(recoil
    ? "M18 45H31C50 45 45 134 72 134S96 45 118 45H134C156 45 154 134 182 134S207 45 231 45H245C264 45 266 134 290 134S314 45 342 45"
    : "M18 45H31C50 45 45 134 72 134S96 81 118 81H134C156 81 154 134 182 134S207 81 231 81H245C264 81 266 134 290 134S314 81 342 81",
    "none",ink,7) + repeat(3,i=>dot(72+109*i,134,7,red,ink,2));
const raised = path("M-54-9H54V35H-54Z",sand)
  + repeat(5,i=>box(-54+21.6*i,19,21.6,22,6,pink))
  + path("M-54-9H-42Q-34-41-14-26Q-1-25 9-9H18Q29-25 42-9H54",pink,ink);
const cutaneous = (press) => box(-62,-42,124,84,20,"#D99371") +
  repeat(11,i=>dot(-40+(i*29%88),-29+(i*17%57),i%3+2.7,"#822C4C")) +
  (press ? dot(0,0,49,"#FFFFFF33",navy,5)+dot(0,0,42,"none",white,2) : "");
const oximeter = path("M19 150L150 138Q173 134 174 111Q174 92 148 90L75 86L19 81",sand)
  + box(122,99,42,19,9,"#FFEBDC",ink,2)
  + path("M74 81l-3 19m6 22 3 19","none","#865C42",2)
  + box(87,58,108,32,8,navy) + box(87,139,108,24,8,navy)
  + path("M150 91v47","none",red,7) + path("M170 58Q180 17 251 39","none",ink,5)
  + box(218,30,123,110,14,ink) + path("M229 63q12 8 18-11l7 5q8 11 17 6t12-11l8 6q7 10 16 6t11-12l10 8","none",mint,3)
  + path("M229 110l12-5 8 4 9-6 8 4 12-1 16 4 7-6 13 3 13-6","none",gold,3);
const pads = (pressed) => box(-63,34,126,13,6,navy)
  + path(pressed?"M-55 33Q-58-9-27-6Q-5-3 27-6Q58-9 55 33Z":"M-55 33Q-56-34 0-28Q56-34 55 33Z",sand)
  + at(0,pressed?-6:-28,path("M-20-39L-20-12Q-21-3-15 0H2Q8-3 13-5L34-6Q38-7 35-12L15-20L13-39Z",blue)
    + path("M-20-25Q-23-15-17-12H-2L21-14L32-17Q36-19 32-23L10-25L9-39",mint)
    + path("M10-25H-4M7-20H27M12-9H29","none",navy,2))
  + (pressed ? arrow(-38,-51,28,90) : arrow(-41,-20,32,-90));
const incomplete = path("M117 45H144M130 45V81M117 81H144","none",red,4);
const cap = box(-25,-8,50,16,8,white) + path("M0-8H17A8 8 0 0 1 17 8H0Z",red);
const clot = path("M-55-33H55V33H-55Z",white)
  + path("M-55-33H55M-55 33H55","none",red,7)
  + repeat(6,i=>at(-24+i*10,-3+12*(i%2),disc,.69,i*31)) +
  repeat(5,i=>path(`M${-45+i*13}-29l26 57m-3-57-25 57`,"none",navy,2.5));
const target = dot(0,0,45,mint,ink)+dot(0,0,29,white,ink)+dot(0,0,14,gold,ink);
const person = (h=1, c=blue) => at(0,0,
  dot(0,-36,12,sand,ink) + path("M-28 11L-21-15Q0-25 21-15L28 11 17 14 12-1 11 9H-11L-12-1-17 14Z",c)
  + path("M-11 9L-14 40H-4L0 19L4 40H14L11 9Z",navy),h);
const rug = path("M14 137H343V158H14Z",mint) + repeat(16,i=>path(`M${22+20*i} 141l-5 13`,"none",green,2));
const wrapped = rug + dot(67,110,25,sand,ink) + path("M81 86Q146 48 200 88L295 104Q321 112 323 136H80Z",gold)
  + path("M103 80L121 135M136 73L159 135M182 80L200 135M225 93L244 135M264 100L283 135","none","#A86625",3)
  + path("M25 42H126Q152 40 136 23Q127 15 119 27M48 56H93M280 47h49","none",navy,4)
  + path("M259 22V93","none",green,8) + path("M229 38h23m-23 23h23","none",green,3);
const temp = (warm) => (warm ? dot(0,0,29,gold,ink) + repeat(8,i=>at(0,0,path("M0-38v-11","none",ink,4),1,i*45))
  : repeat(6,i=>at(0,0,path("M0 0V-45M-12-33L0-21 12-33","none",navy,5),1,i*60)));
const rupture = box(25,82,310,65,21,pink)
  + repeat(14,i=>path(`M${43+21*i} 92v45`,"none",red,4))
  + path("M26 112H334M26 128H334","none",ink,2)
  + path("M123 71L140 94 163 75 182 97 202 77 219 93 237 73","none","#E9F4F2",10)
  + repeat(7,i=>dot(138+(i*41%93),23+(i*25%50),i%2?7:4,i%2?plum:gold,ink,2));
const scale = (theta) => box(-53,-46,106,92,16,white) +
  path("M-29-24Q0-44 29-24L17-3H-17Z",mint) + at(0,-6,path("M0 0v-22","none",red,4),1,theta)
  + repeat(2,i=>box(i?10:-40,8,30,27,6,blue,navy,2));
const gas = at(88,90,lungs,1.52) + at(133,40,arrow(0,0,78,-2,green)) + at(213,136,arrow(0,0,80,180,navy))
  + at(275,90,disc,2.2,-21) + at(239,48,disc,1.32,25) + at(312,132,disc,1.48,-17);
// Squeezable ventilation bag, valve and facemask in profile.
const bag = box(-56,-22,14,24,3,navy)
  + path("M-47 -23C-34 -47 7 -45 22 -21L22 1C4 21 -34 23 -47 1Z",blue)
  + path("M-33 -23Q-18 -34 2 -25","none",white,4)
  + path("M-35 -4Q-16 7 8 -4","none",navy)
  + box(20,-22,21,24,4,white) + box(30,0,13,16,3,navy)
  + path("M29 12H44Q56 24 61 38H12Q19 22 29 12Z",mint)
  + box(8,35,57,9,4,white);
const beam = path("M-49-10H49V10H-49Z",gold) + path("M-49 10L-31-10M-20 10L-2-10M9 10L27-10","none",ink,6);
const rise = box(24,22,312,136,16,ink)
  + path("M44 130H73V105Q73 95 85 95L99 97V130H133V91Q133 81 145 81L159 85V130H192V67Q192 57 204 57L218 61V130H250V49Q250 39 262 39L276 43V130H316","none",mint,5);

// These schematics use the anatomical orientation in the source lessons.
const aorticArch = tube("M135 130V82C135 18 225 18 225 82V147",red,28)
  + tube("M156 48L149 19M183 40V18M206 50L220 22",red,10)
  + path("M143 55Q180 17 217 56","none",red,12)
  + tube("M225 141L205 162M225 141L245 162",red,11)
  + path("M225 130V145","none",red,15)
  + path("M129 91V76Q129 69 132 64M232 80V115","none",pink,4);
const bareLeg = path("M-23-58L11-58Q19-42 23-25Q23-8 12 23L28 38Q45 44 44 53H1Q-13 51-12 30L-25-3Z",sand);
const leg = (swelling) => (swelling ? at(0,0,bareLeg,1.08) : bareLeg) + (swelling ? path("M-24-19Q-40-8-28 15M25-19Q37-8 25 15","none",plum,5)
    : path("M23-16L-25 2L-15 28L17 14Z",white)+path("M-20 11L18-3M-16 20L16 7","none",grey,2));
const belly = path("M-49-56Q-36-16-47 8L-52 50Q0 68 52 50L47 8Q36-16 49-56Z",sand)
  + path("M-3 1Q0 6 3 1","none","#865C42",3);
const placentaBarrier = box(17,21,326,56,16,pink)
  + box(17,103,326,56,16,blue)
  + repeat(11,i=>box(19+i*29,78,29,24,7,white))
  + at(53,50,disc,1.3,-19)+at(284,137,disc,1.28,23)
  + at(133,128,disc,.86,23)+at(227,48,disc,.88,-19)
  + arrow(93,39,97,90,navy)+arrow(261,142,99,-90,ink);
// Close views and comparisons for the teaching diagrams. The sequence or
// comparison remains the source of the full explanation in the player.
const thrombus = path("M-16-3Q-14-14-5-9Q3-16 9-7Q20-7 16 2Q21 9 10 12Q0 17-5 10Q-18 15-16-3Z",plum,ink,2.4)
  + path("M-10-3L-5-5M4 5L9 4","none",pink,2.8);
const deepVein = bareLeg + path("M-7-56C10-33-10-18-1 25Q3 40 14 43","none",navy,14)
  + path("M-7-56C10-33-10-18-1 25Q3 40 14 43","none",blue,9)
  + at(-2,-5,thrombus,.66,-80);
const pulmonaryBranch = tube("M-37 52V14Q-37-4 3-4L38-27",blue,21)
  + tube("M3-4L40 17",blue,17) + path("M-13-4H3","none",blue,18) + at(3,-4,thrombus,.94,-16);
const embolusRoute = orbit(deepVein,
  heart + path("M0-25C-14-45-41-40-42-17C-43 7-5 32 0 38Z",blue) + at(-17,-8,thrombus,.54,-34),
  pulmonaryBranch);
const ventricularLoad = path("M84 136Q13 105 18 62C24 24 93 29 104 73Q114 111 84 136Z",blue)
  + path("M78 120C31 96 24 49 58 51Q104 55 78 120Z",white)
  + path("M281 136C243 108 241 56 270 42Q343 17 337 84Q328 113 281 136Z",pink)
  + path("M287 104Q273 65 298 63Q319 62 311 81Q309 92 287 104Z",white)
  + tube("M137 64H226",blue,32) + at(182,64,thrombus,1.23)
  + arrow(116,99,44,0,navy)+arrow(211,99,23,0,navy)
  + at(53,76,disc,.61,51)+at(73,91,disc,.55,-15)+at(297,80,disc,.49,-41);
const arteryLayers = dot(91,90,73,sand,ink)+dot(91,90,60,pink,ink)+dot(91,90,39,gold,ink)
  + dot(91,90,31,white,ink) + repeat(13,i=>at(91,90,oval(0,-50,8,2.8,red,"none"),1,i*360/13))
  + at(88,80,disc,.9,-21)+at(96,102,disc,.66,27)
  + path("M135 32L205 18M122 91L205 158","none",navy,2.4)
  + box(205,18,134,41,5,sand)+box(205,59,134,58,4,pink)+box(205,117,134,41,4,gold)
  + repeat(3,i=>path(`M216 ${29+9*i}q8-7 18 0t18 0t18 0t18 0t18 0t18 0`,"none","#996054",2.5))
  + repeat(3,i=>repeat(3,j=>oval(227+i*43,71+j*17,15,4,red,"none")))
  + repeat(4,i=>box(209+i*32,127,29,25,8,white,ink,2)+oval(224+i*32,139,7,3,plum,"none"));
const aneurysm = path("M-24-64H24C24-31 50-37 50 0S24 31 24 64H-24C-24 31-50 37-50 0S-24-31-24-64Z",sand)
  + path("M-15-64H15C15-28 41-34 41 0S15 28 15 64H-15C-15 28-41 34-41 0S-15-28-15-64Z",pink)
  + at(0,0,disc,.91,30);
const dissection = box(-30,-64,60,128,3,sand)+box(-21,-64,42,128,1,pink)
  + path("M21-42Q1-24 3-7Q5 28 21 41Q29-12 21-42",red)
  + path("M21-39Q18-32 14-30","none",pink,7) + at(-6,-18,disc,.75,-62)
  + at(16,3,disc,.42,87) + path("M19-64V-44M19 41V64");
const arterialTear = box(-42,-64,60,128,3,sand)+box(-33,-64,42,128,1,pink)
  + path("M4-17L15-9L21-14L26-10V13L17 8L10 15L1 8",pink,"none")
  + path("M8-17L15-9L21-14M9 15L16 8L21 12")
  + at(39,9,drop(red),.75,-44) + at(-12,39,disc,.74,-31);
const cuff = path("M24 50Q95 9 147 32L290 86Q318 108 304 135Q295 150 264 145L87 108L30 123",sand)
  + path("M103 32L95 108M238 82L220 134","none","#976255",2.3)
  + path("M63 36Q96 17 146 29L135 130Q89 116 51 129Z",navy)
  + path("M59 65Q100 56 141 67L138 96Q96 83 56 92Z",white)
  + repeat(8,i=>path(`M${65+i*10} ${i<2?64:62}l-1 ${i%2?7:13}`,"none",ink,2))
  + path("M88 115Q116 167 186 157Q272 155 274 116","none",ink,6)
  + dot(276,72,48,white,ink,4) + repeat(9,i=>at(276,72,path("M0-37v8"),1,-120+i*30))
  + path("M276 72L254 57","none",red,5)+dot(276,72,6,ink);
const conduction = path("M54 26Q124 4 175 31Q232 4 304 26V56Q262 81 181 59Q122 77 54 56Z",pink)
  + path("M55 103Q114 90 177 104Q236 90 301 104Q278 154 178 166Q79 154 55 103Z",pink)
  + path("M178 31V59M178 107V163")
  + path("M82 42H133L178 72L223 42H270M178 92V119M113 136L178 119L239 136","none",navy,6)
  + repeat(4,i=>dot([82,270,113,239][i],i<2?42:136,6,mint,ink,2))
  + dot(178,81,18,gold,ink) + path("M173 73v16M183 73v16","none",ink,4);
const dissolvingNet = split(clot,
  box(-55,-33,110,66,2,white) + path("M-55-33H55M-55 33H55","none",red,7)
  + at(-29,-8,disc,.75,-41)+at(4,8,disc,.79,25)+at(39,-7,disc,.65,-14)
  + path("M-43-28L-35-9M-21-19L-15-6M-8-27L-13-14M4-26L11-11M30-26L22-10M38-26L44-15M-37 6L-27 28M-14 3L-22 23M-3 15L3 25M19 8L11 26M38 5L30 25","none",navy,3.8));
const painResponse = split(at(-27,9,profile(),.87)+at(21,-25,speak.split("<circle")[0],.84)
  + path("M14-35L25-45L23-35H35L17-17L20-29H9Z",gold,ink,2),
  at(-20,5,profile(),.97) + path("M-9-5H5","none",sand,10) + path("M-7-7q5 6 11 0")
  + path("M28-31Q43-17 28-3M39-39Q62-18 39 5","none",navy,4));
const tightBronchus = dot(0,0,68,pink,ink) + repeat(12,i=>at(0,0,oval(0,-58,10,4,red,"none"),1,i*30))
  + dot(0,0,48,sand,ink) + path("M-23-8Q-28-28-10-21Q0-32 12-21Q37-20 24 4Q28 26 6 20Q-11 38-15 18Q-33 10-23-8Z",white)
  + path("M-24 9Q-14-5-5 1Q7-10 15-2Q22 1 24 4Q28 26 6 20Q-11 38-15 18Q-22 16-24 9Z",mint);
const airwayChanges = at(84,90,bronchus(32) + dot(0,0,19,white)) + arrow(156,90,36,0,navy) + at(271,90,tightBronchus);
const kidneyShape = path("M30-15C41-48-28-64-39-15C-50 38-8 56 21 38Q43 24 23 10Q-2 0 30-15Z",red)
  + path("M33 44V17Q10 10 11 1Q10-10 40-5","none",ink,8)
  + path("M33 44V17Q10 10 11 1Q10-10 40-5","none",gold,3)
  + path("M15-28Q-18-44-25-10Q-31 25 6 27","none",pink,6);
const raas = at(62,90,repeat(5,i=>at(0,0,dot(0,-26,13,gold,ink),1,i*72)) + dot(0,0,14,mint,ink))
  + path("M117 90H159M159 90L191 42H234M159 90L191 138H234","none",navy,4)
  + path("M222 31L234 42L222 53M222 127L234 138L222 149","none",navy,4)
  + at(285,43,dot(0,0,36,pink,ink)+dot(0,0,15,white,ink)+at(0,0,disc,.59))
  + at(285,131,kidneyShape,.85);
const pen = box(-54,-11,94,22,6,navy)+box(-48,-7,34,14,2,white,"none")
  + box(-10,-11,33,22,2,blue) + repeat(4,i=>path(`M${-4+i*6}-10v7`,"none",ink,2))
  + box(39,-7,9,14,2,gold) + path("M48 0H63");
const emptyPlate = dot(0,0,40,white,ink) + dot(0,0,28,"none",grey)
  + path("M-56-33V-8Q-51-3-46-8V-33M-51-33V34M51 34V-32Q41-28 43 2L50 5");
const glucoseGraph = delayed => path("M-62-49V50H63") +
  repeat(8,i=>path(`M${-59+i*16} 13h8`,"none",plum,2.4)) +
  path(delayed ? "M-57-32Q-35-35-3-30C27-23 23 33 55 35" :
    "M-57 32C-29 31-31-37 0-36S25 32 55 34","none",navy,5)
  + dot(55,delayed?35:34,6,red,ink,2)+(delayed?"":dot(-57,32,6,red,ink,2));
const syringe = path("M-52-14V14M-52 0H-26M36 0H61","none",ink,4)
  + box(-31,-10,62,20,2,white) + box(-24,-8,50,16,1,mint,"none")
  + path("M-27-10V10M-35-16V16M31-5H38V5H31M-19-9V0M-8-9V-3M3-9V0M14-9V-3");
const depot = split(at(0,0,tablet,2.53),at(-5,-19,syringe,.89,-32)
  + box(-26,12,72,41,4,white) + path("M-25 23H45M-12 8V16M32 8V16","none",ink,4)
  + repeat(10,i=>dot(-15+12*(i%5),32+11*Math.floor(i/5),3,green)));
const shaking = at(75,90,glove.replace(blue,sand),1.16)
  + path("M25 25L14 38L25 51L14 64M129 43L140 56L129 69L140 82","none",plum,4);
const withdrawal = shaking + at(179,89,drop(),1.1) + at(207,53,drop(),.67) + at(284,92,monitor,1.08);
const upperGut = path("M59 96C41 75 40 14 95 14Q118 14 133 43L149 59L138 62L136 80Q131 91 112 89V104H62Z",sand)
  + dot(118,43,4,ink) + path("M137 69H99Q81 70 86 83L94 111Q103 142 175 130","none",ink,18)
  + path("M137 69H99Q81 70 86 83L94 111Q103 142 175 130","none",pink,12)
  + path("M171 122Q202 124 211 81C217 38 282 29 302 68C326 126 263 158 218 143Q193 135 175 138",pink)
  + path("M234 78Q268 43 288 79M235 89Q257 106 233 126","none","#AE5466",4)
  + path("M114 60H137M111 78H134","none",white,4);
const bloodLoss = box(-29,-45,58,90,12,white) + box(-23,9,46,30,7,pink,"none")
  + path("M-20 1H-10M-20-10H-6M-20-21H-10") + at(4,23,disc,.77,-17);
const vessels = tube("M-40 0H-5L34-27",pink,20) + tube("M-5 0L34 27",pink,26)
  + path("M-13 0H-5L7-8","none",pink,18) + at(28,-23,disc,.62,-36) + at(28,24,disc,.75,41);
const circulationQuestions = split(monitor,at(0,-14,heart,.87) + tube("M-46 36H46",pink,24)
  + at(-31,36,disc,.68)+arrow(-8,36,36,0,navy));
const symptoms = at(65,92,profile(),1.31) + path("M34 14L51 32L58 17L70 36M14 35L24 48L12 53L23 63","none",red,5)
  + at(174,89,eye(),.95) + path("M130 58Q174 20 215 58M135 119Q176 144 218 119","none",navy,3.8)
  + at(285,91,belly,.96) + oval(285,66,34,14,gold,plum);
const membrane = path("M137 164V116C121 98 67 21 181 12C291 21 246 98 222 116V164",pink)
  + path("M158 164Q167 140 157 113Q147 86 135 73C106 14 254 14 225 73Q204 106 202 117Q198 132 202 164",white)
  + path("M168 104C118 68 133 35 179 34C231 33 238 68 192 104",blue)
  + path("M169 104L174 98M192 104L187 98","none",ink,3)
  + at(165,141,rod,.64,-52) + at(188,119,rod,.51,-57) + at(187,151,rod,.46,25)
  + arrow(258,144,80,-90,navy) + at(76,132,colony,.94);
const calf = swollen => path(swollen ?
  "M-21-60Q-38-11-18 29L-20 42Q-31 60-13 60H20Q26 57 21 46L15 30Q39-10 21-60Z" :
  "M-16-60Q-24-11-12 29L-15 42Q-24 60-9 60H16Q22 57 17 46L12 30Q24-10 16-60Z",sand);
const legs = split(at(-27,0,calf(false)) + at(27,0,calf(false)),
  at(-29,0,calf(false)) + at(29,0,calf(true))
  + path("M7 1H52M14-6L7 1L14 8M45-6L52 1L45 8","none",plum,3.5));

const detailFigures = {
  "zzz-embolus": embolusRoute,
  "zzz-load": ventricularLoad,
  "zzz-layers": arteryLayers,
  "zzz-aorta": triad(aneurysm, dissection, arterialTear),
  "zzz-cuff": cuff,
  "zzz-node": conduction,
  "zzz-net": dissolvingNet,
  "zzz-goals": painResponse,
  "zzz-bronchus": airwayChanges,
  "zzz-raas": raas,
  "zzz-meal": split(at(0,0,pen,1,-45),emptyPlate),
  "zzz-glucose": split(glucoseGraph(false),glucoseGraph(true)),
  "zzz-depot": depot,
  "zzz-tremor": withdrawal,
  "zzz-mouth": upperGut,
  "zzz-perfusion": triad(bloodLoss,vessels,heart),
  "zzz-electricity": circulationQuestions,
  "zzz-symptoms": symptoms,
  "zzz-membranes": membrane,
  "zzz-calf": legs,
};

const figures = {
  ...detailFigures,
  aorta: aorticArch + at(87,112,heart,.97),
  leg: split(leg(false),eye()),
  bruise: at(181,93,belly,1.25) + at(220,108,dot(0,0,17,"#B87794",plum,2))
    + path("M289 110H246M259 99L246 110 259 121","none",navy,4),
  view: at(180,88,belly,1.28)+path("M87 7H273V99H87Z",mint)
    + path("M87 94H273M117 120H243","none",green,4)
    + path("M88 128H272V172H88Z",navy) + at(287,68,eye(),.93),
  interval: triad(at(0,0,cap,1.5,-39),clock(9),clock(10)),
  exchange: placentaBarrier,
  expect: split(path("M-22-47Q5-55 16-40V-20Q49-17 42 17Q39 34 15 34L14 54H-24V12Q-37-23-22-47Z",sand)
    + path("M-28-28H18M-26 26Q8 38 39 22L15 54H-24Z",mint),at(0,0,drop(red),1.25)),
  swelling: at(112,90,bareLeg)+at(244,90,leg(true)),

  inspect: triad(response,lungs,eye()),
  reassess: orbit(eye(),target,eye()),
  history: triad(person(),blister(5),record),
  compare: split(speak,eye()),
  watch: split(monitor,at(0,0,profile(),1.08)),
  delivery: flowBed(32,45),
  haemoglobin: split(at(0,0,disc,2,-23),heart),
  uncertain: split(at(-10,6,record)+at(27,-14,lens,.84),response),
  snapshot: strip(clock(9,0),sheet,clock(9,15)) + path("M58 144H304","none",grey,3)
    + repeat(3,i=>dot(58+i*123,144,6,navy)),
  breathless: split(bed,lungs),
  pump: split(heart,lungs),
  systole: split(heart,at(-15,0,drop(red),1.4)+at(20,15,drop(red),.75)),
  quiet: split(bronchus(32),bronchus(8)),
  auscultation: split(lungs,path("M-43-42Q-58 6-23 10Q12 6-3-42M-43-42h9m31 0h-9","none",ink,6)
    + path("M-23 10C-26 56 33 51 30 5","none",green,6)+dot(30,-7,15,white,ink)+dot(30,-7,8,blue)),
  effort: triad(lungs,speak,eye()),
  signal: oximeter,
  gas,
  clues: triad(lungs,thermometer,clock()),
  skin: split(raised,lungs),
  support: triad(phone,ampoule,monitor),
  recognition: strip(profile(),eye(),lungs) + path("M21 25l10-9 10 9 10-9 10 9","none",red,4),
  roles: triad(phone,heart,aed),
  depth: split(pads(false),pads(true)),
  recoil: cprTrace(true)+arrow(108,105,38,-90,green),
  leaning: cprTrace(false)+incomplete,
  rhythms: split(
    rhythmRows(trace([-9,7,-14,8,-8,12,-16,10,-10,5,-11,11,-14,10,-9,4,-12,9],5.9),
      repeat(4,()=> "l7-15 9 30 10-15")),
    rhythmRows("h106", repeat(2,()=> "h6q4-6 8 0h4l4 4 4-17 4 23 3-10h4q5-8 9 0h6"))),
  causes: triad(lungs,drop(red),lens),
  capnography: rise,
  circulation: triad(monitor,eye(),clock()),
  colonisation: at(180,82,microbes,1.94),
  adaptive: at(84,91,cell,1.54)+repeat(6,i=>at(183+i*25,53+i%2*71,antibody,1.22,i*29)),
  germs: split(colony,at(0,0,colony,1.22,-37)),
  hand: split(glove,pump),
  clean: at(90,90,glove,1.35)+divider+at(270,90,box(-53,-41,106,82,8,white)+at(-19,0,ampoule,.73)+at(17,0,ampoule,.73)),
  focus: split(colony,at(-26,-6,heart,.82)+at(26,12,lungs,.82)),
  rash: split(cutaneous(false),cutaneous(true)),
  report: triad(thermometer,record,phone),
  collision: path("M15 139H345","none",navy,4) + path("M29 112V79L44 46H160L195 83L247 93V125H29Z",blue)
    + path("M53 56H93V82H43ZM105 56H155L179 82H105Z",white)
    + repeat(2,i=>dot(78+125*i,124,22,ink)+dot(78+125*i,124,11,white))
    + path("M282 28H333V139H282Z",grey) + at(264,87,path("M-13-15L-6-4-16 3 0 6 6 24 11 9 23 11 16-3 24-17 6-10 0-29Z",gold),1.22),
  trend: split(at(-14,0,monitor,.85)+at(36,28,drop(red),.64),monitor),
  pupils: split(eye(6),eye(14)),
  warmth: wrapped,
  hot: triad(temp(true),thermometer,drop()),
  cold: split(temp(false),thermometer),
  perspiration: box(21,101,318,57,14,sand)+path("M23 118H336","none",red,4)
    + repeat(3,i=>at(80+i*99,80,drop(),.67))
    + repeat(3,i=>arrow(80+i*99,48,27,-90,navy)),
  water: at(179,76,lungs,1.44)+repeat(2,i=>path(`M15 ${121+21*i}q27-18 55 0t55 0t55 0t55 0t55 0t55 0`,"none",navy,6)),
  electric: split(glove.replace(blue,sand),path("M-8-50H33L7-10H34L-20 50L-9 10H-36Z",gold)),
  crush: at(180,66,beam,1.75)+arrow(180,16,26,90)+box(50,100,260,52,22,pink)
    + repeat(12,i=>path(`M${70+i*20} 111v30`,"none",red,5)),
  rupture,
  clearance: smallGrid+path("M25 19V153H340","none",ink,3)
    + path("M30 26C90 106 156 137 328 146","none",green,6)
    + path("M30 26L186 68Q259 91 328 136","none",plum,5),
  target: split(at(0,3,cap,1.72,-43),receptor),
  labels: split(record,at(0,0,ampoule,1.22)),
  follow: orbit(ampoule,clock(),monitor),
  medicine: triad(tablet,ampoule,bottle),
  fibrin: at(180,90,clot,2.05),
  vessel: split(dot(0,0,56,pink,ink)+dot(0,0,23,white,ink)+at(0,0,disc,.74),
    dot(0,0,56,pink,ink)+dot(0,0,44,white,ink)+at(0,-14,disc,1.03,20)+at(11,14,disc,.98,-28)),
  weak: split(blister(1),child()),
  packet: split(blister(1),at(-18,10,bottle)+at(22,-12,lens,.82)),
  ventilate: split(bag,lungs),
  household: at(60,86,profile(),1.13) + at(293,86,profile(),1.13)
    + box(130,53,96,98,11,white)+path("M166 53V22H242","none",navy,14)
    + dot(179,92,22,mint,ink)+path("M179 92L190 80M152 133H204"),
  doses: path("M24 70H333M24 144H333","none",navy,4)
    + repeat(3,i=>at(73+i*32,43,tablet,.88)) + repeat(3,i=>at(73+i*108,117,tablet,.88)),
  clinician: split(at(0,0,profile()),response),
  age: triad(infant,child(),person(1.25,green)),
  care: at(94,90,profile("#CF8F68"),1.36)+at(199,55,speak,.94)+at(265,103,infant,1.08),
  sleep: at(182,90,infant,1.31),
  fever: split(thermometer,child(true)),
  baby: split(infant,thermometer),
  onset: split(child(),stopwatch),
  timing: triad(clock(2,2),clock(2,5),clock(2,8)),
  weight: split(scale(21),scale(-4)),
  loss: triad(child(true),drop(),heart),
  obstruction: split(at(0,0,child(),1.18),at(-17,-9,dot(0,0,17,gold,ink))+at(13,17,box(-18,-16,36,32,5,blue),1,20)),
};
export const clinicalArt = Object.fromEntries(Object.entries(figures).map(([id, drawing]) =>
  [`clinical-${id}`, `<g stroke-linecap="round" stroke-linejoin="round">${drawing}</g>`]));
