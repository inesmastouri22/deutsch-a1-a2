// App holds everything: the content, the views and a few small helpers.
// Plain scripts, no build step, so index.html also works with a double click.
var App = { decks: [], lessons: [], texts: [], views: [], nav: [] };

App.addDeck = function (level, id, title, english, words) {
  App.decks.push({
    level: level, id: id, title: title, english: english,
    words: words.map(function (w) {
      return { key: id + ":" + w[1], article: w[0], de: w[1], plural: w[2], en: w[3], example: w[4] };
    })
  });
};
App.addLesson = function (lesson) { App.lessons.push(lesson); };
App.addText = function (text) { App.texts.push(text); };

// A view: { path, nav (menu label, optional), render(box, parameter) }
App.addView = function (view) { App.views.push(view); };

App.shuffle = function (list) {
  var a = list.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

// Colour an article by gender. The word itself is always written too.
App.article = function (word) {
  return word ? '<span class="g-' + word + '">' + word + "</span>" : "";
};
