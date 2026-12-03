import {
  DRUG_TOPICS,
  THEORY,
  WORKED_EXAMPLES,
  formatDrugAnswer,
  generateDrugCalcQuestion,
  isDrugAnswerCorrect,
} from "../src/features/drugCalc/drugCalcContent";

const topicIds = new Set(DRUG_TOPICS.map((topic) => topic.id));
if (topicIds.size !== DRUG_TOPICS.length) {
  throw new Error("Drug calculation topics contain duplicate IDs.");
}

for (const { id } of DRUG_TOPICS) {
  const theory = THEORY.find((section) => section.topic === id);
  if (!theory || !theory.title.trim() || theory.bullets.length === 0) {
    throw new Error(`Missing theory content for ${id}`);
  }

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const question = generateDrugCalcQuestion([id]);
    if (question.topic !== id) {
      throw new Error(`Requested ${id}, received ${question.topic}`);
    }
    if (!Number.isFinite(question.correctAnswer) || question.correctAnswer < 0) {
      throw new Error(`Invalid expected answer for ${id}`);
    }
    if (!question.unit.trim()) {
      throw new Error(`Missing answer unit for ${id}`);
    }
    if (
      !Number.isFinite(question.tolerance) ||
      question.tolerance <= 0 ||
      question.tolerance > 0.1
    ) {
      throw new Error(`Unsafe tolerance for ${id}: ${question.tolerance}`);
    }
    if (
      !question.formula.trim() ||
      !question.explanation.trim() ||
      !question.commonPitfall.trim() ||
      !question.plausibilityCheck.trim() ||
      !question.roundingNote.trim() ||
      question.calculationSteps.length === 0 ||
      question.calculationSteps.some((step) => !step.trim())
    ) {
      throw new Error(`Incomplete learning metadata for ${id}`);
    }
    if (
      !Number.isInteger(question.answerDecimals) ||
      question.answerDecimals < 0 ||
      question.answerDecimals > 3
    ) {
      throw new Error(`Invalid answer decimal policy for ${id}`);
    }
    if (
      !isDrugAnswerCorrect(
        question.correctAnswer,
        question.correctAnswer,
        question.tolerance,
      )
    ) {
      throw new Error(`Exact answer rejected for ${id}`);
    }

    const displayedAnswer = Number(formatDrugAnswer(question).replace(",", "."));
    if (
      !isDrugAnswerCorrect(
        displayedAnswer,
        question.correctAnswer,
        question.tolerance,
      )
    ) {
      throw new Error(`Displayed rounded answer rejected for ${id}`);
    }

    const clearlyWrongAnswer = question.correctAnswer + 1;
    if (
      isDrugAnswerCorrect(
        clearlyWrongAnswer,
        question.correctAnswer,
        question.tolerance,
      )
    ) {
      throw new Error(`Clearly wrong answer accepted for ${id}`);
    }
  }
}

for (let attempt = 0; attempt < 50; attempt += 1) {
  const mixedQuestion = generateDrugCalcQuestion([]);
  if (!topicIds.has(mixedQuestion.topic)) {
    throw new Error(`Mixed practice returned unknown topic ${mixedQuestion.topic}`);
  }
}

const toleranceCases = [
  { user: 1, correct: 1, tolerance: 0.02, expected: true },
  { user: 1.02, correct: 1, tolerance: 0.02, expected: true },
  { user: 1.021, correct: 1, tolerance: 0.02, expected: false },
  { user: -1, correct: 1, tolerance: 0.02, expected: false },
  { user: 1, correct: -1, tolerance: 0.02, expected: false },
  { user: Number.NaN, correct: 1, tolerance: 0.02, expected: false },
  { user: Number.POSITIVE_INFINITY, correct: 1, tolerance: 0.02, expected: false },
  { user: 1, correct: Number.NaN, tolerance: 0.02, expected: false },
  { user: 1, correct: Number.POSITIVE_INFINITY, tolerance: 0.02, expected: false },
  { user: 1, correct: 1, tolerance: Number.NaN, expected: false },
  { user: 1, correct: 1, tolerance: Number.POSITIVE_INFINITY, expected: false },
  { user: 1, correct: 1, tolerance: -0.01, expected: false },
] as const;

for (const testCase of toleranceCases) {
  const actual = isDrugAnswerCorrect(
    testCase.user,
    testCase.correct,
    testCase.tolerance,
  );
  if (actual !== testCase.expected) {
    throw new Error(
      `Tolerance case failed: ${JSON.stringify(testCase)} returned ${actual}`,
    );
  }
}

if (WORKED_EXAMPLES.length < 6) {
  throw new Error("Expected at least six worked drug calculation examples.");
}

for (const example of WORKED_EXAMPLES) {
  if (!topicIds.has(example.topic)) {
    throw new Error(`Worked example has unknown topic ${example.topic}`);
  }
  if (
    !example.title.trim() ||
    !example.problem.trim() ||
    !example.formula.trim() ||
    example.calculation.length === 0 ||
    example.calculation.some((step) => !step.trim()) ||
    !example.finalAnswer.trim() ||
    !example.commonPitfall.trim()
  ) {
    throw new Error(`Incomplete worked example: ${example.title || example.topic}`);
  }
}

console.log(
  `Validated ${DRUG_TOPICS.length} medication topics, ${WORKED_EXAMPLES.length} worked examples, ${toleranceCases.length} tolerance cases, mixed practice, rounding, and learning metadata.`,
);

import {evaluateDrugResponse,parseDrugNumber} from '../src/features/drugCalc/drugCalcVariants';
const formats=new Set<string>();let tested=0;
for(const topic of DRUG_TOPICS)for(let i=0;i<80;i++){
 const q=generateDrugCalcQuestion([topic.id],'varied');const ex=q.exercise;formats.add(ex?.kind??'number');
 const raw=ex?.kind==='audit'?JSON.stringify({values:[],choice:ex.correctIndex}):ex?.kind==='fields'?JSON.stringify({values:ex.fields.map(f=>String(f.answer)),choice:null}):String(q.correctAnswer);
 if(evaluateDrugResponse(q,raw)!==true||evaluateDrugResponse(q,'')!==null)throw new Error('Varied response failed '+topic.id);
 if(ex?.kind==='audit'){
  if(evaluateDrugResponse(q,JSON.stringify({values:[],choice:(ex.correctIndex+1)%ex.options.length}))!==false||evaluateDrugResponse(q,JSON.stringify({values:[],choice:null}))!==null||evaluateDrugResponse(q,String(q.correctAnswer))!==null)throw new Error('Audit must accept only a selected line');
 }else if(ex?.kind==='fields'){
  const values=ex.fields.map(f=>String(f.answer));values[0]=String(ex.fields[0].answer+1);
  if(evaluateDrugResponse(q,JSON.stringify({values,choice:null}))!==false)throw new Error('Partial error accepted');
 }else if(ex?.kind==='dial'){
  if(q.correctAnswer===ex.initial||evaluateDrugResponse(q,String(ex.initial))!==false||evaluateDrugResponse(q,String(ex.max+ex.increment))!==null)throw new Error('Invalid dial');
 }else if(evaluateDrugResponse(q,String(q.correctAnswer+1))!==false)throw new Error('Incorrect reverse answer accepted');
 tested++;
}
if(formats.size!==4)throw new Error('Missing exercise format');
for(const bad of ['0x10','1e2','-1','Infinity','1,2.3',' '])if(parseDrugNumber(bad)!==null)throw new Error('Invalid numeric input accepted');
if(parseDrugNumber('0,25')!==.25)throw new Error('Danish decimal rejected');
console.log(tested+' varied medication questions validated; '+[...formats].join(', '));

import {syringeSpec,syringeGeometry,syringeTicks} from '../src/features/drugCalc/syringeGeometry';
for(const capacity of [1,2,5,10] as const){const spec=syringeSpec(capacity);let last=-1;for(const tick of syringeTicks(spec)){const g=syringeGeometry(spec,tick.volume);if(g.piston<=last||Math.abs(g.fill-(g.piston-g.x0))>1e-8||g.rodEnd+3>320||g.rodEnd-3<g.x0+g.barrel+6)throw new Error('Syringe geometry reversed or clipped');last=g.piston;}if(syringeGeometry(spec,0).fill!==0||syringeGeometry(spec,capacity).fill!==130)throw new Error('Incorrect syringe endpoint');}
console.log('Syringe geometry: four capacities, ordered graduations and full plunger travel passed.');

import {drugTopicGroups,shortTopicNames} from '../src/features/drugCalc/drugCalcMenu';
import {numericFieldColors as fieldColors} from '../src/ui/primitives/numericFieldColors';
const menuIds=drugTopicGroups.flatMap(g=>g.topics);
if(menuIds.length!==DRUG_TOPICS.length||new Set(menuIds).size!==menuIds.length||DRUG_TOPICS.some(t=>!menuIds.includes(t.id)||!shortTopicNames[t.id]))throw new Error('Drug menu does not cover all topics exactly once');
const lum=(hex:string)=>{const rgb=hex.slice(1).match(/../g)!.map(x=>{const n=parseInt(x,16)/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
for(const bg of [fieldColors.background,fieldColors.focused,fieldColors.readOnly,fieldColors.disabled])for(const fg of [fieldColors.text,fieldColors.muted]){const a=lum(bg),b=lum(fg);if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<4.5)throw new Error('Numeric field contrast below 4.5:1');}
console.log('All 13 topics accessible; numeric input contrast validated.');

for(const topic of ['strength','percentage','drops','time','errorCheck'] as const){const forms=new Set<string>();for(let i=0;i<100;i++){const q=generateDrugCalcQuestion([topic],'varied');forms.add(q.formula);if(q.labelData&&(!q.labelData.title||!q.labelData.strength||!q.labelData.detail))throw new Error('Incomplete label');}if(forms.size<2)throw new Error('Missing alternative for '+topic);}
console.log('Five additional question families validated.');

for(const topic of DRUG_TOPICS)for(const mode of ['classic','varied'] as const)for(let i=0;i<50;i++){
 const q=generateDrugCalcQuestion([topic.id],mode);
 if(/fiktiv|øvelses|træningsblanding|teoretisk beregningsopgave|regneordination/i.test(q.text))throw new Error('Redundant wording: '+q.text);
 if(/\d\.\d/.test(q.text))throw new Error('Use Danish decimal comma: '+q.text);
 if(q.labelData&&/øvelse/i.test(q.labelData.title))throw new Error('Redundant label wording');
}
console.log('Danish question wording checked for all 13 topics in both generators.');

const devices=new Set<string>();let reads=0,parkland=0,nacl=0,energy=0;
for(const topic of ['volume','dose','tablets','infusion','multiStep'] as const)for(let i=0;i<300;i++){
 const q=generateDrugCalcQuestion([topic],'varied');const e=q.exercise;
 if(q.syringe&&q.unit==='mL')reads++;
 if(e?.kind!=='dial')continue;
 if(e.device)devices.add(e.device);
 if(q.correctAnswer<=e.min||q.correctAnswer>e.max||Math.abs((q.correctAnswer-e.min)/e.increment-Math.round((q.correctAnswer-e.min)/e.increment))>1e-8)throw new Error('Unreachable device answer: '+q.text);
 if(evaluateDrugResponse(q,String(q.correctAnswer))!==true||evaluateDrugResponse(q,String(e.initial))!==false)throw new Error('Invalid device grading');
 if(e.device==='bags'&&q.text.includes('Parkland')){parkland++;const m=q.text.match(/vejer (\d+) kg og har forbrændinger på (\d+) %.*givet (\d+) mL/);if(!m||Math.ceil((3*Number(m[1])*Number(m[2])/2-Number(m[3]))/500)!==q.correctAnswer)throw new Error('Parkland bag count');}
 if(e.device==='bags'&&q.text.includes('NaCl'))nacl++;
 if(e.device==='wheel'&&q.unit==='J')energy++;
}
for(const d of ['syringe','tablets','bags','wheel','pump'])if(!devices.has(d))throw new Error('Missing device '+d);
if(!reads||!parkland||!nacl||!energy)throw new Error('Missing visual variant');
console.log('Interactive device reachability and burn bag arithmetic validated.');

import {readFileSync} from 'node:fs';
const practiceSource=readFileSync('src/features/drugCalc/DrugCalcPracticeScreen.tsx','utf8');
const syringeSource=readFileSync('src/features/drugCalc/SyringeExercise.web.tsx','utf8');
if(!practiceSource.includes("exercise?.kind==='audit'?null:fields?")||!practiceSource.includes("device==='bags'?<ObjectTray")||practiceSource.includes('function VisualDial(')||syringeSource.includes('type="range"'))throw new Error('Duplicate answer controls');
console.log('One answer interaction per question: tablet halves, bags, scale, syringe or choice/number validated.');

import {nextDrugFamily,DRUG_FAMILY_COUNTS} from '../src/features/drugCalc/drugCalcVariants';
for(const count of [4,10]){let last=-1;for(let cycle=0;cycle<20;cycle++){const seen=new Set<number>();for(let n=0;n<count;n++){const family=nextDrugFamily('test-deck-'+count,count);if(family===last||seen.has(family))throw new Error('Family shuffle repeated');seen.add(family);last=family;}}}
console.log('Shuffle deck coverage and cycle boundaries validated.');

import {createDrugPracticeGenerator} from '../src/features/drugCalc/drugCalcContent';
const dosePractice=createDrugPracticeGenerator();
// Prime a new family cycle using eight varied generations, then verify successive
// groups of eight cover every family even when the previous tests used the deck.
const doseForms=new Set<string>();
for(let i=0;i<40;i++)doseForms.add(dosePractice(['dose']).formula);
if(doseForms.size!==10)throw new Error('Expected ten distinct dose problem families; got '+doseForms.size);
const groupPractice=createDrugPracticeGenerator();const selected=drugTopicGroups.find(g=>g.id==='dose')!.topics;
for(let round=0;round<12;round++){const questions=selected.map(()=>groupPractice(selected));if(new Set(questions.map(q=>q.topic)).size!==selected.length||questions.some(q=>!selected.includes(q.topic)))throw new Error('Selected topics must rotate without replacement');}
console.log('Ten dose families; 48 rotating dose-preparation questions verified.');

// Every family must be visited, no consecutive repeats, and displayed precision must be accepted.
for (const {id} of DRUG_TOPICS) {
 const count=DRUG_FAMILY_COUNTS[id], seen=new Set<string>(); let last='';
 for(let i=0;i<count*12;i++){
  const q=generateDrugCalcQuestion([id],'mixed');
  if(!q.familyId||q.familyId===last)throw new Error('Immediate repeat in '+id);
  last=q.familyId;seen.add(last);
  const e=q.exercise;
  const entered=e?.kind==='audit'?JSON.stringify({values:[],choice:e.correctIndex}):e?.kind==='fields'?JSON.stringify({values:e.fields.map(f=>f.answer.toFixed(f.decimals).replace('.',',')),choice:null}):e?.kind==='dial'?String(q.correctAnswer):formatDrugAnswer(q);
  if(evaluateDrugResponse(q,entered)!==true)throw new Error('Displayed answer rejected: '+q.text+' | '+entered+' | '+q.correctAnswer);
 }
 if(seen.size!==count)throw new Error('Family coverage failed for '+id+': '+seen.size+' / '+count);
 console.log(id+': '+count+' distinct families verified');
}

const errorPositions=new Set<number>();for(let i=0;i<18;i++){const e=generateDrugCalcQuestion(['errorCheck'],'varied').exercise;if(e?.kind!=='audit')throw new Error('Find regnefejlen must use choices');errorPositions.add(e.correctIndex);}
if(errorPositions.size!==3)throw new Error('The first error must vary between calculation lines');
