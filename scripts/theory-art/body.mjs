// Original schematic artwork for the anatomy and physiology series.
// All coordinates refer to the 360 × 180 artboard. Text and focus targets
// belong to the native player so they keep their size at narrow widths.
const ink = '#173F4B', teal = '#13998D', mint = '#A2E3D3', cyan = '#71CADD', blue = '#417EA4';
const red = '#DC5866', rose = '#F9ABA0', wine = '#983B52', peach = '#F7CFB1', cream = '#FFF1D8';
const gold = '#F3B44E', purple = '#7264A1', white = '#FFF', clear = 'none';
const join = (...parts) => parts.filter(Boolean).join('');
const group = (transform, ...items) => `<g transform="${transform}">${join(...items)}</g>`;
const at = (x, y, item, scale = 1, angle = 0) => group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`, item);
const line = (d, color = ink, width = 3, fill = clear) =>
  `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const form = (d, fill, color = ink, width = 3) => line(d, color, width, fill);
const oval = (x,y,w,h,fill,color = ink,width = 2.5) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x,y,r,fill,color,width) => oval(x,y,r,r,fill,color,width);
const box = (x,y,w,h,r,fill,color = ink,width = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
const times = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
const paint = (coords,fn) => coords.map(args => fn(...args)).join('');
function arrow(x,y,x2,y2,c = ink,w = 4) {
  const d = Math.hypot(x2-x,y2-y);
  return at(x,y,line(`M0 0 H${d-4} M${d-9} -7 L${d} 0 l-9 7`,c,w),1,Math.atan2(y2-y,x2-x)*180/Math.PI);
}
const pipe = (d, color, width = 12) => line(d, ink, width+5)+line(d,color,width);
const drop = (x,y,c = cyan,s = 1) => at(x,y,form('M0 -21 Q7 -9 12 0 A13 13 0 1 1 -12 0Z',c)+line('M-7 4Q-7 10 -2 11',white,2),s);
const redCell = (x,y,s = 1,angle = 0) => at(x,y,join(
  oval(0,0,20,14,red,wine,2.8),oval(0,0,11,6,rose,wine,1.8),line('M-14 -5 Q-11 -10 0 -10','#FFD5CC',2)
),s,angle);
const neutrophil = (x,y,s = 1) => at(x,y,join(
  dot(0,0,29,'#E4E2FA',purple,3),
  times(11,i=>dot(Math.cos(i*0.571)*22,Math.sin(i*0.571)*22,1.8,'#A9A0C8',clear)),
  line('M-12 -7 Q-16 21 3 12 T11 -8',purple,4),
  oval(-11,-9,8,10,purple,ink,1.6),oval(0,12,10,7,purple,ink,1.6),oval(12,-6,7,10,purple,ink,1.6)
),s);
const tube = (x,y,n=3,color='#FBD2BE',level=36) => at(x,y,join(
  form('M-23 -50V35 A23 23 0 0 0 23 35V-50Z',white),
  form(`M-18 ${38-level*2}H18V35A18 18 0 0 1 -18 35Z`,color,clear),
  times(n,i=>redCell(i%2 ? 5 : -5,39-i*14,.45,i%2 ? 12 : -18)),
  box(-27,-62,54,16,5,blue),line('M-16 -40V-15',white,3)
));
const watch = (x,y,s=1,angle=0) => at(x,y,join(
  dot(0,0,44,white,ink,4), times(12,i=>at(0,0,line('M0 -37V-32',ink,3),1,30*i)),
  line('M0 -24V0L17 8',ink,5),dot(0,0,4,gold)
),s,angle);
const arm = form('M12 43 C32 27 60 33 83 43 L135 58 Q171 46 212 63 L260 71 Q280 63 293 45 L308 28 Q323 25 316 40 L301 62 L341 61 Q355 66 343 74 L318 78 L345 80 Q354 87 343 94 L316 96 L339 98 Q348 107 335 111 L308 111 L323 118 Q328 126 316 128 L273 119 L250 108 L165 118 Q143 121 131 111 L57 101 Q29 100 12 87Z',peach)
  +line('M142 68Q134 87 141 98M255 79L252 101M273 85Q288 83 291 74', '#B87C6B',2.4);
const skinBed = join(
  box(16,35,328,123,12,peach),
  times(11,i=>oval(31+i*30,136+(i%2)*4,12,13,'#FFDC89','#BF8736',2)),
  line('M18 57H342',wine,3),
  form('M17 56V37Q17 31 30 31H330Q343 31 343 39V56L316 53L286 58L252 53L224 58L192 53L160 58L130 54L100 58L70 54L40 58Z',rose),
);
const injury = form('M121 23L142 49L166 36L191 55L214 38L235 21', '#E9F4F2',wine,4)
  +line('M133 26L147 43L167 30L192 47L218 27',red,5);
const vessel = (gap=false) => join(
  box(29,75,302,43,20,'#FFE9DE',wine,4),
  times(6,i=>redCell(61+i*47,96,.82,(i%3-1)*21)),
  gap && line('M117 118h21M225 118h21',peach,7),
);
const fat = join(skinBed,times(3,i=>pipe(`M${45+i*100} 111v-28a17 17 0 0 1 34 0v28`,red,6)),pipe('M30 111H322',rose,6));
const membrane = join(
  box(18,18,324,144,14,'#D6F1F4'),
  box(170,19,20,142,8,mint,teal,2.5),
  times(8,i=>join(dot(170,30+i*17,5.3,teal,ink,1.6),dot(190,30+i*17,5.3,teal,ink,1.6)))
);
const beads = (x,y,n,step=34) => times(n,i=>dot(x+step*(i%4),y+Math.floor(i/4)*34+7*(i%2),8,gold,ink,2));
const mito = join(
  form('M34 115C18 51 77 19 156 33C221 45 314 1 330 79C343 139 269 153 212 145C144 132 51 190 34 115Z',gold),
  form('M49 105C41 57 77 44 108 45C148 46 204 55 250 42C288 31 318 54 316 87C312 133 264 138 218 131C157 120 62 171 49 105Z',cream,wine),
  line('M84 49 C75 87 96 118 105 85 Q109 55 126 63 Q134 67 132 100 T148 99 Q152 66 167 68 Q176 72 176 98 T193 96 Q202 58 215 61 T226 91 Q227 114 242 110 T257 69 Q259 46 278 45',wine,6),
  times(8,i=>dot(70+30*i,116-6*(i%3),2.6,red,clear))
);
const folding = join(
  times(3,i=>line(`M25 ${59+i*29}c29 -23 64 16 93 -10`,blue,13)),
  times(7,i=>dot(31+i*13,36+6*(i%3),5,purple)),
  arrow(130,87,164,87),times(4,i=>line(`M181 ${53+i*23} q30 15 73 -4`,teal,12)),
  dot(270,120,7,mint),dot(287,99,10,mint),dot(316,65,21,mint),dot(316,65,8,gold)
);

// The paired lung and systemic loops use their connection to the pump,
// so colour never has to carry the direction of flow on its own.
const lungs = join(
  form('M-8 -40 C-24 -44 -55 -8 -55 32 Q-54 44 -39 39 L-12 30 Q-5 28 -5 16V-29Z',rose),
  form('M8 -40 C24 -44 55 -8 55 32 Q54 44 39 39 L15 30 Q10 26 15 13 Q13 4 5 0V-29Z',rose),
  pipe('M0 -59V-19M0 -19L-29 4 M0 -19L30 4',mint,9),
  line('M-28 3V19 M-28 3L-41 6 M29 3V19M29 3L41 6',ink,3.8),
  line('M-47 16L-23 27M34 28L48 15',wine,2.4)
);
const heart = join(
  form('M-42 -15 Q-37 -45 -17 -28 L-10 -58 H10 L13 -25Q50 -46 53 -4C57 18 31 58 13 61C-4 64 -46 30 -48 14Q-58 -6 -42 -15Z',red),
  form('M-39 -10Q-27 -25 -3 -20Q9 4 8 47Q-12 40 -32 16Q-47 -1 -39 -10Z',rose,wine,2),
  pipe('M-24 -26V-51',blue,10),pipe('M12 -29Q3 -57 19 -59 Q38 -59 38 -34',rose,13),
  pipe('M-7 -16Q-12 -42 10 -41H33',cyan,11),
  line('M-46 -7Q-29 -15 -10 -10Q0 22 17 51 M-8 -9Q15 -15 41 -20 M-1 16L-20 23 M4 28L25 20 M-5 3L10 -1 M23 -15L34 2',wine,4),
);
const coronary = join(
  at(98,92,heart,1.22),
  line('M118 36 L213 23 M121 125 L214 157',ink,2.5),
  dot(102,88,27,clear,white,6),dot(102,88,27,clear,ink,3),
  dot(253,90,77,rose),
  ...[-1,0,1].map(i=>line(`M${201+i*12} ${114-i*25} Q${257+i*14} ${139-i*25} ${296+i*8} ${94-i*25}`,'#C85D5F',7)),
  line('M233 26Q224 61 247 80T277 153 M243 77Q268 65 298 48 M258 91L206 103 M266 112L300 129',cream,12),
  line('M233 26Q224 61 247 80T277 153 M243 77Q268 65 298 48 M258 91L206 103 M266 112L300 129',wine,6)
);
const circulation = (directed=true) => join(
  pipe('M164 70H63Q34 70 34 104',cyan,8),
  pipe('M34 104V132Q34 149 59 149H205Q213 149 213 121',rose,8),
  pipe('M202 72H296Q328 72 328 100',rose,8),
  pipe('M328 100V31Q328 17 308 17H168Q152 17 152 39V61',cyan,8),
  at(181,91,heart,.82),
  at(59,89,lungs,.78),
  dot(302,93,35,cream),
  times(3,i=>line(`M275 ${80+i*11}Q284 ${90+i*11} 300 ${81+i*11}T329 ${83+i*11}`,i===0?red:i===1?purple:blue,4)),
  directed && join(arrow(142,71,112,71),arrow(103,149,141,149),arrow(235,72,262,72),arrow(253,17,220,17))
);
const valve = (open) => join(
  form('M-53 -69V-15Q-85 37 -42 65Q0 85 42 65Q85 37 53 -15V-69Z',rose),
  form('M-34 -69V-10C-43 5 -51 44 -21 54Q30 69 40 30Q44 8 34 -10V-69Z',cream,wine),
  line(open?'M-33 -12Q-22 -26 -24 -48M33 -12Q22 -26 24 -48':'M-33 -12Q-19 -32 0 -21 Q18 -32 33 -12',ink,5),
  open?join(redCell(4,31,.8,43),arrow(0,8,0,-52,teal,5)):redCell(0,20,.89)
);
const pressure = join(
  at(78,93,heart,1.05),line('M134 46H161 M134 128H161',ink,2),
  box(161,20,174,140,24,white),
  box(192,91,41,46,5,rose),box(261,42,41,95,5,red),
  line('M179 136H315',ink,4)
);
const monitor = (d) => join(
  box(20,21,320,138,20,ink),box(31,32,298,116,11,'#102E36',teal,2.5),
  times(11,i=>line(`M${48+i*26} 40V140`,'#25505A',1.3)),times(5,i=>line(`M40 ${47+i*21}H320`,'#25505A',1.3)),
  line(d,mint,4.2)
);
const pulse = monitor('M38 99h10q5 -10 10 0h6l6 5 4 -54 6 69 5 -20h7q11 -27 22 0h28q5 -10 10 0h6l6 5 4 -54 6 69 5 -20h7q11 -27 22 0h28q5 -10 10 0h6l6 5 4 -54 6 69 5 -20h7q11 -27 22 0h22');
const pump = join(
  at(76,93,heart,1.05),
  drop(144,91,red,1.13),arrow(172,91,205,91),
  watch(274,88,1.27),
  times(5,i=>drop(231+i*21,146,rose,.56))
);
const cycles = (n,phase) => times(n,i=>{
  const w = 298/n;
  return box(31+i*w,0,w*phase,43,7,red)+box(31+i*w+w*phase,0,w*(1-phase)-3,43,7,mint);
});
const cells = join(
  box(13,25,334,130,38,'#FFEDC4',wine,4),
  paint([[56,67,1.42,-20],[76,124,1.16,7],[120,56,.87,29],[198,126,.86,-25],[222,46,.78,-8],[298,113,1.14,22],[304,54,1.16,3]],redCell),
  neutrophil(154,88,1.33),
  paint([[228,76],[243,91],[244,64],[263,75],[258,102],[114,126]],(x,y)=>oval(x,y,7,4.8,purple,ink,1.8))
);
const vesselFlow = (narrow=false) => join(
  form(narrow?'M21 -22H106C137 -22 145 -8 179 -8S228 -22 265 -22H339V22H265C228 22 208 8 179 8S137 22 106 22H21Z':'M21 -22H339V22H21Z','#FFE2D3',wine,4),
  redCell(54,0,.79,10),redCell(99,-3,.83,-13),redCell(305,1,.81,-17),
  arrow(141,0,narrow?214:243,0)
);
const clot = join(
  form('M17 33H139L151 54L171 21L196 50L211 33H343V139H17Z','#FFE3DE',wine,4),
  paint([[48,71,1.06,22],[96,110,1.1,-13],[134,77,.88,40],[227,99,.9,-25],[287,71,1.2,12],[315,119,.74,4]],redCell),
  paint([[140,38],[162,46],[180,36],[201,42],[159,58],[175,65],[194,63],[185,53],[152,81],[172,84]],(x,y)=>oval(x,y,10,7,purple,ink,2)),
  line('M121 26L161 98L194 29L215 71L122 51L174 81L226 36L180 43L190 90L209 33L160 64L149 28',ink,2.6)
);

// Observation and time motifs. No numerical patient readings are encoded.
const hand = (x,y,s=1) => at(x,y,join(
  form('M-29 65L-31 45Q-58 17 -61 -5Q-64 -25 -52 -20L-35 3L-41 -45Q-42 -62 -28 -57L-19 -13L-20 -66Q-17 -78 -7 -68L0 -16L3 -61Q7 -72 17 -64L18 -13L25 -46Q30 -56 38 -44L36 12Q37 30 25 46V65Z',peach),
  line('M-35 3Q-17 1 -11 29M-9 5Q8 10 22 3 M-7 35Q6 21 24 20','#B77F6D',2.4)
),s);
const face = (x,y,s=1,sleepy=false) => at(x,y,join(
  form('M-43 5Q-57 -60 0 -62Q57 -60 43 5Q44 32 19 50Q1 65 -19 50Q-44 32 -43 5Z',peach),
  form('M-44 0 Q-67 -61 0 -66 Q65 -62 44 0L34 -26Q5 -16 -18 -33L-35 -19Z','#475666'),
  line('M-6 0L-10 15L-3 15 M-13 30 Q1 26 15 31',ink,2.7),
  sleepy?line('M-32 0Q-22 8 -13 0 M13 0Q22 8 32 0',ink,4):join(dot(-22,0,4,ink),dot(22,0,4,ink))
),s);
const eye = join(form('M-37 0Q0 -45 37 0Q0 45 -37 0Z',white),dot(0,0,15,teal),dot(0,0,6,ink),dot(-4,-5,3,white,clear));
const speech = join(form('M-35 -29H33Q46 -29 46 -15V9Q46 21 33 21H8L-11 38V21H-35Q-46 21 -46 9V-15Q-46 -29 -35 -29Z',white),
  times(3,i=>dot(-20+i*20,-4,4,teal)));
const folder = join(box(-45,-60,90,120,8,white),box(-21,-67,42,19,4,mint),times(3,i=>line(`M-26 ${-25+24*i}H25`,blue,5)));
const pills = (x,y,s=1) => at(x,y,join(
  box(-25,-27,50,73,9,white),box(-21,-39,42,16,3,teal),
  box(-25,-11,50,31,4,cyan),line('M-11 4H11',ink,4),
  at(27,30,box(-20,-8,40,16,8,cream)+line('M0 -7V7'),1,-25)
),s);
const history = join(at(70,87,folder,1.08,-7),watch(192,91,.96,27),pills(287,84,1.26));
const flowHistory = join(at(70,90,speech),arrow(126,90,154,90),watch(202,90,.85),arrow(251,90,274,90),at(312,88,folder,.7));
const signs = join(face(63,96,.86),drop(113,64,cyan,.76),at(121,41,pulse,.64));
const temp = (warm=true) => join(
  box(-15,-54,30,94,15,white),dot(0,37,23,white),
  dot(0,37,15,warm?red:cyan,clear),line(warm?'M0 37V-36':'M0 37V9',warm?red:cyan,10),
  times(4,i=>line(`M20 ${-39+18*i}h13`,ink,3))
);
const head = join(
  form('M-51 64L-49 36Q-82 -9 -53 -46C-24 -81 46 -73 47 -19L62 8L48 11L43 37Q41 44 15 40L11 64Z',peach),
  line('M27 -7H38M29 22L44 24',ink),
  form('M-55 -18Q-56 -41 -36 -44Q-22 -63 -1 -54Q23 -55 33 -36Q47 -15 20 -12L-11 -7L-29 6L-49 2Z','#B7DCEA',blue),
  line('M-32 -44L-34 -29L-16 -23M-3 -53Q9 -37 -3 -20M13 -43L21 -27M-41 -15Q-30 -18 -28 -7',blue,3)
);
const stroke = join(at(84,91,head),at(268,91,head),
  pipe('M50 142L57 95L78 62L107 55',red,9),
  dot(76,66,9,wine),line('M71 61L81 71M81 61L71 71',white,2.4),
  pipe('M236 142L243 94L263 64',red,9),
  form('M250 74Q235 65 250 51Q260 36 275 51Q300 48 294 66Q301 87 279 81Q260 96 250 74Z',red,wine),
  times(4,i=>dot(255+i*10,66+8*(i%2),4,wine,clear))
);
const event = join(
  watch(71,73,1),watch(288,73,1,132),
  line('M43 142H315',ink,3),dot(71,142,8,teal),dot(288,142,8,gold),
  times(8,i=>line(`M${119+i*16} 76h6`,blue,3)),
  form('M180 15A24 24 0 1 0 208 48A29 29 0 0 1 180 15Z',gold),
);
const cord = join(
  form('M0 -63C-53 -70 -87 -23 -64 23Q-50 67 -8 63L0 47L8 63Q50 67 64 23C87 -23 53 -70 0 -63Z',cream),
  form('M0 -12Q-15 -18 -32 -44Q-52 -40 -31 -7Q-57 30 -39 31Q-18 50 -11 16H11Q18 50 39 31Q57 30 31 -7Q52 -40 32 -44Q15 -18 0 -12Z',rose,wine),
  dot(0,0,5,white)
);
const reflex = join(at(262,92,cord,1.08),hand(63,93,.83),pipe('M91 46Q137 16 195 37L223 58',cyan,8),
  pipe('M228 115Q164 159 99 137',gold,8),arrow(127,33,162,31),arrow(169,142,134,143),
  line('M222 58Q270 99 228 115',purple,5),dot(228,115,8,gold),dot(223,58,8,cyan)
);
const synapse = join(
  form('M16 12H97V32Q170 38 151 155H26Q5 62 47 39V12Z',mint),
  box(205,24,139,132,34,'#D6EDF9'),
  paint([[56,73],[64,117],[107,92],[118,130]],(x,y)=>join(dot(x,y,16,white,teal),dot(x-4,y-4,4,gold),dot(x+4,y+4,4,gold))),
  times(3,i=>line(`M212 ${41+i*35}h-15a10 10 0 0 0 0 20h15`,blue,6)),
  paint([[164,54],[173,65],[183,90],[170,110],[185,127]],(x,y)=>dot(x,y,5,gold)),arrow(115,17,200,17)
);
const axon = join(
  pipe('M26 92H336',rose,21),
  times(4,i=>box(32+i*80,65,56,54,24,mint,teal,3)),
  times(3,i=>line(`M${42+i*80} 58q42 -67 82 0l-2 -15m2 15l-16 -4`,ink,3)),
  times(3,i=>dot(100+i*80,92,6,gold))
);
const action = join(
  line('M26 21V148H340M28 105H340',ink,3),
  line('M27 105H82Q122 105 145 39Q162 -17 189 82Q207 152 233 123Q258 105 278 105H340',teal,6),
  arrow(85,62,122,33),arrow(219,36,244,77)
);

// Hormone, fluid and digestive processes. Particles indicate relative
// distribution only. They are not concentration or dose scales.
const atom = (x,y,r=8) => at(x,y,form('M-10 0L-5 -9H5L10 0L5 9H-5Z',gold,ink,2.4),r/10);
const chain = (x,y) => at(x,y,join(
  line('M-52 -5H53M-24 -5L-40 -35M10 -5L24 25M32 -5L49 -31',ink,4),
  times(6,i=>atom(-50+i*20,-5,9)),
  paint([[-32,-21],[-43,-38],[19,12],[29,29],[42,-21],[53,-36]],(x,y)=>atom(x,y,9))
));
const liver = join(
  form('M-78 -29Q-47 -78 32 -39Q67 -24 80 -25Q68 10 5 17Q-24 28 -65 54Q-99 47 -78 -29Z','#CA7071',wine),
  line('M-10 -50Q9 -22 5 16',wine,3),
  form('M-33 30Q-21 -10 -10 15Q-22 51 -33 30Z',teal)
);
const storage = join(at(97,89,liver,.91),arrow(164,86,201,86),chain(274,94));
const hormone = join(
  box(17,91,326,71,10,'#B3DEE9'),
  times(4,i=>line(`M${41+i*42} 68l10 16v22m0 -22l10 -16`,ink,6)),
  line('M269 68l10 16v22m0 -22l10 -16',ink,6),
  times(4,i=>atom(41+35*i,43+(i%2)*13,10)),
  times(4,i=>atom(215+35*i,43+(i%2)*13,10)),
  line('M180 20V160',white,7)
);
const glucoseMeter = join(
  box(39,31,96,123,18,ink),box(49,44,76,59,9,white),line('M60 87L78 62L91 79L112 57',teal,4),
  dot(88,126,11,mint),box(132,85,56,17,5,white),drop(198,72,red,1.3),
  times(4,i=>atom(249+30*(i%2),52+45*Math.floor(i/2),13)),atom(310,75,13)
);
const recurrence = join(
  line('M26 21V148H340',ink,3),arrow(298,148,340,148),
  line('M34 104Q65 144 95 73T194 82T266 129Q297 87 330 102',teal,5),
  ...[[39,109],[140,27],[240,133],[326,101]].map(([x,y])=>dot(x,y,7,gold))
);
const bloodLoss = join(tube(60,92,5),tube(180,92,3, '#FBD2BE',22),tube(300,92,3),arrow(98,92,140,92),arrow(219,92,259,92),drop(254,45,cyan,.72));
const compartments = join(
  box(15,18,145,144,65,mint,teal,4),
  dot(65,97,32,'#A7C9DD',blue),
  paint([[56,54],[114,91],[118,116],[67,141],[116,51]],(x,y)=>dot(x,y,7,gold)),
  at(270,91,tube(0,0,2),1.25),
  dot(257,80,7,gold),dot(282,64,7,gold),dot(275,92,7,gold),
  arrow(213,73,170,73),arrow(170,108,213,108),drop(339,133,gold,.78)
);
const nephron = join(
  box(23,23,314,48,20,cream,'#93714E',4),
  box(23,110,314,46,22,'#FFDDD2',wine,4),
  times(7,i=>redCell(53+i*42,133,.78,(i%3-1)*23)),
  times(4,i=>dot(60+i*77,47,10,cyan))
);
const kidney = join(
  form('M-30 -64C-80 -43 -66 43 -28 60Q18 81 30 43Q38 25 14 16Q-15 2 14 -14Q38 -21 29 -48Q16 -77 -30 -64Z',red,wine),
  form('M-35 -34Q-28 -18 -3 -20L19 -27L9 -4L22 23L-6 14Q-27 21 -34 39L-30 0Z',cream),
  line('M-26 -45L-11 -28M-47 -12L-33 -5M-43 27L-34 12M-11 38L-5 23',wine,7)
);
const renalFlow = (blocked=false) => join(
  at(86,78,kidney,.9),pipe('M91 77Q147 66 164 112T248 115',cream,12),
  blocked ? form('M162 94L179 106L172 120L156 107Z', gold) : drop(183,64,cyan,.94),
  form('M221 100Q247 60 286 89Q331 127 280 145L277 164H262L259 145Q214 135 221 100Z',peach),
  line('M230 116Q260 137 295 116','#BB6F5E',3)
);
const trend = join(
  line('M32 22V145H332',ink,4),arrow(298,145,332,145),
  line('M35 42H107Q124 42 129 105T203 117H325',blue,5),
  line('M35 118H129Q197 118 218 79T325 34',wine,5),
  times(4,i=>line(`M141 ${32+i*26}v10`,ink,2))
);
const gut = join(
  form('M17 56C75 56 70 81 118 81S202 21 255 40Q299 57 341 54V125Q303 122 267 140C212 159 174 102 117 102Q72 102 17 130Z',rose,wine),
  oval(236,90,54,39,gold),
  times(3,i=>arrow(77+i*26,23,77+i*26,59)),times(3,i=>arrow(77+i*26,159,77+i*26,123)),arrow(300,90,336,90)
);
const bile = join(
  dot(83,89,61,gold),oval(68,59,21,10,cream,clear),arrow(155,89,197,89),
  times(12,i=>dot(221+34*(i%4),45+42*Math.floor(i/4)+6*(i%2),14,gold))
);
const abdomen = join(
  form('M-54 -69Q-39 -35 -48 -13L-56 49L-39 65H39L56 49L48 -13Q39 -35 54 -69Z',peach),
  line('M-46 -57Q-26 -38 -11 -48M46 -57Q26 -38 11 -48M-39 31L-8 56M39 31L8 56','#C68874',3.3),
  dot(0,-3,3,wine,wine),line('M0 -46V-12M0 6V46M-43 -4H-9M9 -4H42','#A2645D',1.8)
);
const stomach = join(
  form('M-16 -65V-34Q-19 -15 -10 -9Q-19 33 -47 11Q-74 -12 -80 35L-62 40Q-59 23 -43 34C35 102 107 0 52 -36Q26 -49 5 -25Q1 -32 3 -65Z',rose,wine),
  line('M18 -11Q56 -27 48 13Q41 44 -1 36M14 4Q42 -7 32 14Q20 27 9 23',wine,3)
);
const abdomenHistory = join(at(88,90,abdomen),at(211,74,speech,.83),at(303,96,temp(),.87));
const bone = form('M-21 -29Q-25 -45 -16 -53Q-6 -63 0 -54Q15 -66 24 -54Q35 -43 23 -27Q10 -12 23 37L9 29L-3 44L-9 24L-21 36Q-12 -10 -21 -29Z',cream,'#9D6C46');
const healing = (x,stage) => join(
  at(x,59,bone,.78),at(x,128,bone,.69,180),oval(x,91,stage===1 ? 26 : 20,stage===1 ? 28 : 23, stage===1 ? '#EDAF71':red,stage===1 ? '#9D6C46':wine),
  stage===1?join(line(`M${x-13} 74l18 33 M${x+13} 74l-18 33`,'#9D6C46',3)):redCell(x,92,.61,20)
);
const leg = join(
  form('M-20 -66Q-46 -15 -18 13L-8 47Q-13 67 5 67L71 67Q82 57 67 51L14 30L22 -37L18 -66Z',peach),
  line('M-6 -55L2 36L31 50 M12 -57L8 26','#FFF3D7',7),dot(9,39,6,cream)
);
const chest = join(at(178,88,lungs,1.24),line('M76 156Q180 99 284 156',teal,9));
const respiratory = monitor('M39 113Q51 113 56 83T73 51Q84 54 88 89T112 113H117Q127 113 134 83T150 51Q162 54 166 89T187 113H194Q202 112 209 96T219 77Q229 79 233 100T245 113Q251 113 255 96T268 77Q279 79 281 96T297 113Q301 113 307 96T321 77');
const airway = join(form('M70 18H107V54C159 72 146 155 88 155C13 155 14 67 70 54Z','#D6EDF9',blue,4),
  pipe('M190 22Q123 92 197 144Q263 178 324 115',rose,21),
  redCell(175,123,.71,50),redCell(278,145,.76,-27),redCell(169,53,.74,-56)
);

const pulseOx = join(
  form('M21 71H267A26 26 0 0 1 267 123H21Q9 97 21 71Z',peach)+line('M94 79Q88 94 94 116M102 83L102 112','#B76B58',3),
  box(183,22,148,114,26,'#314F60'),box(199,36,116,75,10,ink,white,2),
  line('M209 88q8 0 11 -22t6 -10q8 28 11 19t7 10q8 0 11 -22t6 -10q8 28 11 19t7 10q8 0 11 -22t6 -10q6 22 8 18',mint,4),
  dot(257,123,6,cyan,white,2)
);
const marrow = join(
  box(13,16,334,148,48,'#FFE9DE',wine,3),
  paint([[48,55,1.1,14],[57,124,.95,-12],[115,53,.71,-11],[121,130,.93,-6],[267,130,1.12,-6],[310,76,1.2,15]],redCell),
  neutrophil(94,90,1.02),neutrophil(268,50,.88),
  dot(189,95,49,'#E4E2FA',purple),oval(186,93,35,39,purple),dot(198,74,7,'#C8BDE3',clear)
);
const adrenal = join(
  at(84,101,kidney,.86),form('M27 67Q15 16 70 13L115 38Q60 31 27 67Z',gold),
  line('M92 29L215 16M92 42L203 116',ink,2.4),
  form('M175 130Q180 42 228 17Q280 -3 334 117Q268 83 175 130Z',gold),
  form('M202 95Q215 51 236 45Q261 39 291 78Q253 66 202 95Z',red,wine),
  line('M324 158Q300 143 271 143T236 70M266 142Q284 129 281 105M233 81L248 58',purple,5)
);
const reflexInput = join(hand(78,93,.83),at(261,92,cord,1.02),pipe('M91 46Q137 16 195 37L223 58',cyan,8),
  pipe('M228 115Q164 159 99 137',gold,8),dot(228,115,8,gold),dot(223,58,8,cyan));
const brainSupply = join(
  at(114,90,head,1.08),pipe('M78 148L86 100L116 66L143 55',red,9),
  line('M106 78L79 66V47M115 66L115 43M80 66L96 42',wine,4),
  line('M166 42L226 25M165 58L218 144',ink,2),
  dot(268,88,67,cream),line('M218 71Q270 12 318 71',cyan,13),
  form('M221 93Q223 73 250 75Q270 54 289 77Q326 76 312 114Q300 145 252 137Q219 128 221 93Z','#B7DCEA',blue),
  line('M250 80L253 114L280 123 M283 89L272 104',blue,3)
);
const regional = join(at(80,90,abdomen),face(179,84,.72,true),at(280,87,heart,.87));
const inputOutput = join(drop(55,84,cyan,1.7),arrow(91,86,127,86),
  at(192,87,kidney,.94),arrow(238,86,276,86),drop(313,84,gold,1.03));

// Close-ups for comparison and sequence steps. They illustrate the possibilities
// described by each step, not anatomical proportions or clinical thresholds.
const halves = join(
  form('M-3 -58C-8 -86 -48 -68 -54 -43C-72 -34 -80 -4 -68 13Q-76 39 -51 49C-44 66 -12 82 -3 57Z','#B7DCEA'),
  line('M-3 -38Q-17 -31 -23 -40T-39 -45M-56 -43Q-60 -27 -50 -25T-36 -16M-4 -1Q-24 -20 -27 4L-21 22M-4 36Q-25 46 -37 32L-51 49M-68 13L-44 5Q-39 -1 -48 -9M-44 5L-47 20',blue,3)
);
const hemispheres = halves + group('scale(-1 1)',halves);
const penumbra = join(
  at(83,90,hemispheres,.93),
  line('M65 45L249 16M66 109L248 163',ink,2.4),
  form('M21 74Q23 50 51 49Q77 53 73 83Q75 108 49 105Q17 96 21 74Z',gold),
  oval(47,76,13,16,wine),
  dot(259,90,76,'#B7DCEA'),
  form('M203 76Q212 23 261 39C290 17 328 57 310 83C336 110 301 154 268 141C223 157 188 130 207 98Z',gold),
  form('M230 79Q235 52 260 65Q281 53 287 79Q304 105 273 111Q255 130 238 110Q214 96 230 79Z',wine),
  times(3,i=>line(`M${236+i*13} ${94+(i%2)*10}l17 -23`,rose,3))
);
const neuronEnergy = join(
  box(16,54,93,72,17,'#FFE9DE',wine,4),
  redCell(43,78,.75,12),redCell(72,101,.79,-14),
  arrow(117,90,157,90),atom(138,58,12),dot(131,121,7,cyan),dot(144,121,7,cyan),
  line('M219 89L247 37L268 21M247 37L230 19M233 96L264 144L290 154M264 144L245 163M235 92L318 92L341 67M318 92L341 115M317 92H341M195 73L174 32L178 18M174 32L155 26M211 110L184 141L191 162M184 141L167 146',ink,6),
  form('M178 56Q215 77 236 52Q224 78 271 92Q229 97 248 136Q217 106 192 137Q209 104 167 88Q197 87 178 56Z',mint),
  dot(213,91,16,teal),dot(208,86,5,mint,clear),
  times(2,i=>box(266+i*27,82,21,19,7,gold))
);
const network = join(
  line('M-44 -29L-20 1L-56 13Z',ink,5),
  paint([[-44,-29],[-20,1],[-56,13]],(x,y)=>dot(x,y,9,gold,ink,3))
);
const spread = join(
  at(88,90,hemispheres+network),
  at(271,90,hemispheres+line('M-20 1H20M-44 -29L20 1',ink,4)+network+group('scale(-1 1)',network))
);
const seizureClock = join(
  watch(65,90,1.04),at(212,51,lungs,.67),at(299,52,heart,.54),
  arrow(125,101,338,101), box(125,121,82,22,6,red),box(259,121,59,22,6,red),
  line('M207 132H258',ink,4),dot(207,132,5,white),dot(259,132,5,white)
);
const faint = join(
  oval(62,51,34,32,rose,wine,4),dot(62,51,12,cream),arrow(107,51,147,51),
  oval(198,51,34,32,rose,wine,4),dot(198,51,24,cream),
  box(23,105,215,56,12,ink),line('M34 144h9q4 -22 9 -23t12 23h21q4 -22 9 -23t12 23h35q4 -22 9 -23t12 23h44q4 -22 9 -23t12 23',mint,4),
  line('M254 51H266V132H254',ink,3),
  dot(309,90,33,white),line('M289 85Q309 53 329 85M309 89L294 82',ink,4),dot(309,89,5,red),arrow(309,126,309,155,wine,5)
);
const upright = (standing) => join(
  dot(0,-62,15,peach),
  form('M-20 -41Q-7 -50 20 -41L38 -2Q37 11 27 3L17 -16L22 14L18 73Q14 82 7 73L0 27L-7 73Q-14 82 -18 73L-22 14L-17 -16L-27 3Q-37 11 -38 -2Z',white),
  line('M0 -19V11L-12 66M0 11L12 66',blue,4),
  dot(5,-26,9,red),
  paint(standing ? [[0,10],[-5,29],[-10,51],[-12,66],[11,44],[12,64]] : [[0,-11],[0,9],[-6,29],[-12,59],[6,33],[12,62]], (x,y)=>dot(x,y,standing?5.5:4.7,cyan,ink,1.9))
);
const orthostasis = join(
  at(98,92,upright(false),1,-90),line('M14 135H180M231 171H318',ink,4),
  arrow(192,91,224,91),at(275,90,upright(true)),arrow(329,64,329,139,blue,5)
);

// Genitourinary structures in section. The paired drawings use the same
// orientation to make retention and twisting visible without colour.
const bladderView = full => join(
  at(-46,39,kidney,.4),group('scale(-1 1)',at(-46,39,kidney,.4)),
  pipe('M-42 38Q-23 42 -23 77V111M42 38Q23 42 23 77V111',cream,8),
  line('M0 129V165',ink,16),line('M0 129V165',cream,10),
  full ? join(
    oval(0,109,48,38,peach),oval(0,109,40,30,gold),
    line('M-29 104Q-21 91 -8 91',cream,4),
    line('M-11 149L11 163M-11 163L11 149',wine,6)
  ) : join(
    oval(0,116,35,22,peach),oval(0,116,25,12,cream),
    line('M-19 122Q0 128 19 122',gold,5)
  )
);
const retention = at(88,0,bladderView(false))+at(269,0,bladderView(true));
const testis = join(
  oval(0,18,40,46,peach),
  times(5,i=>line(`M23 18L${-17-12*Math.sin(i*.8)} ${-12+i*15}`,'#BD7566',2)),
  form('M19 -27Q-10 -42 -20 -21Q-13 -10 3 -18Q33 -23 29 11Q29 36 13 56Q24 68 39 40Q56 5 35 -17Z',gold),
  line('M11 -23Q47 -16 33 26L26 43','#986C32',3)
);
const straight = join(
  pipe('M29 -72V-5',rose,21),line('M24 -72V-11',wine,5),line('M34 -72V-11',blue,5),testis
);
const torsion = join(
  at(82,91,straight),arrow(155,91,194,91),
  at(268,91,join(
    pipe('M22 -72C37 -54 -11 -52 3 -34S35 -15 7 11',blue,8),
    pipe('M-3 -72C-13 -54 31 -48 19 -32S-12 -17 13 10',red,8),
    line('M19 -52L7 -46',blue,8),
    at(0,1,testis,1,-45)
  )),
  line('M229 31Q206 61 235 74L219 76M235 74L230 58',ink,4)
);
const epididymis = join(
  at(91,93,straight),
  line('M129 56L245 16M136 111L231 157',ink,2.4),dot(130,92,24,clear,white,6),dot(130,92,24,clear),
  dot(266,90,75,white),
  form('M233 32Q287 48 271 102Q260 130 224 143Q191 112 202 74Q208 48 233 32Z',peach),
  form('M244 35C279 27 321 60 313 98Q305 139 252 148L239 127Q278 109 274 82Q271 59 238 54Z',rose,wine),
  line('M250 45Q284 38 276 58T297 68T290 91T284 115T255 137',wine,5)
);

const cecum = join(
  form('M23 18H89V54H162V82H95Q97 103 83 116Q107 152 139 128Q155 122 163 134Q170 153 126 163Q81 169 62 126Q25 124 25 99Q11 87 23 62Q14 36 23 18Z',rose,wine),
  form('M36 19H77V65H162V72H84Q90 99 68 112C86 144 114 163 148 138L152 143Q93 174 61 114Q37 114 36 92Q24 78 35 62Q27 48 36 19Z',cream,wine,2),
  line('M24 61L46 58M26 98L45 92M94 82L78 78M87 54L77 61',wine),
  oval(66,114,10,9,'#87633F',ink)
);
const appendix = join(
  line('M70 105L238 22M70 126L258 162',ink,2.4),cecum,
  dot(266,90,73,rose,wine,4),dot(266,90,53,cream,wine,3),
  times(10,i=>at(266,90,line('M-3 -61L3 -65',red,5),1,i*36)),
  dot(266,90,43,'#AB7646'),paint([[244,86],[267,65],[287,90],[262,113]],(x,y)=>dot(x,y,6,'#825336',clear))
);
const heatSpot = (x,y,r,diffuse=false) => join(
  dot(x,y,r,rose,wine,2.6),dot(x,y,r*.54,red,wine,2),
  times(diffuse?12:6,i=>at(x,y,line(`M0 ${r+5}v${diffuse?3:7}`,wine,3),1,360*i/(diffuse?12:6)))
);
const migration = join(
  at(86,91,abdomen,1.08),heatSpot(86,89,25,true),dot(86,89,4,white),
  arrow(164,90,198,90),at(275,91,abdomen,1.08),heatSpot(249,113,12)
);
const pause = (x,y) => join(dot(x,y,19,white),line(`M${x-6} ${y-8}v16m12 -16v16`,wine,5));
const ileus = join(
  form('M17 23H120Q159 23 165 44H183Q201 27 233 27H343V68H232Q204 68 183 57H165Q147 79 120 79H17Z',rose,wine),
  form('M18 33H117Q154 33 161 51Q145 67 117 67H18Z',cream,wine,2),
  form('M187 51Q209 36 239 36H342V59H241Q208 59 187 51Z',cream,wine,2),
  line('M164 14L184 85M185 15L164 85',ink,7),
  box(17,103,326,55,7,rose,wine),box(18,114,324,33,5,cream,wine),
  paint([[42,48],[76,52],[112,45],[48,131],[98,132],[216,128],[279,131]],(x,y)=>oval(x,y,14,9,gold)),
  pause(170,131)
);
const lumenFluid = join(
  dot(96,90,75,rose,wine,4),dot(96,90,45,'#BCE6F3'),
  form('M54 83Q70 75 94 86T139 83Q142 130 101 134Q53 138 54 83Z',cyan,blue,2),
  times(8,i=>at(96,90,drop(0,-60,cyan,.52),1,i*45)),
  arrow(187,91,220,91),box(248,17,68,146,19,'#FFE9DE',wine,4),
  redCell(278,48,.85,-24),redCell(282,110,.87,13),arrow(328,33,328,142,wine,4)
);
const trappedLoop = join(
  pipe('M29 36H91Q154 36 149 87C135 174 226 172 215 87Q209 36 273 36H331',rose,33),
  line('M29 36H91Q154 36 149 87C135 174 226 172 215 87Q209 36 273 36H331',cream,17),
  line('M169 15V75Q163 126 180 130M169 44L119 18',wine,5),
  line('M191 15V75Q202 126 180 130M191 44L241 18',blue,5),
  form('M18 77H119L164 91L119 105H18Z',peach),
  form('M342 77H244L197 91L244 105H342Z',peach),
  arrow(89,122,136,107),arrow(271,122,224,107)
);

// Branching ducts and the gallbladder are drawn separately so the reader
// can distinguish a stone at the neck from one in the common duct.
const gallbladder = 'M-16 -23C-53 4 -19 20 -46 39Q-86 48 -68 6Q-57 -21 -16 -23Z';
const gallTree = (inflamed=false,duct=false) => join(
  pipe('M-24 -64L25 -39L54 -64M25 -39V63',mint,13),
  pipe('M-41 -11Q-16 -38 -3 -19L25 1',mint,11),
  form(gallbladder,inflamed?red:mint,inflamed?wine:ink,inflamed?6:3),
  form('M-36 -9C-52 4 -39 31 -55 30Q-73 28 -61 7Q-55 -4 -36 -9Z',inflamed?rose:teal,ink,2),
  duct&&join(line('M25 -27V55',rose,13),line('M16 -24V54M34 -24V54',wine,4)),
  inflamed&&line('M-68 -1L-79 -8M-49 48L-45 60M-67 42L-74 53',wine,4),
  duct&&times(4,i=>line(`M45 ${-17+i*21}l10 -6`,wine,3))
);
const gallstone = (x,y) => join(dot(x,y,11,gold),dot(x-3,y-3,3,cream,clear));
const colic = join(
  at(93,92,gallTree()),gallstone(71,73),
  line('M19 97L10 93M37 139L36 151M24 128L15 136',wine,4),
  arrow(167,90,201,90),at(287,92,gallTree()),gallstone(231,111),
  arrow(312,103,312,145)
);
const cholangitis = join(at(97,91,gallTree(true)),at(267,91,gallTree(false,true)));
const jaundice = join(
  at(92,89,gallTree()),gallstone(117,119),arrow(169,91,201,91),
  at(274,91,join(form('M-37 0Q0 -45 37 0Q0 45 -37 0Z','#FFE18D'),dot(0,0,15,teal),dot(0,0,6,ink),dot(-4,-5,3,white,clear)),1.64)
);
const acinus = join(
  pipe('M66 91H240',mint,27),
  times(7,i=>at(81,91,join(
    form('M15 -7L43 -20Q64 -22 66 0Q64 22 43 20L15 7Z',peach),
    oval(51,0,7,10,purple),dot(23,0,4,gold),dot(34,7,4,gold)
  ),1,45*(i+1))),
  dot(82,91,16,mint,clear),dot(83,90,7,gold),
  line('M311 42Q234 31 234 88Q234 148 313 135',wine,63),
  line('M311 42Q234 31 234 88Q234 148 313 135',rose,57),
  line('M311 42Q234 31 234 88Q234 148 313 135',cream,31),
  line('M195 91H222',mint,25),dot(135,91,7,gold),
  arrow(150,91,191,91),dot(216,91,7,gold),
  form('M247 104A13 13 0 1 0 263 119L248 119Z',gold),
  paint([[271,42],[289,49],[307,40]],(x,y)=>dot(x,y,7,purple)),
  dot(290,137,7,purple),dot(317,131,7,purple)
);
const systemic = join(
  box(15,50,175,71,26,'#FFE9DE',wine,4),
  redCell(47,86,.88,-19),redCell(99,95,.87,10),redCell(155,76,.88,13),
  line('M71 50h20M122 121h20','#E9F4F2',8),
  arrow(81,75,81,39),drop(81,22,cyan,.72),
  arrow(132,104,132,137),drop(132,155,cyan,.72),
  arrow(197,89,222,89),at(283,55,lungs,.72),at(296,131,kidney,.52)
);
const backPain = join(
  at(83,92,abdomen,1.05),heatSpot(83,63,18,true),
  line('M141 66Q181 28 218 67L204 68M218 67L218 53',ink,4),
  at(274,92,join(
    form('M-53 -69Q-39 -35 -48 -13L-56 49L-39 65H39L56 49L48 -13Q39 -35 53 -69Z',peach),
    line('M-44 -52Q-33 -15 -19 -24L-10 -52M44 -52Q33 -15 19 -24L10 -52M-45 51Q-20 29 0 56Q24 29 45 51','#A2645D',3),
    times(11,i=>box(-4,-67+11*i,8,7,2,cream,'#A2645D',1.8))
  ),1.05),heatSpot(274,72,17)
);

const figures = {
  arm,
  diffusion: membrane+beads(42,38,12)+beads(221,43,3)+arrow(137,90,226,90),
  osmosis: membrane+beads(65,118,2)+beads(212,39,12)+drop(92,64,cyan,1.2),
  mitochondrion: mito,
  proteins: folding,
  fat,
  hands: hand(141,90,.98)+at(233,92,temp(false),.94),
  scrape: skinBed+injury,
  leakage: skinBed+injury+vessel(true)+drop(127,137,cyan,.78)+drop(234,137,cyan,.78),
  burn: skinBed+injury+vessel(true)+drop(127,137,cyan,.78)+drop(234,137,cyan,.78)+arrow(69,59,69,14)+arrow(289,59,289,14),
  wrist: arm+form('M211 64L251 71L248 109L205 113Z',red,wine)+line('M226 68L222 110M239 71L235 107',gold,4),
  pressure, coronary, circulation: circulation(), loop: circulation(false),
  valves: at(86,91,valve(true)) + at(270,91,valve(false)),
  rhythm: pulse, pump, cycles: at(0,30,cycles(2,.35))+at(0,107,cycles(3,.49)),
  cells, saturation: pulseOx, flow: at(0,53,vesselFlow())+at(0,126,vesselFlow(true)),
  observations: join(face(63,89,.85),hand(169,91,.76),at(281,90,heart,.94)),
  mechanisms: join(drop(52,87,red,1.37),at(152,91,heart,.88),at(207,87,vesselFlow(true),.4)),
  loss: bloodLoss, history, clot, marrow,
  sample: tube(108,95,5)+watch(231,90,1.25,28),
  fracture: healing(98,0)+arrow(147,93,212,93)+healing(262,1),
  leg: at(98,85,leg)+watch(251,90,1.12), chest, respiratory, airway,
  breaths: at(110,90,lungs,1.29)+watch(253,91,1.14),
  supply: brainSupply, reflex, nerve: reflexInput, signs, synapse, axon, potential: action,
  contact: face(95,89,1.05,true)+at(231,76,speech,1.18),
  responses: at(64,91,eye,1.28)+at(177,89,speech,.92)+hand(296,91,.83),
  course: join(face(62,90,.66,true),arrow(104,87,133,87), watch(180,88,.78,26),arrow(225,87,259,87),face(303,90,.66)),
  stroke, event,
  double: at(112,91,eye,1.27)+at(251,91,eye,1.27),
  jerks: hand(133,92,.94)+line('M170 33Q188 54 178 81 M184 26Q208 58 194 82',ink,4)+at(268,69,speech,1.05),
  handover: flowHistory,
  hormone, storage, meter: glucoseMeter, recurrence, compartments, adrenal,
  glucose: at(76,88,kidney,.96)+times(5,i=>atom(147+i*18,64+(i%2)*44,10))+drop(306,92,cyan,1.97),
  temperature: at(63,89,temp())+face(180,93,.92)+at(292,89,temp(false)),
  medication: pills(88,86,1.4)+at(247,92,folder,1.04),
  nephron, recovery: nephron+arrow(96,52,96,129)+arrow(249,52,249,129), balance: inputOutput,
  trend, blocked: renalFlow(true), urinary: renalFlow(),
  tests: at(91,90,kidney,1.05)+tube(251,95,4),
  gut, bile, abdomen: at(180,89,abdomen,1.02), stomach: at(110,91,stomach)+drop(193,124,red,.87)+watch(275,82,1.08),
  interview: abdomenHistory, regional,
  "zzz-neuron-energy": neuronEnergy,
  "zzz-penumbra": penumbra,
  "zzz-spread": spread,
  "zzz-seizure-clock": seizureClock,
  "zzz-faint": faint,
  "zzz-orthostasis": orthostasis,
  "zzz-retention": retention,
  "zzz-torsion": torsion,
  "zzz-epididymis": epididymis,
  "zzz-appendix": appendix,
  "zzz-migration": migration,
  "zzz-ileus": ileus,
  "zzz-lumen-fluid": lumenFluid,
  "zzz-trapped-loop": trappedLoop,
  "zzz-colic": colic,
  "zzz-cholangitis": cholangitis,
  "zzz-jaundice": jaundice,
  "zzz-acinus": acinus,
  "zzz-systemic": systemic,
  "zzz-back-pain": backPain
};
export const bodyArt = Object.fromEntries(Object.entries(figures).map(([id, drawing]) => ['body-' + id, drawing]));
