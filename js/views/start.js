// Start page: the sentence machine and an overview of the grammar.
App.addView({
  path: "", nav: "Start",
  render: function (box) {
    var m = App.machine, noun = m.nouns[0], kase = "Akkusativ", today = App.store.today();

    box.innerHTML =
      '<section class="machine" aria-label="Sentence machine">' +
      '<h1 class="sentence" lang="de" aria-live="polite"></h1>' +
      '<p class="why"></p>' +
      '<div class="switches"><div class="switch" role="group" aria-label="Case" lang="de">' +
      Object.keys(m.cases).map(function (c) { return '<button data-case="' + c + '">' + c + "</button>"; }).join("") +
      '</div><div class="switch" role="group" aria-label="Noun" lang="de">' +
      m.nouns.map(function (x, i) { return '<button data-noun="' + i + '">' + x.label + "</button>"; }).join("") +
      "</div></div></section>" +
      '<section class="intro"><p>Change the case and watch the article. That small word is most of German grammar in A1 and A2.</p>' +
      '<p><a class="button" href="#/cards">Learn words</a> <a class="button quiet" href="#/articles">Practise der, die, das</a> <a class="button quiet" href="#/games">Play a game</a></p></section>' +
      '<section><h2>Today</h2><progress max="' + App.store.goal + '" value="' + Math.min(today.answers, App.store.goal) + '" aria-label="Daily goal"></progress><p>' +
      (today.answers >= App.store.goal ? "Goal reached: " + today.answers + " answers. Sehr gut!" : today.answers + " of " + App.store.goal + " answers") +
      (today.streak ? ", " + today.streak + (today.streak === 1 ? " day" : " days") + " in a row" : "") + '</p><p><a class="button quiet" href="#/dashboard">Open the dashboard</a></p></section>' +
      '<section><h2>Grammar</h2><ul class="rows">' + App.lessons.map(function (l) {
        var best = App.store.data.best[l.id];
        return '<li><a href="#/' + l.id + '"><span lang="de">' + l.title + "</span><span>" + l.level + (best >= 0 ? ", best score " + best + "%" : "") + "</span></a></li>";
      }).join("") + "</ul></section>";

    function show() {
      var c = m.cases[kase];
      var article = App.tables.der[kase][noun.i];
      var word = kase === "Dativ" && noun.dativ ? noun.dativ : noun.label;
      var verb = c.verb ? " " + c.verb[noun.i === 3 ? 1 : 0] : "";
      box.querySelector(".sentence").innerHTML = c.before + verb + ' <span class="plate ' + "g-" + App.tables.der.Nominativ[noun.i] + '">' + article + "</span> " + word + ".";
      box.querySelector(".why").textContent = c.why;
      box.querySelectorAll("[data-case]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.case === kase); });
      box.querySelectorAll("[data-noun]").forEach(function (b) { b.setAttribute("aria-pressed", m.nouns[b.dataset.noun] === noun); });
    }
    box.querySelectorAll("[data-case]").forEach(function (b) { b.onclick = function () { kase = b.dataset.case; show(); }; });
    box.querySelectorAll("[data-noun]").forEach(function (b) { b.onclick = function () { noun = m.nouns[b.dataset.noun]; show(); }; });
    show();
  }
});
