// Account-scoped reading status, independent from scores and clinical competence.
export const theoryProgressKey=(owner:string)=>"flashmedic:theory:v1:"+encodeURIComponent(owner);
export function decodeTheoryProgress(raw:string|null):string[]{
  if(raw===null)return [];
  const value:unknown=JSON.parse(raw);
  if(!Array.isArray(value)||!value.every(id=>typeof id==="string"&&id.length>0))throw Error("Invalid theory progress");
  return [...new Set(value as string[])];
}
export function changeReadingStatus(raw:string|null,id:string,read:boolean){
  const next=new Set(decodeTheoryProgress(raw));
  if(read)next.add(id);else next.delete(id);
  return JSON.stringify([...next].sort());
}
