// One view for every grammar lesson. The content comes from js/data.
App.optionSets = [
  ["der", "die", "das", "den", "dem"],
  ["ein", "eine", "einen", "einem", "einer"],
  ["mein", "meine", "meinen", "meinem", "meiner"]
];
App.optionsFor = function (exercise) {
  return exercise[3] || App.optionSets.filter(function (s) { return s.indexOf(exercise[1]) > -1; })[0];
};

App.caseTable = function (caseName) {
  var heads = ["der", "die", "das", "die"], names = ["masculine", "feminine", "neuter", "plural"];
  var names2 = caseName === "Dativ" ? ["Nominativ", "Akkusativ", "Dativ"] : ["Nominativ", "Akkusativ"];
  return '<div class="scroll"><table><thead><tr><td></td>' + names.map(function (n) { return '<th scope="col">' + n + "</th>"; }).join("") + "</tr></thead>" +
    Object.keys(App.tables).map(function (t) {
      return "<tbody>" + names2.map(function (c) {
        return "<tr" + (c === caseName ? ' class="now"' : "") + '><th scope="row" lang="de">' + c + "</th>" + App.tables[t][c].map(function (word, i) {
          var changed = c === caseName && word !== App.tables[t].Nominativ[i];
          return '<td lang="de"' + (changed ? ' class="g-' + heads[i] + ' changed"' : "") + ">" + word + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody>";
    }).join("") + "</table></div>";
};

App.pronounTable = function (caseName) {
  var col = caseName === "Dativ" ? 2 : 1;
  return '<div class="scroll"><table><thead><tr><th scope="row" lang="de">Nominativ</th>' + App.pronouns.map(function (p) { return '<td lang="de">' + p[0] + "</td>"; }).join("") +
    '</tr></thead><tbody><tr class="now"><th scope="row" lang="de">' + caseName + "</th>" + App.pronouns.map(function (p) { return '<td lang="de">' + p[col] + "</td>"; }).join("") + "</tr></tbody></table></div>";
};

App.lessons.forEach(function (l) {
  App.addView({
    path: l.id, nav: l.caseName || "Akk. oder Dat.?",
    render: function (box) {
      box.innerHTML = '<h1 lang="de">' + l.title + '</h1><p class="lead">' + l.lead + "</p>" +
        '<p><a class="button" href="#/' + l.id + '/practise">Go to the exercises</a></p>' +
        (l.caseName ? "<h2>Articles</h2><p>Coloured words are different from the Nominativ.</p>" + App.caseTable(l.caseName) + "<h2>Pronouns</h2>" + App.pronounTable(l.caseName) : "") +
        '<h2>When to use it</h2><dl class="points">' + l.points.map(function (p) { return "<div><dt>" + p[0] + "</dt><dd>" + p[1] + "</dd></div>"; }).join("") + "</dl>" +
        "<h2>Prepositions" + (l.caseName ? " with " + l.caseName : " with both cases") + '</h2><div class="scroll"><table class="left"><tbody>' +
        l.prepositions.map(function (p) { return '<tr><th scope="row" lang="de">' + p[0] + "</th><td>" + p[1] + '</td><td lang="de">' + p[2] + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<h2 id="practise" tabindex="-1">Exercises</h2><div class="quiz"></div>';
      var area = box.querySelector(".quiz");
      function start() {
        App.quiz(area, App.shuffle(l.exercises).slice(0, 10).map(function (e) {
          return { q: e[0], options: App.optionsFor(e), answer: e[1], why: e[2] };
        }), l.id, start);
      }
      start();
      var link = box.querySelector("a.button");
      link.onclick = function (e) { e.preventDefault(); var h = box.querySelector("#practise"); h.scrollIntoView(); h.focus({ preventScroll: true }); };
    }
  });
});
