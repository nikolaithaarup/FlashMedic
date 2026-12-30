import type {appStorage as WebStore} from "../../storage/appStorage.web";
import {applyAnswers,decodeProgress} from "./model";
import {decodeSession,encodeSession,type Session} from "./session";

type Journal = Pick<Storage,"getItem"|"setItem">;
type Store = Pick<typeof WebStore,"getItem"|"removeItem"|"updateItems">;

// The tab can disappear after IndexedDB commits but before React paints
// feedback. Leave a one-use marker in the very same transaction as the score.
// No answer keys or statistics are stored in the marker or transferred by backup.
function receiptKey(owner:string,id:string){
  return "flashmedic:bank-receipt:v1:"+encodeURIComponent(owner)+":"+id;
}
function confirm(session:Session){
  const q=session.deck[session.index];
  const option=session.selected;
  if(!q||option===null||session.confirmed||session.mode==="exam") throw Error("No pending practice answer");
  return {...session,confirmed:true,answers:[...session.answers,{id:q.id,option,correct:q.correct===option}]};
}
export async function savePractice(store:Store,journal:Journal,owner:string,scratch:string,key:string,session:Session){
  const committed=confirm(session);
  const marker=globalThis.crypto?.randomUUID?.()??(Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
  const receipt=receiptKey(owner,marker);
  const staged=JSON.stringify({...JSON.parse(encodeSession(session)),marker});
  journal.setItem(scratch,staged);
  let progress="";
  await store.updateItems([key,receipt],current=>{
    progress=JSON.stringify(applyAnswers(decodeProgress(current.get(key)??null),[committed.answers[session.index]]));
    return new Map([[key,progress],[receipt,"1"]]);
  });
  // Keep the receipt on a torn write. Never overwrite a newer round.
  try{
    if(journal.getItem(scratch)===staged){
      journal.setItem(scratch,encodeSession(committed));
      await store.removeItem(receipt).catch(()=>{});
    }
  }catch{ /* recovered at next mount */ }
  return decodeProgress(progress);
}
export async function recoverPractice(store:Store,journal:Journal,owner:string,scratch:string,scope?:readonly string[]){
  const raw=journal.getItem(scratch);
  const saved=decodeSession(raw,scope);
  if(!raw||!saved||saved.confirmed||saved.selected===null)return saved;
  const {marker}=JSON.parse(raw);
  if(typeof marker!=="string"||!/^[a-z0-9-]{8,80}$/i.test(marker))return saved;
  const receipt=receiptKey(owner,marker);
  if(await store.getItem(receipt)!=="1")return saved;
  const committed=confirm(saved);
  if(journal.getItem(scratch)===raw){
    journal.setItem(scratch,encodeSession(committed));
    await store.removeItem(receipt).catch(()=>{});
  }
  return committed;
}
