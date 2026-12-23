// Article tables: masculine, feminine, neuter, plural
App.tables = {
  der:  { Nominativ: ["der", "die", "das", "die"],    Akkusativ: ["den", "die", "das", "die"],      Dativ: ["dem", "der", "dem", "den"] },
  ein:  { Nominativ: ["ein", "eine", "ein", "–"],     Akkusativ: ["einen", "eine", "ein", "–"],     Dativ: ["einem", "einer", "einem", "–"] },
  mein: { Nominativ: ["mein", "meine", "mein", "meine"], Akkusativ: ["meinen", "meine", "mein", "meine"], Dativ: ["meinem", "meiner", "meinem", "meinen"] }
};

App.pronouns = [
  ["ich", "mich", "mir"], ["du", "dich", "dir"], ["er", "ihn", "ihm"],
  ["sie (she)", "sie", "ihr"], ["es", "es", "ihm"], ["wir", "uns", "uns"],
  ["ihr", "euch", "euch"], ["sie / Sie", "sie / Sie", "ihnen / Ihnen"]
];

// The sentence on the start page
App.machine = {
  nouns: [
    { label: "Hund",    i: 0, en: "the dog" },
    { label: "Katze",   i: 1, en: "the cat" },
    { label: "Kind",    i: 2, en: "the child" },
    { label: "Freunde", i: 3, en: "the friends", dativ: "Freunden" }
  ],
  cases: {
    Nominativ: { before: "Hier", verb: ["ist", "sind"], why: "The subject. Ask: who or what is here?" },
    Akkusativ: { before: "Ich sehe", why: "The direct object. Ask: whom or what do I see?" },
    Dativ:     { before: "Ich helfe", why: "helfen always takes the Dativ. Ask: to whom?" }
  }
};
