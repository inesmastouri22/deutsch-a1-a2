// Checks the content. Run with: node tests/check.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const context = vm.createContext({ console });
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), context, { filename: f });

run("js/core.js");
fs.readdirSync(path.join(root, "js/data")).forEach(f => run("js/data/" + f));
run("js/views/lesson.js");
const App = vm.runInContext("App", context);

let problems = [];
const need = (ok, message) => { if (!ok) problems.push(message); };
const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
fs.readdirSync(path.join(root, "js/data")).forEach(f => need(page.includes("js/data/" + f), f + " is missing in index.html"));

const seen = {};
let words = 0, exercises = 0;
App.decks.forEach(d => d.words.forEach(w => {
  words++;
  need(["", "der", "die", "das"].includes(w.article), w.key + ": wrong article");
  need(!seen[w.key], w.key + ": twice in the deck");
  seen[w.key] = true;
  need(!w.article || /^[A-ZÄÖÜ]/.test(w.de), w.key + ": nouns start with a capital letter");
  need(w.en && w.example, w.key + ": English or example is missing");
}));
// The same noun in two decks must have the same article
const articles = {};
App.decks.forEach(d => d.words.forEach(w => {
  if (!w.article) return;
  need(!articles[w.de] || articles[w.de] === w.article, w.de + ": two different articles");
  articles[w.de] = w.article;
}));
App.lessons.forEach(l => l.exercises.forEach(e => {
  exercises++;
  const options = App.optionsFor(e);
  need(e[0].split("___").length === 2, l.id + ": needs one blank: " + e[0]);
  need(options && options.includes(e[1]), l.id + ": the answer is not an option: " + e[0]);
}));
App.texts.forEach(t => t.questions.forEach(q => need(q[1][q[2]], t.id + ": no right answer: " + q[0])));

App.sentences.forEach(s => {
  need(["A1", "A2"].includes(s[0]) && s[1] && s[2], "sentence is not complete: " + s[1]);
  need(/[.?!]$/.test(s[1]), "sentence needs a full stop or question mark: " + s[1]);
});

if (problems.length) { console.log(problems.join("\n")); process.exit(1); }
console.log("OK: " + words + " words, " + exercises + " exercises, " + App.sentences.length + " sentences, " + App.texts.length + " texts");
