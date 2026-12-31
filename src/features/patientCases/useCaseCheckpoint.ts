import {useCallback,useEffect,useRef,useState} from 'react';
import {appStorage} from '../../storage/appStorage';
import {createKeyedSerialExecutor} from '../../sync/serialExecutor';
import {caseAttemptId,caseCheckpointPrefixMatches,clearMatchingCheckpoint,parseCaseCheckpoint,type CaseCheckpoint} from './caseCheckpoint';
import {patientCases} from './cases';
const serialize=createKeyedSerialExecutor();
const keyFor=(owner:string)=>'flashmedic:case-checkpoint:v1:'+encodeURIComponent(owner);

export function useCaseCheckpoint(owner:string){
 const [state,setState]=useState<{owner:string;value:CaseCheckpoint|null;error:boolean}|null>(null);
 const generation=useRef(0);
 const key=keyFor(owner);
 useEffect(()=>{
  const id=++generation.current;
  void serialize(key,async()=>{
   const value=parseCaseCheckpoint(await appStorage.getItem(key));
   if(generation.current===id)setState({owner,value,error:false});
  }).catch(()=>{if(generation.current===id)setState({owner,value:null,error:true});});
  return()=>{generation.current++;};
 },[owner,key]);

 const value=state?.owner===owner?state.value:null;
 const write=useCallback((next:CaseCheckpoint|null)=>{
  const id=++generation.current;
  const expected=value&&caseAttemptId(value);
  void serialize(key,async()=>{
   const raw=await appStorage.updateItem(key,old=>{
    // Explicit removal is also the recovery path for an unreadable checkpoint.
    if(!next&&!expected&&!value&&state?.error){
     try {parseCaseCheckpoint(old);} catch {return 'null';}
     return old??'null';
    }
    const saved=parseCaseCheckpoint(old);
    const previous=saved&&caseAttemptId(saved);
    if(!next)return previous===expected?'null':old??'null';
    if(next.results.length===0){
     if(previous!==expected)return old??'null';
    }else if(previous!==caseAttemptId(next)||!saved||
      saved.results.length>next.results.length||!caseCheckpointPrefixMatches(saved,next,patientCases)){
     // A later step, replacement or completed run in a different tab wins.
     return old??'null';
    }
    return JSON.stringify(next);
   });
   if(generation.current===id)setState({owner,value:parseCaseCheckpoint(raw),error:!!next&&raw!==JSON.stringify(next)});
  }).catch(()=>{if(generation.current===id)setState({owner,value,error:true});});
 },[owner,key,state?.error,value]);

 // Never remove the visible checkpoint optimistically. The UI can retry if
 // either the result transaction or this conditional cleanup is interrupted.
 const clearCompleted=useCallback(async(attemptId:string)=>{
  const id=++generation.current;
  const raw=await serialize(key,()=>appStorage.updateItem(key,old=>clearMatchingCheckpoint(old,attemptId)));
  if(generation.current===id)setState({owner,value:parseCaseCheckpoint(raw),error:false});
 },[owner,key]);
 return {value,loading:state?.owner!==owner,error:state?.owner===owner&&state.error,write,clearCompleted};
}
