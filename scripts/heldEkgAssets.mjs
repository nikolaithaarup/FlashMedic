import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

// Legacy original recordings live at the root of assets/ekg; intro/guided
// are separate reviewed source sets. Do not fetch any source to run the check.
export function isHeldEkgAssetPath(urlPath) {
  let decoded = urlPath;
  try { decoded = decodeURIComponent(decoded); } catch { /* use the raw path */ }
  return /(?:^|\/)ekg\/[^/]+\.(?:jpg|jpeg|png|gif|webp|svg|avif)$/i.test(decoded);
}
const digest = data => createHash("sha256").update(data).digest("hex");
export async function assertNoHeldEkgAssets(outputDirectory, sourceDirectory = "assets/ekg") {
  if (process.env.FLASHMEDIC_COMMERCIAL_RELEASE === "true") {
    const replacements = await readdir(path.join(sourceDirectory, "replacements"));
    if (replacements.some(name => name.startsWith("litfl_"))) throw Error("NC ECG assets cannot be exported for commercial release");
  }
  const sources = (await readdir(sourceDirectory, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /\.(?:jpe?g|png)$/i.test(entry.name));
  const sourceBytes = await Promise.all(sources.map(entry => readFile(path.join(sourceDirectory, entry.name))));
  const held = new Set(sourceBytes.map(digest));
  const inline = sourceBytes.map(bytes => bytes.toString("base64"));
  if (sources.length !== 67 || held.size !== 66) throw Error("Unexpected legacy ECG source inventory; deliberate review required");
  let checked = 0;
  for (const relative of await readdir(outputDirectory, { recursive: true })) {
    const file = path.join(outputDirectory,relative);
    if (!(await stat(file)).isFile()) continue;
    const bytes=await readFile(file);
    if (isHeldEkgAssetPath(relative) || held.has(digest(bytes))) throw Error("Legacy ECG recording in exported assets: " + relative);
    if (/\.(?:js|json|html|css)$/i.test(relative) && inline.some(encoded=>bytes.includes(encoded)))
      throw Error("Legacy ECG recording embedded in exported content: " + relative);
    checked++;
  }
  console.log("Legacy ECG hold: 67 source files (66 unique byte hashes); none in", checked, "exported files");
}
