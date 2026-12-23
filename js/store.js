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
  goal: 20,
  // Local date as text, for example 2027-1-5
  day: function (daysAgo) {
    var d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  },
  // Call once for every answer: counts for the daily goal and the days in a row
  count: function () {
    var t = this.data.today;
    if (!t || t.date !== this.day(0)) {
      t = this.data.today = { date: this.day(0), answers: 0, streak: t && t.date === this.day(1) ? t.streak + 1 : 1 };
    }
    t.answers++;
    this.save();
  },
  today: function () {
    var t = this.data.today;
    if (t && t.date === this.day(0)) return t;
    return { answers: 0, streak: t && t.date === this.day(1) ? t.streak : 0 };
  },
  reset: function () { this.data = { cards: {}, best: {} }; this.save(); }
};
App.store.load();
