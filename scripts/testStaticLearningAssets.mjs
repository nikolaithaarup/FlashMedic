import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { assertNoHeldEkgAssets, isHeldEkgAssetPath } from "./heldEkgAssets.mjs";

// Inspect literal static requires in both application roots, including the
// protected training catalogue and old, inactive router entries.
const references = [];
const extension = /require\(\s*["']([^"']+\.(?:png|jpe?g|svg|webp|wav|ttf|webm|m4a|ogg|mp3|gif))["']\s*\)/gi;
for (const root of ["app", "src"]) {
  for (const relative of readdirSync(root,{recursive:true}).filter(f=>/\.[jt]sx?$/.test(f))) {
    const file = join(root,relative);
    for(const [,asset] of readFileSync(file,"utf8").matchAll(extension)) {
      const path=resolve(dirname(file),asset);
      assert.ok(statSync(path,{throwIfNoEntry:false})?.size, file+" -> "+asset);
      assert.equal(isHeldEkgAssetPath(path), false, "Legacy recording re-imported: "+file+" -> "+asset);
      references.push(path);
    }
  }
}
assert.ok(references.length>=301,"Unexpected reduction in non-held literal asset references");
for(const root of process.argv.slice(2)) await assertNoHeldEkgAssets(root);
const inventory=JSON.parse(readFileSync("src/features/auscultation/manifest.json","utf8"));
const paths=new Set(inventory.map(clip=>clip.id+".mp3"));
assert.equal(paths.size,50);
assert.equal(inventory.length,paths.size);
for(const root of ["public",...process.argv.slice(2)]) {
  const dir=join(root,"auscultation/v1");
  assert.deepEqual(new Set(readdirSync(dir).filter(p=>p.endsWith(".mp3"))),paths);
  for(const {id,sha256} of inventory) {
    const actual=createHash("sha256").update(readFileSync(join(dir,id+".mp3"))).digest("hex");
    assert.equal(actual,sha256,id+" checksum differs in "+root);
  }
}
console.log("Resolved",references.length,"static references,",new Set(references).size,"distinct files and all",paths.size,"auscultation checksums.");
