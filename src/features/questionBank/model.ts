import { questions, type Category, type Level, type Question } from "./questions";
export type Mode = "training" | "exam" | "review";
export type RecordEntry = { attempts: number; correct: number; lastCorrect: boolean; due: number; streak: number };
export type Progress = Record<string, RecordEntry>;
export type SessionQuestion = Question & { order: number[] };
export type Answer = { id: string; correct: boolean };
const DAY=86400000;
export function shuffle<T>(input: readonly T[], rng = Math.random): T[] {
  const arr=[...input];
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr;
}
export function eligible(categories: readonly Category[], level: Level | "Alle", mode: Mode, progress: Progress): Question[] {
  return questions.filter(q=>categories.includes(q.category)&&(level==="Alle"||q.level===level)&&(mode!=="review"||progress[q.id]?.lastCorrect===false));
}
// Allocate rare levels first so a category with no advanced items can still
// appear later. Each draw favours the least represented eligible category.
// Filters and the remaining distinct items always bound the requested mix.
function examDraw(items: Question[], count: number, rng: () => number): Question[] {
  const limit = Math.min(items.length, Math.max(0, Math.floor(count)));
  const advanced = Math.round(limit * 0.1);
  const intermediate = Math.round(limit * 0.3);
  const coverage = new Map<Category, number>();
  const selected: Question[] = [];
  for (let i = 0; i < limit; i++) {
    const level = i < advanced ? "Paramediciner" : i < advanced + intermediate ? "Behandler" : "Elev";
    const byCategory = new Map<Category, Question>();
    for (const q of items) {
      const existing = byCategory.get(q.category);
      if (!existing || (existing.level !== level && q.level === level)) byCategory.set(q.category, q);
    }
    const candidates = shuffle([...byCategory.values()], rng);
    const minCount = Math.min(...candidates.map(q => coverage.get(q.category) ?? 0));
    const leastUsed = candidates.filter(q => (coverage.get(q.category) ?? 0) === minCount);
    const next = leastUsed.find(q => q.level === level) ?? leastUsed[0];
    selected.push(next);
    coverage.set(next.category, minCount + 1);
    items.splice(items.indexOf(next), 1);
  }
  return shuffle(selected, rng);
}
export function makeSession(pool: readonly Question[], count: number, mode: Mode, progress: Progress, now=Date.now(), rng=Math.random): SessionQuestion[] {
  const items=shuffle([...new Map(pool.map(q=>[q.id,q])).values()],rng);
  if(mode!=="exam"){
    const rank=(q:Question)=>!progress[q.id]?1:progress[q.id].due<=now?0:2;
    items.sort((a,b)=>rank(a)-rank(b));
  }
  const chosen = mode === "exam" ? examDraw(items, count, rng) : items.slice(0,Math.max(0,count));
  return chosen.map(q=>({...q,order:shuffle([0,1,2,3],rng)}));
}
export function applyAnswers(progress: Progress, answers: readonly Answer[], now=Date.now()): Progress {
  const next={...progress};
  for(const a of answers){
    const p=next[a.id], streak=a.correct?(p?.streak??0)+1:0;
    const days=a.correct?Math.min(30,2**Math.min(5,streak-1)):1;
    next[a.id]={attempts:(p?.attempts??0)+1,correct:(p?.correct??0)+Number(a.correct),lastCorrect:a.correct,streak,due:now+days*DAY};
  }
  return next;
}
export function decodeProgress(raw: string|null): Progress {
  if(raw===null)return {};
  const data:unknown=JSON.parse(raw);
  if(!data||typeof data!=="object"||Array.isArray(data))throw Error("Invalid question-bank progress");
  const result:Progress={};
  for(const q of questions){
    const v=(data as Progress)[q.id]; if(v===undefined)continue;
    if(!v||!Number.isSafeInteger(v.attempts)||v.attempts<1||!Number.isSafeInteger(v.correct)||v.correct<0||v.correct>v.attempts||typeof v.lastCorrect!=="boolean"||!Number.isSafeInteger(v.streak)||v.streak<0||!Number.isFinite(v.due))throw Error("Invalid question-bank entry");
    result[q.id]=v;
  }
  return result;
}
