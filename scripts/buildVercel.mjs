import { execFileSync } from "node:child_process";
import review from "./skillsReview.cjs";

// Preview projects may inherit the unrelated narration flag. Scope the override
// to this child build only. The normal web build also independently rejects it.
execFileSync("npm", ["run", "build:web"], { stdio: "inherit", env: review.webEnvironment(process.env) });
