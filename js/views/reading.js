// Short texts with questions
App.addView({
  path: "reading", nav: "Reading",
  render: function (box, id) {
    var t = App.texts.filter(function (x) { return x.id === id; })[0];
    if (!t) {
      box.innerHTML = "<h1>Reading</h1><p>Short texts with three questions each.</p>" + ["A1", "A2"].map(function (level) {
        return "<h2>" + level + '</h2><ul class="rows">' + App.texts.filter(function (x) { return x.level === level; }).map(function (x) {
          var best = App.store.data.best["text-" + x.id];
          return '<li><a href="#/reading/' + x.id + '"><span lang="de">' + x.title + "</span><span>" + (best >= 0 ? "best score " + best + "%" : "not read yet") + "</span></a></li>";
        }).join("") + "</ul>";
      }).join("");
      return;
    }
    box.innerHTML = '<p><a href="#/reading">All texts</a></p><h1 lang="de">' + t.title + '</h1><div class="text" lang="de">' +
      t.text.map(function (p) { return "<p>" + p + "</p>"; }).join("") + "</div>" +
      (App.canSpeak ? '<p><button class="button quiet listen">Listen</button></p>' : "") +
      '<h2>Words</h2><ul class="help">' + t.help.map(function (h) { return '<li><span lang="de">' + h[0] + "</span>: " + h[1] + "</li>"; }).join("") + "</ul>" +
      '<h2>Questions</h2><div class="quiz"></div>';
    var listen = box.querySelector(".listen");
    if (listen) listen.onclick = function () { App.speak(t.text.join(" ")); };
    function start() {
      App.quiz(box.querySelector(".quiz"), t.questions.map(function (q) {
        return { q: q[0], options: q[1], answer: q[1][q[2]], why: "" };
      }), "text-" + t.id, start);
    }
    start();
  }
});
