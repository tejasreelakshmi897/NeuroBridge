const STORAGE_KEY = "nb-word-memory";

export const SKILLS = [
  {
    id: "letters",
    name: "Letter recognition",
    description: "Recognizing letters and their shapes",
    game: "Letter Kingdom"
  },
  {
    id: "phonics",
    name: "Sound patterns",
    description: "Connecting letters with sounds",
    game: "Echo Forest"
  },
  {
    id: "decoding",
    name: "Word decoding",
    description: "Breaking words into smaller parts",
    game: "Syllable Mountains"
  },
  {
    id: "spelling",
    name: "Spelling",
    description: "Building words in the correct order",
    game: "Word Village"
  },
  {
    id: "memory",
    name: "Word recall",
    description: "Remembering previously learned words",
    game: "Memory Island"
  },
  {
    id: "comprehension",
    name: "Comprehension",
    description: "Understanding the meaning of text",
    game: "Story Castle"
  }
];

export function getWordMemory() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveWordMemory(words) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(words)
  );
}

export function analyzeWordPattern(word) {
  const clean = word.toLowerCase();

  const patterns = [];
  const skills = ["spelling", "memory"];

  if (/[bdpq]/.test(clean)) {
    patterns.push("Similar letter shapes");
    skills.push("letters");
  }

  if (/sh|ch|th|ph|wh|ng|ck/.test(clean)) {
    patterns.push("Letter-sound combinations");
    skills.push("phonics");
  }

  if (/ai|ea|ee|oa|oo|ou|ie/.test(clean)) {
    patterns.push("Vowel combinations");
    skills.push("phonics");
  }

  if (/(.)\1/.test(clean)) {
    patterns.push("Repeated letters");
  }

  if (clean.length >= 7) {
    patterns.push("Long word");
    skills.push("decoding");
  }

  if (/tion$|sion$|ment$|ness$|ing$/.test(clean)) {
    patterns.push("Common word ending");
    skills.push("decoding");
  }

  if (patterns.length === 0) {
    patterns.push("General word practice");
  }

  return {
    word: clean,
    patterns,
    skills: [...new Set(skills)]
  };
}

export function calculatePriority(item) {
  const mastery = Number(item.mastery) || 0;
  const attempts = Number(item.practiceCount) || 0;

  const due =
    !item.nextReview ||
    new Date(item.nextReview).getTime() <= Date.now();

  let priority = (100 - mastery) * 0.6;

  if (due) priority += 25;
  if (attempts === 0) priority += 15;

  return Math.min(100, Math.round(priority));
}

export function getPracticeQueue() {
  return getWordMemory()
    .map((item) => ({
      ...item,
      ...analyzeWordPattern(item.word),
      priority: calculatePriority(item)
    }))
    .sort((a, b) => b.priority - a.priority);
}

export function getDueWords() {
  return getPracticeQueue().filter(
    (item) =>
      !item.nextReview ||
      new Date(item.nextReview).getTime() <= Date.now()
  );
}

export function recordPractice(word, skill, correct) {
  const words = getWordMemory();

  const index = words.findIndex(
    (item) => item.word === word
  );

  if (index === -1) return null;

  if (!SKILLS.some((item) => item.id === skill)) {
    return null;
  }

  const item = words[index];

  const previousMastery =
    Number(item.mastery) || 0;

  const mastery = Math.max(
    0,
    Math.min(
      100,
      previousMastery + (correct ? 15 : -10)
    )
  );

  const streak = correct
    ? (item.streak || 0) + 1
    : 0;

  const intervals = [0, 1, 3, 7, 14, 30];

  const interval = correct
    ? intervals[
        Math.min(streak, intervals.length - 1)
      ]
    : 0;

  const nextReview = new Date(
    Date.now() + interval * 86400000
  ).toISOString();

  const history = [
    ...(item.history || []),
    {
      skill,
      correct: Boolean(correct),
      date: new Date().toISOString()
    }
  ];

  const updated = {
    ...item,
    mastery,
    streak,
    practiceCount:
      (item.practiceCount || 0) + 1,
    correctCount:
      (item.correctCount || 0) + (correct ? 1 : 0),
    lastPracticed: new Date().toISOString(),
    nextReview,
    history
  };

  words[index] = updated;

  saveWordMemory(words);

  return updated;
}

export function getLearningProfile() {
  const words = getWordMemory();

  const skills = SKILLS.map((skill) => {
    const relatedWords = words.filter((item) =>
      analyzeWordPattern(item.word)
        .skills.includes(skill.id)
    );

    const attempts = words.flatMap((item) =>
      (item.history || []).filter(
        (entry) => entry.skill === skill.id
      )
    );

    const correct = attempts.filter(
      (entry) => entry.correct
    ).length;

    const score = attempts.length
      ? Math.round(
          (correct / attempts.length) * 100
        )
      : null;

    return {
      ...skill,
      relatedWords: relatedWords.length,
      attempts: attempts.length,
      score
    };
  });

  const practiced = words.filter(
    (item) => item.practiceCount > 0
  );

  const averageMastery = practiced.length
    ? Math.round(
        practiced.reduce(
          (sum, item) => sum + (item.mastery || 0),
          0
        ) / practiced.length
      )
    : null;

  return {
    totalWords: words.length,
    practicedWords: practiced.length,
    masteredWords: words.filter(
      (item) =>
        item.mastery >= 85 &&
        item.practiceCount >= 6
    ).length,
    dueWords: getDueWords().length,
    averageMastery,
    totalAttempts: words.reduce(
      (sum, item) =>
        sum + (item.practiceCount || 0),
      0
    ),
    skills
  };
}

export function getRecommendations() {
  const queue = getDueWords();

  const recommendations = SKILLS.map((skill) => {
    const words = queue.filter((item) =>
      item.skills.includes(skill.id)
    );

    return {
      ...skill,
      words: words.slice(0, 5),
      priority: words.length
        ? Math.round(
            words.reduce(
              (sum, item) => sum + item.priority,
              0
            ) / words.length
          )
        : 0
    };
  });

  return recommendations
    .filter((item) => item.words.length > 0)
    .sort((a, b) => b.priority - a.priority);
}