import { readFileSync } from "node:fs";
import path from "node:path";

import { BUNDLED_FLASHCARD_COUNT } from "../src/data/bundledFlashcards";
import {
  parseProgressBackup,
  rebindProgressBackupUser,
} from "../src/storage/progressTransfer";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function pngDimensions(filePath: string) {
  const bytes = readFileSync(filePath);
  assert(bytes.toString("ascii", 1, 4) === "PNG", `${filePath} is not a PNG file.`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const projectRoot = path.resolve(__dirname, "..");
const manifestPath = path.join(projectRoot, "public", "manifest.webmanifest");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
  name?: string;
  short_name?: string;
  display?: string;
  start_url?: string;
  scope?: string;
  icons?: { src?: string; sizes?: string; purpose?: string }[];
};

assert(BUNDLED_FLASHCARD_COUNT === 1994, `Expected 1,994 bundled cards; found ${BUNDLED_FLASHCARD_COUNT}.`);
assert(manifest.name === "FlashMedic", "PWA manifest name is missing or incorrect.");
assert(manifest.short_name === "FlashMedic", "PWA short name is missing or incorrect.");
assert(manifest.display === "standalone", "PWA display mode must be standalone.");
assert(manifest.start_url === "/" && manifest.scope === "/", "PWA start URL and scope must be root-relative.");

const rootLayout = readFileSync(path.join(projectRoot, "app", "_layout.tsx"), "utf8");
assert(rootLayout.includes("<title>FlashMedic</title>"), "The browser tab must use the FlashMedic title.");
for (const size of [16, 32]) {
  const name = `favicon-${size}.png`;
  const dimensions = pngDimensions(path.join(projectRoot, "public", "icons", name));
  assert(dimensions.width === size && dimensions.height === size, `Invalid favicon size: ${name}.`);
  assert(rootLayout.includes(`href="/icons/${name}"`), `Missing browser favicon link: ${name}.`);
}


for (const icon of manifest.icons ?? []) {
  const source = icon.src;
  if (!source || !source.startsWith("/icons/")) {
    throw new Error("Every PWA icon must use the /icons/ path.");
  }
  const expectedSize = Number(icon.sizes?.split("x")[0]);
  assert(Number.isFinite(expectedSize), `Invalid icon size for ${source}.`);
  const dimensions = pngDimensions(path.join(projectRoot, "public", source.slice(1)));
  assert(
    dimensions.width === expectedSize && dimensions.height === expectedSize,
    `${source} is ${dimensions.width}x${dimensions.height}; expected ${icon.sizes}.`,
  );
}

assert(
  (manifest.icons ?? []).some((icon) => icon.purpose === "maskable"),
  "The manifest must include a maskable icon.",
);

const workerTemplate = readFileSync(path.join(projectRoot, "scripts", "pwa-sw.template.js"), "utf8");
assert(workerTemplate.includes("SKIP_WAITING"), "Service worker update handling is missing.");
assert(workerTemplate.includes("/offline.html"), "Service worker offline navigation fallback is missing.");
assert(
  workerTemplate.includes("const RUNTIME_NAME = \"__RUNTIME_NAME__\""),
  "The runtime cache must be versioned with each content build.",
);

const validBackup = JSON.stringify({
  app: "FlashMedic",
  schemaVersion: 1,
  exportedAt: "2026-11-05T12:00:00.000Z",
  values: {
    flashmedic_card_stats: JSON.stringify({
      "card-1": { seen: 2, correct: 1, incorrect: 1, lastSeen: null },
    }),
    "weekly_lock_mcq_2026-W45": "1",
  },
});
assert(
  parseProgressBackup(validBackup).schemaVersion === 1,
  "A valid progress backup must remain importable.",
);

const pendingBackup = parseProgressBackup(JSON.stringify({
  app: "FlashMedic",
  schemaVersion: 1,
  exportedAt: "2026-11-05T12:00:00.000Z",
  values: {
    flashmedic_weekly_pending_results_v1: JSON.stringify([{
      id: "2026-W45:native-user:mcq",
      attemptId: "2026-W45:native-user:mcq",
      uid: "native-user",
      nickname: "Test",
      canonicalWeekKey: "2026-W45",
      resultKey: "2026-W45",
      game: "mcq",
      score: 1000,
      completedAt: "2026-11-05T12:00:00.000Z",
      status: "pending",
    }]),
  },
}));
const reboundPending = JSON.parse(
  rebindProgressBackupUser(pendingBackup, "web-user")
    .values.flashmedic_weekly_pending_results_v1,
) as { uid: string; id: string }[];
assert(
  reboundPending.length === 0,
  "Pending results from another account must never be reassigned.",
);
assert(
  JSON.parse(rebindProgressBackupUser(pendingBackup, "native-user")
    .values.flashmedic_weekly_pending_results_v1)[0]?.attemptId === "2026-W45:native-user:mcq",
  "Same-owner backup import must preserve the original attempt ID.",
);

let rejectedCorruptBackup = false;
try {
  parseProgressBackup(JSON.stringify({
    app: "FlashMedic",
    schemaVersion: 1,
    exportedAt: "2026-11-05T12:00:00.000Z",
    values: { flashmedic_card_stats: JSON.stringify(["not", "stats"]) },
  }));
} catch {
  rejectedCorruptBackup = true;
}
assert(rejectedCorruptBackup, "A structurally corrupt progress backup must be rejected.");

console.log(`Validated PWA metadata, cache versioning, backup safety, icons, and ${BUNDLED_FLASHCARD_COUNT} bundled cards.`);

const source = (file: string) => readFileSync(path.join(projectRoot, file), "utf8");
const nav = source("src/ui/HomeNavigation.tsx");
const settings = source("src/features/profile/ProfileScreen.tsx");
const stats = source("src/features/stats/StatsScreen.tsx");
const screen = source("src/ui/primitives/Screen.tsx");
assert(nav.includes("borderRadius:24") && nav.includes("maxWidth:560") && nav.includes("onLayout"), "Navigation must adapt to measured safe-area width and remain rounded.");
assert(nav.includes('key:"stats"') && !nav.includes('key:"favourites"'), "Statistics must replace favourites.");
assert(settings.includes('title="Indstillinger"') && !settings.includes("deriveTopicStats") && settings.includes("Bekræft nulstilling"), "Settings must contain account controls, not learning metrics, and confirm resets.");
assert(stats.includes("topics.length") && stats.includes("SENEST ØVET") && stats.includes("accessibilityState={{expanded:open}}"), "Statistics must retain topic totals, recent practice, and expandable topics.");
assert(screen.includes("minHeight: 0") && screen.includes("{navigationFooter ? <View style={[styles.footer, desktopNav && { width: DESKTOP_NAV_WIDTH }]}>{navigationFooter}</View>") && screen.includes('flexDirection: "row-reverse"') && nav.includes("desktop?DESKTOP_NAV_WIDTH"), "Tab navigation must sit inside the bounded screen safe area.");
assert(screen.includes('footerPlacement === "navigation"') && screen.includes('footerPlacement === "bottom"') && screen.includes('{bottomAction ? <View style={styles.footer}>') && screen.indexOf('{bottomAction ? <View') < screen.indexOf("</ContentSafeArea>") && screen.includes('flexShrink: 0'), "Training action must remain inside the safe area without activating desktop navigation.");
console.log("Validated tab destinations, rounded measured-width navigation, bounded training footer, consolidated statistics, and confirmed reset.");
