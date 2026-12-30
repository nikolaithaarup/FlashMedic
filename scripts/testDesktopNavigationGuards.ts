import assert from "node:assert/strict";
import { createLatestNavigationGuard, createNavigationGuardRegistry, type NavigationProceed } from "../src/ui/navigationGuards";

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}

async function main() {
  const registry = createNavigationGuardRegistry();
  const destinations: string[] = [];
  registry.request(() => destinations.push("home"));
  assert.deepEqual(destinations, ["home"], "Ordinary navigation remains immediate");

  // A weekly fixture starts as an intro, then changes to a live attempt without
  // re-registering its scope. The requested destination must survive the prompt
  // and deferred attempt persistence; declining must not trigger either.
  const events: string[] = [];
  const prompt = { accept: false };
  const lock = deferred();
  let exitTask: Promise<void> | undefined;
  let exiting = false;
  const latest = createLatestNavigationGuard(proceed => { events.push("intro"); proceed(); });
  const unregister = registry.register(latest.request);
  registry.request(() => destinations.push("theory"));
  assert.deepEqual(events, ["intro"]);

  latest.update(proceed => {
    if (exiting) return;
    events.push("confirm");
    if (!prompt.accept) return;
    exiting = true;
    events.push("lock");
    exitTask = lock.promise.then(() => {
      events.push("locked", "reset");
      proceed();
      proceed(); // A duplicate async completion must not duplicate navigation.
    });
  });
  registry.request(() => destinations.push("ekg"));
  assert.deepEqual(destinations, ["home", "theory"], "Cancel preserves the current game");
  assert.deepEqual(events, ["intro", "confirm"], "Cancel does not persist or reset an attempt");

  prompt.accept = true;
  registry.request(() => destinations.push("cases"));
  registry.request(() => destinations.push("stats"));
  assert.deepEqual(destinations, ["home", "theory"], "Do not leave before the lock write settles");
  assert.deepEqual(events, ["intro", "confirm", "confirm", "lock"], "Pending exit ignores additional destinations");
  lock.resolve();
  await exitTask;
  assert.deepEqual(destinations, ["home", "theory", "cases"], "The confirmed destination runs once after persistence");
  assert.deepEqual(events.slice(-2), ["locked", "reset"]);

  latest.update(proceed => { events.push("completed"); proceed(); });
  registry.request(() => destinations.push("qbank"));
  assert.equal(events.at(-1), "completed", "The same registration sees the latest completed state");
  assert.equal(destinations.at(-1), "qbank", "Completed state leaves without a new prompt");
  unregister();
  unregister();
  registry.request(() => destinations.push("contact"));
  assert.equal(destinations.at(-1), "contact", "Cleanup is idempotent and restores ordinary navigation");

  // A delayed native confirmation or lock completion may arrive after its page
  // disappeared for another reason. It must not redirect the replacement page.
  let staleProceed: NavigationProceed | undefined;
  const removeOld = registry.register(proceed => { staleProceed = proceed; });
  registry.request(() => destinations.push("stale"));
  removeOld();
  const removeNew = registry.register(() => { events.push("new-screen-cancel"); });
  staleProceed?.();
  assert.equal(destinations.at(-1), "contact", "Unmount invalidates the old deferred exit");
  registry.request(() => destinations.push("should-cancel"));
  assert.equal(events.at(-1), "new-screen-cancel");
  assert.equal(destinations.at(-1), "contact", "A replacement guard owns the new request");
  removeNew();

  // Cleaning up an older scope must not unregister a newer mounted guard.
  const removeLower = registry.register(() => { events.push("lower"); });
  const removeUpper = registry.register(() => { events.push("upper"); });
  removeLower();
  registry.request(() => destinations.push("unprotected"));
  assert.equal(events.at(-1), "upper");
  assert.equal(destinations.at(-1), "contact");
  removeUpper();

  console.log("PASS: desktop navigation guards — cancel, confirmed deferred exit, duplicate completion, latest handler, completed/intro bypass and stale-scope cleanup");
}

void main().catch(error => { console.error(error); process.exitCode = 1; });

import { createGuardedPop } from "../src/navigation/guardedPop";
function guardedTraversal(){
 const registry=createNavigationGuardRegistry();
 const go:number[]=[];
 const pop=createGuardedPop(registry,d=>go.push(d),()=>assert.fail("Unexpected history replacement"));
 const from={href:"/#/weekly/mcq",depth:2}, to={href:"/#/weekly",depth:1};
 let approve:NavigationProceed|undefined;
 const unregister=registry.register(proceed=>{approve=proceed;});
 assert.equal(pop.consume(from,to),true);
 assert.deepEqual(go,[1]);
 assert.equal(pop.consume(from,from),true);
 assert.equal(pop.consume(from,to),true);
 approve!();approve!();
 assert.equal(pop.consume(from,from),true);
 assert.deepEqual(go,[1,1,-1]);
 assert.equal(pop.consume(from,to),false);
 assert.equal(pop.consume(to,from),true);
 assert.equal(pop.consume(to,to),true);
 unregister();
 approve!();
 assert.deepEqual(go,[1,1,-1,-1]);
 assert.equal(pop.consume(to,from),false);
 console.log("Back, Forward, deferred consent, cancellation and stale guard passed.");
}
guardedTraversal();

// A hash pasted in a new tab has no depth. A deferred exit must not prompt
// twice when the synthetic popstate is dispatched for that same depth.
{
  const registry = createNavigationGuardRegistry();
  const from = {href:"/#/weekly/mcq",depth:0};
  const to = {href:"/#/weekly",depth:0};
  let allow: NavigationProceed | undefined;
  let requests = 0;
  registry.register(proceed=>{ requests++; allow=proceed; });
  const restored:string[] = [];
  const pop=createGuardedPop(registry,()=>assert.fail("Unexpected traversal"),entry=>{
    restored.push(entry.href);
    if(entry.href===to.href)assert.equal(pop.consume(from,to),false);
  });
  assert.equal(pop.consume(from,to),true);
  allow!();
  assert.equal(requests,1);
  assert.deepEqual(restored,[from.href,to.href]);
}
