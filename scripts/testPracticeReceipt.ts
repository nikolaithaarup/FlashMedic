import assert from "node:assert/strict";
import {appStorage} from "../src/storage/appStorage.web";
import {questions} from "../src/features/questionBank/questions";
import {makeSession,decodeProgress} from "../src/features/questionBank/model";
import {recoverPractice,savePractice} from "../src/features/questionBank/practiceReceipt";
import {decodeSession,encodeSession} from "../src/features/questionBank/session";
import {createRequire} from "node:module";
const {indexedDB}=createRequire(import.meta.url)("fake-indexeddb");
Object.assign(globalThis,{indexedDB,window:{localStorage:{getItem:()=>null,removeItem:()=>{}}}});

async function main(){
 const deck=makeSession(questions,4,"training",{});
 const session={mode:"training" as const,deck,index:0,answers:[],selected:deck[0].correct,confirmed:false};
 const q=deck[0];
 const confirmed={...session,confirmed:true,answers:[{id:q.id,option:q.correct,correct:true}]};
 const savedRound=encodeSession(confirmed);
 const legacy=JSON.parse(savedRound);
 delete legacy.answerRevision;
 assert.ok(decodeSession(JSON.stringify(legacy))?.answers[0].correct,"Legacy tab should resume");
 const editorial={...q,explanation:"Edited feedback",reference:"https://example.org/",prompt:"  "+q.prompt};
 assert.ok(decodeSession(encodeSession({...confirmed,deck:[editorial,...deck.slice(1)]}))?.answers[0].correct);
 for(const revised of [{...q,correct:(q.correct+1)%4},
   {...q,choices:q.choices.map((choice,i)=>i===q.correct?"Revised answer":choice)}]){
  for(const current of [confirmed,session]){
   assert.equal(decodeSession(encodeSession({...current,deck:[revised,...deck.slice(1)]})),null,
    "An old selection must never be scored against another answer revision");
  }
 }
 const future=deck.map((question,i)=>i===1?{...question,correct:(question.correct+1)%4}:question);
 assert.ok(decodeSession(encodeSession({...confirmed,deck:future}))?.answers[0].correct,
   "An untouched later question must not invalidate prior answers");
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
