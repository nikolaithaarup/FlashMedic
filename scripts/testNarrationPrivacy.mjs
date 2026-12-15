import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, Script } from "node:vm";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://flashmedic.test";

// Eight silent PCM samples exist only in the temporary build fixture, never in the app.
function syntheticWav() {
  const dataLength = 16;
  const wav = Buffer.alloc(44 + dataLength);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataLength, 40);
  return wav;
}

function workerHarness(workerSource, { cachedResponse } = {}) {
  const handlers = new Map();
  const calls = {
    opens: [], matches: [], adds: [], puts: [], fetches: [], cacheKeys: 0,
  };
  const response = { ok: true, type: "basic", clone: () => ({ body: "fixture response" }) };
  const requestUrl = (request) => typeof request === "string" ? request : request.url;
  const cache = {
    addAll: async (urls) => { calls.adds.push(...urls); },
    add: async (url) => { calls.adds.push(url); },
    match: async (request) => {
      calls.matches.push(requestUrl(request));
      return cachedResponse;
    },
    put: async (request) => { calls.puts.push(requestUrl(request)); },
    keys: async () => { calls.cacheKeys += 1; return []; },
    delete: async () => true,
  };
  const context = createContext({
    URL, AbortController, Response, setTimeout, clearTimeout,
    self: {
      location: { origin },
      addEventListener: (type, handler) => { handlers.set(type, handler); },
      clients: { claim: async () => undefined },
      skipWaiting: () => undefined,
    },
    caches: {
      open: async (name) => { calls.opens.push(name); return cache; },
      match: cache.match,
      keys: async () => [],
      delete: async () => true,
    },
    fetch: async (request) => {
      calls.fetches.push(requestUrl(request));
      return response;
    },
  });
  new Script(workerSource, { filename: "generated-sw.js" }).runInContext(context);

  async function dispatch(type, properties = {}) {
    const responses = [];
    const pending = [];
    const event = {
      ...properties,
      respondWith: (promise) => { responses.push(Promise.resolve(promise)); },
      waitUntil: (promise) => { pending.push(Promise.resolve(promise)); },
    };
    assert.ok(handlers.has(type), `The worker registers ${type}`);
    handlers.get(type)(event);
    const resolvedResponses = await Promise.all(responses);
    while (pending.length) await Promise.all(pending.splice(0));
    return { responses: resolvedResponses };
  }

  return { calls, dispatch, response };
}

function request(pathname, overrides = {}) {
  return {
    method: "GET", mode: "cors", destination: "",
    url: new URL(pathname, origin).href,
    ...overrides,
  };
}

const temporaryDist = await mkdtemp(path.join(tmpdir(), "flashmedic-narration-privacy-"));
try {
  const ordinaryFiles = [
    "index.html", "offline.html", "manifest.webmanifest", "_expo/static/js/app.js",
    "icons/icon.png", "assets/heart.svg", "assets/teaching.woff2", "private-narration-guide.json",
  ];
  const excludedFiles = [
    "assets/narration.mp3", "assets/narration.M4A", "assets/narration.aac",
    "assets/narration.ogg", "assets/narration.flac", "assets/narration.opus",
    "_expo/static/media/narration.WAV", "icons/recording.mp3",
    "assets/encoded%2Emp3", "private-narration/approved-recording",
    "private-narration/index.html", "_expo/static/private-narration/manifest.json",
  ];
  for (const relativePath of [...ordinaryFiles, ...excludedFiles, "sw.js", "assets/app.js.map"]) {
    const file = path.join(temporaryDist, relativePath);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, relativePath.endsWith(".WAV") ? syntheticWav() : `fixture: ${relativePath}`);
  }

  execFileSync(process.execPath, [path.join(projectRoot, "scripts/generateServiceWorker.mjs"), temporaryDist], {
    cwd: projectRoot,
    encoding: "utf8",
  });
  const workerSource = await readFile(path.join(temporaryDist, "sw.js"), "utf8");
  const install = workerHarness(workerSource);
  await install.dispatch("install");
  const startupUrls = [...install.calls.adds];
  assert.ok(startupUrls.includes("/index.html"), "The application shell remains a startup asset");
  assert.ok(startupUrls.includes("/_expo/static/js/app.js"), "Expo code remains a startup asset");
  assert.ok(startupUrls.includes("/icons/icon.png"), "Icons remain startup assets");
  assert.ok(!startupUrls.includes("/assets/heart.svg"), "Teaching images remain optional");
  await install.dispatch("message", { data: { type: "WARM_OFFLINE" } });
  assert.deepEqual(
    [...install.calls.adds].sort(),
    ordinaryFiles.map((file) => `/${file}`).sort(),
    "Startup installation and optional warmup cache ordinary assets only",
  );

  const bypassRequests = [
    ...["mp3", "m4a", "aac", "ogg", "wav", "flac", "opus"].map((extension) => request(`/assets/voice.${extension}`)),
    request("/assets/voice.MP3?signature=temporary#position"),
    request("/assets/voice%2Emp3"),
    request("/stream/opaque-token", { destination: "audio" }),
    request("/private-narration/opaque-token"),
    request("/private-narration"),
    request("/api/private-narration/metadata.json"),
    request("/private%2Dnarration/opaque-token"),
    request("/private-narration/player", { mode: "navigate" }),
    request("/assets/voice.wav", { mode: "navigate" }),
    request("https://media.example.test/voice.mp3?signature=temporary"),
    request("https://media.example.test/stream", { destination: "audio" }),
    request("https://media.example.test/private-narration/opaque-token"),
  ];
  for (const candidate of bypassRequests) {
    const worker = workerHarness(workerSource);
    const { responses } = await worker.dispatch("fetch", { request: candidate });
    assert.equal(responses.length, 0, `No respondWith for ${candidate.url}`);
    assert.deepEqual(worker.calls, {
      opens: [], matches: [], adds: [], puts: [], fetches: [], cacheKeys: 0,
    }, `No worker fetch or cache access for ${candidate.url}`);
  }

  const normalAsset = request("/assets/heart.svg", { destination: "image" });
  const miss = workerHarness(workerSource);
  const missResult = await miss.dispatch("fetch", { request: normalAsset });
  assert.equal(missResult.responses.length, 1, "Ordinary same-origin assets still use respondWith");
  assert.equal(missResult.responses[0], miss.response);
  assert.deepEqual(miss.calls.matches, [normalAsset.url]);
  assert.deepEqual(miss.calls.fetches, [normalAsset.url]);
  assert.deepEqual(miss.calls.puts, [normalAsset.url], "Ordinary fetched assets remain runtime-cached");

  const cachedResponse = { body: "existing ordinary cached asset" };
  const hit = workerHarness(workerSource, { cachedResponse });
  const hitResult = await hit.dispatch("fetch", { request: normalAsset });
  assert.equal(hitResult.responses[0], cachedResponse);
  assert.deepEqual(hit.calls.fetches, [], "An ordinary cache hit still avoids a network request");

  const navigation = workerHarness(workerSource);
  const navigationRequest = request("/lesson", { mode: "navigate" });
  const navigationResult = await navigation.dispatch("fetch", { request: navigationRequest });
  assert.equal(navigationResult.responses.length, 1);
  assert.deepEqual(navigation.calls.fetches, [navigationRequest.url], "Normal navigation remains network-first");
  assert.deepEqual(navigation.calls.puts, [navigationRequest.url]);

  const adjacentPath = workerHarness(workerSource);
  const adjacentResult = await adjacentPath.dispatch("fetch", { request: request("/private-narration-guide.json") });
  assert.equal(adjacentResult.responses.length, 1, "The protected path requires a whole directory segment");

  console.log(`Narration privacy passed: temporary precache fixtures, ${bypassRequests.length} audio/private fetch bypasses, and ordinary asset/navigation caching.`);
} finally {
  await rm(temporaryDist, { recursive: true, force: true });
}
