export const screeningQuestions = [
  {
    skill: "letters",
    question: "Choose the letter that matches this letter.",
    display: "b",
    options: ["d", "p", "b", "q"],
    answer: 2
  },
  {
    skill: "letters",
    question: "Choose the matching letter.",
    display: "m",
    options: ["n", "m", "w", "h"],
    answer: 1
  },
  {
    skill: "phonics",
    question: "Which letters represent the beginning sound?",
    audio: "ship",
    options: ["ch", "sh", "th", "ph"],
    answer: 1
  },
  {
    skill: "phonics",
    question: "Which letters represent the beginning sound?",
    audio: "chair",
    options: ["sh", "wh", "ch", "th"],
    answer: 2
  },
  {
    skill: "spelling",
    question: "Listen and choose the correct spelling.",
    audio: "flower",
    options: ["flwer", "flowre", "flower", "folwer"],
    answer: 2
  },
  {
    skill: "spelling",
    question: "Listen and choose the correct spelling.",
    audio: "garden",
    options: ["garden", "gardne", "graden", "gardan"],
    answer: 0
  },
  {
    skill: "decoding",
    question: "Choose the correct syllable combination.",
    display: "banana",
    options: [
      "ban-an-a",
      "ba-na-na",
      "b-anana",
      "bana-n-a"
    ],
    answer: 1
  },
  {
    skill: "decoding",
    question: "Choose the correct syllable combination.",
    display: "computer",
    options: [
      "comp-ut-er",
      "co-mput-er",
      "com-pu-ter",
      "comput-er"
    ],
    answer: 2
  },
  {
    skill: "memory",
    question: "Listen and identify the word you heard.",
    audio: "planet",
    options: ["plant", "plate", "planet", "plain"],
    answer: 2
  },
  {
    skill: "memory",
    question: "Listen and identify the word you heard.",
    audio: "basket",
    options: ["basket", "blanket", "biscuit", "bucket"],
    answer: 0
  },
  {
    skill: "comprehension",
    passage:
      "Riya watered her plant every morning. She kept it near a sunny window.",
    question: "Where did Riya keep her plant?",
    options: [
      "Inside a cupboard",
      "Near a window",
      "Under her bed",
      "Inside a bag"
    ],
    answer: 1
  },
  {
    skill: "comprehension",
    passage:
      "Aman carried an umbrella because dark clouds filled the sky.",
    question: "Why did Aman carry an umbrella?",
    options: [
      "He expected rain",
      "He wanted to sleep",
      "He was playing football",
      "He wanted to read"
    ],
    answer: 0
  }
];

const skills = [
  {
    id: "letters",
    name: "Letter recognition",
    game: "Letter Kingdom"
  },
  {
    id: "phonics",
    name: "Sound patterns",
    game: "Echo Forest"
  },
  {
    id: "spelling",
    name: "Spelling",
    game: "Word Village"
  },
  {
    id: "decoding",
    name: "Word decoding",
    game: "Syllable Mountains"
  },
  {
    id: "memory",
    name: "Spoken word recognition",
    game: "Memory Island"
  },
  {
    id: "comprehension",
    name: "Comprehension",
    game: "Story Castle"
  }
];

export function analyzeScreening(answers) {
  const results = skills.map(skill => {
    const records = answers.filter(
      item =>
        item.skill === skill.id &&
        !item.skipped
    );

    const correct = records.filter(
      item => item.correct
    ).length;

    const total = records.length;

    const score = total
      ? Math.round(correct / total * 100)
      : null;

    return {
      ...skill,
      correct,
      total,
      score,

      status:
        score === null
          ? "Not assessed"
          : score < 100
            ? "Explore more practice"
            : "Good start"
    };
  });

  const recommendations = results
    .filter(
      item =>
        item.score !== null &&
        item.score < 100
    )
    .sort((a, b) => a.score - b.score);

  return {
    date: new Date().toISOString(),
    results,
    recommendations,
    answered: answers.filter(
      item => !item.skipped
    ).length,
    totalQuestions: screeningQuestions.length
  };
}

export function saveScreening(result) {
  localStorage.setItem(
    "nb-screening-result",
    JSON.stringify(result)
  );
}

export function getScreening() {
  try {
    return JSON.parse(
      localStorage.getItem(
        "nb-screening-result"
      ) || "null"
    );
  } catch {
    return null;
  }
}