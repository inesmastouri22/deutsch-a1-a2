// Router: #/cards shows the view with the path "cards", #/deck/essen passes "essen" to it.
App.go = function () {
  var parts = location.hash.replace(/^#\/?/, "").split("/");
  var view = App.views.filter(function (v) { return v.path === parts[0]; })[0] || App.views[0];
  App.onKey = null;
  if (App.canSpeak) speechSynthesis.cancel();
  document.querySelector("nav").innerHTML = App.views.filter(function (v) { return v.nav; }).map(function (v) {
    var here = v === view || (view.path === "deck" && v.path === "cards");
    return '<a href="#/' + v.path + '"' + (here ? ' aria-current="page"' : "") + ">" + v.nav + "</a>";
  }).join("");
  var main = document.querySelector("main");
  main.innerHTML = "";
  if (view) view.render(main, parts[1]);
  window.scrollTo(0, 0);
};
window.addEventListener("hashchange", App.go);
document.addEventListener("keydown", function (e) { if (App.onKey) App.onKey(e); });
document.getElementById("reset").onclick = function () {
  if (confirm("Delete all your progress in this browser?")) { App.store.reset(); App.go(); }
};
App.go();
