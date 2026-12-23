// Spaced repetition with four boxes (Leitner system).
// A known word moves up one box and comes back later. A forgotten word goes back to box 1.
App.leitner = {
  days: { 1: 0, 2: 1, 3: 3, 4: 7 },
  isDue: function (word) {
    var c = App.store.data.cards[word.key];
    return !c || c.due <= Date.now();
  },
  due: function (deck) { return deck.words.filter(this.isDue); },
  answer: function (word, known) {
    var old = App.store.data.cards[word.key];
    App.store.result(word.key, known);
    App.store.count();
    // Extra practice before the word is due does not move it up
    if (known && old && !this.isDue(word)) return;
    var box = known ? Math.min((old ? old.box : 1) + 1, 4) : 1;
    App.store.data.cards[word.key] = { box: box, due: Date.now() + this.days[box] * 86400000 };
    App.store.save();
  }
};
