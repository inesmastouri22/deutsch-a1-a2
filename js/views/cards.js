// List of decks, shown like a road sign: the number is the words left today.
App.addView({
  path: "cards", nav: "Cards",
  render: function (box) {
    box.innerHTML = "<h1>Cards</h1><p>The number shows how many words are waiting for you today. Known words come back after 1, 3 and 7 days.</p>" +
      '<div class="signs">' + ["A1", "A2"].map(function (level) {
        return '<section class="sign"><h2>' + level + "</h2><ul>" +
          App.decks.filter(function (d) { return d.level === level; }).map(function (d) {
            var left = App.leitner.due(d).length;
            return '<li><a href="#/deck/' + d.id + '"><span><span lang="de">' + d.title + "</span><small>" + d.english + '</small></span><span class="km">' + left + '<span class="sr"> words left today</span></span></a></li>';
          }).join("") + "</ul></section>";
      }).join("") + "</div>";
  }
});

// One deck
App.addView({
  path: "deck",
  render: function (box, id) {
    var deck = App.decks.filter(function (d) { return d.id === id; })[0];
    var special = id === "difficult";
    if (special) deck = { title: "Schwierige Wörter", words: App.difficultWords("All") };
    if (!deck) { location.hash = "#/cards"; return; }
    var queue = [], flipped = false, germanFirst = true;

    box.innerHTML = '<p><a href="#/cards">All decks</a></p><h1 lang="de">' + deck.title + '</h1><div class="deck"></div>';
    var area = box.querySelector(".deck");

    function start(words) { queue = App.shuffle(words); next(); }
    function next() { flipped = false; if (queue.length) show(); else done(); }

    function german(w) {
      return '<span class="word" lang="de">' + (w.article ? App.article(w.article) + " " : "") + w.de + "</span>" +
        (w.plural ? '<span class="plural" lang="de">Plural: die ' + w.plural + "</span>" : "");
    }
    function show() {
      var w = queue[0];
      var english = '<span class="word">' + w.en + "</span>";
      var front = germanFirst ? german(w) : english;
      var asked = '<span class="asked">' + (germanFirst ? '<span lang="de">' + App.article(w.article) + " " + w.de + "</span>" : w.en) + "</span>";
      var back = asked + (germanFirst ? english : german(w)) + '<span class="example" lang="de">' + w.example + "</span>";
      area.innerHTML =
        '<p class="count">' + queue.length + " left</p>" +
        '<button class="card' + (flipped ? " flipped" : "") + '" aria-live="polite">' + (flipped ? back : front + '<span class="hint">Click to turn</span>') + "</button>" +
        '<div class="actions">' +
        (flipped ? '<button class="button quiet" data-do="again">Again</button><button class="button" data-do="known">I knew it</button>' : "") +
        (App.canSpeak && (germanFirst || flipped) ? '<button class="button quiet" data-do="speak">Listen</button>' : "") + "</div>" +
        '<p class="small"><button class="link" data-do="swap">' + (germanFirst ? "Show English first" : "Show German first") + "</button> Keys: Space turns the card, 1 is Again, 2 is I knew it.</p>";
      area.querySelector(".card").onclick = flip;
      area.querySelectorAll("[data-do]").forEach(function (b) { b.onclick = function () { act(b.dataset.do); }; });
    }
    function flip() { flipped = !flipped; show(); area.querySelector(".card").focus(); }
    function act(what) {
      var w = queue[0];
      if (what === "speak") { App.speak((w.article + " " + w.de).trim() + ". " + (flipped ? w.example : "")); return; }
      if (what === "swap") { germanFirst = !germanFirst; flipped = false; show(); return; }
      App.leitner.answer(w, what === "known");
      queue.shift();
      if (what === "again") queue.push(w);
      next();
      var card = area.querySelector(".card");
      if (card) card.focus();
    }
    function done() {
      area.innerHTML = '<p class="town-exit" lang="de">' + deck.title + "</p>" +
        "<p>No words left here today. They come back when it is time to repeat them.</p>" +
        '<p><a class="button" href="#/cards">Choose another deck</a> <button class="button quiet">Practise all ' + deck.words.length + " words</button></p>";
      area.querySelector("button").onclick = function () { start(deck.words); };
      if (!deck.words.length) area.querySelector("button").remove();
    }
    App.onKey = function (e) {
      if (!queue.length) return;
      if (e.key === " " && e.target.tagName !== "BUTTON" && e.target.tagName !== "A") { e.preventDefault(); flip(); }
      if (flipped && e.key === "1") act("again");
      if (flipped && e.key === "2") act("known");
    };
    start(special ? deck.words : App.leitner.due(deck));
  }
});
