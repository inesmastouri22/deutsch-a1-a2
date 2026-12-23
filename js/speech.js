// Read German aloud with the voice of the browser.
App.canSpeak = "speechSynthesis" in window;
App.speak = function (text) {
  if (!App.canSpeak) return;
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  u.rate = 0.9;
  speechSynthesis.speak(u);
};
