// Local review only. Never copy the recording into the export or the project.
import { Buffer } from "node:buffer";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = await realpath("dist");
const file = await realpath(process.argv[2]);
if (file.startsWith(await realpath(".") + sep) || file.startsWith(root + sep)) throw Error("Keep the MP3 outside the project.");
const voice = await readFile(file);
if (createHash("sha256").update(voice).digest("hex") !== "f535600a4e8de68ba192c8f9e193723bbbf6b955171f90a3fa07869e4962496e") throw Error("Unexpected recording.");
const password = randomBytes(24).toString("hex");
const expected = Buffer.from("Basic " + Buffer.from("review:" + password).toString("base64"));
const mime = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".svg":"image/svg+xml", ".ttf":"font/ttf", ".json":"application/json", ".woff2":"font/woff2", ".webmanifest":"application/manifest+json" };
const server = createServer(async (req, res) => {
  const stop = status => { res.writeHead(status); res.end(); };
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.headers.host !== "127.0.0.1:" + server.address().port || req.headers["sec-fetch-site"] === "cross-site") return stop(403);
  const auth = Buffer.from(req.headers.authorization ?? "");
  if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    res.setHeader("WWW-Authenticate", 'Basic realm="FlashMedic review"');
    return stop(401);
  }
  if (!["GET", "HEAD"].includes(req.method)) return stop(405);
  try {
    const path = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
    if (path === "/private-narration/heart.mp3") {
      const range = req.headers.range;
      const m = range?.match(/^bytes=(\d+)-(\d*)$/);
      const start = m ? Number(m[1]) : 0;
      const end = m?.[2] ? Math.min(Number(m[2]), voice.length - 1) : voice.length - 1;
      if ((range && !m) || start > end) {
        res.setHeader("Content-Range", "bytes */" + voice.length);
        return stop(416);
      }
      if (range) res.setHeader("Content-Range", `bytes ${start}-${end}/${voice.length}`);
      res.writeHead(range ? 206 : 200, { "Content-Type":"audio/mpeg", "Accept-Ranges":"bytes", "Content-Length":end-start+1 });
      return res.end(req.method === "HEAD" ? undefined : voice.subarray(start, end+1));
    }
    const asset = await realpath(resolve(root, path === "/" ? "index.html" : "." + path));
    const type = mime[extname(asset)];
    if (!asset.startsWith(root + sep) || !type) return stop(404);
    const bytes = await readFile(asset);
    res.writeHead(200, { "Content-Type":type });
    res.end(req.method === "HEAD" ? undefined : bytes);
  } catch { stop(404); }
});
server.listen(0, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${server.address().port}/#/theory?pilot=heart-impulse`);
  console.log("review", password);
});
