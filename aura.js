/*
 * Aura Meter scoring engine.
 *
 * Deterministic: the same description always produces the same score and
 * verdict. No randomness, no network, no time-of-day tricks. The score is
 * derived from keyword signals plus a stable hash of the text so that
 * everything reads as "considered" rather than random.
 */

// Words / phrases that radiate effortless cool -> aura goes up.
var POSITIVE = [
  { rx: /\beffortless(ly)?\b/i, pts: 260, tag: "effortless" },
  { rx: /\bwithout (even )?trying\b/i, pts: 240, tag: "no effort" },
  { rx: /\bnailed it\b/i, pts: 220, tag: "clean landing" },
  { rx: /\bwalked (away|off)\b/i, pts: 200, tag: "cool exit" },
  { rx: /\bdidn'?t (even )?look back\b/i, pts: 300, tag: "no look back" },
  { rx: /\bsaved (the day|everyone|us)\b/i, pts: 260, tag: "hero moment" },
  { rx: /\bstayed calm\b/i, pts: 180, tag: "composure" },
  { rx: /\bone[- ]?shot\b/i, pts: 190, tag: "one shot" },
  { rx: /\bshowed up\b/i, pts: 120, tag: "presence" },
  { rx: /\bhelped\b/i, pts: 110, tag: "kindness" },
  { rx: /\bfixed\b/i, pts: 140, tag: "fixer" },
  { rx: /\bwon\b/i, pts: 170, tag: "victory" },
  { rx: /\bcooked\b/i, pts: 150, tag: "cooked" },
  { rx: /\bconfiden(t|ce)\b/i, pts: 130, tag: "confidence" },
  { rx: /\bimprovis(e|ed)\b/i, pts: 160, tag: "improv" }
];

// Words / phrases that leak cringe -> aura drops.
var NEGATIVE = [
  { rx: /\btripped\b/i, pts: -260, tag: "faceplant" },
  { rx: /\bfell\b/i, pts: -220, tag: "gravity" },
  { rx: /\bpanicked\b/i, pts: -240, tag: "panic" },
  { rx: /\bcried\b/i, pts: -150, tag: "tears" },
  { rx: /\bapologiz(e|ed)\b/i, pts: -120, tag: "over-apology" },
  { rx: /\bwaved back\b/i, pts: -280, tag: "wave-back error" },
  { rx: /\bthey weren'?t waving at me\b/i, pts: -360, tag: "not for you" },
  { rx: /\bforgot\b/i, pts: -160, tag: "forgetful" },
  { rx: /\bdropped\b/i, pts: -170, tag: "butterfingers" },
  { rx: /\bawkward(ly)?\b/i, pts: -200, tag: "awkward" },
  { rx: /\bstumbled\b/i, pts: -180, tag: "stumble" },
  { rx: /\bloudly\b/i, pts: -90, tag: "too loud" },
  { rx: /\bnervous(ly)?\b/i, pts: -130, tag: "nerves" },
  { rx: /\bexplained the joke\b/i, pts: -210, tag: "joke autopsy" },
  { rx: /\bsent it to the wrong\b/i, pts: -300, tag: "wrong recipient" },
  { rx: /\bmispronounced\b/i, pts: -110, tag: "mispronounce" }
];

// Small stable hash so identical text always yields the same jitter.
function hashText(text) {
  var h = 2166136261;
  for (var i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}

function tierFor(score) {
  if (score >= 900) return { name: "Cosmic", blurb: "Reality bends slightly in your favor." };
  if (score >= 500) return { name: "Radiant", blurb: "People will retell this. Accurately, even." };
  if (score >= 150) return { name: "Glowing", blurb: "A quietly excellent showing." };
  if (score > -150) return { name: "Neutral", blurb: "The universe shrugged. Fair enough." };
  if (score > -500) return { name: "Flickering", blurb: "That one's going to echo for a while." };
  return { name: "Depleted", blurb: "Somewhere, a hole opened and your aura fell in." };
}

// Pick a verdict deterministically from the matched tags + hash.
function verdictFor(score, tags, hash) {
  var wins = tags.filter(function (t) { return t.pts > 0; });
  var losses = tags.filter(function (t) { return t.pts < 0; });

  var upLines = [
    "Certified effortless. Do not explain how you did it.",
    "You made it look easy and that is the whole point.",
    "Bystanders are still thinking about this.",
    "Smooth. Almost suspiciously smooth.",
    "The kind of move people describe with their hands."
  ];
  var downLines = [
    "It happens. To you. Repeatedly, apparently.",
    "We all saw it. We are all pretending we didn't.",
    "A masterclass in the wrong direction.",
    "Bold of you to do that in front of witnesses.",
    "The floor rose up to meet you, metaphorically and maybe not."
  ];
  var flatLines = [
    "Perfectly balanced, as most things aren't.",
    "Neither legend nor cautionary tale. Just a Tuesday.",
    "The aura remains, unbothered, moisturized.",
    "A solid, unremarkable, respectable nothing.",
    "Filed under: fine."
  ];

  var pool = score >= 150 ? upLines : (score <= -150 ? downLines : flatLines);
  var line = pool[hash % pool.length];

  var detail = "";
  if (wins.length && losses.length) {
    detail = "Net of your " + wins[0].tag + " and your " + losses[0].tag + ".";
  } else if (wins.length) {
    detail = "Powered mostly by " + wins[0].tag + ".";
  } else if (losses.length) {
    detail = "Dragged down mainly by " + losses[0].tag + ".";
  } else {
    detail = "No obvious signals — the meter judged your vibe instead.";
  }

  return line + " " + detail;
}

function scoreAura(text) {
  var input = (text == null ? "" : String(text)).trim();

  var matched = [];
  var raw = 0;

  POSITIVE.concat(NEGATIVE).forEach(function (rule) {
    if (rule.rx.test(input)) {
      matched.push(rule);
      raw += rule.pts;
    }
  });

  // Length nudges: a terse flex beats a rambling explanation.
  var words = input ? input.split(/\s+/).length : 0;
  if (words > 0 && words <= 6) raw += 60;      // concise confidence
  if (words >= 40) raw -= 80;                  // over-explaining

  // Deterministic jitter in [-99, 99] so scores feel specific, not round.
  var hash = hashText(input.toLowerCase());
  var jitter = (hash % 199) - 99;
  raw += jitter;

  // Clamp to a friendly, shareable range.
  var score = Math.max(-1000, Math.min(1000, raw));

  var tier = tierFor(score);
  var verdict = verdictFor(score, matched, hash);

  return {
    input: input,
    score: score,
    tier: tier.name,
    tierBlurb: tier.blurb,
    verdict: verdict,
    signals: matched.map(function (m) { return m.tag; })
  };
}

// Export for Node tests; attach to window for the browser.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { scoreAura: scoreAura, tierFor: tierFor, hashText: hashText };
}
if (typeof window !== "undefined") {
  window.AuraMeter = { scoreAura: scoreAura };
}
