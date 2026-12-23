// One quiz for everything. A question: { q, options, answer, why }
App.quiz = function (box, questions, name, again) {
  var n = 0, right = 0, missed = [];

  function ask() {
    var item = questions[n];
    box.innerHTML =
      '<p class="count">Question ' + (n + 1) + " of " + questions.length + "</p>" +
      '<p class="question" lang="de">' + item.q.replace(/___([.?!]?)/, '<span class="nowrap"><span class="gap"><span class="sr">blank</span></span>$1</span>') + "</p>" +
      '<div class="options" lang="de">' + item.options.map(function (o, i) {
        return '<button class="option" data-i="' + i + '">' + o + "</button>";
      }).join("") + "</div>" +
      '<div class="feedback" role="status"></div>';
    box.querySelectorAll(".option").forEach(function (b) {
      b.onclick = function () { check(item, item.options[b.dataset.i]); };
    });
  }

  function check(item, chosen) {
    var ok = chosen === item.answer;
    if (item.key) App.store.result(item.key, ok);
    App.store.count();
    if (ok) right++; else missed.push(item);
    box.querySelectorAll(".option").forEach(function (b, i) {
      b.disabled = true;
      if (item.options[i] === item.answer) b.classList.add("is-right");
      else if (item.options[i] === chosen) b.classList.add("is-wrong");
    });
    var gap = box.querySelector(".gap");
    if (gap) { gap.textContent = item.answer; gap.classList.add("filled"); }
    var last = n + 1 === questions.length;
    box.querySelector(".feedback").innerHTML =
      "<p><strong>" + (ok ? "Richtig!" : "Not quite: " + item.answer + ".") + "</strong> " + item.why + "</p>" +
      '<button class="button next">' + (last ? "See result" : "Next question") + "</button>";
    var next = box.querySelector(".next");
    next.onclick = function () { n++; if (last) finish(); else ask(); };
    next.focus();
  }

  function finish() {
    var best = App.store.data.best, percent = Math.round(100 * right / questions.length);
    if (!(best[name] >= percent)) { best[name] = percent; App.store.save(); }
    box.innerHTML =
      '<p class="question" tabindex="-1">' + right + " of " + questions.length + " right</p>" +
      (missed.length ? "<p>Look at these again:</p><ul class='missed'>" + missed.map(function (m) {
        return '<li><span lang="de">' + (m.q.indexOf("___") > -1 ? m.q.replace("___", "<strong>" + m.answer + "</strong>") : m.q + " <strong>" + m.answer + "</strong>") + "</span></li>";
      }).join("") + "</ul>" : "<p>No mistakes. Sehr gut!</p>") +
      '<button class="button">Practise again</button>';
    box.querySelector(".button").onclick = again;
    box.querySelector(".question").focus();
  }

  ask();
};
