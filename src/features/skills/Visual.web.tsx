import React, { type CSSProperties } from 'react';
import { Asset } from 'expo-asset';
import { createTimeline, ecgAmplitude, getRhythm, pulseAmplitude, type RhythmId } from '../ekgTraining/game/rhythmModel';
import { createTeachingTrace } from '../theory/learning/ecgTeachingModel';
import type { Option } from './model';
import { comparisons, visuals } from './visuals';

type Props = {
  id: string;
  guide?: boolean;
  selected?: string;
  tray?: {items:Option[]; picks:string[]};
  onPick?: (id: string) => void;
};

const panel: CSSProperties = {
  position: 'relative', margin: '0 auto', width: '100%', maxWidth: 480,
  color: '#f8f9fa', background: '#081e28', borderRadius: 12, boxSizing: 'border-box',
  fontSize: '0.875rem', lineHeight: 1.25, fontFamily: 'inherit', fontVariantNumeric: 'tabular-nums',
};
const imageStyle: CSSProperties = { display: 'block', width: '100%', borderRadius: 12 };
const overlay: CSSProperties = { position: 'absolute', inset: 0, display: 'flex' };
const mint = '#5eead4';
const fixed = { pointerEvents: 'none' } as const;

function mark(props: Props, index: number, style: CSSProperties, content: React.ReactNode) {
  const [value, label] = visuals[props.id].options![index];
  const selected = props.selected === value;
  const look: CSSProperties = {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    boxSizing: 'border-box', minHeight: 44, padding: 0, font: 'inherit',
    background: 'transparent', border: 0, color: 'inherit', ...style,
    ...(selected && { boxShadow: 'inset 0 0 0 3px #08748e, inset 0 0 0 5px white', borderRadius: 8 }),
  };
  if (!props.onPick) return <div key={value} style={look}>{content}</div>;
  return <button key={value} type="button" aria-pressed={selected} aria-label={label}
    onClick={() => props.onPick?.(value)}
    style={{ ...look, cursor: 'pointer', outlineOffset: 2, touchAction: 'manipulation' }}>
    {content}
  </button>;
}

const sinus = getRhythm('sinus');
const trace = createTimeline(sinus, 41, -2, 10);

// Three equal time windows on a common x-axis. Movement artefact is an
// overlay. It never replaces the underlying simulated rhythm with another.
function curve(id: string) {
  return Array.from({ length: 901 }, (_, i) => {
    const x = i / 3;
    const t = i / 100;
    const noise = Math.sin(t * 63) * Math.sin(t * 16) + 0.6 * Math.sin(t * 41);
    let y: number;
    if (id.startsWith('capno')) {
      const phase = (x % 50) / 50;
      const co2 = phase < 0.15 ? 0 : phase < 0.26 ? 4.65 * (phase - 0.15) / 0.11
        : phase < 0.71 ? 4.65 + phase - 0.26 : Math.max(0, 5.1 * (0.78 - phase) / 0.07);
      y = 55 - (id === 'capno' && x >= 200 ? 0 : co2 * 8);
    } else if (id === 'pleth') {
      const pulse = pulseAmplitude(t, trace, sinus);
      y = x < 100 ? 31 - noise * 12 - 5 * Math.sin(t * 11)
        : 55 - pulse * (x < 200 ? 5 : 51);
    } else {
      const disturbance = id === 'ecg' && x >= 100 && x < 200 ? noise * 9 + Math.sin(t * 5) * 5 : 0;
      y = 41 - ecgAmplitude(t, trace, sinus) * 29 - disturbance;
    }
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
}

function Signal(props: Props) {
  const { id } = props;
  const options = visuals[id].options;
  const co2 = id.startsWith('capno');
  const label = co2 ? 'CO₂' : id === 'pleth' ? 'Pulskurve' : 'EKG · én afledning';
  const points = React.useMemo(() => curve(id), [id]);
  return <div style={{ ...panel, padding: 6 }}>
    <div style={{ padding: '1px 5px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
      <b>{label}</b>
      {id === 'capno-return' ? <b style={{ color: '#ffe49a', fontSize: '1rem' }}>EtCO₂ 5,1 kPa</b> : 'Øvekurve'}
    </div>
    <div style={{ position: 'relative', boxSizing: 'content-box', height: 'clamp(60px,19vw,84px)', paddingBottom: options ? 24 : 0 }}>
      <svg width="100%" height="100%" viewBox="0 0 300 68" preserveAspectRatio="none" style={{ ...fixed, display: 'block' }}>
        <path stroke="#27505c" strokeWidth="0.6" d="M0 15H300 M0 35H300 M0 55H300" />
        <polyline points={points} fill="none" stroke={co2 ? '#fedd86' : mint} strokeLinejoin="round"
          strokeWidth="2.1" vectorEffect="non-scaling-stroke" />
      </svg>
      {options && <div style={overlay}>{options.map(([value], index) =>
        mark(props, index, {
          width: '33.333%', alignItems: 'flex-end', paddingBottom: 5, fontWeight: 700,
          borderLeft: index ? '1px dashed #91a8b7' : undefined,
        }, value.toUpperCase()))}</div>}
    </div>
  </div>;
}

function Rhythm({ id, guide }: Props) {
  const normal = id === 'rhythm-sinus';
  const r = getRhythm(id === 'rhythm-pea' ? 'sinus_brady' : id.slice(7) as RhythmId);
  const line = React.useMemo(() => {
    const train = createTimeline(r, 41, -2, 10);
    return Array.from({ length: 1201 }, (_, i) =>
      `${i / 4},${(32 - 24 * ecgAmplitude(i / 200 - 0.25, train, r)).toFixed(2)}`
    ).join(' ');
  }, [r]);
  // Use the identical simulated beat and peak centres as the theory player.
  const closeUp = React.useMemo(() => createTeachingTrace(), []);
  const pct = (t: number) => 100 * (t - closeUp.from) / (closeUp.to - closeUp.from);
  return <div style={{ ...panel, padding: '7px 8px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
      <b>{guide ? visuals[id].title : "EKG · én afledning"}</b><span>6 × 1 sek.</span>
    </div>
    <svg width="100%" height="56" viewBox="0 0 300 56" preserveAspectRatio="none" style={{ display: 'block' }}>
      {[0, 50, 100, 150, 200, 250, 300].map(x =>
        <line x1={x} x2={x} y1="4" y2="52" stroke="#71959d" strokeDasharray="4 3" key={x} />)}
      <polyline points={line} fill="none" stroke={mint} strokeLinejoin="round" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    </svg>
    {normal && <div style={{ position: 'relative', height: 67, borderTop: '1px solid #52747c' }}>
      <svg width="100%" height="44" viewBox="0 0 100 44" preserveAspectRatio="none">
        <polyline points={closeUp.points.map(p => `${pct(p.time)},${30 - p.amplitude * 23}`).join(' ')}
          fill="none" stroke={mint} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {closeUp.regions.map(({ peak, label }, i) => <b key={label} style={{
        position: 'absolute', top: 44, left: pct(peak) + '%', transform: 'translateX(-50%)',
      }}>{guide ? label : 'ABC'[i]}</b>)}
      <small style={{ position: 'absolute', right: 0, top: 4 }}>Udsnit</small>
    </div>}
  </div>;
}

function Route() {
  return <div style={{ ...panel, background: '#e5f4f4', color: '#113849' }}>
    <svg viewBox="0 0 310 120" style={{ display: 'block', width: '100%', maxHeight: 160 }}
      fontSize="16" fontWeight="bold" fill="currentColor">
      <path d="M198 30V5H5V115H198V88" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M63 62H271" stroke="#6b8494" strokeDasharray="6 4" strokeWidth="2" />
      <rect x="14" y="46" width="72" height="32" fill="#bddfef" rx="14" stroke="currentColor" />
      <text x="22" y="67">Patient</text>
      <path d="M120 32C152 47 89 76 129 104" stroke="#a34216" fill="none" strokeWidth="5" />
      <text x="94" y="25">Kabel</text>
      <text x="211" y="24">Dør</text>
      <rect x="165" y="49" width="59" height="36" rx="2" fill="#f1be6a" stroke="currentColor" />
      <text x="171" y="72">Kasse</text>
      <rect x="245" y="22" width="53" height="85" rx="9" stroke="currentColor" fill="#94e9de" />
      <text x="252" y="69">Båre</text>
    </svg>
  </div>;
}

const pictures: Record<string, [number, number]> = {
  bag: [require('../../../assets/skills/bag.jpg'), 360],
  precordial: [require('../../../assets/skills/thorax.png'), 260],
  airway: [require('../../../assets/theory/resp-airways.png'), 225],
  oxygen: [require('../../../assets/skills/oxygen.jpg'), 220],
};

function Picture(props: Props) {
  const { id, guide } = props;
  const [source, width] = pictures[id];
  const marker: CSSProperties = {
    display: 'block', borderRadius: 20, background: '#063f52', color: 'white',
    fontWeight: 700, padding: '4px 8px', boxShadow: '0 0 0 2px white',
  };
  return <div style={{ ...panel, background: 'white', maxWidth: width }}>
    <img alt="" src={Asset.fromModule(source).uri} style={imageStyle} />
    {id === 'bag' && [[31, 54], [51, 35], [83, 43]].map(([x, y], i) =>
      mark(props, i, {
        position: 'absolute', left: x + '%', top: y + '%', transform: 'translate(-50%, -50%)',
        minWidth: 44, width: '20%', height: '40%',
      }, <span style={{ ...marker, transform: i === 0 ? 'translate(-38%,60%)' : 'translateY(-65%)' }}>{'ABC'[i]}</span>))}
    {id === 'precordial' && <>
      <svg style={{ ...overlay, ...fixed }} width="100%" height="100%" viewBox="0 0 840 552">
        {[[376, 382, 76, 329], [466, 380, 764, 238], [592, 453, 764, 456]].map(([x, y, tx, ty]) =>
          <g key={x} stroke="#063f52" strokeWidth="8">
            <line x1={x} y1={y} x2={tx} y2={ty} />
            <circle cx={x} cy={y} r={16} fill={mint} />
          </g>)}
      </svg>
      {[[9, 60], [91, 43], [91, 83]].map(([x, y], i) =>
        <span key={i} style={{ ...marker, position: 'absolute', top: y + '%', left: x + '%', transform: 'translate(-50%, -50%)' }}>
          {guide ? ['V1', 'V2', 'V4'][i] : 'ABC'[i]}
        </span>)}
    </>}
    {id === 'airway' && <>
      <svg style={{ ...overlay, ...fixed }} width="100%" height="100%" viewBox="0 0 876 653">
        <path stroke="#063f52" strokeWidth="9" d="M240 335L135 501 M437 310L710 245" />
        <circle cx={240} cy={335} r="14" fill="#063f52" />
        <circle cx={437} cy={310} r="14" fill="#063f52" />
      </svg>
      <span style={{ ...marker, position: 'absolute', top: '73%', left: '2%' }}>Tunge</span>
      <span style={{ ...marker, position: 'absolute', top: '29%', right: '2%' }}>Svælg</span>
    </>}
  </div>;
}

function Pressure() {
  const window = (start: number) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(1.95em,1fr))', textAlign: 'center' }}>
      {Array.from({ length: 7 }, (_, i) => {
        const p = start - i * 2;
        const height = p > 118 || p <= 70 ? 2 : p <= 78 ? 8 : 20;
        return <div key={p}>
          <div style={{ height: 24, display: 'grid', placeItems: 'center' }}>
            <span style={{ background: height === 2 ? '#d3e2e8' : mint, width: height === 2 ? 14 : 6, height, borderRadius: 4 }} />
          </div>
          <b>{p}</b>
        </div>;
      })}
    </div>
  );
  return <div style={{ ...panel, padding: '8px 5px', textAlign: 'center' }}>
    <div>mmHg · Streg = stille · Søjle = bank</div>
    {window(122)}
    <div style={{ color: mint, padding: '6px 0 2px' }}>Tydelige bank fra 108 til 82</div>
    {window(80)}
  </div>;
}

function Tray({tray,onPick}:Props) {
  return <div style={{ ...panel, padding: '8px 4px', background: '#dcecef', color: '#123d49', textAlign: 'center' }}>
    <div style={{position:"relative", width:"100%", maxWidth:365, minHeight:92, margin:"0 auto"}}>
    <svg viewBox="0 0 320 88" style={{ width: '100%', minHeight:92, display: 'block' }}>
      <g fill="#fff" stroke="#286375" strokeWidth="1.5" strokeLinejoin="round">
        <rect x="5" y="12" width="92" height="27" rx="4" />
        <path d="M5 50H75L71 59L82 56L78 65L86 62L77 77H5Z M88 50H97V77H83L92 59L84 61L89 53L83 56Z" />
        {[30, 68].map(y => <text key={y} x="26" y={y} stroke="none" fill="#123d49" fontSize="16" fontWeight="bold">PVK</text>)}
        <rect x="112" y="12" width="61" height="65" rx="4" />
        <rect x="119" y="20" width="47" height="49" rx="5" fill="#e1edef" />
        <rect x="128" y="28" width="29" height="32" rx="3" />
        <path d="M203 27V38L192 45V78H225V45L215 38V27Z" />
        <ellipse cx="209" cy="27" rx="6" ry="3" fill="#427184" />
        <rect x="224" y="70" width="17" height="9" rx="2" fill="#93b9bd" />
        <path d="M247 25H312L306 78H253Z" fill="#ffda59" />
        <rect x="245" y="16" width="69" height="10" rx="3" fill="#ba3535" />
        <rect x="262" y="10" width="35" height="7" rx="3" fill="#344c54" />
        <path d="M280 36L267 60H293Z M280 43V52 M280 54V57" fill="#fff" />
      </g>
    </svg>
    {tray && ([["catheter",0,0,33,50],["broken",0,50,33,50],["dressing",33,0,23,100],["flush",56,0,20,100],["bin",76,0,24,100]] as const).map(([id,x,y,w,h])=>{
      const selected=tray.picks.includes(id);
      return <button key={id} type="button" aria-label={tray.items.find(([key])=>key===id)?.[1]}
        aria-pressed={selected} onClick={()=>onPick?.(id)} style={{position:"absolute",left:x+"%",top:y+"%",width:w+"%",height:h+"%",background:"transparent",padding:0,border: selected?"3px solid #08748e":"1px solid #48636a33",borderRadius:6,cursor:"pointer"}}>
          {selected&&<span aria-hidden style={{position:"absolute",right:0,top:0,borderRadius:10,background:"#075973",color:"white",width:19,lineHeight:"19px"}}>✓</span>}
        </button>;
    })}
    </div>
    {!tray&&<div>Pakninger, skyllevæske og kanyleboks</div>}
  </div>;
}

function LabelOrTimeline(props: Props) {
  const label = props.id === 'label';
  return <div style={{ ...panel, background: '#edfafa', color: '#092f38', padding: 5, textAlign: 'center' }}>
    {label && <b style={{ display: 'block', letterSpacing: 1, padding: 4 }}>ØVELSE · Stof A</b>}
    <div style={{ display: 'flex', flexDirection: label ? 'row' : 'column', gap: 3 }}>
      {visuals[props.id].options!.map(([, text], i) => {
        const [time, detail] = text.split(' · ');
        return mark(props, i, {
          flex: 1, background: 'white', padding: '6px 8px', borderRadius: 6,
          textAlign: label ? 'center' : 'left', justifyContent: label ? 'center' : 'flex-start',
        }, <><b style={{ minWidth: label ? 0 : 55, color: '#075973' }}>{time}</b>{detail}</>);
      })}
    </div>
    {label && <b style={{ color: '#95232f', display: 'block', padding: 4 }}>Må ikke gives</b>}
  </div>;
}

function Anatomy({id,guide}:Props) {
  const bone=id==="locomotor-bone";
  const source=bone?require('../../../assets/theory/locomotor-bone.png'):require('../../../assets/theory/gi-digestive.png');
  // Registered percentage coordinates in THEORY_FOUNDATION_ILLUSTRATIONS.md
  const labels:[number,number,string,number][]=bone?
    [[68,7,"Spongiøs knogle",26],[30,47,"Kompakt knogle",105],[44,55,"Marvhule",151],[35,67,"Knoglehinde",203]]:
    [[34,20,"Mund",32],[54,34,"Spiserør",73],[29,51,"Lever",112],[72,59,"Mavesæk",148],[42,66,"Bugspytkirtel",183],[48,80,"Tyndtarm",221],[87,80,"Tyktarm",254]];
  const w=bone?62:72;
  return <div style={{...panel,background:"white",maxWidth:304,textAlign:"center"}}>
    <svg viewBox="0 0 270 290" style={{width:"100%",display:"block"}}>
      <image href={Asset.fromModule(source).uri} width={w} height="270" x={guide?19:(270-w)/2} y="10"/>
      {guide&&labels.map(([x,y,label,ty])=><g key={label}>
        <path d={"M"+(19+x*w/100)+" "+(10+y*2.7)+" L107 "+ty+" H123"} fill="none" stroke="#075065" strokeWidth="1.5"/>
        <circle cx={19+x*w/100} cy={10+y*2.7} r="4" fill="#075065" stroke="white" strokeWidth="1.5"/>
        <text x="129" y={ty+5} fill="#06394c" fontWeight="600" fontSize="15">{label}</text>
      </g>)}
    </svg>
  </div>;
}
function BurnRegions(){
  return <div style={{...panel,padding:10,maxWidth:395}}>
    <b>Voksen · hele områder</b>
    <svg viewBox="0 0 324 192" style={{width:"100%",display:"block"}} fontSize="15" fontWeight="600" fill="white">
      <g stroke="#0a222c" strokeWidth={2} fill="#74dfcf">
        <ellipse cx="70" cy="21" rx="14" ry="17"/>
        <path d="M63 32H77V42H63Z" stroke="none"/>
        <path d="M46 42L61 37H79L94 42L88 77L91 100H49L52 77Z" fill="#a2c6fc"/>
        <path d="M46 41Q38 41 35 54L14 103Q13 112 22 109L49 64Z M94 41Q102 41 105 54L126 103Q127 112 118 109L91 64Z"/>
        <path d="M49 100H70L64 178L48 184Q42 179 51 174Z M91 100H70L76 178L92 184Q98 179 89 174Z" fill="#f3c282"/>
        <path d="M62 100H78L70 111Z" fill="#fff"/>
      </g>
      {["Hoved og hals · 9 %","Hver arm · 9 %","Krop foran · 18 %","Krop bagpå · 18 %","Mellemkød · 1 %","Hvert ben · 18 %"].map((t,i)=><g key={t}>
        <circle cx={141} cy={23+i*29} r={4} fill={["#74dfcf","#74dfcf","#a2c6fc","#a2c6fc","#fff","#f3c282"][i]}/>
        <text x="153" y={28+i*29}>{t}</text>
      </g>)}
    </svg>
  </div>;
}
function CapnoShapes(){
 return <div style={{...panel,padding:10}}>
  {["Normalt plateau","Skrå udånding · hajfinne"].map((label,i)=><div key={label}>
    <b>{label}</b>
    <svg viewBox="0 0 300 48" style={{display:"block",width:"100%",marginBottom:i?0:8}}>
      <path d="M0 10H300 M0 26H300 M0 42H300" stroke="#395766" strokeWidth=".7"/>
      {[0,100,200].map(x=><path key={x} transform={"translate("+x+",0)"} d={i?"M0 42H17Q21 42 25 36Q40 15 79 6Q81 6 82 26T88 42H100":"M0 42H17C23 42 18 12 30 10L78 6C85 6 79 42 88 42H100"} stroke={i?"#ffe09a":mint} strokeWidth="2.6" fill="none"/>)}
    </svg>
  </div>)}
 </div>;
}

function Panel(props: Props) {
  const {id}=props;
  if(id==="capno-phases")return <div style={{...panel,padding:6}}>
    <svg viewBox="0 0 310 126" width="100%" style={{display:"block"}} fontWeight="600" fontSize="14" fill="white">
      <path d="M7 103H53Q59 103 59 94L74 57Q77 48 84 47L226 36Q234 36 236 51L242 96Q243 103 251 103H303" fill="none" stroke="#ffe289" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M226 36L202 15H162 M66 80H42 M145 42V64" fill="none" stroke={mint} strokeWidth="1.5"/>
      <circle cx="226" cy="36" r="5" fill="#192027" stroke="white" strokeWidth="2"/>
      <text x="17" y="95">I</text><text x="21" y="84">II</text><text x="108" y="80">III · Plateau</text>
      <text x="53" y="20">EtCO₂ · 5,1 kPa</text>
      <text x="11" y="121">Udånding</text><text x="215" y="121">Indånding</text>
    </svg>
  </div>;
  if (id==='capno-shape') return <CapnoShapes/>;
  if (id==='burn9') return <BurnRegions/>;
  if (id==='gi-digestive'||id==='locomotor-bone') return <Anatomy {...props}/>;
  if (id === 'route') return <Route />;
  if (id === 'bp') return <Pressure />;
  if (id === 'pvk') return <Tray {...props} />;
  if (id === 'bls-aed') return <div style={{ ...panel, padding: 10, textAlign: 'center' }}>
    Feedback fra øvedukken
    <div style={{ color: mint, fontSize: '1.2rem', fontWeight: 700, margin: '5px 0' }}>134 tryk/min · 4 cm</div>
    Brystkassen aflastes ikke helt
  </div>;
  const rows = comparisons[id];
  return <table lang="da" style={{ ...panel, borderSpacing: 0, padding: 4, textAlign: 'left', overflowWrap: 'anywhere', hyphens: 'auto' }}>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) =>
      <td key={j} style={{
        padding: '3px 4px', borderTop: i ? '1px solid #264651' : 0,
        minWidth: !j ? id === 'incident' ? '1.9em' : '5.1em' : undefined,
        color: i ? '#fff' : mint, fontWeight: !i || !j ? 700 : 400,
      }}>{cell}</td>)}</tr>)}</tbody>
  </table>;
}

export function Visual(props: Props) {
  const { id, guide, onPick, selected } = props;
  const answer = visuals[id].options?.find(([key]) => key === selected);
  const alt = visuals[id].alt +
    (id === 'precordial' && guide ? ' A svarer til V1, B til V2 og C til V4.' : '') +
    (id === 'rhythm-sinus' && guide ? ' A er P, B er QRS og C er T.' : '') +
    (!onPick && answer ? ' Markeret felt er ' + answer[1] + '.' : '');
  return <div role={onPick ? 'group' : 'img'} aria-label={alt} style={{ width: '100%', minWidth: 0 }}>
    {pictures[id] ? <Picture {...props} /> :
      id.startsWith('rhythm-') ? <Rhythm {...props} /> :
      ['capno', 'capno-return', 'ecg', 'ecg-clean', 'pleth'].includes(id) ? <Signal {...props} /> :
      ['stroke', 'label'].includes(id) ? <LabelOrTimeline {...props} /> : <Panel {...props} />}
  </div>;
}
