import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { createAnswerOptions } from "../src/features/ekgTraining/game/ekgRhythmGameLogic";
import { RHYTHMS } from "../src/features/ekgTraining/game/rhythmModel";

const ids = RHYTHMS.map((rhythm) => rhythm.id);
assert.equal(ids.length, 23, "Paramediciner skal fortsat vise alle 23 rytmer");

for (const id of ids) {
  const beginnerOptions = createAnswerOptions(id, "behandler", ids, () => 0.42);
  assert.equal(beginnerOptions.length, 4, `Behandler skal have fire svar ved ${id}`);
  assert.equal(new Set(beginnerOptions).size, 4, `Svar skal være unikke ved ${id}`);
  assert.ok(beginnerOptions.includes(id), `Det korrekte svar mangler ved ${id}`);

  const advancedOptions = createAnswerOptions(id, "paramediciner", ids);
  assert.deepEqual(advancedOptions, ids, "Paramediciner skal bevare hele rytmepuljen");
}

const screen = readFileSync(
  resolve(process.cwd(), "src/features/ekgTraining/game/EkgRhythmGameScreen.tsx"),
  "utf8",
);

for (const required of [
  "rhythm-mode-rounds",
  "rhythm-mode-timed",
  "difficulty-modal",
  "testID={`difficulty-${value}`}",
  "disabled={difficulty === null}",
  "start(setupMode, difficulty)",
  "start(mode, difficulty ?? \"behandler\")",
  "rhythm-answer-scroll",
  "gameMode === \"timed\" ? Date.now() + DURATION * 1000 : null",
  "const narrow = width < 350",
  "const compactSetup = width < 350",
  "<SetupDialog",
  'backdropTestID="difficulty-modal-backdrop"',
  "onClose={closeSetup}",
]) {
  assert.ok(screen.includes(required), `Manglende rytmespil-regression: ${required}`);
}

const dialog=readFileSync(resolve(process.cwd(),"src/ui/primitives/SetupDialog.tsx"),"utf8");
assert.match(dialog,/backdropFilter:\s*["']blur\(\d+px\)["']/,"Setupdialog skal have sløret baggrund på web");
for(const required of ["onRequestClose={onClose}",'accessibilityLabel="Luk"',"onPress={onClose}",'e.key==="Escape"',"backdropTestID??testID"])assert.ok(dialog.includes(required),"Manglende setupdialog-regression: "+required);
console.log("EKG-rytmespil og fælles setupdialog: fokuserede regressioner bestået.");
