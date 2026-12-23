// Three small games. Each one gets a box, a level and a function to start again.
App.games = {};

App.gameEnd = function (box, text, again) {
  box.innerHTML = '<p class="question" tabindex="-1">' + text + '</p><button class="button">Play again</button>';
  box.querySelector("button").onclick = again;
  box.querySelector(".question").focus();
};

// 1. Find the pairs
App.games.pairs = function (box, level, again) {
  var words = [], used = {};
  App.decks.forEach(function (d) { if (d.level === level) words = words.concat(d.words); });
  words = App.shuffle(words).filter(function (w) {
    if (used[w.en] || used[w.de]) return false;
    return used[w.en] = used[w.de] = true;
  }).slice(0, 6);

  var chosen = null, found = 0, tries = 0;
  function column(side) {
    return '<div class="column"' + (side === "de" ? ' lang="de"' : "") + ">" + App.shuffle(words).map(function (w) {
      return '<button class="tile" data-side="' + side + '" data-key="' + w.key + '">' + (side === "de" ? (w.article + " " + w.de).trim() : w.en) + "</button>";
    }).join("") + "</div>";
  }
  box.innerHTML = '<p>Choose a German word and its English meaning.</p><div class="pairs">' + column("de") + column("en") + '</div><p class="feedback" role="status"></p>';
  var status = box.querySelector(".feedback");

  box.querySelectorAll(".tile").forEach(function (b) {
    b.onclick = function () {
      box.querySelectorAll(".is-wrong").forEach(function (x) { x.classList.remove("is-wrong"); });
      if (!chosen || chosen.dataset.side === b.dataset.side) {
        if (chosen) chosen.setAttribute("aria-pressed", "false");
        chosen = chosen === b ? null : b;
        if (chosen) b.setAttribute("aria-pressed", "true");
        return;
      }
      tries++;
      App.store.count();
      chosen.setAttribute("aria-pressed", "false");
      if (chosen.dataset.key === b.dataset.key) {
        [chosen, b].forEach(function (x) { x.disabled = true; x.classList.add("is-right"); });
        found++;
        status.textContent = "Richtig! " + found + " of " + words.length + " pairs found.";
        if (found === words.length) App.gameEnd(box, "All pairs found in " + tries + " tries", again);
      } else {
        [chosen, b].forEach(function (x) { x.classList.add("is-wrong"); });
        status.textContent = "Not a pair. Try again.";
      }
      chosen = null;
    };
  });
};

// 2. Put the words in the right order
App.games.order = function (box, level, again) {
  var list = App.shuffle(App.sentences.filter(function (s) { return s[0] === level; })).slice(0, 5);
  var n = 0, right = 0;

  function ask() {
    var german = list[n][1], words = german.split(" "), picked = [];
    var pool = App.shuffle(words);
    if (pool.join(" ") === german) pool.reverse();

    function draw(focus) {
      box.innerHTML = '<p class="count">Sentence ' + (n + 1) + " of " + list.length + '</p><p class="question">' + list[n][2] + "</p>" +
        '<div class="line" lang="de" aria-label="Your sentence">' + picked.map(function (p, i) { return '<button class="tile" data-back="' + i + '">' + pool[p] + "</button>"; }).join("") + "</div>" +
        '<div class="options" lang="de">' + pool.map(function (w, i) { return '<button class="tile" data-add="' + i + '"' + (picked.indexOf(i) > -1 ? " disabled" : "") + ">" + w + "</button>"; }).join("") + "</div>" +
        '<div class="feedback" role="status"></div><button class="button check"' + (picked.length < words.length ? " disabled" : "") + ">Check</button>";
      box.querySelectorAll("[data-add]").forEach(function (b) { b.onclick = function () { picked.push(+b.dataset.add); draw(true); }; });
      box.querySelectorAll("[data-back]").forEach(function (b) { b.onclick = function () { picked.splice(+b.dataset.back, 1); draw(true); }; });
      box.querySelector(".check").onclick = check;
      if (focus) (box.querySelector("[data-add]:enabled") || box.querySelector(".check")).focus();
    }
    function check() {
      var ok = picked.map(function (p) { return pool[p]; }).join(" ") === german;
      if (ok) right++;
      App.store.count();
      box.querySelectorAll(".tile").forEach(function (b) { b.disabled = true; });
      box.querySelector(".line").classList.add(ok ? "is-right" : "is-wrong");
      box.querySelector(".feedback").innerHTML = "<p><strong>" + (ok ? "Richtig!" : "The right order is:") + '</strong> <span lang="de">' + (ok ? "" : german) + "</span></p>";
      App.speak(german);
      var b = box.querySelector(".check");
      b.textContent = n + 1 === list.length ? "See result" : "Next sentence";
      b.onclick = function () { n++; if (n === list.length) App.gameEnd(box, right + " of " + list.length + " right", again); else ask(); };
      b.focus();
    }
    draw(n > 0);
  }
  ask();
};

// 3. Write the German word
App.games.write = function (box, level, again) {
  var words = [];
  App.decks.forEach(function (d) {
    if (d.level === level) d.words.forEach(function (w) { if (!/[,!]/.test(w.de)) words.push(w); });
  });
  words = App.shuffle(words).slice(0, 8);
  var n = 0, right = 0;

  function ask() {
    var w = words[n], answer = (w.article + " " + w.de).trim();
    box.innerHTML = '<p class="count">Word ' + (n + 1) + " of " + words.length + '</p><p class="question">' + w.en + "</p>" +
      '<form><label for="answer">' + (w.article ? "Write the German word with der, die or das" : "Write the German word") + "</label>" +
      '<input id="answer" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<div class="keys" aria-label="German letters">' + ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map(function (k) { return '<button type="button" class="tile">' + k + "</button>"; }).join("") + "</div>" +
      '<div class="feedback" role="status"></div><button class="button check">Check</button></form>';
    var input = box.querySelector("input"), form = box.querySelector("form"), checked = false;
    box.querySelectorAll(".keys button").forEach(function (b) {
      b.onclick = function () { input.setRangeText(b.textContent, input.selectionStart, input.selectionEnd, "end"); input.focus(); };
    });
    form.onsubmit = function (e) {
      e.preventDefault();
      if (checked) { n++; if (n === words.length) App.gameEnd(box, right + " of " + words.length + " right", again); else ask(); return; }
      var typed = input.value.trim().replace(/\s+/g, " ");
      if (!typed) { input.focus(); return; }
      checked = true;
      var ok = typed.toLowerCase() === answer.toLowerCase();
      if (ok) right++;
      App.store.result(w.key, ok);
      App.store.count();
      input.readOnly = true;
      input.classList.add(ok ? "is-right" : "is-wrong");
      box.querySelector(".feedback").innerHTML = "<p><strong>" + (ok ? "Richtig!" : "The answer is:") + '</strong> <span lang="de">' +
        (ok && typed === answer ? "" : answer + ". ") + w.example + "</span>" + (ok && typed !== answer ? " Check the capital letters." : "") + "</p>";
      App.speak(answer);
      var b = box.querySelector(".check");
      b.textContent = n + 1 === words.length ? "See result" : "Next word";
      b.focus();
    };
    if (n > 0) input.focus();
  }
  ask();
};
