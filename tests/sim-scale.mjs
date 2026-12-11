import assert from "node:assert/strict";
import { parseTimeScale, timeScaleLabel, wallToSimDt } from "../dist/app-mode.js";

assert.equal(parseTimeScale(null), 1);
assert.equal(parseTimeScale("0.5"), 0.5);
assert.equal(parseTimeScale("0.25"), 0.25);
assert.equal(parseTimeScale("2"), 2);
assert.equal(parseTimeScale("3"), 1);

assert.equal(timeScaleLabel(2), "2×");
assert.equal(timeScaleLabel(1), "1×");

assert.equal(wallToSimDt(0.03, 1), 0.03);
assert.equal(wallToSimDt(0.03, 0.5), 0.015);
assert.equal(wallToSimDt(0.04, 0.25), 0.01);
assert.equal(wallToSimDt(0.03, 2), 0.06);

console.log("sim-scale tests ok");
