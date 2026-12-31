import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { bundledFlashcards } from "../../src/data/bundledFlashcards";
import { isExamCard } from "../../src/features/flashcards/examMode";
import { questions, type Question } from "../../src/features/questionBank/questions";
import { flashcardLesson, questionLesson } from "../../src/features/theory/learning/topicPractice";
import { analyzeContentQuality } from "./contentQuality";
import original from "./questionBankBaseline.json";

const absolute = /(?:^|[^\p{L}])(altid|aldrig|udelukkende|kun|ingen)(?=$|[^\p{L}])/iu;
const normalize = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function reviewSignals(q: Question): string[] {
  const answer = q.choices[q.correct];
  const others = q.choices.filter((_, i) => i !== q.correct);
  const flags: string[] = [];
  if (others.every(other => other.length < answer.length)) flags.push("L");
  if (others.some(other => absolute.test(other))) flags.push("A");
  if (answer.length >= 6 && q.prompt.toLowerCase().includes(answer.toLowerCase())) flags.push("O");
  if (q.explanation.length < 52 || normalize(q.explanation) === normalize(answer)) flags.push("F");
  const path = new URL(q.reference).pathname;
  if (["/", "/nir", "/nir/"].includes(path) || path.endsWith("/index")) flags.push("K");
  if (!questionLesson(q.id)) flags.push("M");
  return flags;
}

type Row = { id: string; family: string; flags: string[] };
function table(rows: Row[]) {
  const groups = new Map<string, string[]>();
  for (const { id, family, flags } of rows) {
    const key = family + " | " + (flags.join(" ") || "–");
    groups.set(key, [...(groups.get(key) ?? []), id]);
  }
  return ["| Fag | Signaler | Antal | Id'er |", "| --- | --- | ---: | --- |",
    ...[...groups.keys()].sort().map(key => {
      const ids = groups.get(key)!.sort();
      return "| " + key + " | " + ids.length + " | " + ids.map(id => "`" + id + "`").join(", ") + " |";
    }), ""];
}

export function checkEditorialCoverage(update: boolean) {
  const ids = new Set(original.ids);
  const bank = new Map(questions.map(q => [q.id, q]));
  const direct = (id: string) => ids.has(id) && !id.startsWith("th-");
  assert.equal(ids.size, 561);
  assert.equal([...ids].filter(direct).length, 452);
  assert.equal(original.longest.length, 201);
  assert.equal(original.absolute.length, 85);
  for (const id of ids) {
    const item = bank.get(id);
    assert.ok(item, "Original question missing: " + id);
    assert.equal(item.correct, 0, "Review old sessions, scoring and the historical weekly edition before changing " + id);
  }
  const bankRows = questions.map(q => {
    assert.equal(new Set(q.choices.map(item => item.normalize("NFC").trim().replace(/\s+/g, " "))).size, q.choices.length, q.id);
    assert.ok(!q.choices.some(item => item.trim().length === 0), q.id);
    return { id: q.id, family: q.category, flags: reviewSignals(q) };
  });
  const count = (rows: Row[], flag: string) => rows.filter(row => row.flags.includes(flag)).length;
  const directRows = bankRows.filter(row => direct(row.id));
  const warnings = analyzeContentQuality(bundledFlashcards).filter(issue => issue.severity === "warning");
  const tags = new Map<string, Set<string>>();
  for (const warning of warnings) {
    for (const id of warning.cardIds) {
      const codes = tags.get(id) ?? new Set<string>();
      codes.add(warning.code.replace(/^clinical\./, ""));
      tags.set(id, codes);
    }
  }
  const rationaleCount = new Map<string, number>();
  for (const item of bundledFlashcards) {
    const text = normalize(item.rationale ?? "");
    if (text) rationaleCount.set(text, (rationaleCount.get(text) ?? 0) + 1);
  }
  const drafts = bundledFlashcards.filter(item => item.reviewStatus === "draft");
  const draftRows = drafts.map(item => {
    assert.equal(isExamCard(item), false, item.id);
    const flags: string[] = [];
    if (!item.references?.some(ref => ref.title.trim())) flags.push("U");
    if (!item.references?.some(ref => ref.url?.startsWith("https://"))) flags.push("K");
    if ((rationaleCount.get(normalize(item.rationale ?? "")) ?? 0) > 1) flags.push("G");
    if (!flashcardLesson(item)) flags.push("M");
    return { id: item.id, family: item.subject, flags: [...flags, ...[...(tags.get(item.id) ?? [])].sort()] };
  });
  const oldFlags = new Set([...original.longest, ...original.absolute]);
  const remaining = directRows.filter(row => oldFlags.has(row.id) && row.flags.some(f => f === "A" || f === "L"));
  const text = [
    "# Spørgsmålsbank og flashcards · redaktionel kontrol", "",
    "Kør `node --import tsx scripts/validateQuestionBank.ts --update-review` for at opdatere rapporten. Den almindelige validering kontrollerer, at den er ajour. [Udgangspunktet](../scripts/lib/questionBankBaseline.json) indeholder id’er og de to søgekriterier fra 0cea6746. Alle oprindelige spørgsmål har bevaret id og korrekt svarposition i kildedata. Appen blander valgmulighederne ved visning.", "",
    "## Fortolkning", "",
    "L angiver et entydigt længste korrekt svar. A angiver en distraktor med ordet altid, aldrig, udelukkende, kun eller ingen. O markerer et korrekt svar på mindst seks tegn, der genfindes i spørgsmålet. F angiver en forklaring på under 52 tegn eller en gentagelse af svaret. K markerer et opslag på en generel indgangsside i banken eller mangel på en direkte HTTPS-adresse på et kort. M angiver manglende direkte henvisning til guidet teori. G markerer en begrundelse, der genbruges på flere kort, og U angiver manglende kildeangivelse.", "",
    "Ordene absolute, dose-threshold og protocol følger [den eksisterende indholdskontrol](../scripts/lib/contentQuality.ts). Læs det enkelte spørgsmål og alle svar i sammenhæng. Tal, fagtermer og korte beregninger kan få et signal uden at være fejl. En tankestreg betyder ingen af disse signaler. Den siger intet om klinisk godkendelse, kildens aktualitet, regionale beføjelser eller praktisk kunnen.", "",
    "## Spørgsmålsbank", "",
    "Alle " + bankRows.length + " spørgsmål er med, herunder de 561 oprindelige. I den oprindelige gruppe på 452 direkte spørgsmål er L ændret fra 201 til " + count(directRows, "L") + " og A fra 85 til " + count(directRows, "A") + ". Af " + oldFlags.size + " oprindelige id’er med mindst ét af de to signaler har " + remaining.length + " fortsat L eller A. Alle supplerende spørgsmål er kontrolleret med samme kriterier og vises i tabellen. Selvstændig klinisk og instruktørfaglig godkendelse udestår.", "",
    ...table(bankRows),
    "## Kladder i det medfølgende kortsæt", "",
    "Samtlige " + draftRows.length + " kladder blandt " + bundledFlashcards.length + " kort er udelukket fra den mundtlige prøve. " + count(draftRows, "U") + " mangler en kildeangivelse, " + count(draftRows, "K") + " mangler et direkte HTTPS-link, og " + count(draftRows, "G") + " har en gentaget begrundelse. Et dokumentnavn kan være en kildeangivelse uden at være en offentlig webadresse. Se også [farmakologi](FLASHCARD_MANUAL_REVIEW_FARMAKOLOGI.md), [hjertestop og andre akutte tilstande](FLASHCARD_MANUAL_REVIEW_AKUTTE_TILSTANDE.md) og [fordelingen ved prøve](EXAM_BLUEPRINT.md).", "",
    ...table(draftRows),
  ].join("\n");
  const path = "docs/LEARNING_EDITORIAL_REVIEW.md";
  if (update) writeFileSync(path, text);
  else if (readFileSync(path, "utf8") !== text) throw Error("Run scripts/validateQuestionBank.ts --update-review to refresh the editorial report.");
}
