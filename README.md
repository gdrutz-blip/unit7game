# Amara's Data Desk: Unit 7 practice games

Practice games for Grade 8 math, Unit 7: Data Literacy (Ontario: D1.1 to D1.6).
Amara checks the numbers before the school news site posts them. There is one game for each of the 4 lessons, one for the infographic project, a halfway boss and a unit review boss.
It is built the same way as the Unit 6 game (gdrutz-blip/unit6game).

- Plain HTML, CSS and JavaScript. No frameworks, no build step, no backend.
- No logins and no student data. Stars are saved in `localStorage` on the device only.
  The Content-Security-Policy (`connect-src 'none'`) stops the pages from sending anything anywhere.
- Every game has a 🧮 Calculator and a 📐 Toolkit (key words, mean/median/range, which graph, circle graph angles, describing relationships, fact-check list).

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home screen: one tile per game. A tile gets a star once that game is completed. |
| `survey-desk/` | Lesson 1: Survey Desk. One- and two-variable data, continuous or discrete, independent variable, mean, median, outliers. |
| `graph-studio/` | Lesson 2: Graph Studio. Which graph, circle graph angles, reading a scatter plot, histogram intervals, even scales. |
| `halfway-check/` | Mid-unit · Boss: Halfway Check. Lessons 1 and 2. |
| `trend-spotter/` | Lesson 3: Trend Spotter. Direction and strength, outliers, lines of best fit, cause versus relationship. |
| `fact-checker/` | Lesson 4: Fact Checker. Cut-off axes, fair samples, percent claims, misleading tricks, honest claims. |
| `infographic-studio/` | Project: Infographic Studio. Percents, honest headlines, the checklist, range, mean from a table, choosing graphs. |
| `deadline-day/` | Unit review · Boss: Deadline Day. The whole unit in the order of the test. |
| `teacher/` | Teacher page: how to use the site, games by lesson and expectation, privacy notes. |
| `assets/js/common.js` | Shared code: names, answer checking, saved stars, the round engine (hint after one wrong try, worked solution after two), “Which graph?”. |
| `assets/js/figures.js` | Scatter plots (with line of best fit, ringed point, letter labels), bar graphs (axis can start above 0), histograms, as SVG with text descriptions. |
| `assets/js/calculator.js` | The 🧮 Calculator panel. Set `ENABLED = false` to turn it off for the whole site. |
| `assets/js/toolkit.js` | The 📐 Toolkit panel. |
| `assets/js/lessons/l1.js` to `l5.js` | Question generators, hints and worked solutions (l5 is the project). |
| `assets/js/lessons/boss.js` | The two boss rounds. |
| `tests/check-questions.js` | Builds thousands of random questions and checks every answer passes its own checker: `node tests/check-questions.js`. |

## Put it online with GitHub Pages

1. In the repo, open **Settings → Pages**. Under **Build and deployment**, pick **Deploy from a branch**, then branch `main` and folder `/ (root)`, and press **Save**.
2. After a few minutes the site is at https://gdrutz-blip.github.io/unit7game/.
