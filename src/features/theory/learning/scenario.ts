import type { LearningScenario, ScenarioNode } from "./types";

export type ScenarioState = { trail: readonly { nodeId: string; choiceId: string }[]; selectedId?: string };
export type ScenarioAction = { kind: "select"; choiceId: string } | { kind: "continue" | "undo" | "reset" };
export const initialScenarioState = (): ScenarioState => ({ trail: [] });

export function scenarioNode(scenario: LearningScenario, state: ScenarioState): ScenarioNode {
  let node = scenario.nodes.find(item => item.id === scenario.startNodeId)!;
  for (const decision of state.trail) {
    if (node.kind !== "decision" || decision.nodeId !== node.id) throw new Error("Invalid scenario history");
    const choice = node.choices.find(item => item.id === decision.choiceId);
    if (!choice) throw new Error("Unknown scenario choice");
    node = scenario.nodes.find(item => item.id === choice.nextNodeId)!;
    if (!node) throw new Error("Unknown scenario destination");
  }
  return node;
}

/** Pure, transient UI state. No scores, clinical prediction or progress-store schema changes. */
export function reduceScenario(scenario: LearningScenario, state: ScenarioState, action: ScenarioAction): ScenarioState {
  if (action.kind === "reset") return initialScenarioState();
  if (action.kind === "undo") return state.trail.length ? { trail: state.trail.slice(0, -1) } : state;
  const node = scenarioNode(scenario, state);
  if (node.kind !== "decision") return state;
  if (action.kind === "select") return node.choices.some(item => item.id === action.choiceId) ? { ...state, selectedId: action.choiceId } : state;
  const choice = node.choices.find(item => item.id === state.selectedId);
  return choice ? { trail: [...state.trail, { nodeId: node.id, choiceId: choice.id }] } : state;
}

export function scenarioProblems(scenario: LearningScenario): string[] {
  const errors: string[] = [];
  const require = (condition: unknown, detail: string) => { if (!condition) errors.push(scenario.id + ": " + detail); };
  require(scenario.id.trim() && scenario.title.trim(), "Missing identity/title");
  require(Number.isInteger(scenario.decisions) && scenario.decisions >= 1 && scenario.decisions <= 4, "Use one to four decisions");
  const ids = scenario.nodes.map(node => node.id);
  require(new Set(ids).size === ids.length, "Duplicate node IDs");
  const start = scenario.nodes.find(node => node.id === scenario.startNodeId);
  require(start?.kind === "decision" && start.stage === 1, "Start at the first decision");
  for (const node of scenario.nodes) {
    require(node.id.trim() && node.observation.trim(), "Every node needs an observation");
    if (node.readings) {
      require(node.readings.length >= 1 && node.readings.length <= 3, node.id + " needs one to three relevant readings");
      require(new Set(node.readings.map(reading => reading.label)).size === node.readings.length, node.id + " repeats a reading label");
      for (const reading of node.readings) require(reading.label.trim() && reading.value.trim() && (reading.unit === undefined || reading.unit.trim()), node.id + " has an empty reading");
    }
    if (node.kind === "summary") {
      require(node.points.length >= 1 && node.points.length <= 3 && node.points.every(point => point.trim()), node.id + " needs concise learning points");
      continue;
    }
    require(Number.isInteger(node.stage) && node.stage >= 1 && node.stage <= scenario.decisions, node.id + " has an invalid stage");
    require(node.prompt.trim() && node.choices.length >= 2 && node.choices.length <= 3, node.id + " needs a prompt and two or three choices");
    require(new Set(node.choices.map(choice => choice.id)).size === node.choices.length, node.id + " repeats a choice ID");
    if (node.choices.some(choice => choice.trend)) {
      require(!node.readings, node.id + " cannot mix static and interactive monitor readings");
      require(new Set(node.choices.map(choice => choice.label)).size === node.choices.length, node.id + " repeats a monitor channel");
      require(new Set(node.choices.map(choice => choice.trend?.field)).size === node.choices.length, node.id + " repeats a monitor field");
      for (const { trend } of node.choices) {
        require(trend && trend.unit.trim() && trend.values.length === 3 && trend.values.every(value => Number.isFinite(value) && value >= 0 && (trend.field !== "saturation" || value <= 100)),
          node.id + " needs three valid observations and a unit for each monitor channel");
      }
    }
    for (const choice of node.choices) {
      require(choice.id.trim() && choice.label.trim() && choice.feedback.trim(), node.id + " has an unexplained choice");
      const next = scenario.nodes.find(item => item.id === choice.nextNodeId);
      require(next, node.id + " links to a missing node");
      if (next) require(node.stage === scenario.decisions ? next.kind === "summary" : next.kind === "decision" && next.stage === node.stage + 1, node.id + " must advance one stage toward a summary");
    }
  }
  const reached = new Set<string>();
  const visit = (node: ScenarioNode | undefined) => {
    if (!node || reached.has(node.id)) return;
    reached.add(node.id);
    if (node.kind === "decision") for (const choice of node.choices) visit(scenario.nodes.find(item => item.id === choice.nextNodeId));
  };
  visit(start);
  require(reached.size === scenario.nodes.length, "Unreachable nodes");
  require(scenario.nodes.some(node => node.kind === "summary"), "No learning summary");
  return errors;
}
