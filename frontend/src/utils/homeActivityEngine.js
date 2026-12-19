import { getParentProgress } from "./parentProgressEngine";

export const HOME_ACTIVITIES = [
  {
    id: "letter-detective",
    title: "Letter Detective",
    skill: "letters",
    category: "Letter recognition",
    duration: "5 minutes",
    color: "sage",
    description: "Explore similar-looking letters together.",
    materials: "Paper and pencil",
    words: ["b", "d", "p", "q"],
    steps: [
      "Write the letters b, d, p and q on separate pieces of paper.",
      "Choose one letter and say its name together.",
      "Ask your child to find the matching letter.",
      "Trace the letter slowly while saying its name.",
      "Repeat with another letter if your child feels comfortable."
    ],
    tip: "Avoid rushing or repeatedly correcting mistakes. Model the correct letter gently."
  },
  {
    id: "sound-explorer",
    title: "Sound Explorer",
    skill: "phonics",
    category: "Sound recognition",
    duration: "5–10 minutes",
    color: "mist",
    description: "Discover the sounds hidden inside words.",
    materials: "No materials required",
    words: ["ship", "chair", "fish", "ring", "brush"],
    steps: [
      "Choose a word from the practice cards.",
      "Say the word slowly and naturally.",
      "Ask your child to identify its first sound.",
      "Explore other words containing the same sound.",
      "Repeat the word together."
    ],
    tip: "Focus on sounds rather than just letter names."
  },
  {
    id: "word-builder",
    title: "Word Builder",
    skill: "spelling",
    category: "Spelling",
    duration: "10 minutes",
    color: "amber",
    description: "Build words one letter at a time.",
    materials: "Paper or letter cards",
    words: ["plant", "light", "flower", "garden", "friend"],
    steps: [
      "Choose a practice word.",
      "Say the word together and discuss its meaning.",
      "Break the word into sounds or familiar spelling patterns.",
      "Build the word using written letters.",
      "Check the spelling together and try another word."
    ],
    tip: "Help your child notice spelling patterns instead of memorizing every word separately."
  },
  {
    id: "syllable-clap",
    title: "Clap the Word",
    skill: "decoding",
    category: "Word decoding",
    duration: "5 minutes",
    color: "clay",
    description: "Break longer words into smaller spoken parts.",
    materials: "No materials required",
    words: ["banana", "elephant", "computer", "beautiful", "adventure"],
    steps: [
      "Choose a word and say it naturally.",
      "Clap once for each syllable.",
      "Ask your child to repeat the word with you.",
      "Write the word and explore its smaller parts.",
      "Blend the parts together to read the complete word."
    ],
    tip: "Clapping helps explore syllables, but sounding out written words also needs explicit phonics practice."
  },
  {
    id: "memory-treasure",
    title: "Memory Treasure",
    skill: "memory",
    category: "Word recall",
    duration: "5–10 minutes",
    color: "sage",
    description: "Revisit familiar words through relaxed recall.",
    materials: "Paper and pencil",
    words: ["school", "water", "garden", "planet", "basket"],
    steps: [
      "Choose three familiar words.",
      "Read and discuss each word together.",
      "Cover the written words.",
      "Say a word and invite your child to write it.",
      "Reveal the word and compare together.",
      "Revisit the same words another day."
    ],
    tip: "Keep the number of words manageable. Forgetting is a normal part of learning."
  },
  {
    id: "story-together",
    title: "Story Together",
    skill: "comprehension",
    category: "Reading comprehension",
    duration: "10–15 minutes",
    color: "mist",
    description: "Explore stories through reading and conversation.",
    materials: "A short story or the sample passage",
    words: ["garden", "seed", "sunlight", "flower"],
    passage:
      "Maya planted a small seed in her garden. Every morning, she watered it. After several days, a tiny green leaf appeared. Maya was excited to watch her plant grow.",
    questions: [
      {
        question: "What did Maya plant?",
        answer: "A small seed."
      },
      {
        question: "What did she do every morning?",
        answer: "She watered the seed."
      },
      {
        question: "Why was Maya excited?",
        answer: "She saw her plant beginning to grow."
      }
    ],
    steps: [
      "Read the story together or take turns reading.",
      "Discuss unfamiliar words.",
      "Ask your child to explain what happened.",
      "Explore the discussion questions.",
      "Invite your child to imagine what happens next."
    ],
    tip: "Listening comprehension and independent reading comprehension are different. Both deserve support."
  }
];

const JOURNAL_KEY = "nb-home-activity-journal";

export function getHomeJournal() {
  try {
    const records = JSON.parse(
      localStorage.getItem(JOURNAL_KEY) || "[]"
    );

    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

export function saveHomeActivity({
  activityId,
  experience,
  notes
}) {
  const activity = HOME_ACTIVITIES.find(
    item => item.id === activityId
  );

  if (!activity) {
    throw new Error("Activity not found.");
  }

  const entry = {
    id: globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random()}`,

    activityId,
    title: activity.title,
    skill: activity.skill,
    experience,
    notes: notes.trim(),
    date: new Date().toISOString()
  };

  const records = [entry, ...getHomeJournal()];

  localStorage.setItem(
    JOURNAL_KEY,
    JSON.stringify(records)
  );

  return entry;
}

export function deleteHomeActivity(id) {
  const records = getHomeJournal().filter(
    item => item.id !== id
  );

  localStorage.setItem(
    JOURNAL_KEY,
    JSON.stringify(records)
  );
}

export function getHomeRecommendations() {
  const progress = getParentProgress();

  const skills = progress.supportAreas.map(
    item => item.id
  );

  if (progress.nextActivity) {
    skills.push(progress.nextActivity.id);
  }

  const recommended = HOME_ACTIVITIES.filter(
    activity => skills.includes(activity.skill)
  );

  return recommended.length
    ? recommended
    : HOME_ACTIVITIES.filter(
        activity =>
          activity.skill === "phonics" ||
          activity.skill === "comprehension"
      );
}