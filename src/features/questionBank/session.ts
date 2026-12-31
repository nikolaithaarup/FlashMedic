import {sha256} from "@noble/hashes/sha2";
import {bytesToHex} from "@noble/hashes/utils";
import {questions} from "./questions";
import type {Answer, Mode, SessionQuestion} from "./model";

export type Session = {
  mode: Mode;
  deck: SessionQuestion[];
  index: number;
  selected: number|null;
  confirmed: boolean;
  answers: (Answer & {option:number})[];
};

// Tab-local scratch space for an interrupted practice deck. The record holds
// no answer key and is never imported as evidence or resubmitted on resume.
export const sessionKey=(owner:string,focus:string)=>"flashmedic:bank-session:v1:"+JSON.stringify([owner,focus]);
// Bind only past answers and a pending selection. Editing the explanation,
// source or an untouched question must not discard the rest of the round.
// The digest is a compatibility check, never evidence for a score.
function answerRevision(deck:SessionQuestion[],options:number[],selected:number|null,confirmed:boolean){
 const choices=confirmed||selected===null?options:[...options,selected];
 const normalize=(text:string)=>text.normalize("NFC").trim().replace(/\s+/g," ");
 return bytesToHex(sha256(JSON.stringify(choices.map((option,i)=>{
  const q=deck[i];
  return [q.id,q.correct,normalize(q.choices[q.correct]),option,normalize(q.choices[option])];
 }))));
}
export function encodeSession(s:Session){
  const options=s.answers.map(a=>a.option);
  return JSON.stringify({version:1,mode:s.mode,index:s.index,selected:s.selected,confirmed:s.confirmed,
    deck:s.deck.map(q=>({id:q.id,order:q.order})),options,
    answerRevision:answerRevision(s.deck,options,s.selected,s.confirmed)});
}
const option=(n:unknown):n is number=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<4;
export function decodeSession(raw:string|null,scope?:readonly string[]):Session|null{
 if(!raw)return null;
 try{
  const x=JSON.parse(raw);
  if(x.version!==1||!["training","review"].includes(x.mode)||!Array.isArray(x.deck)||x.deck.length>questions.length||
     !Number.isInteger(x.index)||x.index<0||x.index>=x.deck.length||typeof x.confirmed!=="boolean"||
     !(x.selected===null||option(x.selected))||!Array.isArray(x.options)||x.options.length!==x.index+Number(x.confirmed)||
     !x.options.every(option)||(x.confirmed&&x.options.at(-1)!==x.selected))return null;
  const deck:SessionQuestion[]=[];
  for(const item of x.deck){
   const q=questions.find(q=>q.id===item.id);
   if(!q||scope&&!scope.includes(q.id)||deck.some(other=>other.id===q.id)||!Array.isArray(item.order)||
      item.order.length!==4||!item.order.every(option)||new Set(item.order).size!==4)return null;
   deck.push({...q,order:item.order});
  }
  // All 566 original v1 questions used source position zero before display
  // shuffling. Legacy scratch cannot prove a match after a key change.
  if(x.answerRevision===undefined){
   if(deck.slice(0,x.index+Number(x.selected!==null)).some(q=>q.correct!==0))return null;
  }else if(x.answerRevision!==answerRevision(deck,x.options,x.selected,x.confirmed))return null;
  return {mode:x.mode,index:x.index,selected:x.selected,confirmed:x.confirmed,deck,
    answers:x.options.map((option:number,i:number)=>({id:deck[i].id,option,correct:option===deck[i].correct}))};
 }catch{return null;}
}
