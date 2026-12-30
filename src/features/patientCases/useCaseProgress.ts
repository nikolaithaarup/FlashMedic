import {useEffect,useRef,useState} from 'react';
import {appStorage} from '../../storage/appStorage';
import type {PatientCase} from './caseEngine';
import {decodeProgress,progressKey,saveCompletion,type Progress} from './caseProgress';

type Snapshot = {owner:string; progress:Progress; status:'ready'|'unavailable'; saveError:boolean};
export function useCaseProgress(owner:string){
 const [snapshot,setSnapshot]=useState<Snapshot>();
 const generation=useRef(0);
 useEffect(()=>{
  const id=++generation.current;
  void appStorage.getItem(progressKey(owner)).then(raw=>{
   if(id===generation.current)setSnapshot({owner,progress:decodeProgress(raw),status:'ready',saveError:false});
  }).catch(()=>{
   if(id===generation.current)setSnapshot({owner,progress:{},status:'unavailable',saveError:false});
  });
  return ()=>{generation.current++;};
 },[owner]);
 const current=snapshot?.owner===owner?snapshot:undefined;
 async function complete(c:PatientCase,answers:boolean[],attemptId:string){
  if(current?.status!=='ready')return 'failed';
  const id=generation.current;
  try {
   const result=await saveCompletion(appStorage,owner,c,answers,attemptId);
   if(id===generation.current)setSnapshot({...current,progress:result.progress,saveError:false});
   return result.inserted?'saved':'duplicate';
  }catch{
   if(id===generation.current)setSnapshot({...current,saveError:true});
   return 'failed';
  }
 }
 return {progress:current?.progress??{},status:current?.status??'loading',saveError:current?.saveError??false,complete};
}
