import assert from "node:assert/strict";
import { canAccess } from "../src/access.mjs";

assert.equal(canAccess("admin"), true, "admin should have access");
assert.equal(canAccess("member"), true, "member should have access");

console.log("verification passed");
