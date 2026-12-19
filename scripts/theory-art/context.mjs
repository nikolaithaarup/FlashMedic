// FlashMedic originals. The player supplies the background, accessible Danish
// names and scalable point labels. All paths use the same 360 × 180 artboard.
const ink = "#173F4B", tea = "#13998D", ice = "#71CADD", red = "#DC5866", sun = "#F3B44E";
const snow = "#FFFFFF", mist = "#C7E4E2", slate = "#47788A", silver = "#C2D3D8";
const peach = "#F2C2A1", bronze = "#AA684B", oak = "#4B3836";
const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
const put = (x, y, art, scale = 1, angle = 0) =>
  `<g transform="translate(${x},${y}) rotate(${angle}) scale(${scale})">${art}</g>`;
const flip = art => `<g transform="scale(-1 1)">${art}</g>`;
const paint = (fill, stroke, weight) =>
  `fill="${fill}" stroke="${stroke}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"`;
const path = (d, fill = "none", stroke = ink, weight = 3) =>
  `<path d="${d}" ${paint(fill, stroke, weight)}/>`;
const line = (x, y, xx, yy, c = ink, w = 3) => path(`M${x} ${y}L${xx} ${yy}`, "none", c, w);
const dot = (x, y, r, fill = snow, edge = ink, w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" ${paint(fill, edge, w)}/>`;
const box = (x, y, w, h, fill = snow, radius = 6, edge = ink, weight = 3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" ${paint(fill, edge, weight)}/>`;
const arrow = (x, y, xx, yy, color = ink) => line(x,y,xx,yy,color,3.8) +
  put(xx,yy,path("M-10 -7L0 0L-10 7","none",color,3.8),1, Math.atan2(yy-y,xx-x)*180/Math.PI);
const ground = path("M19 157 H341","none",slate,2.4);
const alert = path("M-24 18L0 -23L24 18Z",sun)+line(0,-8,0,3,ink,4)+dot(0,10,2,ink,"none");
const cross = path("M-5 -14H5V-5H14V5H5V14H-5V5H-14V-5H-5Z",tea,"none");
const pulse = path("M-34 0H-19L-14 -7L-9 5L-3 -21L4 13L9 0H17L22 -6L27 0H34","none",tea,4);
const signal = path("M-10 -13Q1 0 -10 13M0 -21Q18 0 0 21M10 -28Q33 0 10 28","none",slate,4);
const dots = many(3,i=>dot(-15+i*15,0,3.8,ink,"none"));
const cloud = (x,y,content = dots,scale = 1,reverse = false, fill = snow) => put(x,y,
  (reverse ? flip : a=>a)(path("M-24 -20 H24 Q38 -20 38 -7 V6 Q38 20 24 20 H-4 L-21 32 V20 H-24 Q-38 20 -38 6 V-7 Q-38 -20 -24 -20Z",fill)) + content,scale);
const thought = (x,y) => dot(x,y,3,snow,ink,2.3)+dot(x+10,y-9,6,snow,ink,2.3)+
  put(x+49,y-29,path("M-26 13C-49 10 -41 -16 -25 -13C-21 -31 1 -29 6 -19C25 -31 39 -10 32 -4C46 10 27 24 14 17C3 31 -15 20 -12 17Q-20 21 -26 13Z",snow)+dots);
const head = (skin,hair) => path("M-21 -6Q-25 -29 0 -29Q24 -30 20 -6V7Q17 28 1 28Q-18 25 -19 7Q-29 5 -25 -4Z",skin)+
  (hair === silver
    ? path("M-19 2Q-34 -11 -19 -24Q-7 -39 7 -33Q30 -31 23 -10L13 -12L7 -17L-8 -11L-12 1Z",silver)
    : path("M-21 -2Q-32 -12 -23 -25Q-17 -35 1 -32Q27 -43 23 -18Q22 -11 15 -13L-8 -16L-13 1Z",hair))+
  dot(1,-2,2.3,ink,"none")+dot(14,-2,2.3,ink,"none")+path("M8 0L10 6H7M4 13Q9 15 13 13","none",ink,2.2);
function person(x, y, jacket = tea, scale = 1, left = false, kind = "adult", skin = peach) {
  const hair = kind === "senior" ? silver : skin === bronze ? oak : ink;
  const portrait =
    path("M-42 0V-16Q-42 -38 -14 -44L-2 -48L17 -43Q42 -37 42 -15V0Z",jacket)+
    path("M-12 -52V-40L0 -29L12 -40V-52Z",skin)+
    (kind === "medic"
      ? path("M-15 -44L0 -30L15 -44L20 -29L10 -32L0 -21L-10 -32L-20 -29Z",snow)
        +path("M-42 -18H-11V-10H-42M42 -18H11V-10H42",sun,ink,2)+line(0,-25,0,-1)
      : path("M-25 -15V0M25 -15V0","none",ink,2.5))+
    put(0,-70,head(skin,hair))+
    (kind === "senior"
      ? path("M-17 -74H-6M6 -73H10M-5 -74H6V-67Q6 -61 0 -61Q-5 -61 -5 -67ZM10 -74H21V-67Q21 -61 16 -61Q10 -61 10 -67Z","none",ink,1.9)
      : "");
  return put(x,y,left?flip(portrait):portrait,scale);
}
const medic = (x=289,y=155,s=.99,left=true) => person(x,y,tea,s,left,"medic",bronze);
const senior = (x=67,y=155,s=1,left=false) => person(x,y,ice,s,left,"senior");
const young = (x=165,y=155,s=.68,left=false) => person(x,y,sun,s,left,"child",bronze);
const clock = (x,y,r=24) => put(x,y,dot(0,0,26,snow)+
  many(4,i=>put(0,0,line(0,-21,0,-17,slate),1,i*90))+path("M0 -14V0L12 6","none",ink,3.6)+dot(0,0,3,red,"none"),r/26);
const clipboard = (x,y,scale=1,body,angle=0) => put(x,y,
  box(-45,-55,90,116,silver,8)+box(-37,-47,74,99,snow,3,ink,2.3)+box(-20,-62,40,19,tea,5)+
  (body??many(3,i=>put(0,-22+i*28,box(-27,-7,14,14,i===0?sun:mist,3,ink,2.4)+line(-3,-4,25,-4)+line(-3,4,12,4,slate,2.6)))),scale,angle);
const glass = (x,y,s=1) => put(x,y,path("M19 19L45 45","none",ink,13)+line(22,22,44,44,tea,6)+
  dot(0,0,29,"#A4DFE59F",ink,4)+path("M-18 -4Q-14 -17 0 -19","none",snow,4),s);
const ampoule = (x,y,s=1,band=tea,angle=0) => put(x,y,
  box(-11,-42,22,14,slate,3)+path("M-10 -29H10V-19Q19 -14 19 -6V35Q19 42 13 42H-13Q-19 42 -19 35V-6Q-19 -14 -10 -19Z",snow)+
  box(-19,-8,38,33,band,2)+path("M-9 2H9M-9 11H2","none",snow,3),s,angle);
const tablet = (x,y,s=1,a=0) => put(x,y,box(-13,-25,26,50,snow,13)+path("M-13 0V-12A13 13 0 0 1 13 -12V0Z",red),s,a);
const walking = (x, y, s = 1, c = tea) => put(x,y,
  dot(1,-85,11,peach)+path("M-30 -43L-15 -63L1 -72L17 -54L29 -57M3 -68L-5 -41L10 -23L16 0M-5 -41L-12 -19L-30 -8","none",ink,11)+
  path("M-30 -43L-15 -63L1 -72L17 -54L29 -57M3 -68L-5 -41","none",c,5.5),s);
const chair = (x,y,s=1,occupied=true) => put(x,y,
  path("M-23 0L-28 -73M14 0L10 -40","none",ink,6)+box(-34,-84,14,49,ice,6)+box(-28,-46,48,13,ice)+
  (occupied ? dot(-5,-92,12,peach)+path("M-15 -101Q-8 -113 5 -103L9 -98L-9 -96L-14 -88Z",silver,ink,2)+
  path("M-4 -73L-10 -53H20L25 -5H36","none",ink,11)+path("M-6 -73L-10 -55","none",tea,15)+
  path("M-8 -71L1 -59L16 -60","none",ink,6) : ""),s);
const book = (x,y,s=1) => put(x,y,
  path("M-65 -36 Q-39 -45 0 -29Q32 -46 65 -36V43Q36 35 0 52Q-33 34 -65 43Z",tea)+
  path("M-57 -44Q-29 -52 0 -32Q28 -52 57 -44V31Q35 25 0 42Q-26 25 -57 31Z",snow)+
  path("M0 -32V42")+
  many(4,i=>put(0,-29+i*13,path("M-44 0L-13 6M44 0L13 6","none",slate))),s);
const radio = (x,y,s=1,angle=0) => put(x,y,box(7,-76,8,47,ink,4)+box(-22,-45,15,12,sun,2)+box(-31,-34,61,97,slate,9)+
  box(-20,-20,39,23,mist,2)+many(4,i=>line(-18,17+i*10,16,17+i*10,ink,4))+box(-36,-12,7,28,sun,3),s,angle);
const monitor = (x,y,s=1) => put(x,y,box(-60,-43,120,87,slate,11)+path("M-29 -43V-55H29V-43","none",ink,6)+box(-49,-33,98,57,ink,4)+
  path("M-44 1H-34L-28 -4L-22 4L-17 -22L-10 13L-5 1H11L17 -9L21 5L29 -16L36 1H43","none",ice,3.6)+
  dot(-39,34,4,sun,"none")+line(3,34,33,34,snow,3),s);
const stretcher = (x,y,s=1) => put(x,y,
  path("M-70 0L61 -55M70 0L-61 -55M-78 -5H78","none",ink,5)+
  dot(-67,1,7,slate)+dot(67,1,7,slate)+box(-91,-60,182,14,ice)+
  path("M-97 -50H-91M91 -50H97M-56 -57V-78H51V-57","none",ink,4),s);
const wheel = x=>dot(x,0,15,ink)+dot(x,0,7,silver,"none");
const ambulance = (x,y,s=1) => put(x,y,
  box(-60,-94,32,12,ice,4)+box(34,-75,18,11,ice,4)+
  path("M-96 0V-74Q-96 -83 -85 -83H20V-66H54Q61 -66 66 -55L78 -28L95 -23V0Z",sun)+
  box(-96,-36,116,22,tea,0)+path("M20 -8V-66M29 -57H56L70 -32H29Z",snow)+
  box(-81,-72,39,29,snow,4)+put(-61,-58,cross,.75)+line(32,-19,44,-19)+box(83,-19,12,9,snow,2)+wheel(-57)+wheel(59),s);
const ward = (x,y,s=1) => put(x,y,box(-47,-99,94,99,snow,3)+box(-14,-26,28,26,slate,2)+
  put(0,-76,cross,1.1)+many(3,i=>box(-35+i*28,-49,14,12,ice,1,ink,2.5)),s);
const personDot = (x,y,fill=ice,s=1) => put(x,y,
  path("M-16 13Q-16 -2 0 -2Q16 -2 16 13Z",fill)+dot(0,-12,9,fill),s);
const three = (x,y,s=1) => put(x,y,personDot(-28,-12,ice)+personDot(28,-12,sun)+personDot(0,8,tea,1.2),s);
const plot = (x,y,heights,space=26,color=tea) =>
  many(heights.length,i=>box(x+space*i,y-heights[i],space*.63,heights[i],color,3,ink,2.5))+
  line(x-10,y,x+heights.length*space+2,y,ink,3.8);
const chartDoc = (x,y,s=1) => clipboard(x,y,s,plot(-28,10,[17,32,21,41],15)+
  line(-25,26,25,26,slate)+line(-25,38,11,38,slate));
const calendar = (x,y,s=1) => put(x,y,
  box(-48,-41,96,85,snow,6)+box(-48,-41,96,21,tea,5)+line(-26,-49,-26,-33)+line(26,-49,26,-33)+
  many(12,i=>box(-35+(i%4)*19,-10+Math.floor(i/4)*17,11,10,i===6?sun:mist,1,i===6?ink:slate,1.7)),s);

// Some comparisons use two snapshots of the same situation. The divider
// never implies that one of the patient pictures is the correct choice.
const divide = line(180,23,180,156,slate,2.4);
const wave = path("M-25 0Q-16 -23 -8 0T8 0T24 0","none",tea,4);
const pin = path("M0 26Q-20 1 -20 -10A20 20 0 1 1 20 -10Q20 1 0 26Z",sun)+dot(0,-10,7,snow);
const sheet = (x,y,s=1) => put(x,y,box(-40,-53,80,106,snow,4)+
  many(5,i=>line(-26,-32+i*15,[14,25,11,26,6][i],-32+i*15,i?slate:tea,i?3:6)),s);
const lock = (x,y,s=1) => put(x,y,path("M-17 0V-21A17 17 0 1 1 17 -21V0","none",ink,7)+
  box(-28,-7,56,44,sun)+dot(0,10,5,ink)+line(0,14,0,23,ink,4),s);
const alarm = (x,y,s=1) => put(x,y,path("M-20 15V0Q-20 -20 0 -20Q20 -20 20 0V15Z",red)+
  box(-28,15,56,10,ink)+path("M0 -29V-39M-26 -21L-34 -29M26 -21L34 -29M-29 0H-40M29 0H40","none",ink,4.2),s);
const stethoscope =
  path("M-40 -35H-51V-12C-51 26 -6 26 -6 -12V-35H-17M-29 16V24C-29 60 41 59 41 19V-10","none",ink,6)+
  dot(-40,-35,5,tea)+dot(-17,-35,5,tea)+dot(41,-19,16,ice,ink,4)+dot(41,-19,7,snow);
const smoke = many(3,i=>put(233+i*32,57,path("M0 0C-22 -13 21 -20 -2 -39","none",slate,9),i===1?1.06:.71));
const road = path("M28 144H334","none",slate,4);
const riskGrid = (x,y,events) => many(100,i=>dot(x+12*(i%10),y+12*Math.floor(i/10),4.3,
  i<events?ink:snow,i<events?ink:slate,i<events?1.9:1.35));
const trialGroup = (x,y,colors) => many(colors.length,i=>personDot(x+39*i,y,colors[i],.8));
const fixedGroups = [ice,ice,sun,sun];
const trialSplit = trialGroup(28,92,fixedGroups)+arrow(177,88,212,51)+arrow(177,96,212,133);
const linePlot = (x,y,v,c) => line(x,y,x+260,y,slate,2.5)+
  many(v.length,i=>dot(x+v[i]*18.6,y,8,c));
const criterion = (x,y,scale=1) => put(x,y,line(-96,0,96,0,ink,5)+
  path("M-96 -25V25M96 -25V25","none",ink,4)+dot(0,0,11,tea),scale);
const openCard = (x,y,scale=1) => put(x,y,box(-37,-28,74,56,snow,4)+line(-26,-12,26,-12,slate,4)+
  line(-26,0,10,0,slate,4)+line(-26,12,22,12,slate,4),scale);
const seatbelt = box(191,48,135,36,tea,2)+box(239,33,45,65,silver,8)+box(251,45,21,41,ink,4)+
  box(188,53,75,26,ice,1)+box(207,45,36,42,ink,4)+box(215,55,20,22,sun,2);
const blankBubble = (x,y,reverse) => cloud(x,y,dots,.85,reverse);
const patientTalk = person(55,154,ice)+medic(300,154)+ground;

// Supporting diagrams for narrated comparisons and sequences.
const panel = (x,y,w,h,fill=snow) => box(x,y,w,h,fill,13,slate,2.4);
const reserve = (x,level) => put(x,82,
  box(-52,-53,104,106,snow,12)+box(-43,44-level,86,level,ice,6,ink,2.4)+
  many(5,i=>line(-33,34-17*i,-22,34-17*i,slate,2.8))+
  path("M-66 -5H66","none",ink,5)+path("M46 -5L62 -15V5Z",sun));
const glasses = box(-72,-16,57,51,mist,18)+box(15,-16,57,51,mist,18)+
  path("M-15 -1Q0 -12 15 -1M-72 -2L-46 -36Q-41 -42 -33 -39M72 -2L46 -36Q41 -42 33 -39","none",ink,5)+
  path("M-59 8L-49 -1M33 8L43 -1","none",snow,5);
const hearingAid = path("M-30 41Q-48 18 -48 -11C-48 -72 48 -66 48 -8C48 15 26 20 24 40C17 75 -14 70 -18 50",peach)+
  path("M-14 -12Q-8 -41 16 -28Q33 -17 10 2Q-8 9 -3 25Q2 36 9 23","none",ink,4)+
  path("M-33 10Q-43 -13 -26 -37Q-24 -49 -39 -48C-63 -32 -66 9 -49 21Q-38 26 -33 10Z",slate)+
  path("M-40 -46Q0 -79 24 -48Q33 -33 6 -17L-8 5","none",ink,4)+dot(-8,5,9,ice);
const blister = put(0,0,box(-35,-49,70,98,silver,10)+
  many(6,i=>put(-15+i%2*30,-31+Math.floor(i/2)*31,i<2?
    path("M-10 -4L-6 -10L1 -8L7 -10L10 -3L8 4L9 8L2 10L-6 7L-10 1Z",slate,ink,2):
    dot(0,0,10,snow,ink,2.3)+line(-6,6,6,-6,slate,2.3))),1,11);
const home = (x,y,s=1) => put(x,y,box(-41,-19,82,62,snow,2)+
  path("M-54 -19L0 -56L54 -19Z",slate)+box(-27,4,23,39,tea,1)+box(10,-6,19,21,ice,1),s);
const moon = path("M7 -28A29 29 0 1 0 28 15Q-7 11 7 -28Z",sun)+
  path("M25 -27L29 -17L39 -13L29 -9L25 1L21 -9L11 -13L21 -17Z",snow);
const phone = (x,y,s=1,body=personDot(0,-6,tea,1.14)) => put(x,y,
  box(-36,-63,72,126,slate,12)+box(-29,-54,58,98,snow,5)+line(-10,-47,10,-47)+
  dot(0,53,4,snow,ink,2)+body,s);
const ear = path("M-31 -6C-42 -62 43 -67 34 -5C30 19 13 14 8 34C1 61 -30 53 -31 26",peach)+
  path("M-17 -10C-15 -37 20 -35 17 -10C16 1 1 3 -3 15Q-7 30 -15 20","none",ink,4);
const syringe = box(-35,-12,58,24,snow,2)+box(-35,-12,20,24,ice,2)+
  path("M-44 0H-35M-44 -13V13M23 0H56M23 -5H32V5H23ZM-5 -12V-3M5 -12V-3M15 -12V-3");
const grip = path("M-29 54V23L-49 -1Q-53 -14 -40 -11L-26 0V-40Q-20 -51 -13 -40V-11V-53Q-5 -65 2 -53V-11V-46Q10 -59 17 -46V-5V-30Q25 -41 32 -30V24L20 42V54Z",peach)+
  path("M-26 0Q-5 2 -3 19")+box(-36,46,63,18,tea,5);
const bear = dot(-24,-26,13,sun)+dot(24,-26,13,sun)+
  path("M-13 12Q-56 4 -45 28Q-39 37 -23 30Q-15 58 16 54L24 30Q57 44 43 20L19 9Z",sun)+
  dot(0,-8,32,sun)+dot(-12,-12,3,ink)+dot(12,-12,3,ink)+dot(0,4,12,peach)+
  dot(0,0,4,ink)+line(0,0,0,8)+dot(-20,50,12,peach)+dot(20,50,12,peach);
const badge = (x,y,scale=1) => put(x,y,box(-53,-33,106,72,snow,7)+
  box(-17,-44,34,17,slate,6)+personDot(-26,6,ice,1.03)+
  path("M4 -9H40M4 5H30M4 19H37","none",slate,3.8),scale);
const musicNote = path("M-8 24V-19L27 -27V15","none",ink,6)+dot(-17,24,10,tea)+dot(18,15,10,tea);
const dish = (x,y,s=1) => put(x,y,dot(0,0,35,snow)+dot(0,0,25,mist,slate,2.5)+
  path("M-54 -26V-8Q-48 1 -42 -8V-26M-48 -26V28M50 28V-28Q40 -17 42 2H50","none",ink,3.8),s);
const floorPlan = path("M20 156V23H339V156H220M20 156H134","none",ink,7)+
  path("M134 156V74","none",slate,5)+path("M134 74A83 83 0 0 1 217 156","none",slate,2);
const police = path("M-67 -2V-28L-47 -29L-29 -52H27L48 -28L65 -24V-2Z",snow)+
  path("M-48 -29L-29 -52H27L48 -28ZM0 -29V-52",ice)+
  box(-67,-24,132,13,slate,1)+box(-15,-62,28,10,ice,2)+put(-40,0,wheel(0),.78)+put(38,0,wheel(0),.78);
const cab = box(-55,-66,72,55,red,4)+path("M17 -51H42L58 -20V-11H17Z",red)+
  box(-44,-52,49,32,silver,3)+line(-44,-42,5,-42)+line(-44,-32,5,-32)+
  path("M26 -44H38L46 -29H26Z",ice)+box(20,-60,18,8,ice,3)+
  put(-32,-7,wheel(0),.75)+put(34,-7,wheel(0),.75);
const fire = path("M-9 24Q-27 21 -20 -10Q-13 5 -9 -6Q-6 -20 2 -29Q3 -15 13 -7Q36 23 -9 24Z",red)+
  path("M-10 22Q-15 12 1 3Q18 20 4 24Z",sun,ink,2);
const loading = (x,y,s=1) => put(x,y,box(-57,-38,114,42,slate,5)+
  box(-57,-47,114,14,ice,6)+dot(-39,-62,11,peach)+path("M-29 -48L-25 -65Q0 -77 51 -55V-48Z",tea),s);
const measure = (x,y,w) => put(x,y,line(0,0,w,0)+path("M13 -9L0 0L13 9")+
  put(w,0,path("M-13 -9L0 0L-13 9")));
const meanBars = (x,heights) => many(5,i=>box(x+27*i,148-heights[i]*6.5,18,heights[i]*6.5,
  i===4&&heights[i]===18?sun:ice,3))+line(x-6,148,x+132,148,ink,4);
const middleValues = (n,chosen,y) => many(n,i=>{
  const isMiddle = chosen.includes(i);
  return box(180+(i-(n-1)/2)*60-21,y-20,42,40,isMiddle?sun:snow,8,ink,isMiddle?4:2.5);
});

export const contextArt = {
  // Geriatrics. The subjects have agency and distinct voices.
  "context-routine": walking(65,154,1.15)+box(116,84,38,72,tea,5)+
    path("M124 92V73A11 13 0 1 1 146 73V92","none",ink,4)+divide+clock(220,48)+
    chair(289,155,1.08)+ground,
  "context-stand": chair(90,154,1.11)+divide+chair(252,154,1.11,false)+
    path("M274 89V33M256 49L274 31L292 49","none",slate,5)+ground,
  "context-attention": senior()+blankBubble(150,47)+path("M125 95H139M161 95H169M194 95H199M222 95H225","none",slate,5)+medic()+ground,
  "context-dose": clipboard(82,91,1.05)+ampoule(204,107,1.05)+tablet(266,129,.81,32)+
    path("M266 24H313L306 96H273Z",snow)+path("M271 65H309L306 96H274Z",ice)+ground,
  "context-care": senior()+clipboard(182,96,.86,put(0,-7,pulse,.88)+line(-22,25,22,25,slate))+medic()+ground,
  "context-music": senior(63)+cloud(144,51,
    path("M-5 9V-10L13 -14V5","none",ink,3.7)+dot(-10,9,5,ink)+dot(8,5,5,ink))+
    box(234,28,86,126,slate,13)+dot(277,105,34,ink,ice)+dot(277,105,13,ice)+dot(277,54,13,snow)+ground,
  "context-rituals": put(61,90,path("M-8 29V-27L31 -36V19","none",ink,7)+dot(-18,29,11,tea)+dot(21,19,11,tea))+
    book(179,89,.85)+cloud(295,83,"",.93,true),
  // Psychiatry and communication. Speech, thought and observation have
  // separate shapes. No diagnosis or emotional state is inferred from a face.
  "context-experience": person(67,154,tea)+put(117,98,signal,.73)+thought(111,70)+
    cloud(225,71,wave,.81,true)+person(289,154,sun,.94,true,"adult",bronze)+ground,
  "context-breath": person(79,152,ice,1.15)+put(133,75,
    path("M-12 -13H39A10 10 0 1 0 29 -23M-7 0H75A9 9 0 1 1 66 9M-14 14H24A9 9 0 1 1 15 23","none",slate,4))+
    monitor(278,102,.84)+ground,
  "context-first-words": patientTalk+cloud(136,47,dots,1.04)+cloud(218,113,dots,.86,true,mist),
  "context-support": person(77,154,ice)+blankBubble(151,49)+medic(269)+ground+
    path("M121 126Q158 102 201 126","none",tea,5),
  "context-control": person(66,155,ice,1,false,"adult",bronze)+thought(104,69)+
    path("M229 147V99L209 76Q206 66 216 68L232 81V38Q239 25 245 38V66V25Q252 12 259 25V66V33Q266 20 273 33V75V48Q280 37 287 48V103L274 126V147Z",peach)+
    path("M232 81Q256 86 256 106","none",ink,3)+box(221,132,62,23,tea,4)+ground,
  "context-dialogue": medic(57,155,.96,false)+cloud(140,46,dots,1,false,mist)+
    cloud(222,83,dots,1,true)+person(302,155,ice,.87,true)+ground,
  "context-turn": young(70,154,.91)+clock(177,78,40)+medic(291)+ground,
  "context-still": person(82,155,ice,1.03,false,"adult",bronze)+cloud(151,49,"",.82)+
    medic(286)+box(158,123,51,32,snow)+path("M162 123L149 102Q180 91 194 104L199 123Z",snow)+ground,
  "context-radio-pair": radio(67,97,1)+put(120,74,signal,.83)+
    put(237,107,flip(signal),.83)+radio(295,97)+cloud(202,51,dots,.8,true)+cloud(155,132,dots,.8),
  "context-isbar": medic(54,155,.94,false)+openCard(177,82,1.17)+
    arrow(97,82,120,82)+arrow(234,82,259,82)+person(306,155,slate,.94,true,"medic")+ground,
  "context-stethoscope": young(68,155,.8)+put(176,80,stethoscope,.94)+medic(291)+ground,
  "context-language": young(63,155,.93)+cloud(138,48,dots,1)+
    cloud(220,84,wave,1,true,mist)+medic(303)+ground,
  "context-parent": person(66,154,ice,1)+blankBubble(143,48)+young(162,154,.66)+medic(297)+ground,
  "context-pressure": senior()+put(164,96,put(12,3,box(-32,-25,59,48,slate)+box(-14,-25,22,48,ice,2),1,-16))+
    box(238,49,85,94,snow,13)+box(249,60,63,45,mist)+put(281,83,pulse,.69)+dot(281,123,8,tea)+
    path("M184 121Q196 159 238 122","none",ink,4)+ground,
  "context-family": senior(69)+person(168,155,sun,.89,true,"adult",bronze)+medic(295)+blankBubble(206,36,true)+ground,
  "context-loop": medic(62,155,.87,false)+medic(297,155,.87)+
    arrow(109,49,248,49)+arrow(248,89,109,89,slate)+arrow(109,129,248,129)+ground,
  "context-distance": person(48,154,ice,.79)+medic(302,154,.8)+ground+
    path("M99 81H236M114 66L99 81L114 96M221 66L236 81L221 96","none",ink,4),
  // Law. Each case is pictured as a situation, without preselecting a
  // professional response or representing these drawings as legal sources.
  "context-proposal": patientTalk+cloud(136,54,dots,.93)+put(193,104,syringe,1,-29),
  "context-young": person(59,155,ice,.87)+young(175,155,.84)+medic(300,155,.89)+
    blankBubble(106,45)+blankBubble(225,45,true)+ground,
  "context-concern": young(79,152,.92)+clipboard(256,91,.99)+glass(188,83,.93)+ground,
  "context-decision": person(70,155,slate)+blankBubble(147,57)+
    clock(265,89,52)+ground,
  "context-roles": three(75,91,1.14)+cloud(180,46,dots,1,true)+
    clipboard(275,92,1,put(0,-12,cross,1.15)+line(-20,17,20,17)+line(-20,31,11,31)),
  "context-balance": path("M180 29V150H131H229M80 53H280M80 53L40 118H120ZM280 53L240 118H320Z","none",ink,4)+
    path("M40 118Q80 163 120 118Z",ice)+path("M240 118Q280 163 320 118Z",sun)+dot(180,53,10,tea),
  "context-private": person(59,154,sun,.94)+blankBubble(131,48)+lock(181,110,.88)+medic(295)+ground,
  "context-note": sheet(112,91,1.23)+put(231,90,box(-14,-72,28,110,sun,2)+
    path("M-14 38H14L0 68Z",peach)+path("M-4 60H4L0 68Z",ink)+line(-14,-51,14,-51)+line(-3,-43,-3,27,snow,4),1,38),
  "context-order": radio(78,98,.97)+put(130,92,signal)+clipboard(251,90,1)+put(305,127,alert,1.09),
  "context-sources": cloud(66,57,dots,.95)+put(65,132,path("M-40 0Q0 -38 40 0Q0 38 -40 0Z",snow)+dot(0,0,13,ice)+dot(0,0,5,ink))+
    arrow(116,56,177,76)+arrow(116,129,177,107)+clipboard(248,89,1.13),
  // Operations. These vignettes are illustrative, not maps of an actual
  // deployment, distances, safety zones or procedural instructions.
  "context-smoke": road+ambulance(95,130,.75)+box(207,64,115,78,snow,2)+
    path("M200 65L264 46L332 65Z",slate)+box(222,88,27,23,ice,2)+box(272,84,32,58,tea,2)+smoke,
  "context-command": path("M94 111L177 43L266 111Z","none",slate,4)+
    put(180,95,radio(0,0,.50))+personDot(180,44,ice,1.35)+personDot(83,126,sun,1.35)+personDot(276,126,tea,1.35),
  "context-priority": walking(78,148,1.18)+arrow(142,91,208,91)+
    chair(274,147,1.04)+put(310,55,signal,.68)+line(24,156,334,156,slate,2.4),
  "context-queue": many(3,i=>chair(58+117*i,153,.94))+clock(116,48,21)+clock(235,48,21)+ground,
  "context-report": radio(50,97,.95)+put(99,101,signal,.7)+
    many(4,i=>personDot(162+47*(i%2),63+Math.floor(i/2)*62,ice,1.02))+
    box(252,29,77,124,mist,2,slate)+many(6,i=>line(259,68+16*i,285+i*7,37+16*i,slate,2)),
  "context-transfer": medic(58,148,.84,false)+person(301,148,slate,.84,true,"medic")+
    stretcher(179,148,.77)+openCard(180,52,.83)+line(30,156,329,156,slate,2.4),
  "context-site": road+ambulance(90,128,.71)+put(268,129,police)+put(177,64,pin,.99),
  // Transport and ergonomics
  "context-cable": monitor(91,94,1.08)+path("M156 105C214 105 165 152 215 145Q253 140 261 107","none",ink,5)+
    put(271,80,box(-20,-48,42,99,slate,14)+box(-12,-37,26,47,mist)+dot(0,28,9,sun),1,24),
  "context-move": chair(78,149,1.03)+stretcher(245,149,.90)+
    put(76,29,path("M-28 1C-20 -17 32 -17 32 0C34 13 -27 13 -12 -3C-6 -9 14 -6 15 -2","none",slate,3.8))+ground,
  "context-reach": box(123,87,195,32,ice,12)+path("M140 119V153M299 119V153","none",ink,6)+
    path("M44 147V107L104 57L160 67L204 84M44 107L92 119L100 151","none",ink,17)+
    path("M44 107L104 57L160 67L204 84","none",tea,10)+dot(117,40,16,peach)+
    path("M164 39H289M175 28L164 39L175 50M277 28L289 39L277 50","none",slate,3.5)+ground,
  "context-battery": ambulance(113,131,.91)+clock(267,61,39)+
    box(221,116,88,30,snow,4)+box(309,123,7,16,ink,1)+many(3,i=>box(228+20*i,122,15,18,tea,2,ink,1.8))+
    line(18,151,341,151,slate,2),
  "context-capacity": stretcher(96,148,.81)+seatbelt+line(198,126,322,126,slate,3)+
    many(9,i=>line(198+i*15.5,126,198+i*15.5,i%2===0?144:136,slate,3))+ground,
  "context-journey": ward(56,142,.76)+ambulance(180,122,.68)+ward(302,142,.76)+
    clock(56,44,18)+clock(301,44,18)+arrow(99,66,139,39,slate)+arrow(221,39,261,66,slate)+ground,
  // Research. Quantitative drawings use the actual supplied examples. No
  // calculated answer or response option is baked into the quiz artwork.
  "context-article": book(107,95,1.07)+chartDoc(250,91,1.07)+glass(267,88,1.1),
  "context-study": chartDoc(180,91,1.15)+personDot(70,92,ice,1.36)+personDot(290,92,sun,1.36)+
    line(102,90,117,90,slate,4)+line(243,90,258,90,slate,4),
  "context-random": trialSplit+trialGroup(257,51,[sun,ice])+trialGroup(257,136,[ice,sun]),
  "context-transferability": ward(73,148,1.19)+ambulance(245,130,.93)+
    path("M135 49Q163 10 206 30","none",slate,4)+path("M198 16L209 31L193 36","none",slate,4)+ground,
  "context-changes": personDot(59,112,ice,1.14)+personDot(103,112,ice,1.14)+
    line(38,42,142,42,red,4)+line(142,42,221,68,red,4)+line(221,68,319,68,red,4)+
    put(170,55,clock(0,0,25))+
    many(3,i=>personDot(219+i*43,112,ice,1.14))+line(31,149,329,149,slate),
  "context-nnt": many(20,i=>personDot(55+i%5*60,34+Math.floor(i/5)*39,ice,.86))+
    line(322,22,336,22)+line(336,22,336,152)+line(322,152,336,152)+dot(328,87,10,sun),
  "context-incidence": riskGrid(38,36,12)+riskGrid(215,36,9)+divide,
  "context-positive": many(10,i=>put(53+i%5*63,48+Math.floor(i/5)*83,
    i<4?dot(0,0,20,tea):box(-18,-18,36,36,snow,3))),
  "context-test": person(66,152,ice)+cloud(139,53)+
    clipboard(251,92,.98,put(0,-17,cross,1.25)+line(-20,19,20,19,slate)+line(-20,31,8,31,slate))+ground,
  "context-similar": ampoule(97,91,1.44)+ampoule(217,91,1.44,ice)+glass(232,106,1.07)+ground,
  "context-report-form": clock(78,87,37)+arrow(131,88,174,88)+clipboard(246,90,1.04)+
    path("M271 129L309 79L322 89L286 139L266 146Z",sun)+line(272,130,285,138),
  "context-incident": ampoule(80,98,1.16)+alarm(205,61,.87)+monitor(251,120,.72)+ground,
  "context-aim": three(79,81)+openCard(188,90,1.02)+calendar(290,88,.87)+line(53,150,313,150,slate,3),
  "context-simulation": medic(59,155,.89,false)+medic(301,155,.89)+
    clipboard(179,102,.83)+clock(211,55,26)+ground,
  "context-median": plot(71,151,[120,40,100,50],61,ice),
  "context-spread": linePlot(50,53,[5,6,7,8,9],tea)+linePlot(50,128,[1,3,7,11,13],sun),
  "context-sampling": many(40,i=>dot(26+i%5*28,27+Math.floor(i/5)*18,6.6,
    [0,2,4,6,9,10,11,13,16,18,19,21,23,24,26,27,30,33,37,39].includes(i)?tea:snow,ink,2.4))+
    arrow(161,91,203,91)+many(20,i=>dot(232+(i%4)*32,38+Math.floor(i/4)*26,8.5,tea)),
  "context-interval": criterion(180,92,1.3),
  "context-outlier": plot(43,151,[20,25,30,35,40,45,120],41,tea),
  "context-talk": medic(66,154,.88,false)+cloud(145,53)+clock(185,118,30)+
    person(297,154,ice,.93,true)+ground,

  // The unnumbered reservoirs are a metaphor for functional reserve.
  "context-zzz-reserves": reserve(87,86)+reserve(273,24)+
    many(3,i=>line(158+17*i,77,166+17*i,77,slate,3.8))+ground,
  "context-zzz-fall": walking(63,152,1.07,ice)+
    path("M33 31Q56 16 89 27C122 40 41 45 63 31","none",slate,4)+
    clock(134,67,22)+arrow(112,114,169,114)+
    path("M210 144L250 144L278 119L292 150H322M249 144L293 150","none",ink,11)+
    path("M210 144L250 144","none",ice,7)+dot(195,141,13,peach)+
    path("M210 142L229 122L248 132","none",ink,8)+
    path("M284 97L292 82M296 106L313 97M300 118H319","none",red,4)+ground,
  "context-zzz-senses": put(95,87,glasses,1.03)+divide+put(271,86,hearingAid,1.04),
  "context-zzz-intake": clipboard(71,92,1.04)+put(181,91,blister)+
    clock(288,67,35)+tablet(278,134,.8,53)+tablet(313,122,.77,27),
  "context-zzz-needs": put(73,95,
    path("M0 43Q-61 7 -44 -26Q-28 -49 0 -21Q28 -49 44 -26Q61 7 0 43Z",red)+
    path("M-33 0H-19L-13 9L-4 -14L5 12L14 0H31","none",snow,4))+
    senior(177,154,.93)+thought(211,77)+home(293,124,.68)+ground,
  "context-zzz-split-room": panel(19,18,113,144)+panel(150,18,191,144)+senior(71,147,.76)+
    cloud(92,44,"",.67,true)+
    person(274,147,sun,.74,true,"adult",bronze)+cloud(209,65,put(0,0,musicNote,.55),.86,true),

  // Psychiatry and communication. Contrasts show the learner what to ask
  // about. The drawings do not attach diagnoses to particular expressions.
  "context-zzz-sleep": put(52,55,moon,.95)+
    path("M23 95V139M138 121V139M24 128H138V102H79L69 113H24Z",ice)+
    box(30,99,37,14,snow,7)+calendar(266,93,1.27)+arrow(119,71,181,71),
  "context-zzz-pace": walking(85,130,1.05,ice)+
    measure(28,150,112)+divide+person(306,154,ice,.87,true)+cloud(238,59,dots,1,true)+
    line(203,156,334,156,slate,2.4),
  "context-zzz-change": tablet(58,79,1.1,33)+tablet(96,83,.97,-31)+
    line(26,144,332,144,slate,4)+dot(77,144,7,tea)+dot(180,144,7,tea)+dot(283,144,7,tea)+
    clock(180,73,34)+tablet(283,81,1.06,33),
  "context-zzz-help": phone(64,91,1.04)+put(118,81,signal,.89)+
    clipboard(210,94,.93)+clock(302,96,32),
  "context-zzz-score": put(84,101,path("M-64 0A64 64 0 0 1 64 0Z",snow)+
    many(7,i=>put(0,0,line(0,-53,0,-39,slate,4),1,-72+i*24))+
    path("M-8 0L-27 -39L8 0Z",ink)+dot(0,0,8,ice))+divide+
    clipboard(269,89,1.02)+cloud(226,122,dots,.9),
  "context-zzz-wording": personDot(52,91,ice,1.5)+arrow(85,85,131,54)+arrow(85,99,131,129)+
    cloud(183,48,dots,.95)+cloud(183,126,wave,.95,false,mist)+
    put(281,50,syringe,.8,-26)+put(281,128,syringe,.8,-26),
  "context-zzz-recall": person(67,154,ice,.96,false,"adult",bronze)+
    dot(98,78,4,snow)+dot(111,63,7,snow)+
    put(193,80,path("M-51 -28C-35 -65 -12 -47 0 -43C25 -67 47 -46 53 -33C86 -40 100 -13 88 0C105 28 79 46 59 42C42 69 14 49 9 44C-16 60 -49 39 -45 24C-85 20 -89 -23 -51 -28Z",snow)+
      put(2,-1,syringe,1.09,-28))+
    many(3,i=>line(294,55+i*21,329-8*i,55+i*21,slate,3.5))+ground,
  "context-zzz-alert": person(62,155,ice,.94)+
    path("M82 140L101 113L110 77M36 140L89 134","none",ink,14)+
    path("M82 140L101 113L110 77M36 140L89 134","none",ice,8)+
    put(115,66,grip,.38)+medic(302,153,.87)+cloud(225,53,put(0,0,cross,.9),.94,true)+ground,
  "context-zzz-clarify": cloud(61,74,dots,.94)+
    line(56,134,303,134,slate,4)+many(4,i=>dot(59+i*79,134,7,snow))+
    clock(160,77,23)+glass(162,76,1.13)+cloud(295,73,dots,.95,true,mist),
  "context-zzz-interpret": person(57,155,ice,.84)+medic(303,155,.84)+
    arrow(107,80,252,80)+arrow(252,111,107,111,slate)+
    personDot(181,37,sun,1.15)+
    path("M143 41Q112 41 98 57M218 41Q249 41 263 57","none",slate,3.4)+ground,
  "context-zzz-grief": person(80,155,ice,1.22,false,"adult",bronze)+
    line(84,86,98,86,bronze,6)+path("M85 88Q91 83 96 87","none",ink,2.4)+
    path("M80 77Q72 89 80 90Q87 89 80 77Z",ice,ink,1.8)+
    path("M112 105L129 93L145 106L158 104L154 148H112Z",snow)+
    divide+person(266,155,slate,1.13,true)+cloud(219,45,"",.7,true)+ground,
  "context-zzz-pfa": person(87,152,ice,1.08)+
    path("M38 116L52 92Q64 102 87 108L122 95L136 116V152H38Z",sun)+
    path("M45 113L129 139M129 111L89 127M57 132L116 151","none",ink,3.8)+
    cloud(167,52,dots,.89)+phone(262,92,1.02)+put(316,72,signal,.87)+ground,
  "context-zzz-intro": badge(69,92,.88)+
    cloud(173,90,put(0,0,pulse,.86),1.04)+
    clipboard(280,95,.85)+clock(309,120,23),
  "context-zzz-attend": put(63,82,stethoscope,.8)+young(133,155,.79,true)+
    divide+young(222,155,.79)+put(301,92,bear,.87)+ground,
  "context-zzz-curtain": panel(19,24,322,132)+path("M107 24V156H136V24Z",tea)+
    path("M115 33V142M126 33V151","none",mist,4)+
    person(62,137,sun,.73,false,"adult",bronze)+young(191,142,.72)+
    medic(294,142,.81)+lock(238,62,.64),
  "context-zzz-noise": put(53,76,ear,.83)+
    put(98,75,flip(signal),.7)+blankBubble(150,47)+blankBubble(165,112,true)+
    put(278,90,dot(0,-8,27,sun)+box(-13,15,26,24,slate,5)+line(-11,27,11,27,snow,3)+
      many(7,i=>put(0,-8,line(0,-38,0,-49,ink,3.7),1,-120+i*40))),
  "context-zzz-choir": path("M21 147H54V120H87V93H120V66H153V147Z",mist)+
    walking(65,118,.73)+path("M74 94L91 79M80 103L101 97","none",red,4)+
    divide+put(264,43,musicNote,.7)+three(266,116,1.44)+ground,
  "context-zzz-login": phone(64,90,1.09,lock(0,-4,.71))+
    arrow(124,91,153,91)+clock(208,79,37)+put(306,106,signal,.88)+
    path("M268 75Q244 107 286 138L303 122L288 108L282 114L274 101L286 90Z",tea),
  "context-zzz-dinner": senior(71,148,.94)+person(285,147,ice,.88,true,"adult",bronze)+
    box(111,36,137,109,"#EEC895",18)+dish(179,89,.94)+
    cloud(118,39,dots,.72)+cloud(241,39,dots,.72,true)+ground,

  // Consent, privacy, and the flow of information.
  "context-zzz-withdraw": put(68,86,grip,1.04)+cloud(171,59)+
    cloud(193,119,dots,.82,true,mist)+clipboard(291,92,.98),
  "context-zzz-parenthood": person(60,153,sun,1.09,false,"adult",bronze)+
    young(144,153,.65)+medic(288,153,.78)+
    cloud(155,46,dots,.76)+cloud(236,53,dots,.73,true,mist)+ground,
  "context-zzz-protect": put(61,89,path("M-43 -31L0 -47L43 -31V0Q41 29 0 52Q-42 29 -43 0Z",ice)+
    personDot(0,-2,snow,1.12))+
    arrow(126,85,191,85)+sheet(268,90,1.14)+
    clock(307,126,24)+line(124,94,192,94,slate),
  "context-zzz-reassess": monitor(73,95,.83)+
    put(180,92,path("M-42 -12A42 42 0 0 1 36 -20L23 -23M36 -20L38 -37M42 12A42 42 0 0 1 -36 20L-23 23M-36 20L-38 37","none",ink,3.8)+
      clock(0,0,24))+
    cloud(277,60,dots,.88)+cloud(296,121,dots,.87,true,mist),
  "context-zzz-admission": clipboard(62,95,.84,put(0,-3,stethoscope,.51))+
    put(177,126,police,.82)+ward(292,143,.96)+ground,
  "context-zzz-privacy": person(57,153,sun,.91)+medic(303,153,.9)+
    arrow(103,56,254,56)+arrow(254,117,103,117,slate)+
    lock(180,111,.93)+ground,
  "context-zzz-record": sheet(65,92,1.04)+put(61,86,box(-30,-9,60,18,sun,2)+line(-20,0,18,0))+
    path("M117 88H133V50H149M133 88V133H149","none",slate,3.5)+
    openCard(194,50,.92)+badge(194,132,.83)+clock(292,93,33),
  "context-zzz-readback": phone(64,92,1,put(0,-4,wave,.8))+
    arrow(122,46,213,46)+arrow(213,82,122,82,slate)+
    ampoule(282,81,1.15)+glass(278,94,1.23)+
    put(168,128,openCard(0,0,.76)),

  // Schematic sites and handovers. Layouts are illustrative only.
  "context-zzz-zones": panel(19,17,322,146)+ambulance(77,121,.49)+
    box(145,32,175,115,mist,18)+
    path("M269 46L308 127H230Z",sun)+put(269,99,fire,.73)+
    put(184,95,cab,.55),
  "context-zzz-wind": many(2,i=>put(86+i*188,139,
    box(-46,-44,92,44,snow,2)+path("M-54 -44L-2 -59L54 -44Z",slate)+
    box(-29,-32,23,19,ice,2)+box(13,-34,22,34,tea,2)+
    (i===0?flip:s=>s)(
      path("M-3 -57Q-18 -74 11 -80Q23 -102 50 -85Q73 -86 69 -69Q71 -52 47 -57Q35 -45 15 -53Z",silver)+
      arrow(-26,-110,53,-110))))+
    divide+ground,
  "context-zzz-leads": put(66,108,police,.74)+put(179,104,cab,.84)+
    ambulance(293,104,.52)+
    path("M66 128V145H293V128M179 145V128","none",slate,3.6)+dot(179,145,7,tea),
  "context-zzz-demand": three(75,84,1.1)+personDot(51,134,ice,.94)+personDot(100,134,tea,.94)+
    divide+ward(278,106,.82)+ambulance(246,144,.63)+ground,
  "context-zzz-location": three(71,115,1.09)+put(68,49,pin,.8)+
    box(163,61,83,86,snow,2)+path("M153 61L204 31L256 61Z",slate)+
    box(175,76,23,20,ice,2)+box(211,82,22,65,mist,2)+
    radio(308,98,.77)+put(265,79,flip(signal),.62)+ground,
  "context-zzz-trace": badge(69,92,.88)+arrow(121,89,145,89)+
    sheet(186,86,.86)+put(188,82,pulse,.73)+arrow(228,89,253,89)+
    medic(298,150,.86)+ground,

  // Equipment and movement. Arrows depict the direction of motion only.
  "context-zzz-fault": monitor(105,93,1.04)+
    path("M125 34Q257 -18 250 65","none",ink,3.5)+
    put(252,98,path("M-40 -20L0 -50L40 -20V58H-40Z",snow)+dot(0,-30,6,mist)+
      put(0,17,alert,1.15),1,-12),
  "context-zzz-space": floorPlan+box(30,40,89,45,silver,5)+box(30,47,19,31,snow,5)+
    box(54,99,36,37,silver)+box(49,98,11,39,slate)+
    box(196,36,124,57,ice,13)+box(205,43,23,43,snow)+
    measure(148,130,62)+dot(167,63,12,sun),
  "context-zzz-support": put(94,103,loading(0,0,.95))+
    box(37,131,114,12,mist,2)+arrow(94,130,94,110)+
    divide+loading(257,130,.96)+box(197,134,132,12,mist,2)+
    arrow(215,39,312,39)+ground,
  "context-zzz-width": path("M25 151V28H120V151M36 151V39H109V151","none",ink,5)+
    measure(43,83,59)+stretcher(178,140,.56)+
    ambulance(290,126,.56)+line(24,152,339,152,slate,3),

  // Study figures. Widths, heights and intervals are proportional to the
  // lesson data. For ranked boxes the spacing shows order, not elapsed time.
  "context-zzz-mean": meanBars(25,[4,5,6,7,18])+arrow(163,96,191,96)+
    meanBars(206,[8,8,8,8,8])+many(9,i=>line(23+15*i,96,30+15*i,96,ink,2.4)),
  "context-zzz-median": middleValues(5,[2],43)+middleValues(4,[1,2],136)+
    path("M180 87V68M150 111V92H210V111","none",ink,3),
  "context-zzz-iqr": many(7,i=>box(26+45*i,74,37,42,
    i===1||i===5?sun:i===3?ice:snow,7,ink,i%2?4:2.4))+
    path("M90 64V40H270V64M43 125V140H135V125M224 125V140H316V125","none",ink,3.3),
  "context-zzz-sd": linePlot(50,53,[5,6,7,8,9],tea)+linePlot(50,128,[1,3,7,11,13],sun)+
    many(8,i=>line(180,19+i*19,180,28+i*19,ink,3.3))+
    measure(180,29,18.6*Math.sqrt(2.5))+measure(180,102,18.6*Math.sqrt(26)),
  "context-zzz-effect": line(30,96,330,96,slate,2.3)+
    many(7,i=>line(42+i*46,86,42+i*46,106,slate,2.5))+
    path("M42 76V116M42 96H318M318 76V116","none",ink,5)+
    dot(180,96,12,tea)+many(6,i=>line(88,31+i*21,88,43+i*21,red,4)),
};
