// Extra reading sets. These passages are a step harder than the first one,
// and they ask for inferences, themes, and figurative language.

function option(id, label) {
  return { id, label };
}

const KITE = `Priya had been planning her kite for three weeks. She had sketched it in the margins of her notebook: a red diamond with a tail of yellow ribbons. On the morning of the Harbor Kite Festival, she carried it up the hill as carefully as if it were made of glass.

The wind was strong and steady. All around her, kites leaped into the sky. Priya ran, let out the string, and watched her kite climb for one glorious second. Then it spun in a wild circle and dove nose-first into the grass.

She tried again. And again. Each time, the kite twirled like a falling leaf and crashed. A boy nearby laughed, and Priya's cheeks burned. She wanted to stuff the kite into the nearest trash can.

Instead, she sat down and made herself look at the problem the way a scientist would. What was different about the kites that were flying? She studied them one by one. Their tails were long, much longer than hers. She had trimmed her ribbons short so they would not tangle.

"Maybe the tail is not just a decoration," she muttered.

Priya dug through her backpack. No ribbon. But she did have the scarf her grandmother had knitted, the long green one she never wore because it itched. She tied it to the end of the tail and stood up. Her hands shook a little as she let out the string.

The kite wobbled. It tipped left, then right. Then the scarf swung down like an anchor, and the red diamond steadied and rose, higher than the trees, higher than the flagpole.

The boy who had laughed wandered over. His own kite lay in a heap of sticks and paper. "How did you fix it?" he asked.

Priya thought about his laugh. Then she looked at his crumpled kite and remembered how her own face had burned.

"Your tail is too short," she said. "Here. I'll show you."`;

const KITE_QUESTIONS = [
  {
    id: "kt1",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Priya carried her kite “as carefully as if it were made of glass.” What does this tell you?",
    choices: [
      option("kt1-matters", "The kite mattered a lot to her."),
      option("kt1-glass", "Part of the kite was made of glass."),
      option("kt1-heavy", "The kite was too heavy to carry."),
      option("kt1-late", "She was worried about being late."),
    ],
    answer: "kt1-matters",
    explanation: "People carry glass carefully because they do not want it to break. Priya worked on the kite for three weeks, so she treats it like something precious.",
  },
  {
    id: "kt2",
    skill: "vocab_in_context",
    style: "passage_question",
    kind: "choice",
    prompt: "The kite climbed for “one glorious second.” What does glorious mean here?",
    choices: [
      option("kt2-wonderful", "wonderful"),
      option("kt2-scary", "frightening"),
      option("kt2-long", "very long"),
      option("kt2-quiet", "quiet"),
    ],
    answer: "kt2-wonderful",
    explanation: "For that one second the kite was doing what Priya hoped it would do, so the moment felt wonderful.",
  },
  {
    id: "kt3",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Why did Priya's cheeks burn when the boy laughed?",
    choices: [
      option("kt3-embarrassed", "She felt embarrassed."),
      option("kt3-sun", "She had been in the sun too long."),
      option("kt3-running", "She was tired from running."),
      option("kt3-proud", "She felt proud of her kite."),
    ],
    answer: "kt3-embarrassed",
    explanation: "Her kite had just crashed again and someone laughed at it. A hot face is a clue that a person feels embarrassed.",
  },
  {
    id: "kt4",
    skill: "sequence",
    style: "passage_question",
    kind: "choice",
    prompt: "What did Priya do right after she wanted to throw the kite away?",
    choices: [
      option("kt4-study", "She sat down and studied the kites that were flying."),
      option("kt4-scarf", "She tied her scarf to the tail."),
      option("kt4-home", "She went home to get more ribbon."),
      option("kt4-boy", "She asked the boy for help."),
    ],
    answer: "kt4-study",
    explanation: "The story says, “Instead, she sat down and made herself look at the problem the way a scientist would.” The scarf came later.",
  },
  {
    id: "kt5",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "What did Priya notice about the kites that were flying well?",
    choices: [
      option("kt5-tails", "They had much longer tails than hers."),
      option("kt5-bigger", "They were much bigger than hers."),
      option("kt5-red", "They were all red diamonds."),
      option("kt5-string", "They had thicker string."),
    ],
    answer: "kt5-tails",
    explanation: "She saw that their tails were “long, much longer than hers.” She had trimmed her own ribbons short.",
  },
  {
    id: "kt6",
    skill: "figurative_language",
    style: "passage_question",
    kind: "choice",
    prompt: "“The scarf swung down like an anchor.” What does this comparison help you understand?",
    choices: [
      option("kt6-steady", "The scarf's weight held the kite steady."),
      option("kt6-metal", "The scarf was made of metal."),
      option("kt6-fell", "The scarf fell off and landed in the water."),
      option("kt6-sink", "The scarf made the kite sink to the ground."),
    ],
    answer: "kt6-steady",
    explanation: "An anchor keeps a boat from drifting around. The scarf did the same job for the kite, and right after that the kite “steadied and rose.”",
  },
  {
    id: "kt7",
    skill: "text_evidence",
    style: "passage_question",
    kind: "choice",
    prompt: "Which sentence best shows that Priya solves problems by thinking carefully?",
    choices: [
      option("kt7-scientist", "She sat down and made herself look at the problem the way a scientist would."),
      option("kt7-trash", "She wanted to stuff the kite into the nearest trash can."),
      option("kt7-wind", "The wind was strong and steady."),
      option("kt7-hands", "Her hands shook a little as she let out the string."),
    ],
    answer: "kt7-scientist",
    explanation: "A scientist looks closely and asks what is different. That sentence shows Priya choosing to think it through.",
  },
  {
    id: "kt8",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Why did Priya decide to help the boy, even though he had laughed at her?",
    choices: [
      option("kt8-remember", "She remembered how bad it felt when her own kite failed."),
      option("kt8-prize", "She wanted to win a prize for helping."),
      option("kt8-scarf", "She wanted him to give the scarf back."),
      option("kt8-told", "Her grandmother told her to help."),
    ],
    answer: "kt8-remember",
    explanation: "Before she answers him, she looks at his crumpled kite and remembers “how her own face had burned.” She knows how he feels.",
  },
  {
    id: "kt9",
    skill: "theme",
    style: "passage_question",
    kind: "choice",
    prompt: "Which lesson fits this story best?",
    choices: [
      option("kt9-observe", "When something fails, looking closely can show you how to fix it."),
      option("kt9-win", "Winning a contest is the most important thing."),
      option("kt9-buy", "It is better to buy a kite than to make one."),
      option("kt9-wind", "Never fly a kite on a windy day."),
    ],
    answer: "kt9-observe",
    explanation: "Priya did not fix the kite by trying the same thing again. She fixed it by studying what was different about the kites that worked.",
  },
  {
    id: "ktw1",
    skill: "theme",
    style: "written_explain",
    kind: "written",
    prompt: "Write a sentence or two that tells how Priya changed from the middle of the story to the end.",
    example: "In the middle Priya was embarrassed and wanted to quit, but at the end she was confident and kind enough to help the boy who laughed at her.",
  },
];

const OCTOPUS = `If animals held a contest for the best escape artist, the octopus would win easily. An octopus has no bones, no shell, and no claws to scare off its enemies. What it has instead is a set of clever tricks.

The first trick is disappearing. An octopus's skin is packed with thousands of tiny sacs of color. By squeezing or relaxing the muscles around these sacs, the octopus can change color in less than a second. It can match brown rocks, green seaweed, or pale sand. It can even make its skin bumpy or smooth to copy the texture of whatever is nearby. A hungry eel may swim right past without noticing a thing.

If hiding fails, the octopus has a second trick. It squirts a dark cloud of ink into the water. The ink works like a smoke screen. While the predator is confused, the octopus jets away by shooting water out of a tube in its body.

The third trick may be the most surprising. Because an octopus has no skeleton, it can squeeze through any opening that is bigger than its beak, which is the only hard part of its body. A large octopus can pour itself through a hole not much bigger than a coin. Octopuses in aquariums have been known to slip out of their tanks through gaps that looked far too small.

Even when a predator grabs hold of an arm, the octopus may not be finished. Some octopuses can let the arm break away and then escape. Over time, a new arm grows in its place.

Scientists think these tricks help explain why the octopus is so intelligent. An animal with no armor has to out-think its enemies instead of out-fighting them. The octopus could never be the strongest creature in the sea, so it became one of the smartest.`;

const OCTOPUS_QUESTIONS = [
  {
    id: "oc1",
    skill: "main_idea_purpose",
    style: "passage_question",
    kind: "choice",
    prompt: "What is the main idea of this passage?",
    choices: [
      option("oc1-tricks", "An octopus stays alive by using clever tricks instead of strength."),
      option("oc1-eels", "Eels are the most dangerous animals in the sea."),
      option("oc1-tanks", "Aquarium tanks should be built with smaller gaps."),
      option("oc1-ink", "Octopus ink is made of many colors."),
    ],
    answer: "oc1-tricks",
    explanation: "Every paragraph describes a different trick, and the last paragraph says the octopus has to out-think its enemies.",
  },
  {
    id: "oc2",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "How does an octopus change its color?",
    choices: [
      option("oc2-sacs", "It squeezes or relaxes muscles around tiny sacs of color."),
      option("oc2-ink", "It covers its skin with ink."),
      option("oc2-eat", "It eats seaweed and sand."),
      option("oc2-sun", "It waits for sunlight to warm its skin."),
    ],
    answer: "oc2-sacs",
    explanation: "The second paragraph says its skin is packed with sacs of color, and muscles around the sacs squeeze or relax.",
  },
  {
    id: "oc3",
    skill: "vocab_in_context",
    style: "passage_question",
    kind: "choice",
    prompt: "The octopus can “copy the texture of whatever is nearby.” What does texture mean?",
    choices: [
      option("oc3-feel", "how bumpy or smooth a surface is"),
      option("oc3-color", "how bright a color is"),
      option("oc3-size", "how big something is"),
      option("oc3-speed", "how fast something moves"),
    ],
    answer: "oc3-feel",
    explanation: "The same sentence says the octopus can make its skin “bumpy or smooth.” Those words describe texture.",
  },
  {
    id: "oc4",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Why might a hungry eel swim right past an octopus?",
    choices: [
      option("oc4-blend", "The octopus looks just like the rocks or sand around it."),
      option("oc4-fear", "Eels are afraid of octopuses."),
      option("oc4-full", "The eel is not really hungry."),
      option("oc4-fast", "The octopus is swimming too fast to catch."),
    ],
    answer: "oc4-blend",
    explanation: "The eel is hungry, so it would eat the octopus if it saw it. It swims past because the octopus matches the color and texture around it.",
  },
  {
    id: "oc5",
    skill: "figurative_language",
    style: "passage_question",
    kind: "choice",
    prompt: "“The ink works like a smoke screen.” What does the author mean?",
    choices: [
      option("oc5-hide", "The ink hides the octopus so it can get away."),
      option("oc5-fire", "The ink is hot like a fire."),
      option("oc5-smell", "The ink smells like smoke."),
      option("oc5-poison", "The ink puts the predator to sleep."),
    ],
    answer: "oc5-hide",
    explanation: "Smoke makes it hard to see. The dark ink does the same thing in the water, and the octopus jets away while the predator is confused.",
  },
  {
    id: "oc6",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "Why can an octopus squeeze through a very small opening?",
    choices: [
      option("oc6-skeleton", "It has no skeleton."),
      option("oc6-small", "It is a very small animal."),
      option("oc6-ink", "Its ink makes it slippery."),
      option("oc6-arms", "It leaves its arms behind."),
    ],
    answer: "oc6-skeleton",
    explanation: "The passage says, “Because an octopus has no skeleton, it can squeeze through any opening that is bigger than its beak.”",
  },
  {
    id: "oc7",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Why does the size of the beak decide which holes an octopus can fit through?",
    choices: [
      option("oc7-hard", "The beak is hard, so it cannot be squished smaller."),
      option("oc7-biggest", "The beak is the biggest part of its body."),
      option("oc7-breathe", "The octopus breathes through its beak."),
      option("oc7-sharp", "The beak cuts the hole to the right size."),
    ],
    answer: "oc7-hard",
    explanation: "The beak is “the only hard part of its body.” Soft parts can squeeze smaller, but a hard part stays the same size.",
  },
  {
    id: "oc8",
    skill: "text_structure",
    style: "passage_question",
    kind: "choice",
    prompt: "How did the author organize most of this passage?",
    choices: [
      option("oc8-list", "by describing the tricks one at a time: first, second, third"),
      option("oc8-story", "by telling a story about one octopus named in the passage"),
      option("oc8-compare", "by comparing octopuses with eels in every paragraph"),
      option("oc8-time", "by following an octopus from morning until night"),
    ],
    answer: "oc8-list",
    explanation: "Look for the signal words. The paragraphs begin with “The first trick,” “a second trick,” and “The third trick.”",
  },
  {
    id: "oc9",
    skill: "text_evidence",
    style: "passage_question",
    kind: "choice",
    prompt: "Which sentence best supports the idea that being soft and unprotected made the octopus smart?",
    choices: [
      option("oc9-armor", "An animal with no armor has to out-think its enemies instead of out-fighting them."),
      option("oc9-ink", "It squirts a dark cloud of ink into the water."),
      option("oc9-coin", "A large octopus can pour itself through a hole not much bigger than a coin."),
      option("oc9-arm", "Over time, a new arm grows in its place."),
    ],
    answer: "oc9-armor",
    explanation: "That sentence connects having no armor with needing to think. The other sentences only describe a trick.",
  },
  {
    id: "ocw1",
    skill: "text_evidence",
    style: "written_explain",
    kind: "written",
    prompt: "Which trick do you think helps an octopus the most? Write a sentence or two, and use a detail from the passage.",
    example: "I think changing color helps the most, because a predator like an eel swims right past and the octopus never has to run away at all.",
  },
];

const FLIGHT = `On a cold, windy morning in December 1903, a strange machine sat on the sand near Kitty Hawk, North Carolina. It looked like a giant box kite with two propellers. Its builders, Orville and Wilbur Wright, were not famous scientists. They were two brothers who owned a bicycle shop in Dayton, Ohio.

The Wrights had been fascinated by flight since they were boys. As adults, they read everything they could find about flying machines. They soon noticed a problem. Other inventors were working hard to build powerful engines, but few had figured out how to steer in the air. The brothers believed that control mattered more than power. A flying machine that could not be controlled would simply crash.

To solve the problem, they watched birds. They saw that birds tilt the tips of their wings to turn and to keep their balance. The brothers designed wings that could twist slightly in the same way. Then they tested their ideas, first with a kite and then with gliders. When their gliders did not behave the way the numbers in books said they should, the brothers built a wind tunnel in their shop and made their own measurements.

They chose Kitty Hawk for their experiments because it had steady winds for lift and soft sand for landings. Year after year, they traveled there to test their gliders. They crashed often, repaired their machines, and tried again.

On December 17, 1903, Orville lay flat on the lower wing of their new powered machine, the Flyer. The engine rattled, the propellers spun, and the Flyer lifted into the air. The flight lasted only twelve seconds and covered 120 feet, which is shorter than a large passenger jet is long. But it was the first time a powered airplane had carried a person in controlled flight. Before the day ended, Wilbur had stayed in the air for 59 seconds.

The brothers' success did not come from luck. It came from careful observation, patient testing, and a refusal to quit.`;

const FLIGHT_QUESTIONS = [
  {
    id: "fl1",
    skill: "main_idea_purpose",
    style: "passage_question",
    kind: "choice",
    prompt: "What is the main idea of this passage?",
    choices: [
      option("fl1-work", "The Wright brothers learned to fly through careful study, testing, and not giving up."),
      option("fl1-luck", "The Wright brothers were lucky on a windy day."),
      option("fl1-bikes", "Bicycle shops were important businesses in Ohio."),
      option("fl1-birds", "Birds are better at flying than airplanes are."),
    ],
    answer: "fl1-work",
    explanation: "The last paragraph says it directly: their success “did not come from luck” but from observation, testing, and refusing to quit.",
  },
  {
    id: "fl2",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "What problem did the brothers notice that other inventors were not solving?",
    choices: [
      option("fl2-steer", "how to steer a machine in the air"),
      option("fl2-engine", "how to build a powerful engine"),
      option("fl2-sand", "how to find soft sand"),
      option("fl2-money", "how to pay for materials"),
    ],
    answer: "fl2-steer",
    explanation: "Other inventors worked on powerful engines, “but few had figured out how to steer in the air.”",
  },
  {
    id: "fl3",
    skill: "vocab_in_context",
    style: "passage_question",
    kind: "choice",
    prompt: "The Wrights “had been fascinated by flight since they were boys.” What does fascinated mean?",
    choices: [
      option("fl3-interested", "very interested"),
      option("fl3-afraid", "very afraid"),
      option("fl3-confused", "confused"),
      option("fl3-bored", "bored"),
    ],
    answer: "fl3-interested",
    explanation: "The next sentence says they read everything they could find about flying machines. People do that when they are very interested.",
  },
  {
    id: "fl4",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "What did the brothers learn from watching birds?",
    choices: [
      option("fl4-tilt", "Birds tilt the tips of their wings to turn and balance."),
      option("fl4-flap", "Birds flap faster when the wind is strong."),
      option("fl4-sand", "Birds like to land on soft sand."),
      option("fl4-light", "Birds have very light bones."),
    ],
    answer: "fl4-tilt",
    explanation: "The third paragraph says birds tilt their wingtips to turn and keep their balance, and the brothers designed wings that could twist the same way.",
  },
  {
    id: "fl5",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "What does building their own wind tunnel show about the brothers?",
    choices: [
      option("fl5-check", "They checked facts for themselves instead of trusting numbers that did not work."),
      option("fl5-rich", "They had more money than other inventors."),
      option("fl5-books", "They did not like to read books."),
      option("fl5-quit", "They had decided to stop testing gliders."),
    ],
    answer: "fl5-check",
    explanation: "Their gliders did not match the numbers in books, so they made their own measurements. They wanted proof, not guesses.",
  },
  {
    id: "fl6",
    skill: "key_detail",
    style: "passage_question",
    kind: "choice",
    prompt: "Why did the brothers choose Kitty Hawk?",
    choices: [
      option("fl6-wind", "It had steady winds and soft sand."),
      option("fl6-shop", "It was close to their bicycle shop."),
      option("fl6-warm", "It was warm all year."),
      option("fl6-crowd", "Large crowds could come and watch."),
    ],
    answer: "fl6-wind",
    explanation: "The passage says Kitty Hawk “had steady winds for lift and soft sand for landings.”",
  },
  {
    id: "fl7",
    skill: "text_evidence",
    style: "passage_question",
    kind: "choice",
    prompt: "Which sentence best shows that the brothers did not give up easily?",
    choices: [
      option("fl7-crash", "They crashed often, repaired their machines, and tried again."),
      option("fl7-kite", "It looked like a giant box kite with two propellers."),
      option("fl7-shop", "They were two brothers who owned a bicycle shop in Dayton, Ohio."),
      option("fl7-flat", "Orville lay flat on the lower wing of their new powered machine, the Flyer."),
    ],
    answer: "fl7-crash",
    explanation: "Crashing, repairing, and trying again is what not giving up looks like.",
  },
  {
    id: "fl8",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "Why does the author compare the first flight to the length of a passenger jet?",
    choices: [
      option("fl8-short", "to help readers picture how short the flight was"),
      option("fl8-jet", "to show that the Flyer was a kind of jet"),
      option("fl8-fast", "to show how fast the Flyer went"),
      option("fl8-big", "to prove the Flyer was bigger than a jet"),
    ],
    answer: "fl8-short",
    explanation: "120 feet is hard to picture. Saying it is shorter than a jet is long helps you see that the flight was tiny.",
  },
  {
    id: "fl9",
    skill: "inference",
    style: "passage_question",
    kind: "choice",
    prompt: "The first flight lasted only twelve seconds. Why was it still so important?",
    choices: [
      option("fl9-first", "It proved that people could fly a powered airplane and control it."),
      option("fl9-long", "It was the longest flight anyone made that year."),
      option("fl9-engine", "It used the most powerful engine ever built."),
      option("fl9-crowd", "Thousands of people were there to see it."),
    ],
    answer: "fl9-first",
    explanation: "It was “the first time a powered airplane had carried a person in controlled flight.” Being first is what mattered, not how long it lasted.",
  },
  {
    id: "flw1",
    skill: "inference",
    style: "written_explain",
    kind: "written",
    prompt: "The brothers believed that control mattered more than power. Write a sentence or two that explains why.",
    example: "They believed control mattered more because a flying machine that cannot be steered will crash, no matter how strong its engine is.",
  },
];

// The right answer is written first in each list above. This moves it so the
// position changes from question to question, the same way every time.
const SLOTS = [2, 0, 3, 1, 3, 1, 0, 2, 1];

function placed(questions) {
  return questions.map((question, index) => {
    if (question.kind !== "choice") return question;
    const [right, ...rest] = question.choices;
    const slot = SLOTS[index % SLOTS.length];
    return { ...question, choices: [...rest.slice(0, slot), right, ...rest.slice(slot)] };
  });
}

export const PASSAGE_SETS = [
  {
    id: "rp2",
    storageKey: "g3-reading-p2",
    label: "Story",
    title: "The Kite That Would Not Fly",
    intro: "A story about a kite festival. 9 are scored, and 1 asks for a sentence. Some answers are not written in the story. You have to work them out from clues.",
    passage: KITE,
    questions: placed(KITE_QUESTIONS),
  },
  {
    id: "rp3",
    storageKey: "g3-reading-p3",
    label: "Science",
    title: "The Escape Artist of the Sea",
    intro: "A science article about octopuses. 9 are scored, and 1 asks for a sentence.",
    passage: OCTOPUS,
    questions: placed(OCTOPUS_QUESTIONS),
  },
  {
    id: "rp4",
    storageKey: "g3-reading-p4",
    label: "History",
    title: "Twelve Seconds That Changed the World",
    intro: "A history article about the first airplane flight. 9 are scored, and 1 asks for a sentence.",
    passage: FLIGHT,
    questions: placed(FLIGHT_QUESTIONS),
  },
];
