// Dashboard: everything the browser knows about your progress
App.wordState = function (word) {
  var c = App.store.data.cards[word.key];
  return !c ? "fresh" : c.box === 4 ? "learned" : "learning";
};
App.stateNames = { learned: "Learned", learning: "Learning", fresh: "New" };

// Words with the most mistakes first
App.difficultWords = function (level) {
  var missed = App.store.data.missed || {}, words = [];
  App.decks.forEach(function (d) {
    if (level === "All" || d.level === level) d.words.forEach(function (w) { if (missed[w.key]) words.push(w); });
  });
  return words.sort(function (a, b) { return missed[b.key] - missed[a.key]; }).slice(0, 10);
};

App.addView({
  path: "dashboard", nav: "Dashboard",
  render: function (box) {
    var level = "All", range = 14, data = App.store.data;
    var levels = ["All", "A1", "A2"], ranges = [7, 14, 30];

    box.innerHTML = '<h1>Dashboard</h1>' +
      '<section><div class="chart-head"><h2>Answers per day</h2><div class="switch" role="group" aria-label="Number of days">' +
      ranges.map(function (r) { return '<button data-range="' + r + '">' + r + " days</button>"; }).join("") + '</div></div><p class="readout" role="status"></p><div class="days"></div></section>' +
      '<section><div class="chart-head"><h2>Words</h2><div class="switch" role="group" aria-label="Level">' +
      levels.map(function (l) { return '<button data-level="' + l + '">' + l + "</button>"; }).join("") + '</div></div><div class="words"></div></section>';

    function count(words) {
      var n = { learned: 0, learning: 0, fresh: 0 };
      words.forEach(function (w) { n[App.wordState(w)]++; });
      return n;
    }
    function bar(n, total) {
      return '<span class="stack" aria-hidden="true">' + ["learned", "learning", "fresh"].map(function (s) {
        return n[s] ? '<span class="s-' + s + '" style="flex-grow:' + n[s] + '"></span>' : "";
      }).join("") + "</span>";
    }

    function drawDays() {
      var days = [], most = App.store.goal, sum = 0;
      for (var i = range - 1; i >= 0; i--) {
        var key = App.store.day(i), p = key.split("-"), n = (data.days || {})[key] || 0;
        var date = new Date(p[0], p[1] - 1, p[2]);
        days.push({ n: n, long: i === 0 ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), short: date.getDate() });
        most = Math.max(most, n); sum += n;
      }
      var readout = box.querySelector(".readout"), streak = App.store.today().streak;
      var summary = sum ? sum + " answers in " + range + " days" + (streak ? ". " + streak + (streak === 1 ? " day" : " days") + " in a row." : ".") : "No answers yet. Play a game or turn a card, and your first bar appears here.";
      readout.textContent = summary;
      box.querySelector(".days").innerHTML = '<div class="plot"><span class="goal" style="bottom:' + 100 * App.store.goal / most + '%"><span>Goal ' + App.store.goal + "</span></span>" +
        days.map(function (d, i) {
          return '<button class="day" data-i="' + i + '" aria-label="' + d.long + ": " + d.n + ' answers"><span style="height:' + 100 * d.n / most + '%"></span></button>';
        }).join("") + '</div><div class="ticks" aria-hidden="true">' + days.map(function (d, i) { return "<span>" + (range < 30 || (range - 1 - i) % 5 === 0 ? d.short : "") + "</span>"; }).join("") + "</div>";
      box.querySelectorAll(".day").forEach(function (b) {
        var d = days[b.dataset.i];
        b.onmouseenter = b.onfocus = b.onclick = function () { readout.textContent = d.long + ": " + d.n + (d.n === 1 ? " answer" : " answers"); };
        b.onmouseleave = b.onblur = function () { readout.textContent = summary; };
      });
      box.querySelectorAll("[data-range]").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.range === range); });
    }

    function drawWords() {
      var here = function (x) { return level === "All" || x.level === level; };
      var decks = App.decks.filter(here), all = [];
      decks.forEach(function (d) { all = all.concat(d.words); });
      var n = count(all), hard = App.difficultWords(level);

      function scores(title, list) {
        return "<h3>" + title + '</h3><ul class="bars">' + list.map(function (x) {
          var best = data.best[x.key];
          return '<li><a href="#/' + x.link + '"><span class="name" lang="de">' + x.title + '</span><span class="stack" aria-hidden="true"><span class="s-learned" style="flex-grow:' + (best || 0) + '"></span><span class="s-fresh" style="flex-grow:' + (100 - (best || 0)) + '"></span></span><span class="value">' + (best >= 0 ? best + "%" : "not tried") + "</span></a></li>";
        }).join("") + "</ul>";
      }

      box.querySelector(".words").innerHTML =
        '<p class="total"><strong>' + n.learned + "</strong> of " + all.length + " words learned</p>" + bar(n) +
        '<ul class="legend">' + ["learned", "learning", "fresh"].map(function (s) { return '<li><span class="key s-' + s + '"></span>' + App.stateNames[s] + ": " + n[s] + "</li>"; }).join("") + "</ul>" +
        '<p class="small">A word is learned after you know it three times, on different days.</p>' +
        '<h3>Decks</h3><ul class="bars">' + decks.map(function (d) {
          var m = count(d.words), text = m.learned + " learned, " + m.learning + " learning, " + m.fresh + " new";
          return '<li><a href="#/deck/' + d.id + '" title="' + text + '"><span class="name" lang="de">' + d.title + "</span>" + bar(m) + '<span class="value" aria-hidden="true">' + (m.learned + m.learning) + " of " + d.words.length + '</span><span class="sr">' + text + "</span></a></li>";
        }).join("") + '</ul><p class="small">The number shows the words you have started. Click a deck to practise it.</p>' +
        "<h3>Difficult words</h3>" + (hard.length ?
          '<ul class="rows">' + hard.map(function (w) {
            return '<li><span class="row"><span lang="de">' + App.article(w.article) + " " + w.de + "</span><span>" + w.en + "</span></span></li>";
          }).join("") + '</ul><p class="after"><a class="button" href="#/deck/difficult">Practise these words</a></p>' :
          "<p>No difficult words. When you make a mistake, the word appears here.</p>") +
        scores("Grammar, best score", [{ key: "articles-A1", link: "articles", title: "der die das, A1", level: "A1" }, { key: "articles-A2", link: "articles", title: "der die das, A2", level: "A2" }]
          .concat(App.lessons.map(function (l) { return { key: l.id, link: l.id, title: l.title, level: l.level }; })).filter(here)) +
        scores("Reading, best score", App.texts.filter(here).map(function (t) { return { key: "text-" + t.id, link: "reading/" + t.id, title: t.title }; }));
      box.querySelectorAll("[data-level]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.level === level); });
    }

    box.querySelectorAll("[data-range]").forEach(function (b) { b.onclick = function () { range = +b.dataset.range; drawDays(); }; });
    box.querySelectorAll("[data-level]").forEach(function (b) { b.onclick = function () { level = b.dataset.level; drawWords(); }; });
    drawDays();
    drawWords();
  }
});
