(function () {
  var deed = document.getElementById("deed");
  var measure = document.getElementById("measure");
  var surprise = document.getElementById("surprise");

  var result = document.getElementById("result");
  var scoreEl = document.getElementById("score");
  var tierEl = document.getElementById("tier");
  var tierBlurbEl = document.getElementById("tierBlurb");
  var verdictEl = document.getElementById("verdict");
  var signalsEl = document.getElementById("signals");
  var fillEl = document.getElementById("fill");
  var needleEl = document.getElementById("needle");

  var EXAMPLES = [
    "Someone waved and I waved back. They weren't waving at me.",
    "Nailed the parking on the first try, didn't look back.",
    "Tripped up the stairs then apologized to the stairs.",
    "Stayed calm and fixed the printer while everyone panicked.",
    "Sent the meme to the wrong group chat.",
    "Walked away from the explosion in slow motion. Effortless.",
    "Explained the joke loudly after nobody laughed."
  ];

  function render(res) {
    scoreEl.textContent = (res.score > 0 ? "+" : "") + res.score;
    tierEl.textContent = res.tier;
    tierBlurbEl.textContent = res.tierBlurb;
    verdictEl.textContent = res.verdict;

    // Map score (-1000..1000) to a 0..1 position on the gauge.
    var pos = (res.score + 1000) / 2000;
    needleEl.style.left = (pos * 100) + "%";
    fillEl.style.transform = "scaleX(" + (1 - pos) + ")";

    signalsEl.innerHTML = "";
    res.signals.forEach(function (tag) {
      var li = document.createElement("li");
      li.textContent = tag;
      signalsEl.appendChild(li);
    });

    result.classList.remove("hidden");
  }

  function run() {
    var text = deed.value.trim();
    if (!text) {
      deed.focus();
      return;
    }
    render(window.AuraMeter.scoreAura(text));
  }

  measure.addEventListener("click", run);

  deed.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run();
  });

  var pick = 0;
  surprise.addEventListener("click", function () {
    deed.value = EXAMPLES[pick % EXAMPLES.length];
    pick++;
    run();
  });
})();
