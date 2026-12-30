const assert = require('node:assert/strict');
for(const ext of ['.png','.jpg','.jpeg','.webp','.svg']) require.extensions[ext]=(m,filename)=>m.exports=filename;
const {runtimeClip,runtimeDigest,privateRuntimeLesson,amendedThiaminManifestSha}=require('../src/features/theory/narration/privateRuntime.ts');
const {learningTopics}=require('../src/features/theory/learning/catalogue.ts');
const {narrationTargets}=require('../src/features/theory/learning/visuals/targets.ts');
const {gasLessons}=require('../src/features/bloodGasTraining/guidedGas.ts');
const {drugLessons}=require('../src/features/drugCalc/guidedDrug.ts');
const {parseLessonTimeline}=require('../src/features/theory/narration/batchTimeline.ts');
const {reviewedPointTrack}=require('../src/features/theory/narration/reviewedPoints.ts');
const {registered,ekg}=require('./manuscripts/catalogue.ts');
const {guidedHeartId,batchLessonIds,lessonPlaybackUrl}=require('../src/features/theory/narration/batchPreview.ts');
(async()=>{
const old='https://flashmedic-media.pages.dev/releases/20261219-heart-wording-v2';
const current='https://flashmedic-lesson-media.pages.dev/releases/20261229-narration-v1';
const get=async(url)=>{const response=await fetch(url);assert.ok(response.ok,url);return new Uint8Array(await response.arrayBuffer());};
const raw=await get(current+'/runtime-manifest.json'); assert.equal(runtimeDigest(raw),amendedThiaminManifestSha);
const manifest=JSON.parse(new TextDecoder().decode(raw));
assert.equal(Object.keys(manifest.lessons).length,37);
let count=0, questionCount=0, teaching=0, manual=0, assessmentCount=0; const paths={theory:0,gas:0,drug:0}; const visuals={};
for(const [lessonId,clips] of Object.entries(manifest.lessons)){
 assert.ok(privateRuntimeLesson(lessonId),lessonId+' access');
 const theory=learningTopics.find(t=>t.id===lessonId);
 const gas=gasLessons.find(t=>t.id===lessonId);const drug=drugLessons.find(t=>t.id===lessonId);
 const displayed=theory??gas??drug; assert.ok(displayed,lessonId);
 paths[theory?'theory':gas?'gas':'drug']++;
 const targets=theory?narrationTargets(theory.steps):{};
 for(const [stepId,clip] of Object.entries(clips)){
  const step=displayed.steps.find(s=>s.id===stepId); const assessment=theory?.assessment.find(q=>q.id===stepId); const check=step?.check??assessment;
  const identity={lessonId,stepId,manual:!!(check||step?.scenario),assessment:!!assessment,questionKey:check?(check.id??stepId):undefined,displayPrompt:check?.prompt,
    allowedRegions:theory?(targets[stepId]?.map(t=>t.id)??[]):check?[]:[...(step.gas?.rows.slice(0,step.gas.reveal).map(r=>'row:'+r.id)??[]),...(step.drug?.kind==='calculation'?['field:goal','field:units','field:math','field:check']:[])]};
  assert.ok(runtimeClip(manifest,identity),lessonId+'/'+stepId); assert.equal(runtimeClip(manifest,{...identity,manual:!identity.manual}),undefined);
  if(check){questionCount++;assert.equal(runtimeClip(manifest,{...identity,displayPrompt:check.prompt+'!'}),undefined);}
  if(identity.manual)manual++;else teaching++;if(assessment)assessmentCount++; count++;
  const kind=assessment?'assessment':step.scenario?'scenario':step.check?'question':theory?(step.illustration?'plate':step.diagram?'diagram':step.model?'model':step.trace?'trace':'text/scenes'):gas?'gas:'+String(step.gas?.kind??'body'):'drug:'+String(step.drug?.kind??'body'); visuals[kind]=(visuals[kind]??0)+1;
 }
}
assert.equal(count,238);
const theoryManifest=JSON.parse(new TextDecoder().decode(await get(old+'/timelines.json'))),ekgManifest=JSON.parse(new TextDecoder().decode(await get(old+'/ekg-timelines.json')));
assert.equal(Object.keys(theoryManifest.lessons).length,184);assert.equal(Object.keys(ekgManifest.lessons).length,12);
assert.deepEqual(Object.keys(theoryManifest.lessons).sort(),[...registered].filter(id=>id!==guidedHeartId).sort());
assert.deepEqual(Object.keys(ekgManifest.lessons).sort(),ekg.map(e=>e.id).sort());
let olderPages=0, ekgPages=0;for(const topic of learningTopics.filter(t=>registered.has(t.id)&&t.id!==guidedHeartId)){
 const timeline=parseLessonTimeline(theoryManifest,topic.id,Object.fromEntries(topic.steps.map(step=>[step.id,step.illustration?.focus??[]])));assert.ok(timeline,topic.id);assert.ok(lessonPlaybackUrl(topic.id),topic.id);assert.equal(reviewedPointTrack(topic.id,timeline.sha256).sha256,timeline.sha256);
 olderPages+=timeline.cues.filter((cue,i)=>timeline.cues[i-1]?.stepId!==cue.stepId).length;
}
for(const lesson of ekg){const timeline=parseLessonTimeline(ekgManifest,lesson.id,Object.fromEntries(lesson.steps.map(step=>[step.stepId,step.parts.flatMap(p=>p.regions)])));assert.ok(timeline,lesson.id);assert.equal(reviewedPointTrack(lesson.id,timeline.sha256).sha256,timeline.sha256);ekgPages+=timeline.cues.filter((cue,i)=>timeline.cues[i-1]?.stepId!==cue.stepId).length;}
console.log({publishedNew:{paths,count,questionCount,manual,teaching,assessmentCount,visuals},publishedLegacy:{theoryLessons:184,olderPages,ekgLessons:12,ekgPages,ownerCardiacSeparate:true}});
})().catch(err=>{console.error(err);process.exit(1)});
