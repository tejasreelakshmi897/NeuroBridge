export const scenarios = [
  {
    id: "slow-reading",
    title: "Slow or difficult reading",
    description: "The student takes longer to read passages.",
    barrier: "Word decoding and reading fluency",
    skill: "decoding",
    game: "Syllable Mountains",
    tool: "NeuroLens and NeuroVoice",
    strategies: [
      "Break long passages into smaller sections.",
      "Provide additional reading time.",
      "Teach unfamiliar word patterns explicitly.",
      "Use guided reading before independent practice."
    ],
    avoid: "Do not pressure the student to read faster in front of classmates.",
    activity: "Practice decoding five words, then try unfamiliar words with similar patterns.",
    measure: "Compare independent reading accuracy on equivalent unfamiliar passages."
  },
  {
    id: "spelling",
    title: "Frequent spelling difficulties",
    description: "The student struggles to spell familiar words.",
    barrier: "Sound-to-letter mapping and spelling",
    skill: "spelling",
    game: "Word Village",
    tool: "Learning DNA",
    strategies: [
      "Teach spelling patterns explicitly.",
      "Break words into sounds and syllables.",
      "Provide cumulative spelling practice.",
      "Give specific and supportive feedback."
    ],
    avoid: "Do not assume spelling mistakes indicate a lack of effort.",
    activity: "Practice five words sharing a spelling pattern.",
    measure: "Check independent spelling of new words with the same pattern."
  },
  {
    id: "sounds",
    title: "Difficulty connecting letters and sounds",
    description: "The student struggles to decode unfamiliar words.",
    barrier: "Phonological awareness and phonics",
    skill: "phonics",
    game: "Echo Forest",
    tool: "NeuroScreen",
    strategies: [
      "Teach letter-sound relationships systematically.",
      "Practice identifying individual sounds.",
      "Model blending sounds into words.",
      "Review previously taught sound patterns."
    ],
    avoid: "Avoid relying entirely on guessing words from pictures.",
    activity: "Identify and blend sounds in simple words.",
    measure: "Check decoding of unfamiliar words using taught sound patterns."
  },
  {
    id: "letters",
    title: "Confusion between letters",
    description: "The student sometimes confuses similar letters.",
    barrier: "Letter recognition",
    skill: "letters",
    game: "Letter Kingdom",
    tool: "NeuroScreen",
    strategies: [
      "Teach distinguishing letter features explicitly.",
      "Use tracing and spoken letter names.",
      "Provide repeated practice without time pressure.",
      "Observe whether difficulties persist."
    ],
    avoid: "Letter reversals alone do not establish dyslexia.",
    activity: "Identify and form similar-looking letters.",
    measure: "Check accurate letter identification without prompts."
  },
  {
    id: "recall",
    title: "Difficulty recalling learned words",
    description: "Previously practiced words are difficult to recall.",
    barrier: "Word retrieval and retention",
    skill: "memory",
    game: "Memory Island",
    tool: "Personal Word Memory",
    strategies: [
      "Use spaced practice across several days.",
      "Connect words with their sounds and meanings.",
      "Review a manageable number of words.",
      "Encourage retrieval before showing the answer."
    ],
    avoid: "Avoid overwhelming the student with long vocabulary lists.",
    activity: "Recall five previously practiced words without hints.",
    measure: "Compare independent recall after a delay."
  },
  {
    id: "comprehension",
    title: "Difficulty understanding passages",
    description: "The student struggles to explain what was read.",
    barrier: "Reading comprehension or decoding demands",
    skill: "comprehension",
    game: "Story Castle",
    tool: "NeuroLens",
    strategies: [
      "Introduce essential vocabulary before reading.",
      "Divide passages into meaningful sections.",
      "Discuss the main idea after each section.",
      "Compare understanding through reading and listening."
    ],
    avoid: "Do not assume weak comprehension is always caused by dyslexia.",
    activity: "Read a short passage and explain its main idea.",
    measure: "Compare comprehension on equivalent passages with documented support conditions."
  },
  {
    id: "assessment",
    title: "Knows answers but struggles in exams",
    description: "Oral understanding appears stronger than written performance.",
    barrier: "Literacy demands in assessments",
    skill: null,
    game: null,
    tool: "NeuroAssess",
    strategies: [
      "Identify the actual learning objective.",
      "Remove unnecessarily complicated instructions.",
      "Consider authorized assessment accommodations.",
      "Preserve academic difficulty and essential terminology."
    ],
    avoid: "Do not provide hints or unauthorized AI assistance during examinations.",
    activity: "Prepare equivalent teacher-approved assessment questions.",
    measure: "Compare performance on equivalent tasks under documented conditions."
  },
  {
    id: "confidence",
    title: "Avoids classroom participation",
    description: "The student appears uncomfortable asking for help.",
    barrier: "Participation and classroom confidence",
    skill: null,
    game: null,
    tool: "SilentConnect",
    strategies: [
      "Offer private ways to request assistance.",
      "Avoid unexpected public reading.",
      "Provide alternative participation methods.",
      "Recognize individual improvement."
    ],
    avoid: "Avoid public comparisons and negative labels.",
    activity: "Agree on a comfortable way for the student to participate.",
    measure: "Discuss participation and comfort with the student over time."
  }
];

export function getRecommendations(selectedIds) {
  const selected = scenarios.filter(item =>
    selectedIds.includes(item.id)
  );

  return {
    scenarios: selected,
    strategies: [...new Set(
      selected.flatMap(item => item.strategies)
    )],
    tools: [...new Set(
      selected.map(item => item.tool)
    )],
    games: [...new Set(
      selected.map(item => item.game).filter(Boolean)
    )]
  };
}

export function generateLessonPlan({
  topic,
  grade,
  duration,
  barriers
}) {
  const recommendations = getRecommendations(barriers);

  return {
    topic: topic.trim(),
    grade,
    duration: Number(duration),

    objective:
      `Students will demonstrate the intended learning outcomes for ${topic.trim()}. The teacher should specify the exact curriculum objective.`,

    stages: [
      {
        title: "Introduction",
        minutes: Math.round(duration * 0.15),
        description:
          "Introduce the topic using clear spoken instructions and relevant examples."
      },
      {
        title: "Vocabulary preparation",
        minutes: Math.round(duration * 0.20),
        description:
          "Introduce essential academic vocabulary. Explain meanings and model pronunciation."
      },
      {
        title: "Guided learning",
        minutes: Math.round(duration * 0.35),
        description:
          "Present information in manageable sections using accessible learning materials."
      },
      {
        title: "Independent practice",
        minutes: Math.round(duration * 0.20),
        description:
          "Allow students to apply their understanding using appropriate support."
      },
      {
        title: "Learning review",
        minutes:
          Number(duration) -
          Math.round(duration * 0.15) -
          Math.round(duration * 0.20) -
          Math.round(duration * 0.35) -
          Math.round(duration * 0.20),
        description:
          "Check understanding and identify areas requiring further instruction."
      }
    ],

    strategies: recommendations.strategies,
    tools: recommendations.tools,
    games: recommendations.games,

    measures: recommendations.scenarios.map(item => ({
      title: item.title,
      measure: item.measure
    })),

    createdAt: new Date().toISOString()
  };
}

const KEY = "nb-neuroguide-plans";

export function getSavedPlans() {
  try {
    const data = JSON.parse(
      localStorage.getItem(KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveLessonPlan(plan) {
  const newPlan = {
    ...plan,
    id: globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36)
  };

  const plans = [newPlan, ...getSavedPlans()];

  localStorage.setItem(KEY, JSON.stringify(plans));

  return plans;
}

export function deleteLessonPlan(id) {
  const plans = getSavedPlans().filter(
    item => item.id !== id
  );

  localStorage.setItem(KEY, JSON.stringify(plans));

  return plans;
}