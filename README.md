# Math quiz

A grade 3 study page with separate Math, Reading, and Vocabulary sets. Each set saves on its own in the browser. Math keeps Round 1, Round 2, Round 3, and adds Round 4. Scored answers and written sentences stay apart. The first submitted answer is the one that counts.

There is no account, no database, and no score is sent anywhere. Scores stay in this device's local storage.

## Use it

Open the site, tap **Start quiz**, and answer one question at a time. The number pad is on the page, so the iPad keyboard stays out of the way. Reload the page to continue the same quiz.

At the end, the score and the missed questions are shown with explanations. **Practice these questions** checks new tries and does not change the saved score.

## Add it to an iPad Home Screen

Open the site in **Safari** (not Chrome), tap the **Share** button, then tap **Add to Home Screen**. The app opens in its own window.

Scores saved in Safari do not carry over to the Home Screen app, because that app has its own local storage. After you add it, start and save work in the Home Screen app.

## Check it locally

```bash
npm test
npm start
```

Then open `http://127.0.0.1:8765/`.

## GitHub Pages

The site is plain files in this repository (`index.html`, `manifest.json`, `sw.js`, and `assets/`, including the home-screen icons). Manifest and service-worker links are relative to the folder that contains those files, so the same copy works at the site root and under `/third-grade-math-quiz/`.

Pushing to `main` runs the tests and publishes with GitHub Actions. The service worker cache name is versioned (`g3-study-v6`) so a new deploy can replace an old offline copy. `scripts/write-icons.py` rewrites the PNG icons in `assets/` if they need to be generated again.
