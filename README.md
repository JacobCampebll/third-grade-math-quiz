# Math quiz

A grade 3 study page with separate Math, Reading, and Vocabulary sets. Each set saves on its own in the browser. Math keeps Round 1, Round 2, Round 3, and adds Round 4. Scored answers and written sentences stay apart. The first submitted answer is the one that counts.

Scores stay in this device's local storage. A parent can optionally sign in and save a child's first name. That sign-in does not upload scores. If nobody is signed in, or the iPad is offline, the quizzes work the same way.

## Use it

Open the site, tap a set, then **Start**. Answer one question at a time. The number pad is on the page, so the iPad keyboard stays out of the way. Reload the page to continue the same quiz.

**Learn it** sits on each set. A lesson has a picture example, then **Your turn**, which opens hints one at a time. Before the first question, the page offers lessons for skills that have not been opened on this iPad. Those skills are remembered in `g3-lessons-seen-v1`.

A missed scored answer still counts. The page then shows a one-screen recap and one similar question. That similar question is practice only and does not change the saved score.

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

Pushing to `main` runs the tests and publishes with GitHub Actions. The service worker cache name is versioned (`g3-study-v11`) so a new deploy can replace an old offline copy. `scripts/write-icons.py` rewrites the PNG icons in `assets/` if they need to be generated again.

## Parent sign-in

Sign-in is optional and lives behind the parent PIN, in **Parent account**. The child never signs in. The parent types an email address and Supabase sends a magic link. The address is not written into the code.

Open that link in the same browser that asked for it. The session is saved on this device and refreshed automatically. On the iPad Home Screen app, open the link from Mail. If Mail opens Safari instead of the app, sign in from Safari. The same link can be pasted into **Parent account** so the Home Screen app gets the session. Use a code only if the email shows one. The Free plan locks email templates unless a custom SMTP provider is added, so the default message is a link and does not include a code.

After sign-in, add or pick a **first name only**. This device remembers that child in `g3-active-profile-v1`. Signing out on one device uses a local sign-out, so the iPad stays signed in. Existing score keys are unchanged: `g3-math-quiz-v1`, `g3-math-quiz-r2`, `g3-math-quiz-r3`, `g3-math-quiz-r4`, `g3-reading-hw9`, `g3-vocab-hw9`, `g3-study-history-v1`, `g3-practice-days-v1`, and `g3-parent-pin`. Lessons the child has opened are stored only in `g3-lessons-seen-v1`. Nothing from a lesson is sent to Supabase.

The browser library is the vendored file `assets/supabase.js` (`@supabase/supabase-js` 2.120.0). The page does not load it from a CDN.

### Publishable key

The project URL and the publishable key are in `assets/supabase-config.js`. That key is the public client key. Do not replace it with the secret key or the service_role key, and do not put those in Netlify environment variables for this static site.

### Apply the profiles table

`supabase/migrations/0001_profiles.sql` has been applied in the SQL editor for this project. The site does not run it. The table stores `id`, `parent_id`, `first_name`, and `created_at`. Row level security lets the signed-in parent select, insert, update, and delete only rows where `parent_id` is their user id. Anonymous requests are denied.

### Supabase dashboard settings

In project `tefhwaibxjbvlkpkqtfj`:

- **Authentication → URL Configuration.** Site URL: `https://jackson-study.netlify.app/`. Redirect URLs:
  - `https://jackson-study.netlify.app/**`
  - `https://jacobcampebll.github.io/third-grade-math-quiz/**` (temporary, so the old iPad app can sign in during the overlap)
  - `http://127.0.0.1:8765/**`
  - `http://localhost:8765/**`
- **Authentication → Sign In / Providers → Email.** Leave Email on. Magic link is the default. Leave "Allow new users to sign up" on until the parent account exists, then turn it off so strangers cannot create accounts.
- **Email templates.** On the Free plan these stay locked unless custom SMTP is added. Leave the default magic-link message as it is. It contains a link and no numeric code.
- Do not enable anonymous sign-ins, phone sign-in, or other providers.
- Stay on the Free plan. Do not add a credit card or a paid add-on. A free project can pause after a week with no traffic. Local quizzes still work while it is paused.

### Later: scores for the signed-in child

Not in this change. The next step can save each answer for the active profile without changing the localStorage keys above. A row needs the profile id, the set id (`r1`, `r2`, `r3`, `r4`, `reading`, `vocab`), and the question id, because Round 1 and Round 2 both use ids such as `q1`. Also store `skill`, `style`, and `kind` from the question. Write the attempt on this iPad first, and upload it only when a session is online. The PIN and the streak stay on the device.

## Skill and style tags

Every question has a `skill` (what it practices) and a `style` (how it is presented). The quiz does not show these fields, and they do not change the answer, the score, or the saved local storage. Allowed values are `SKILLS` and `STYLES` in `assets/taxonomy.js`. `tests/taxonomy.test.js` fails if any question is missing either field or uses a value outside those lists. A new question file has to be added to that test.

Round 1 and Round 2 both use ids such as `q1`. Those are different questions. Anything that stores an attempt needs the set id along with the question id: `r1`, `r2`, `r3`, `r4`, `reading`, `vocab`.

`equivalent_sums`, `equivalent_differences`, and `fraction_of_a_whole` are skills added for items the starting list did not name (equal sums, equal differences, and the shaded eighths bar). `coordinate_grid` is the style for the static point-on-a-grid question.

### Skills

- `multiplication_facts` — a plain product, such as 7 × 6
- `commutative_property` — swapping factors, and the subtraction pairs that cannot swap
- `equivalent_products` — two products that match, or doubling both factors
- `equivalent_sums` — whether two sums are equal
- `equivalent_differences` — whether two differences are equal
- `missing_factor` — a blank factor
- `skip_counting` — a missing number in a count-by list
- `times_as_long` — a “times as long” comparison
- `equal_groups` — equal groups of objects or minutes
- `array_total` — how many cells are in a tile grid
- `unit_price` — the price of one item, or the cost of several at the same price
- `addition_missing_number` — a blank in an addition equation
- `subtraction_missing_number` — a blank in a subtraction equation
- `tenths_fraction_decimal` — tenths as a fraction and as a decimal
- `fraction_of_a_whole` — a shaded fraction other than tenths
- `factors` — the factors of a whole number
- `order_of_operations` — parentheses, then multiply and divide, then add and subtract
- `number_patterns` — the rule and the next term
- `multi_digit_multiplication` — a product such as 54 × 37
- `elapsed_time` — clock time after a number of minutes
- `rounding` — rounding to a named place
- `area` — area of a rectangle
- `coordinates` — an ordered pair on a grid
- `main_idea_purpose` — what a passage is doing, or why the author wrote it
- `key_detail` — a fact stated in the passage
- `sequence` — what comes first or last
- `text_evidence` — a sentence that supports an answer
- `vocab_in_context` — word meaning inside the reading passage
- `context_clues` — word meaning from a sentence
- `affixes` — prefixes and suffixes
- `stronger_words` — the strongest word in a set

### Styles

- `fact_fluency` — number pad, with no story and no figure
- `true_false` — true or false. A picture beside the sentence stays this style
- `word_problem` — a short story. The answer may be typed or chosen
- `equation_choice` — pick one symbolic answer: an equation, a claim about an equation, a factor list, a product, an order-of-operations result, or a rounded number
- `array_figure` — a sticker, stamp, tile, basket, or car figure
- `shaded_tenths_strip` — a bar split into 10 parts
- `number_line` — a tenths number line
- `shaded_fraction` — a shaded bar that is not tenths
- `symbol_conversion` — a fraction and a decimal with no figure
- `coordinate_grid` — a point on a coordinate grid
- `lesson` — the unscored “look at this” card
- `written_explain` — the child writes a sentence
- `passage_question` — a reading choice about the passage
- `context_sentence` — the stimulus is a sentence (a vocabulary meaning, or the two-word tap)
- `word_parts` — a prefix or suffix with no story sentence
- `stronger_word` — pick the strongest word

Tenths (`tenths_fraction_decimal`) is the skill that already uses several styles: shaded strip, number line, word problem (the cracker pack), symbol conversion, true or false, the lesson card, and a written sentence. A labeled tenths bar is `shaded_tenths_strip` because the figure is on the screen. `symbol_conversion` is the pair of items with no figure.

A priced array is `unit_price` with style `array_figure`. A tile count is `array_total` with that same style. Car and basket tables are `equal_groups` with `array_figure`. A “times as long” item stays `times_as_long` when a leaf or fish picture is shown. That picture is an illustration, so the style is `word_problem` or `equation_choice`.

The quiz does not import `assets/taxonomy.js`, and that file is not in the service worker shell. A later step that imports it from the app should add it to the shell and bump the cache name.
