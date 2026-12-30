import type { createNavigationGuardRegistry } from "../ui/navigationGuards";

type Location = { href:string; depth:number };
type Registry = ReturnType<typeof createNavigationGuardRegistry>;

// popstate fires *after* traversal. Keep the mounted exercise while returning
// to the original entry on cancel or asynchronous persistence. Replay only the
// approved traversal, without truncating browser Forward or adding a new entry.
export function createGuardedPop(registry:Registry, go:(delta:number)=>void, restore:(from:Location)=>void) {
  let returning: {from:Location; to:Location; delta:number; approved:boolean}|undefined;
  let replay:string|undefined;
  let sequence=0;
  let bypass=false;
  return {
    allowOnce(){bypass=true;},
    consume(from:Location,to:Location){
      if(bypass){bypass=false;return false;}
      if(replay){const match=to.href===replay;replay=undefined;if(match)return false;}
      if(returning && to.href===returning.from.href){
        const pending=returning;
        returning=undefined;
        if(pending.approved){replay=pending.to.href;go(pending.delta);}
        return true;
      }
      const id=++sequence;
      returning=undefined;
      if(from.href===to.href||!registry.active())return false;
      const delta=to.depth-from.depth;
      let sync=true,approved=false;
      registry.request(()=>{
        if(id!==sequence)return;
        if(sync){approved=true;return;}
        if(returning){returning.approved=true;return;}
        if(delta){replay=to.href;go(delta);}
        else {replay=to.href;restore(to);}
      });
      sync=false;
      if(approved)return false;
      if(delta){returning={from,to,delta,approved:false};go(-delta);}
      else restore(from);
      return true;
    }
  };
}
