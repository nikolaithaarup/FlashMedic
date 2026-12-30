import {useCallback,useEffect,useRef,useState} from 'react';
import {appStorage} from '../../storage/appStorage';
import {createKeyedSerialExecutor} from '../../sync/serialExecutor';
import {clearMatchingCheckpoint,parseCaseCheckpoint,type CaseCheckpoint} from './caseCheckpoint';
const serialize=createKeyedSerialExecutor();
const keyFor=(owner:string)=>'flashmedic:case-checkpoint:v1:'+encodeURIComponent(owner);
export function useCaseCheckpoint(owner:string){
 const [state,setState]=useState<{owner:string;value:CaseCheckpoint|null;error:boolean}|null>(null);
 const generation=useRef(0);
 useEffect(()=>{
  const id=++generation.current;
  void serialize(keyFor(owner),async()=>{
   const value=parseCaseCheckpoint(await appStorage.getItem(keyFor(owner)));
   if(generation.current===id)setState({owner,value,error:false});
  }).catch(()=>{if(generation.current===id)setState({owner,value:null,error:true});});
  return()=>{generation.current++;};
 },[owner]);
 const write=useCallback((value:CaseCheckpoint|null,completedId?:string)=>{
  const id=++generation.current;
  setState({owner,value,error:false});
  void serialize(keyFor(owner),async()=>{
   if(value)await appStorage.setItem(keyFor(owner),JSON.stringify(value));
   else if(completedId){
    const raw=await appStorage.updateItem(keyFor(owner),old=>clearMatchingCheckpoint(old,completedId));
    if(generation.current===id)setState({owner,value:parseCaseCheckpoint(raw),error:false});
   }
   else await appStorage.removeItem(keyFor(owner));
  }).catch(()=>{if(generation.current===id)setState({owner,value,error:true});});
 },[owner]);
 return {value:state?.owner===owner?state.value:null,loading:state?.owner!==owner,error:state?.owner===owner&&state.error,write};
}
