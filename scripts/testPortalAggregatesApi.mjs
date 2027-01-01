import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { build } from "esbuild";

// Use the actual production POST code, but replace only the SDK connection.
// No emulator or production network access is needed for this fixture.
const key = randomBytes(32);
const owner = "owner-fixture";
const sign = (purpose, text) => createHmac("sha256", key).update(purpose+"\n"+text).digest("hex");
Object.assign(process.env,{
  VERCEL_ENV:"production", FM_PORTAL_AGGREGATES:"enabled", GCP_PROJECT_ID:"flashmedic-edf96",
  FM_PORTAL_AGGREGATE_KEY:key.toString("hex"), FLASHMEDIC_ADMIN_UID:owner,
});
delete process.env.FIRESTORE_EMULATOR_HOST;
delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
delete process.env.FM_PORTAL_FIRESTORE_COUNTS;
let phase, problem, recent = {}, calls=0, ownerReads=0, overviewReads=0;
const fixture = {
  auth:{
    app:{options:{projectId:process.env.GCP_PROJECT_ID}},
    async getUser(uid){ownerReads++;return {uid,emailVerified:true,disabled:false};},
    async listUsers(){overviewReads++;return {users:[]};},
  },
  db:{
    doc(path){ assert.equal(path,"portalAggregateGuards/overview"); return {}; },
    async runTransaction(fn, options) {
      calls++;
      assert.deepEqual(options,{maxAttempts:2});
      if(phase==="initialize")throw problem;
      const result=await fn({
        async get(){ if(phase==="read")throw problem; return {exists:true,get:()=>recent}; },
        set(_ref,{window}){ if(phase==="prepare")throw problem; recent=window; },
      });
      if(phase==="finish")throw problem;
      return result;
    },
  },
};
globalThis.portalAggregateFixture=fixture;
const bundle=await build({
  bundle:true,write:false,format:"esm",platform:"node",
  stdin:{resolveDir:process.cwd(),contents:'export { POST } from "./api/portal-aggregates";'},
  plugins:[{name:"portal-fixture",setup(context){
    context.onResolve({filter:/server\/firebaseAdmin$/},()=>({namespace:"fixture",path:"firebaseAdmin"}));
    context.onResolve({filter:/^@google-cloud\/firestore$/},()=>({namespace:"fixture",path:"firestore"}));
    context.onLoad({filter:/.*/,namespace:"fixture"},({path})=>({contents:path==="firebaseAdmin"
      ? "export const getAdminServices = () => globalThis.portalAggregateFixture;"
      : "export const AggregateField = {count(){throw Error(\"Unexpected query\")},sum(){throw Error(\"Unexpected query\")}};"}));
  }}],
});
const {POST}=await import("data:text/javascript;base64,"+Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
const warnings=[];
const savedWarn=console.warn;
console.warn=(...args)=>warnings.push(args);
function request(nonce=randomBytes(24).toString("hex"),invalid=false) {
  const text=JSON.stringify({
    v:1,project:"flashmedic-edf96",issuer:"https://portal.synapsestudio.dk",audience:"flashmedic:aggregates:v1",
    role:"PLATFORM_OPERATOR",environment:"production",owner:sign("owner",owner),scope:"overview.read",nonce,issued:Date.now(),days:30,
  });
  return new Request("https://flashmedic.synapsestudio.dk/api/portal-aggregates",{
    method:"POST",body:text,headers:{"Content-Type":"application/json","X-Portal-Mac":invalid?"invalid":sign("request",text)},
  });
}
async function deny(input,category=null){
  const before=warnings.length;
  const response=await POST(input);
  assert.equal(response.status,404);
  assert.equal(await response.text(),"");
  assert.equal(response.headers.get("X-Product-Mac"),null);
  assert.equal(response.headers.get("Cache-Control"),"private, no-store");
  assert.deepEqual(warnings.slice(before),category?[[`portal_aggregates_denied_${category}`]]:[]);
}
try {
  const secret="fixture private error text";
  for(const [stage,error,expected] of [
    ["initialize",Object.assign(Error(secret),{code:16}),"claim_exception_initialize_grpc_16"],
    ["read",Object.assign(Error(secret),{code:7}),"claim_exception_read_grpc_7"],
    ["read",Object.assign(Error(secret),{response:{status:403,data:secret}}),"claim_exception_read_http_403"],
    ["prepare",Object.assign(Error(secret),{code:9}),"claim_exception_prepare_grpc_9"],
    ["finish",Object.assign(Error(secret),{code:"10"}),"claim_exception_finish_grpc_10"],
    ["finish",Object.assign(Error(secret),{status:503}),"claim_exception_finish_http_503"],
    ["read",Object.assign(Error(secret),{code:"not-a-code"+secret,status:599}),"claim_exception_read_unknown"],
    ["read",Object.defineProperty(Error(secret),"code",{get(){throw Error("Getter must not be evaluated");}}),"claim_exception_read_unknown"],
  ]) {
    phase=stage;problem=error;
    await deny(request(),expected);
  }
  assert.equal(ownerReads,0);
  assert.equal(overviewReads,0);
  const count=calls;
  await deny(request(undefined,true));
  assert.equal(calls,count);
  process.env.VERCEL_ENV="preview";
  await deny(request());
  assert.equal(calls,count);
  process.env.VERCEL_ENV="production";
  process.env.FIRESTORE_EMULATOR_HOST="127.0.0.1:8080";
  await deny(request(),"configuration");
  delete process.env.FIRESTORE_EMULATOR_HOST;
  assert.equal(calls,count);
  phase=undefined;recent={};
  const nonce=randomBytes(24).toString("hex");
  let response=await POST(request(nonce));
  assert.equal(response.status,200);
  const content=await response.text();
  assert.equal(response.headers.get("X-Product-Mac"),sign("response",content));
  assert.equal(JSON.parse(content).counts.registered,0);
  assert.equal(JSON.parse(content).counts.drug,null);
  assert.equal(ownerReads,1);
  assert.equal(overviewReads,1);
  await deny(request(nonce),"claim_denied");
  assert.equal(ownerReads,1);
  assert.equal(overviewReads,1);
  assert.doesNotMatch(JSON.stringify(warnings),/fixture private|owner-fixture|not-a-code|Getter must/);
} finally {
  console.warn=savedWarn;
  delete globalThis.portalAggregateFixture;
}
console.log("Production Portal POST verified against synthetic SDK: fixed statuses, no preview/invalid-MAC logs, empty denials, authenticated success and replay denial.");
