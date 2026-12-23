// Learning progress, saved in this browser only.
App.store = {
  name: "deutsch-a1-a2",
  data: { cards: {}, best: {} },
  load: function () {
    try {
      var saved = JSON.parse(localStorage.getItem(this.name));
      if (saved && saved.cards && saved.best) this.data = saved;
    } catch (e) { /* storage is blocked: the app still works, without saving */ }
  },
  save: function () {
    try { localStorage.setItem(this.name, JSON.stringify(this.data)); } catch (e) {}
  },
  reset: function () { this.data = { cards: {}, best: {} }; this.save(); }
};
App.store.load();
