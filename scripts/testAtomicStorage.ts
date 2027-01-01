import assert from "node:assert/strict";
const { indexedDB } = require("fake-indexeddb") as { indexedDB: IDBFactory };
import { appStorage } from "../src/storage/appStorage.web";
const values = new Map<string,string>();
Object.defineProperty(globalThis,"indexedDB",{value:indexedDB,configurable:true});
Object.defineProperty(globalThis,"window",{value:{localStorage:{getItem:(key:string)=>values.get(key)??null,removeItem:(key:string)=>values.delete(key)}},configurable:true});
async function main(){
 await Promise.all(Array.from({length:30},()=>appStorage.updateItem("counter",raw=>String(Number(raw??0)+1))));
 assert.equal(await appStorage.getItem("counter"),"30");
 const ids=await Promise.all(Array.from({length:15},(_,index)=>appStorage.updateItem("device",raw=>raw??"device-"+index)));
 assert.equal(new Set(ids).size,1);
 values.set("legacy","4");
 assert.equal(await appStorage.updateItem("legacy",raw=>String(Number(raw)+1)),"5");
 assert.equal(values.has("legacy"),false);
 values.set("legacy-race","4");
 await Promise.all([
   appStorage.getItem("legacy-race"),
   appStorage.updateItem("legacy-race", raw => String(Number(raw) + 1)),
 ]);
 assert.equal(await appStorage.getItem("legacy-race"),"5");
 await assert.rejects(appStorage.updateItem("counter",()=>{throw new Error("invalid");}));
 assert.equal(await appStorage.getItem("counter"),"30");
 await appStorage.updateItems(["counter", "other"], values=>new Map([
   ["counter", String(Number(values.get("counter"))+2)], ["other", "preserved"],
 ]));
 await assert.rejects(appStorage.updateItems(["counter"], ()=>new Map([["counter","lost"],["other","unexpected"]])));
 assert.equal(await appStorage.getItem("counter"), "32");
 assert.equal(await appStorage.getItem("other"), "preserved");
 console.log("Atomic IndexedDB updates, backup rollback and identity creation passed.");
}
void main().catch(error=>{console.error(error);process.exitCode=1;});
