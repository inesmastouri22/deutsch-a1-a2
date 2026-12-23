// der, die or das? A quiz with every noun from the cards.
App.genderRules = [
  { article: "die", test: /(ung|heit|keit|schaft|tion|tät|in)$/, text: "-ung, -heit, -keit, -schaft, -tion, -tät, -in (women)", examples: "die Wohnung, die Landschaft, die Freundin" },
  { article: "das", test: /(chen|lein|erl|ment|um)$/, text: "-chen, -lein, -ment, -um", examples: "das Mädchen, das Medikament, das Museum" },
  { article: "der", test: /(ling|ismus|ig)$/, text: "-ling, -ismus, -ig. Also days, months and seasons", examples: "der Montag, der Jänner, der Frühling" }
];

App.addView({
  path: "articles", nav: "der die das",
  render: function (box) {
    box.innerHTML = '<h1 lang="de"><span class="g-der">der</span>, <span class="g-die">die</span>, <span class="g-das">das</span></h1>' +
      "<p>Learn every noun together with its article. Some endings give the article away:</p>" +
      '<dl class="rules">' + App.genderRules.map(function (r) {
        return "<div><dt>" + App.article(r.article) + "</dt><dd>" + r.text + '<br><span class="small" lang="de">' + r.examples + "</span></dd></div>";
      }).join("") + "</dl>" +
      '<p>Most nouns that end in -e are feminine too: <span lang="de">die Lampe, die Straße</span>. One exception is <span lang="de">der Käse</span>.</p>' +
      '<h2>Practise</h2><div class="switch" role="group" aria-label="Level"><button data-level="A1">A1</button><button data-level="A2">A2</button></div><div class="quiz"></div>';

    var level = "A1", area = box.querySelector(".quiz");
    function start() {
      var nouns = [];
      App.decks.forEach(function (d) {
        // die Eltern exists only in the plural, so it has no gender to guess
        if (d.level === level) d.words.forEach(function (w) { if (w.article && w.de !== "Eltern") nouns.push(w); });
      });
      var questions = App.shuffle(nouns).slice(0, 10).map(function (w) {
        var rule = App.genderRules.filter(function (r) { return r.article === w.article && r.test.test(w.de); })[0];
        return {
          key: w.key, q: "___ " + w.de, options: ["der", "die", "das"], answer: w.article,
          why: w.en + ". " + (rule ? "The ending -" + w.de.match(rule.test)[1] + " tells you: " + w.article + "." : w.plural ? "Plural: die " + w.plural + "." : "")
        };
      });
      box.querySelectorAll("[data-level]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.level === level); });
      App.quiz(area, questions, "articles-" + level, start);
    }
    box.querySelectorAll("[data-level]").forEach(function (b) { b.onclick = function () { level = b.dataset.level; start(); }; });
    start();
  }
});
