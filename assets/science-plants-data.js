// Original practice for Jackson's plants science test. Not the teacher's review quiz.
// `when` is a date placeholder. Jake has not confirmed the test day.

export const SCIENCE_CARDS = [
  {
    id: 1,
    q: "A bean is wrapped in a damp paper towel and tucked into a dark, warm drawer. Can that seed still start to grow even though no light reaches it?",
    a: "True",
    type: "true-false",
    choices: [
      "True",
      "False"
    ],
    notes: "Germination needs warmth, air, and water. Light is not required."
  },
  {
    id: 2,
    q: "A seed already has warmth and air, but it is sitting on a bone-dry napkin. What is it still missing before it can sprout?",
    a: "water",
    type: "fill-in",
    choices: [
      "light",
      "soil",
      "seeds"
    ],
    accept: [
      "water",
      "moisture"
    ]
  },
  {
    id: 3,
    q: "A seed must sit in bright sunlight, or it cannot begin to sprout.",
    a: "False",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 4,
    q: "Which three things does a seed need before it can germinate?",
    a: "warmth, air, and water",
    type: "multiple-choice",
    choices: [
      "light, warmth, and air",
      "soil, light, and wind",
      "flowers, sunlight, and carbon dioxide"
    ],
    accept: [
      "warmth, air, and water",
      "air, water, and warmth",
      "water, warmth, and air",
      "warmth, water, and air",
      "water, air, and warmth",
      "air, warmth, and water"
    ]
  },
  {
    id: 5,
    q: "Look at this sprouting list: warmth, air, and light. Which word does not belong?",
    a: "light",
    type: "multiple-choice",
    choices: [
      "warmth",
      "air",
      "water"
    ],
    accept: [
      "light",
      "sunlight",
      "sunshine"
    ],
    notes: "The correct sprouting list is warmth, air, and water. Light is the odd word out."
  },
  {
    id: 6,
    q: "Which part of a plant soaks up water and minerals from the dirt around it?",
    a: "roots",
    type: "fill-in",
    choices: [
      "leaves",
      "flower",
      "stem"
    ],
    accept: [
      "roots",
      "the roots",
      "root",
      "the root"
    ]
  },
  {
    id: 7,
    q: "Besides water, what else do the roots pick up from the soil to help the plant?",
    a: "nutrients",
    type: "fill-in",
    choices: [
      "oxygen",
      "sunlight",
      "seeds"
    ],
    accept: [
      "nutrients",
      "nutrient",
      "minerals",
      "mineral"
    ]
  },
  {
    id: 8,
    q: "Which part of a plant is like a hallway, carrying water and nutrients to the other parts?",
    a: "stem",
    type: "fill-in",
    choices: [
      "roots",
      "flower",
      "leaves"
    ],
    accept: [
      "stem",
      "the stem",
      "stalk",
      "the stalk"
    ]
  },
  {
    id: 9,
    q: "Which part of a plant works like a kitchen, making the plant's food?",
    a: "leaves",
    type: "fill-in",
    choices: [
      "roots",
      "stem",
      "flower"
    ],
    accept: [
      "leaves",
      "the leaves",
      "leaf",
      "the leaf"
    ]
  },
  {
    id: 10,
    q: "If you wanted to find a plant's seeds, where would you look first?",
    a: "the flower",
    type: "multiple-choice",
    choices: [
      "the roots",
      "the stem",
      "the soil only"
    ],
    accept: [
      "the flower",
      "flower",
      "flowers",
      "in the flower"
    ]
  },
  {
    id: 11,
    q: "The stem's job is to make the plant's food, just like a kitchen.",
    a: "False",
    type: "true-false",
    choices: [
      "True",
      "False"
    ],
    notes: "Leaves make the food. The stem carries water and nutrients."
  },
  {
    id: 12,
    q: "A plant does not go to the store for lunch. What do its green leafy parts create so the plant can grow?",
    a: "food",
    type: "fill-in",
    choices: [
      "soil",
      "seeds",
      "carbon dioxide"
    ],
    accept: [
      "food"
    ]
  },
  {
    id: 13,
    q: "A green plant uses sunshine, water, and a gas from the air to make food. What is that food-making process called?",
    a: "photosynthesis",
    type: "fill-in",
    choices: [
      "germination",
      "adaptation",
      "evolution"
    ],
    accept: [
      "photosynthesis"
    ]
  },
  {
    id: 14,
    q: "Sunshine and water help a plant make food. What gas from the air does the plant also need?",
    a: "carbon dioxide",
    type: "fill-in",
    choices: [
      "oxygen",
      "helium",
      "nitrogen"
    ],
    accept: [
      "carbon dioxide",
      "CO2",
      "co2",
      "carbon di oxide"
    ]
  },
  {
    id: 15,
    q: "While a plant is making food, it also lets out a gas that people and animals breathe. What gas is that?",
    a: "oxygen",
    type: "fill-in",
    choices: [
      "carbon dioxide",
      "helium",
      "steam"
    ],
    accept: [
      "oxygen",
      "O2",
      "o2"
    ]
  },
  {
    id: 16,
    q: "A plant makes its food in its green, flat parts. What are those parts called?",
    a: "leaves",
    type: "fill-in",
    choices: [
      "roots",
      "stem",
      "flower"
    ],
    accept: [
      "leaves",
      "the leaves",
      "leaf",
      "the leaf"
    ]
  },
  {
    id: 17,
    q: "A plant can make its food in the stalk that holds it up, the same way it does in its green leafy parts.",
    a: "False",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 18,
    q: "To make food, a plant uses sunshine, water, and a gas from the air.",
    a: "True",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 19,
    q: "Jackson covers every leaf with foil so no sunshine can reach them. The plant can still make food the usual way.",
    a: "False",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 20,
    q: "Put these steps of photosynthesis in the right order.",
    a: "Sunshine is caught by the leaves, giving the plant energy. Little pores under the leaves let a gas called carbon dioxide come inside. Water the roots pulled from the soil is used while the plant makes food. Those little pores let oxygen out into the air.",
    type: "order",
    choices: [
      "Those little pores let oxygen out into the air. Sunshine is caught by the leaves, giving the plant energy. Water the roots pulled from the soil is used while the plant makes food. Little pores under the leaves let a gas called carbon dioxide come inside.",
      "Water the roots pulled from the soil is used while the plant makes food. Those little pores let oxygen out into the air. Sunshine is caught by the leaves, giving the plant energy. Little pores under the leaves let a gas called carbon dioxide come inside.",
      "Little pores under the leaves let a gas called carbon dioxide come inside. Those little pores let oxygen out into the air. Sunshine is caught by the leaves, giving the plant energy. Water the roots pulled from the soil is used while the plant makes food."
    ],
    parts: [
      "Sunshine is caught by the leaves, giving the plant energy.",
      "Little pores under the leaves let a gas called carbon dioxide come inside.",
      "Water the roots pulled from the soil is used while the plant makes food.",
      "Those little pores let oxygen out into the air."
    ],
    accept: [
      "Sunshine is caught by the leaves, giving the plant energy. Little pores under the leaves let a gas called carbon dioxide come inside. Water the roots pulled from the soil is used while the plant makes food. Those little pores let oxygen out into the air."
    ],
    notes: "Prefer a drag-or-tap-to-order UI using `parts` (already in the correct order). Pick-it can use `a` plus the 3 scrambled `choices`. Order matches the class teaching: sunlight, carbon dioxide in, water used to make food, oxygen out."
  },
  {
    id: 21,
    q: "Which view says God designed plants so they can adjust to the places they grow?",
    a: "Biblical view",
    type: "multiple-choice",
    choices: [
      "Evolutionary view",
      "Neither view",
      "Both views"
    ],
    accept: [
      "Biblical view",
      "Biblical",
      "the Biblical view",
      "biblical",
      "biblical view",
      "Bible"
    ]
  },
  {
    id: 22,
    q: "Which view teaches that an oak stays an oak kind, and does not slowly become a totally different kind of plant?",
    a: "Biblical view",
    type: "multiple-choice",
    choices: [
      "Evolutionary view",
      "Neither view",
      "Both views"
    ],
    accept: [
      "Biblical view",
      "Biblical",
      "the Biblical view",
      "biblical",
      "biblical view",
      "Bible"
    ]
  },
  {
    id: 23,
    q: "Which view says little differences from parent plants get handed down, and after a huge stretch of time one kind can become a brand-new kind?",
    a: "Evolutionary view",
    type: "multiple-choice",
    choices: [
      "Biblical view",
      "Neither view",
      "Both views"
    ],
    accept: [
      "Evolutionary view",
      "Evolutionary",
      "the Evolutionary view",
      "evolution",
      "evolutionary",
      "evolutionary view"
    ]
  },
  {
    id: 24,
    q: "A classmate says today's apple trees started out as rose bushes a very long time ago. Which view of adaptation is that classmate using?",
    a: "Evolutionary view",
    type: "multiple-choice",
    choices: [
      "Biblical view",
      "Neither view",
      "Both views"
    ],
    accept: [
      "Evolutionary view",
      "Evolutionary",
      "the Evolutionary view",
      "evolution",
      "evolutionary",
      "evolutionary view"
    ]
  },
  {
    id: 25,
    q: "In the biblical view, a tomato plant might grow a little differently in a new garden, but it is still a tomato kind.",
    a: "True",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 26,
    q: "The evolutionary view says one kind of plant can, after a huge stretch of time, turn into a completely different kind.",
    a: "True",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  },
  {
    id: 27,
    q: "A cactus grows a thicker skin in a dry desert, but it is still a cactus. Which view says God built that kind of ability into plants from the start?",
    a: "Biblical view",
    type: "multiple-choice",
    choices: [
      "Evolutionary view",
      "Neither view",
      "Both views"
    ],
    accept: [
      "Biblical view",
      "Biblical",
      "the Biblical view",
      "biblical",
      "biblical view",
      "Bible"
    ]
  },
  {
    id: 28,
    q: "Besides nutrients, what liquid does the stem carry up and down the plant?",
    a: "water",
    type: "fill-in",
    choices: [
      "oxygen",
      "sunlight",
      "seeds"
    ],
    accept: [
      "water"
    ]
  },
  {
    id: 29,
    q: "Mia plants two seeds. One is warm, damp, and has air, but sits in a dark closet. The other is warm and has air, but the soil is completely dry, and it sits in the sun. Which seed is more likely to sprout?",
    a: "the seed in the closet",
    type: "multiple-choice",
    choices: [
      "the dry seed in the sun",
      "neither seed",
      "both will sprout equally well"
    ],
    accept: [
      "the seed in the closet",
      "the one in the closet",
      "the closet seed",
      "the damp seed in the closet",
      "the damp one",
      "the dark closet seed"
    ],
    notes: "The closet seed has warmth, air, and water. Light is not needed. The sunny seed is missing water."
  },
  {
    id: 30,
    q: "A plant has plenty of sunlight and water, but it is sealed in a jar with no carbon dioxide. Can it still make food the usual way?",
    a: "False",
    type: "true-false",
    choices: [
      "True",
      "False"
    ]
  }
];

export const SCIENCE_DECK = {
  id: "plants",
  title: "Plants",
  subject: "Science",
  kickerLabel: "Science",
  testDate: "2026-12-04",
  when: "Friday, December 4, 2026",
  storageKey: "g3-science-plants-v1",
  input: "text",
  tone: "green",
  art: "plant",
  mark: "SCIENCE",
  prefix: "science",
  cardNoun: "Science Card",
  cards: SCIENCE_CARDS,
};
