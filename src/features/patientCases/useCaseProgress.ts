import {useEffect,useRef,useState} from 'react';
import {appStorage} from '../../storage/appStorage';
import type {PatientCase} from './caseEngine';
import type {CaseResult} from './caseRecordingHold';
import {syncCaseReceipt} from '../stats/moduleProgress';
import {decodeProgress,progressKey,finishCase,type Progress} from './caseProgress';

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
 async function complete(c:PatientCase,answers:CaseResult[],attemptId:string,clear:(id:string)=>Promise<void>){
  const id=generation.current;
  const active=()=>generation.current===id;
  try {
   const result=await finishCase(appStorage,owner,c,answers,attemptId,active,clear);
   if(!active())return 'inactive';
   setSnapshot({owner,status:'ready',progress:result.progress,saveError:false});
   if(result.receipt)syncCaseReceipt(owner,c.id,result.receipt);
   return result.inserted?'saved':'duplicate';
  }catch{
   if(!active())return 'inactive';
   if(current)setSnapshot({...current,saveError:true});
   return 'failed';
  }
 }
 return {progress:current?.progress??{},status:current?.status??'loading',saveError:current?.saveError??false,complete};
}
