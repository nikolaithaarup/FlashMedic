import { useEffect } from "react";
import { Alert, Platform } from "react-native";
import { useDesktopNavigationGuard } from "./DesktopShell";

export function useUnloadWarning(enabled:boolean) {
  useEffect(()=>{
    if(!enabled || Platform.OS!=="web")return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true;};
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[enabled]);
}

export function confirmReplacement(message:string,proceed:()=>void){
  if(Platform.OS==="web"){
    if(window.confirm(message))proceed();
    return;
  }
  Alert.alert("Erstat gemt øvelse?",message,[
    {text:"Behold",style:"cancel"},{text:"Erstat",style:"destructive",onPress:proceed}
  ]);
}

// Completed answers are already durable. Only prompt for work at risk.
export function useExerciseExit(dirty:boolean, message="Dit aktuelle svar er ikke gemt. Vil du forlade øvelsen?"){
  useUnloadWarning(dirty);
  function confirmExit(proceed:()=>void){
    if(!dirty){proceed();return;}
    if(Platform.OS==="web"){if(window.confirm(message))proceed();return;}
    Alert.alert("Forlad øvelsen?",message,[{text:"Bliv",style:"cancel"},{text:"Forlad",onPress:proceed}]);
  }
  useDesktopNavigationGuard(confirmExit,dirty);
  return confirmExit;
}
