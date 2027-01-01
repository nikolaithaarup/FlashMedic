import { createHash } from "node:crypto";
import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertNoHeldEkgAssets } from "./heldEkgAssets.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.resolve(projectRoot, process.argv[2] ?? "dist");
const templatePath = path.join(projectRoot, "scripts", "pwa-sw.template.js");

function isUncacheableAudioPath(pathname) {
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    // Keep checking the raw path if a filename contains an invalid escape.
  }
  return /\.(?:mp3|m4a|aac|ogg|wav|flac|opus)$/i.test(decodedPath) ||
    /(?:^|\/)private-narration(?:\/|$)/i.test(decodedPath);
}

const assetUrl = (file) => `/${path.relative(outputDirectory, file).split(path.sep).join("/")}`;

async function walk(directory) {
  const entries = await readdir(directory);
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry);
    const details = await stat(absolute);
    if (details.isDirectory()) files.push(...await walk(absolute));
    else files.push(absolute);
  }
  return files;
}

await assertNoHeldEkgAssets(outputDirectory, path.join(projectRoot, "assets/ekg"));

const files = (await walk(outputDirectory))
  .filter((file) => !file.endsWith("sw.js") && !file.endsWith(".map"))
  // Audio and protected narration never enter either offline list or its fingerprint.
  .filter((file) => !isUncacheableAudioPath(assetUrl(file)))
  .sort();
const urls = files.map(assetUrl);
const fingerprint = createHash("sha256");
for (const file of files) {
  fingerprint.update(path.relative(outputDirectory, file));
  fingerprint.update(await readFile(file));
}
const cacheName = `flashmedic-precache-${fingerprint.digest("hex").slice(0, 12)}`;
// Installing a new PWA should require only the application shell, not every ECG image.
// Remaining assets are cached after launch, without blocking worker activation.
const coreUrls = urls.filter((url) =>
  url === "/index.html" ||
  url === "/offline.html" ||
  url === "/manifest.webmanifest" ||
  url.startsWith("/_expo/static/") ||
  url.startsWith("/icons/") ||
  /\.(?:woff2?|ttf|otf)$/i.test(url)
);
const optionalUrls = urls.filter((url) => !coreUrls.includes(url));
const template = await readFile(templatePath, "utf8");
const worker = template
  .replace("__PRECACHE_NAME__", cacheName)
  .replace("__RUNTIME_NAME__", `${cacheName}-runtime`)
  .replace("__PRECACHE_URLS__", JSON.stringify(coreUrls, null, 2))
  .replace("__OPTIONAL_URLS__", JSON.stringify(optionalUrls, null, 2));
await writeFile(path.join(outputDirectory, "sw.js"), worker, "utf8");
console.log(`Generated ${cacheName} with ${coreUrls.length} startup files and ${optionalUrls.length} optional offline assets.`);
