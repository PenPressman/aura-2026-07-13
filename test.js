/*
 * Smoke + behavior tests for the Aura Meter scoring engine.
 * Run with: node test.js
 * Exits non-zero if any assertion fails.
 */

var fs = require("fs");
var path = require("path");
var assert = require("assert");

var aura = require("./aura.js");
var scoreAura = aura.scoreAura;

var passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("  ok - " + name);
}

console.log("Aura Meter tests");

test("returns a well-formed result object", function () {
  var r = scoreAura("I did a thing.");
  assert.ok(typeof r.score === "number", "score is a number");
  assert.ok(typeof r.tier === "string" && r.tier.length > 0, "tier present");
  assert.ok(typeof r.verdict === "string" && r.verdict.length > 0, "verdict present");
  assert.ok(Array.isArray(r.signals), "signals is an array");
});

test("score is always clamped to [-1000, 1000]", function () {
  var inputs = [
    "",
    "effortless without trying nailed it saved the day one-shot cooked",
    "tripped fell panicked cried awkward stumbled dropped forgot",
    "they weren't waving at me and I sent it to the wrong group chat awkwardly"
  ];
  inputs.forEach(function (t) {
    var s = scoreAura(t).score;
    assert.ok(s >= -1000 && s <= 1000, "in range for: " + JSON.stringify(t));
  });
});

test("is deterministic for identical input", function () {
  var a = scoreAura("Stayed calm and fixed the printer.");
  var b = scoreAura("Stayed calm and fixed the printer.");
  assert.deepStrictEqual(a, b);
});

test("cool actions score higher than cringe actions", function () {
  var cool = scoreAura("Effortless. Saved the day, didn't even look back.");
  var cringe = scoreAura("Tripped, panicked, and cried awkwardly.");
  assert.ok(cool.score > cringe.score, "cool (" + cool.score + ") > cringe (" + cringe.score + ")");
});

test("detects positive and negative signals", function () {
  assert.ok(scoreAura("I nailed it.").signals.indexOf("clean landing") !== -1);
  assert.ok(scoreAura("I tripped.").signals.indexOf("faceplant") !== -1);
});

test("empty input is handled without throwing", function () {
  var r = scoreAura("");
  assert.ok(typeof r.score === "number");
  assert.strictEqual(r.signals.length, 0);
});

test("the classic wave-back reads as a big aura loss", function () {
  var r = scoreAura("Someone waved so I waved back. They weren't waving at me.");
  assert.ok(r.score < 0, "expected negative, got " + r.score);
});

// Page smoke test: the key elements the UI depends on exist in index.html.
test("index.html wires up the expected elements and scripts", function () {
  var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  ["id=\"deed\"", "id=\"measure\"", "id=\"score\"", "id=\"tier\"",
   "id=\"verdict\"", "aura.js", "app.js"].forEach(function (needle) {
    assert.ok(html.indexOf(needle) !== -1, "index.html contains " + needle);
  });
});

console.log("\nAll " + passed + " tests passed.");
