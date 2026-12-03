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

Pushing to `main` runs the tests and publishes with GitHub Actions. The service worker cache name is versioned (`g3-study-v7`) so a new deploy can replace an old offline copy. `scripts/write-icons.py` rewrites the PNG icons in `assets/` if they need to be generated again.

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
