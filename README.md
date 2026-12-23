# Deutsch A1 A2

A small interactive learning platform for German at level A1 and A2.

### [Open the platform](https://inesmastouri22.github.io/deutsch-a1-a2/)

### [Open the dashboard](https://inesmastouri22.github.io/deutsch-a1-a2/#/dashboard)

![Start page](docs/start.png)

## What is inside

- **Cards:** 170 words in 12 decks, with article, plural and an example sentence. Known words come back after 1, 3 and 7 days.
- **Dashboard:** answers per day, words learned, best scores and your difficult words. Click a deck or a score to practise it.
- **Games:** find the pairs, build a sentence, write the word.
- **Daily goal:** 20 answers a day, and a count of your days in a row.
- **der die das:** a quiz with the nouns from the cards, and the endings that tell you the article.
- **Akkusativ and Dativ:** tables, pronouns, prepositions and exercises with an explanation for every answer.
- **Akkusativ oder Dativ?** The nine prepositions that take both cases.
- **Reading:** six short texts with questions.
- **In Österreich:** a deck with Austrian words, such as *der Jänner* and *die Semmel*.

Colours: blue is **der**, red is **die**, green is **das**.

## Dashboard

[![Dashboard with example progress](docs/dashboard.png)](https://inesmastouri22.github.io/deutsch-a1-a2/#/dashboard)

The picture shows example progress. Your own dashboard starts empty and fills up when you practise.

## Start

Use the link above. To use it offline, download the repository and open `index.html` in a browser. There is nothing to install.

Your progress is saved only in your browser. The Listen button uses the German voice of your browser.

## Add your own words

Open a file in `js/data`, for example `a1-essen.js`, and add a line:

```js
["der", "Löffel", "Löffel", "spoon", "Der Löffel liegt auf dem Tisch."],
```

The order is article, German word, plural, English, example. Then check the content (needs Node.js):

```
node tests/check.js
```

## Folders

| Folder | Content |
| --- | --- |
| `js/data` | words, grammar and texts |
| `js/views` | one file per page |
| `css` | design |
| `tests` | content check |

## Font

Barlow, under the SIL Open Font License (`fonts/LICENSE.txt`).
