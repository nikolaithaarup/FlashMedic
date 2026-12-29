const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const path=require("node:path");
for(const ext of [".png",".jpg",".jpeg",".webp",".svg"]) require.extensions[ext]=(m,filename)=>m.exports=filename;
const {runtimeClip,runtimeDigest,privateRuntimeEnabled,resolveRuntimeSource,amendedThiaminManifestSha}=require("../src/features/theory/narration/privateRuntime.ts");
if(!process.env.EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE) assert.equal(privateRuntimeEnabled(),false);
const base="https://flashmedic-media.pages.dev/releases/verified-segmented-example", digest="a".repeat(64);
assert.equal(resolveRuntimeSource({release:true,publicBase:base,publicDigest:digest}).root,base+"/");
assert.equal(resolveRuntimeSource({preview:true,hostedPreview:true,publicBase:base,publicDigest:digest}).digest,digest);
for(const invalid of [{publicBase:base,publicDigest:digest},{release:true,publicBase:base,publicDigest:"bad"},
 {release:true,publicBase:"https://other.invalid/releases/test",publicDigest:digest},
 {release:true,publicBase:base+"/../other",publicDigest:digest},
 {preview:true,publicBase:base,publicDigest:digest},
 {release:true,publicBase:base,publicDigest:digest,localEnabled:true}]) assert.equal(resolveRuntimeSource(invalid),undefined);
assert.equal(resolveRuntimeSource({localEnabled:true,localDigest:digest,hostname:"localhost"}).root,"/private-narration/runtime/");
assert.equal(resolveRuntimeSource({localEnabled:true,localDigest:digest,hostname:"flashmedic.synapsestudio.dk"}),undefined);
assert.equal(resolveRuntimeSource({release:true,publicBase:base,publicDigest:amendedThiaminManifestSha}),undefined);
assert.ok(resolveRuntimeSource({release:true,publicBase:base,publicDigest:amendedThiaminManifestSha,thiaminApproved:true}));
const newMediaBase="https://flashmedic-lesson-media.pages.dev/releases/20261229-narration-v1";
assert.ok(resolveRuntimeSource({release:true,publicBase:newMediaBase,publicDigest:amendedThiaminManifestSha,thiaminApproved:true}));
assert.equal(resolveRuntimeSource({release:true,publicBase:newMediaBase+"/other",publicDigest:amendedThiaminManifestSha,thiaminApproved:true}),undefined);
assert.ok(resolveRuntimeSource({localEnabled:true,localDigest:amendedThiaminManifestSha,hostname:"127.0.0.1"}));

const {learningTopics}=require("../src/features/theory/learning/catalogue.ts");
const {narrationTargets}=require("../src/features/theory/learning/visuals/targets.ts");
const {gasLessons}=require("../src/features/bloodGasTraining/guidedGas.ts");
const {drugLessons}=require("../src/features/drugCalc/guidedDrug.ts");
const root=process.argv[2];
const syntheticIdentity={lessonId:"pharm-adrenergic",stepId:"pharm-adr-check",manual:true,assessment:false,questionKey:"test-q",displayPrompt:"Hvad?",allowedRegions:[]};
const syntheticClip={stepId:syntheticIdentity.stepId,file:"segments/pharmacology/pharm-adrenergic/pharm-adr-check.mp3",
  sha256:"a".repeat(64),spokenTextSha256:runtimeDigest("Hvad skal du svare?"),duration:3,manual:true,assessment:false,
  questionKey:"test-q",displayPromptSha256:runtimeDigest("Hvad?"),allowedRegions:[],cues:[{start:.75,stepId:syntheticIdentity.stepId,regions:[]}],captions:[{start:.75,end:2.5,text:"Hvad skal du svare?"}]};
const fixture={version:1,lessons:{"pharm-adrenergic":{"pharm-adr-check":syntheticClip}}};
assert.ok(runtimeClip(fixture,syntheticIdentity));
for(const invalid of [{...syntheticClip,file:"../bad.mp3"},{...syntheticClip,cues:[{start:0,stepId:"bad"}]},{...syntheticClip,questionKey:"changed"},{...syntheticClip,captions:[{start:2,end:4,text:"bad"}]}]){
  assert.equal(runtimeClip({version:1,lessons:{"pharm-adrenergic":{"pharm-adr-check":invalid}}},syntheticIdentity),undefined);
}
assert.equal(runtimeClip(fixture,{...syntheticIdentity,displayPrompt:"Hvorfor?"}),undefined);
assert.equal(runtimeClip(fixture,{...syntheticIdentity,manual:false}),undefined);
assert.equal(runtimeClip(fixture,{...syntheticIdentity,lessonId:"pharm-thiamin"}),undefined);
const {cardiacCorrectionTimeline,cardiacCorrectionPoints,cardiacCorrectionUrl,fetchVerifiedCardiacCorrection}=require("../src/features/theory/narration/cardiacOutputCorrection.ts");
const {reviewedPointTrack}=require("../src/features/theory/narration/reviewedPoints.ts");
const {parseLessonTimeline}=require("../src/features/theory/narration/batchTimeline.ts");
const originalCardiacSha="abef0f928765be6d732d0843cba3503ac5c91e67e79cc768db4068c639c7c133";
const newCardiacSha="cd7061e33d76700d2ac2cc6f50c5cbcd51723a99ae78b01c7d4d6bd4f1f3dbf6";
const cardiacTopic=learningTopics.find(t=>t.id==="cardiac-output");
const cardiacSteps=Object.fromEntries(cardiacTopic.steps.map(step=>[step.id,[]]));
assert.ok(parseLessonTimeline({version:1,lessons:{"cardiac-output":cardiacCorrectionTimeline}},"cardiac-output",cardiacSteps));
assert.equal(cardiacCorrectionTimeline.sha256,newCardiacSha);
assert.equal(cardiacCorrectionPoints.sha256,newCardiacSha);
assert.equal(reviewedPointTrack("cardiac-output",originalCardiacSha).sha256,originalCardiacSha);
assert.equal(reviewedPointTrack("cardiac-output",newCardiacSha).sha256,newCardiacSha);
assert.ok(cardiacCorrectionTimeline.captions.some(c=>c.text.includes("Minutvolumen")));
assert.equal(cardiacCorrectionTimeline.cues[1].start,43.82);
if(root && require("node:fs").existsSync(path.join(root,"cardiac-output.mp3"))) assert.equal(runtimeDigest(readFileSync(path.join(root,"cardiac-output.mp3"))),newCardiacSha);
async function checkCardiacFetchGuard(){
 const keys=["EXPO_PUBLIC_THEORY_RELEASE","EXPO_PUBLIC_THEORY_PREVIEW","EXPO_PUBLIC_NARRATION_RUNTIME","EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE","EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256","EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED","EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION"];
 const saved=Object.fromEntries(keys.map(key=>[key,process.env[key]]));const fetchOriginal=global.fetch;
 const src=newMediaBase+"/cardiac-output.mp3";const signal=new AbortController().signal;
 try{
  Object.assign(process.env,{EXPO_PUBLIC_THEORY_RELEASE:"true",EXPO_PUBLIC_THEORY_PREVIEW:"false",EXPO_PUBLIC_NARRATION_RUNTIME:"false",EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_BASE:newMediaBase,EXPO_PUBLIC_NARRATION_RUNTIME_PUBLIC_SHA256:amendedThiaminManifestSha,EXPO_PUBLIC_NARRATION_RUNTIME_THIAMIN_EDUCATIONAL_APPROVED:"true",EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION:"false"});
  global.fetch=()=>{throw Error("Unexpected network attempt")};
  assert.equal(cardiacCorrectionUrl("cardiac-output"),undefined);
  await assert.rejects(fetchVerifiedCardiacCorrection(src,signal),/Unexpected cardiac correction source/);
  process.env.EXPO_PUBLIC_NARRATION_CARDIAC_CORRECTION="true";
  assert.equal(cardiacCorrectionUrl("cardiac-output"),src);
  await assert.rejects(fetchVerifiedCardiacCorrection(newMediaBase+"/other.mp3",signal),/Unexpected cardiac correction source/);
  global.fetch=async()=>new Response("bad",{status:404});
  await assert.rejects(fetchVerifiedCardiacCorrection(src,signal),/Cardiac audio unavailable/);
  global.fetch=async()=>new Response(new Uint8Array(4),{headers:{"content-type":"audio/mpeg"}});
  await assert.rejects(fetchVerifiedCardiacCorrection(src,signal),/Cardiac audio changed/);
  // A correct size alone must not authorize playback.
  global.fetch=async(input,init)=>{
   assert.equal(input,src);assert.equal(init.signal,signal);assert.equal(init.credentials,"omit");assert.equal(init.redirect,"error");
   return new Response(new Uint8Array(3322818),{headers:{"content-type":"audio/mpeg"}});
  };
  await assert.rejects(fetchVerifiedCardiacCorrection(src,signal),/Cardiac audio changed/);
 }finally{global.fetch=fetchOriginal;for(const key of keys){if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key]}}
}
if(!root){
 checkCardiacFetchGuard().then(()=>console.log("Private runtime synthetic identity, manual stops, stale prompts, paths, timing and cardiac byte-verification guards passed."),error=>{console.error(error);process.exitCode=1});
 return;
}
const manifest=JSON.parse(readFileSync(path.join(root,"runtime-manifest.json")));
const hasThiamin=Boolean(manifest.lessons["pharm-thiamin"]);
assert.equal(Object.keys(manifest.lessons).length,hasThiamin?37:36);
if(hasThiamin)assert.equal(runtimeDigest(readFileSync(path.join(root,"runtime-manifest.json"))),amendedThiaminManifestSha);
let count=0, questionCount=0, teaching=0, manual=0;
for(const [lessonId,clips] of Object.entries(manifest.lessons)){
 const theory=learningTopics.find(t=>t.id===lessonId);
 const displayed=theory??[...gasLessons,...drugLessons].find(t=>t.id===lessonId);
 assert.ok(displayed,lessonId);
 const targets=theory?narrationTargets(theory.steps):{};
 for(const [stepId,clip] of Object.entries(clips)){
  const step=displayed.steps.find(s=>s.id===stepId);
  const assessment=theory?.assessment.find(q=>q.id===stepId);
  const check=step?.check??assessment;
  const identity={lessonId,stepId,manual:!!(check||step?.scenario),assessment:!!assessment,questionKey:check?(check.id??stepId):undefined,displayPrompt:check?.prompt,
    allowedRegions:theory?(targets[stepId]?.map(t=>t.id)??[]):check?[]:[...(step.gas?.rows.slice(0,step.gas.reveal).map(r=>"row:"+r.id)??[]),...(step.drug?.kind==="calculation"?["field:goal","field:units","field:math","field:check"]:[])]};
  assert.ok(runtimeClip(manifest,identity),lessonId+"/"+stepId+" "+JSON.stringify(identity));
  assert.equal(runtimeDigest(readFileSync(path.join(root,clip.file))),clip.sha256);
  assert.equal(runtimeClip(manifest,{...identity,manual:!identity.manual}),undefined);
  assert.equal(runtimeClip(manifest,{...identity,stepId:"wrong"}),undefined);
  if(check){questionCount++;assert.equal(runtimeClip(manifest,{...identity,displayPrompt:check.prompt+"!"}),undefined);}
  if(clip.cues.some(c=>c.regions?.length))assert.equal(runtimeClip(manifest,{...identity,allowedRegions:[]}),undefined);
  if(identity.manual)manual++;else teaching++;
  count++;
 }
}
assert.equal(count,hasThiamin?238:228);
console.log({count,questionCount,manual,teaching,lessons:Object.keys(manifest.lessons).length});
