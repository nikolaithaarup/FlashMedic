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
export function encodeSession(s:Session){
  return JSON.stringify({version:1,mode:s.mode,index:s.index,selected:s.selected,confirmed:s.confirmed,
    deck:s.deck.map(q=>({id:q.id,order:q.order})),options:s.answers.map(a=>a.option)});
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
  return {mode:x.mode,index:x.index,selected:x.selected,confirmed:x.confirmed,deck,
    answers:x.options.map((option:number,i:number)=>({id:deck[i].id,option,correct:option===deck[i].correct}))};
 }catch{return null;}
}
