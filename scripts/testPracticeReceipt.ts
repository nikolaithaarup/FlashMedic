import assert from "node:assert/strict";
import {appStorage} from "../src/storage/appStorage.web";
import {questions} from "../src/features/questionBank/questions";
import {makeSession,decodeProgress} from "../src/features/questionBank/model";
import {recoverPractice,savePractice} from "../src/features/questionBank/practiceReceipt";
import {createRequire} from "node:module";
const {indexedDB}=createRequire(import.meta.url)("fake-indexeddb");
Object.assign(globalThis,{indexedDB,window:{localStorage:{getItem:()=>null,removeItem:()=>{}}}});

async function main(){
 const deck=makeSession(questions,4,"training",{});
 const session={mode:"training" as const,deck,index:0,answers:[],selected:deck[0].correct,confirmed:false};
 let cut=true,raw:string|null=null;
 const journal={getItem:()=>raw,setItem:(_:string,s:string)=>{
   if(cut&&JSON.parse(s).confirmed)throw Error("Tab closed");
   raw=s;
 }};
 const saved=await savePractice(appStorage,journal,"alice","tab","progress",session);
 const id=deck[0].id;
 assert.equal(saved[id].attempts,1);
 cut=false;
 assert.equal((await recoverPractice(appStorage,journal,"bob","tab"))?.confirmed,false);
 for(let i=0;i<2;i++){
  const recovered=await recoverPractice(appStorage,journal,"alice","tab");
  assert.ok(recovered?.confirmed&&recovered.answers.length===1&&recovered.answers[0].correct);
  assert.equal(decodeProgress(await appStorage.getItem("progress"))[id].attempts,1);
 }
 await appStorage.setItem("broken","{");
 await assert.rejects(savePractice(appStorage,journal,"alice","tab","broken",session));
 assert.equal((await recoverPractice(appStorage,journal,"alice","tab"))?.confirmed,false);
 console.log("Interrupted bank feedback, atomic rollback, owner check and repeat recovery passed.");
}
main().catch(e=>{ console.error(e);process.exitCode=1; });
