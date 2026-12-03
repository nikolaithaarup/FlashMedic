import assert from "node:assert/strict";
import { createKeyedSerialExecutor } from "../src/sync/serialExecutor";

async function main() {
  const execute = createKeyedSerialExecutor();
  let queue = ["old"];
  let release!: () => void;
  let entered!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  const began = new Promise<void>((resolve) => { entered = resolve; });
  const ack = execute("account-a", async () => {
    const snapshot = queue.slice();
    entered();
    await gate;
    queue = snapshot.filter((id) => id !== "old");
  });
  await began;
  const append = execute("account-a", async () => { queue = [...queue, "new"]; });
  let otherAccount = false;
  await execute("account-b", async () => { otherAccount = true; });
  assert.equal(otherAccount, true);
  release();
  await Promise.all([ack, append]);
  assert.deepEqual(queue, ["new"]);
  await assert.rejects(execute("account-a", async () => { throw new Error("storage"); }));
  await execute("account-a", async () => { queue.push("after-error"); });
  assert.deepEqual(queue, ["new", "after-error"]);
  console.log("Progress queue serialization tests passed.");
}
void main().catch((error) => { console.error(error); process.exitCode = 1; });
