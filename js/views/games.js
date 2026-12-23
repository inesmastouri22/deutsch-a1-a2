// Games page: choose a game and a level
App.addView({
  path: "games", nav: "Games",
  render: function (box, id) {
    var names = { pairs: "Find the pairs", order: "Build a sentence", write: "Write the word" };
    var game = names[id] ? id : "pairs", level = "A1";
    box.innerHTML = '<h1>Games</h1><div class="switches"><div class="switch" role="group" aria-label="Game">' +
      Object.keys(names).map(function (g) { return '<button data-game="' + g + '">' + names[g] + "</button>"; }).join("") +
      '</div><div class="switch" role="group" aria-label="Level"><button data-level="A1">A1</button><button data-level="A2">A2</button></div></div><div class="quiz"></div>';
    function start() {
      box.querySelectorAll("[data-game]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.game === game); });
      box.querySelectorAll("[data-level]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.level === level); });
      App.games[game](box.querySelector(".quiz"), level, start);
    }
    box.querySelectorAll("[data-game]").forEach(function (b) { b.onclick = function () { game = b.dataset.game; start(); }; });
    box.querySelectorAll("[data-level]").forEach(function (b) { b.onclick = function () { level = b.dataset.level; start(); }; });
    start();
  }
});
