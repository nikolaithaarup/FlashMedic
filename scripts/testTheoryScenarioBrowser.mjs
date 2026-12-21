import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { loadSubjects } from "./testTheoryLearningBrowser.mjs";
import { settledMetrics } from "./testTheoryCurriculumBrowser.mjs";

const sizes = [
  { width: 320, height: 568 }, { width: 375, height: 667 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1280, height: 800 },
  { width: 1440, height: 900 }, { width: 1280, height: 540 },
];

export async function assertTheoryScenarioBrowser(browser, origin, engine = "chromium") {
  const entries = (await loadSubjects()).flatMap(subject => subject.topics.flatMap(topic => topic.steps.flatMap(step => step.scenario ? [{ subject, topic, step }] : [])));
  // Keep the earlier cases and route counts under regression coverage. New cases
  // are discovered from the catalogue, independent of subject order or branch width.
  const expectedPaths = {
    "assessment-case-behaviour": 4, "assessment-case-perfusion": 4, "assessment-case-ventilation": 4,
    "communication-case-child-needs": 8, "pharm-case-illness-medicines": 8,
    "respiratory-case-monitor": 8, "respiratory-case-signal": 4,
    "triage-case-cyclists": 8, "infection-case-headache": 4, "blood-case-chemotherapy": 4,
    "pharm-case-head-injury": 8, "pharm-case-bradycardia": 8, "adrenal-vomiting": 4,
  };
  const ids = new Set(entries.map(entry => entry.step.scenario.id));
  assert.equal(ids.size, entries.length, "Each branching case needs its own ID");
  for (const id of Object.keys(expectedPaths)) assert.ok(ids.has(id), "Missing authored case " + id);
  let routes = 0;
  const measurements = [], errors = [];
  let context;
  try {
    await mkdir("artifacts", { recursive: true });
    for (const viewport of sizes) {
      context = await browser.newContext({ viewport, hasTouch: viewport.width < 980, serviceWorkers: "block", reducedMotion: "reduce" });
      await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(origin);
      await page.getByRole("button", { name: "Fortsæt som gæst", exact: true }).click({ timeout: 30000 });
      await page.getByTestId("flash-home-menu").waitFor({ state: "visible" });
      const measure = async (label, enlarged = false) => {
        const m = await settledMetrics(page);
        assert.ok(m.horizontal <= 1, label + ": horizontal overflow " + JSON.stringify(m));
        assert.ok(m.actionTop >= 0 && m.actionBottom <= viewport.height + 1, label + ": main action clipped " + JSON.stringify(m));
        if (!enlarged && ((viewport.width === 390 && viewport.height === 844) || (viewport.width === 1280 && viewport.height === 800))) {
          assert.ok(m.content <= m.client + 2, label + ": standard lesson should fit " + JSON.stringify(m));
        }
        const reachable = await page.getByTestId("learning-step").evaluate(root => {
          let scroll = root.parentElement;
          while (scroll && !["auto", "scroll"].includes(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
          if (!scroll) return false;
          scroll.scrollTop = scroll.scrollHeight;
          return root.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().bottom + 2;
        });
        assert.ok(reachable, label + ": the entire case must remain scrollable");
        measurements.push({ engine, viewport, label, enlarged, ...m });
      };
      const waitNext = async enabled => {
        await page.waitForFunction(expected => {
          const button = document.querySelector('[data-testid="learning-next"]');
          return !!button && (!button.disabled && button.getAttribute("aria-disabled") !== "true") === expected;
        }, enabled);
      };
      const activate = async locator => {
        // Verify actual touch, mouse and keyboard paths across the viewport matrix.
        if (viewport.width === 1280 || viewport.width === 375) { await locator.focus(); await locator.press("Enter"); }
        else if (viewport.width < 980) await locator.tap();
        else await locator.click();
      };
      for (const entry of entries) {
        const url = `${origin}/#/theory?subject=${entry.subject.id}&topic=${entry.topic.id}&step=${entry.step.id}`;
        await page.goto(url);
        const root = page.getByTestId("learning-scenario");
        await root.waitFor({ state: "visible" });
        const next = page.getByTestId("learning-next");
        assert.equal(await next.isEnabled(), false, "A new case must be explored before completing its step");
        const scenario = entry.step.scenario;
        const start = scenario.nodes.find(node => node.id === scenario.startNodeId);
        let completedPaths = 0;
        // Traverse the rendered decision graph, including cases with more than
        // two decisions. Undo restores the parent after every child path.
        const explore = async (node, trail = []) => {
          assert.equal(await root.getByTestId("scenario-observation").innerText(), node.observation);
          if (node.kind === "summary") {
            await root.getByTestId("scenario-summary").waitFor({ state: "visible" });
            await waitNext(true);
            assert.equal(trail.length, scenario.decisions);
            await measure(entry.step.id + ":summary-" + trail.join("-"));
            completedPaths++;
            return;
          }
          if (node.choices.some(choice => choice.trend)) {
            const monitor = root.getByTestId("scenario-monitor");
            assert.equal(await monitor.getByRole("button").count(), node.choices.length);
            for (const { id, label, trend } of node.choices) {
              const row = monitor.getByTestId("scenario-choice-" + id);
              assert.equal(await row.getAttribute("aria-label"), label + ", fra før til nu, " + trend.values.join(", ") + " " + trend.unit);
              const visible = (await row.innerText()).replace(/\s/g, "");
              assert.ok(visible.includes(trend.values.join("→")), label + " must display the ordered readings");
              assert.ok(visible.includes(trend.unit), label + " must display the unit");
              const box = await row.boundingBox();
              assert.ok(box && box.height >= 44 && box.x >= 0 && box.x + box.width <= viewport.width + 1);
            }
          }
          for (const choice of node.choices) {
            await measure(entry.step.id + ":branch-" + node.id);
            await activate(root.getByTestId("scenario-choice-" + choice.id));
            await root.getByTestId("scenario-feedback").waitFor({ state: "visible" });
            assert.ok((await root.getByTestId("scenario-feedback").innerText()).includes(choice.feedback));
            if (choice.trend) {
              assert.ok((await root.getByTestId("scenario-feedback").innerText()).includes(choice.trend.values.join(" → ")), "Keep the selected trend with its explanation");
            }
            assert.equal(await next.isEnabled(), false, "Feedback alone cannot finish a case");
            await measure(entry.step.id + ":feedback-" + choice.id);
            if (node.id === start.id) {
              // A correction must visibly change selection and govern the branch.
              const different = node.choices.find(item => item.id !== choice.id);
              await activate(root.getByRole("button", { name: "Ændr dit valg", exact: true }));
              await activate(root.getByTestId("scenario-choice-" + different.id));
              await activate(root.getByRole("button", { name: "Ændr dit valg", exact: true }));
              await activate(root.getByTestId("scenario-choice-" + choice.id));
            }
            await activate(root.getByTestId("scenario-continue"));
            const branch = scenario.nodes.find(item => item.id === choice.nextNodeId);
            await explore(branch, [...trail, choice.id]);
            await activate(root.getByRole("button", { name: "Fortryd seneste valg i casen", exact: true }));
            await waitNext(false);
            assert.equal(await root.getByTestId("scenario-observation").innerText(), node.observation);
          }
        };
        await explore(start);
        assert.ok(completedPaths >= 2, scenario.id + " must have distinct routes");
        if (expectedPaths[scenario.id]) assert.equal(completedPaths, expectedPaths[scenario.id], scenario.id + ": all authored routes reach their summaries");
        if (viewport === sizes[0]) routes += completedPaths;
        await activate(root.getByTestId("scenario-choice-" + start.choices[0].id));
        await activate(root.getByTestId("scenario-continue"));
        await activate(root.getByRole("button", { name: "Start casen forfra", exact: true }));
        assert.equal(await root.getByTestId("scenario-observation").innerText(), start.observation);
        if (viewport.width === 390 || viewport.width === 1280 && viewport.height === 800) {
          await page.screenshot({ path: `artifacts/theory-case-${scenario.id}-${engine}-${viewport.width}.png` });
        }
      }
      // Reload resets only the transient branch, not previously saved learning evidence.
      const firstEntry = entries.find(entry => entry.step.scenario.id === "assessment-case-ventilation");
      const url = `${origin}/#/theory?subject=${firstEntry.subject.id}&topic=${firstEntry.topic.id}&step=${firstEntry.step.id}`;
      await page.goto(url);
      const root = page.getByTestId("learning-scenario");
      await root.getByTestId("scenario-choice-breathing").click();
      await root.getByTestId("scenario-continue").click();
      await page.reload();
      await root.getByTestId("scenario-choice-breathing").waitFor({ state: "visible" });
      assert.equal(await page.getByTestId("learning-next").isEnabled(), false);
      await root.getByTestId("scenario-choice-breathing").click();
      await root.getByTestId("scenario-continue").click();
      await root.getByTestId("scenario-choice-support").click();
      await root.getByTestId("scenario-continue").click();
      await page.getByTestId("learning-next").click();
      await page.waitForURL(/step=assessment-reasoning-perfusion/);
      await page.goto(url);
      await root.waitFor({ state: "visible" });
      await waitNext(true);
      assert.equal(await page.getByTestId("learning-next").isEnabled(), true, "Historical step completion survives revisiting a case");

      if (viewport.width === 375) {
        const enlargeCaseText = async () => {
          await page.evaluate(() => {
            for (const element of document.querySelectorAll('[data-testid="learning-step"] div')) {
              if (!element.textContent?.trim() || element.children.length) continue;
              const style = getComputedStyle(element);
              // Keep each leaf's original values: React may reuse observations
              // and controls while inserting new feedback or summary text.
              element.dataset.scenarioOriginalFontSize ??= style.fontSize;
              element.dataset.scenarioOriginalLineHeight ??= style.lineHeight;
              element.style.fontSize = parseFloat(element.dataset.scenarioOriginalFontSize) * 2 + "px";
              if (element.dataset.scenarioOriginalLineHeight !== "normal") {
                element.style.lineHeight = parseFloat(element.dataset.scenarioOriginalLineHeight) * 2 + "px";
              }
            }
          });
        };
        for (const entry of entries) {
          const scenario = entry.step.scenario;
          await page.goto(`${origin}/#/theory?subject=${entry.subject.id}&topic=${entry.topic.id}&step=${entry.step.id}`);
          const enlargedRoot = page.getByTestId("learning-scenario");
          await enlargedRoot.waitFor({ state: "visible" });
          let node = scenario.nodes.find(item => item.id === scenario.startNodeId);
          let decisions = 0;
          while (node.kind === "decision") {
            assert.equal(await enlargedRoot.getByTestId("scenario-observation").innerText(), node.observation);
            await enlargeCaseText();
            await measure(`${entry.step.id}:200-percent-node-${node.id}`, true);
            const choice = node.choices[0];
            await activate(enlargedRoot.getByTestId("scenario-choice-" + choice.id));
            await enlargedRoot.getByTestId("scenario-feedback").waitFor({ state: "visible" });
            assert.ok((await enlargedRoot.getByTestId("scenario-feedback").innerText()).includes(choice.feedback));
            await enlargeCaseText();
            await measure(`${entry.step.id}:200-percent-feedback-${node.id}`, true);
            await activate(enlargedRoot.getByTestId("scenario-continue"));
            node = scenario.nodes.find(item => item.id === choice.nextNodeId);
            decisions++;
          }
          await enlargedRoot.getByTestId("scenario-summary").waitFor({ state: "visible" });
          assert.equal(await enlargedRoot.getByTestId("scenario-observation").innerText(), node.observation);
          assert.equal(decisions, scenario.decisions);
          await enlargeCaseText();
          await measure(`${entry.step.id}:200-percent-summary`, true);
          await waitNext(true);
          await page.screenshot({ path: `artifacts/theory-case-${scenario.id}-${engine}-text-200.png` });
        }
      }
      await context.close(); context = null;
    }
    assert.deepEqual(errors, [], "No runtime errors in branching cases");
    console.log(`Branching cases ${engine}: ${measurements.length} rendered states; all ${routes} authored paths across ${entries.length} cases, interactive monitor trends, selection correction, undo/reset, keyboard/touch, saved completion and 200% text passed.`);
  } finally {
    await writeFile(`artifacts/theory-scenarios-${engine}.json`, JSON.stringify(measurements, null, 2));
    await context?.close();
  }
}
