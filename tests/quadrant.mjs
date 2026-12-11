import assert from "node:assert/strict";
import { quadrantIndex } from "../dist/audio/physics-events.js";

assert.equal(quadrantIndex(Math.PI), 0); // oben
assert.equal(quadrantIndex(0), 2); // unten
assert.equal(quadrantIndex(Math.PI / 2), 3); // rechts
assert.equal(quadrantIndex(-Math.PI / 2), 1); // links
assert.equal(quadrantIndex(-10), quadrantIndex(-10 + Math.PI * 2 * 3));
assert.ok(quadrantIndex(-6.383) >= 0 && quadrantIndex(-6.383) <= 3);
assert.ok(quadrantIndex(100) >= 0 && quadrantIndex(100) <= 3);

// Keine negativen Indizes mehr (früherer Bug)
for (let t = -40; t < 40; t += 0.37) {
  const q = quadrantIndex(t);
  assert.ok(q >= 0 && q <= 3, `theta=${t} → ${q}`);
}

console.log("quadrant tests ok");
