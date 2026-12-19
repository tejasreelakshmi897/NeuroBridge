import {
  getWordMemory,
  getLearningProfile,
  getDueWords,
  getRecommendations
} from "./learningEngine";

import {
  getLearningCycles,
  getNextIntervention
} from "./effectivenessEngine";

import {
  getActiveCycle
} from "./interventionTracker";

export function getQuestProgress() {
  try {
    return JSON.parse(
      localStorage.getItem("nb-quest-progress") || "{}"
    ) || {};
  } catch {
    return {};
  }
}

function percentage(correct, total) {
  return total > 0
    ? Math.round((correct / total) * 100)
    : null;
}

// READING INTERVENTION EFFECTIVENESS

export function getReadingProgress() {

  const cycles = getLearningCycles();

  const completed = cycles
    .filter(
      item =>
        item.status === "Completed" &&
        item.baseline &&
        item.reassessment &&
        item.outcome
    )
    .sort(
      (a, b) =>
        new Date(a.completedAt) -
        new Date(b.completedAt)
    );

  const history = completed.map((cycle, index) => {

    const before = cycle.baseline;
    const after = cycle.reassessment;

    return {
      id: cycle.id,

      label: `Cycle ${index + 1}`,

      date:
        cycle.completedAt ||
        after.date,

      before: before.accuracy,

      after: after.accuracy,

      change:
        Math.round(
          (after.accuracy - before.accuracy) * 10
        ) / 10,

      wordsBefore: before.totalWords,

      wordsAfter: after.totalWords,

      omissionsBefore: before.omissions,

      omissionsAfter: after.omissions,

      substitutionsBefore: before.substitutions,

      substitutionsAfter: after.substitutions,

      errorsBefore:
        before.omissions + before.substitutions,

      errorsAfter:
        after.omissions + after.substitutions,

      errorRateBefore: percentage(
        before.omissions + before.substitutions,
        before.totalWords
      ),

      errorRateAfter: percentage(
        after.omissions + after.substitutions,
        after.totalWords
      ),

      werBefore: before.wordErrorRate,

      werAfter: after.wordErrorRate,

      interventions:
        cycle.interventions || [],

      difficultWords:
        after.difficultWords || [],

      result: cycle.outcome.result,

      interpretation:
        cycle.outcome.interpretation,

      nextStep: getNextIntervention(cycle)
    };
  });

  const totalInterventions = cycles.reduce(
    (sum, cycle) =>
      sum + (cycle.interventions?.length || 0),
    0
  );

  const averageChange = history.length
    ? Math.round(
        history.reduce(
          (sum, item) => sum + item.change,
          0
        ) / history.length * 10
      ) / 10
    : null;

  return {
    totalCycles: cycles.length,

    completedCycles: completed.length,

    activeCycles: cycles.filter(
      item => item.status !== "Completed"
    ).length,

    totalInterventions,

    improvedCycles: history.filter(
      item => item.change >= 5
    ).length,

    averageChange,

    history,

    latest:
      history[history.length - 1] || null,

    activeCycle: getActiveCycle()
  };
}

// MAIN NEUROTRACK DATA

export function getNeuroTrackData() {

  const words = getWordMemory();

  const profile = getLearningProfile();

  const dueWords = getDueWords();

  const recommendations = getRecommendations();

  const quest = getQuestProgress();

  const readingProgress = getReadingProgress();

  const sessions = Array.isArray(quest.sessions)
    ? quest.sessions
    : [];

  // GAME PERFORMANCE

  const gameNames = [
    "Word Village",
    "Echo Forest",
    "Syllable Mountains",
    "Memory Island",
    "Letter Kingdom",
    "Story Castle"
  ];

  const gamePerformance = gameNames.map(game => {

    const records = sessions.filter(
      item => item.game === game
    );

    const questions = records.reduce(
      (sum, item) =>
        sum + (
          Number(item.questions ?? item.words) || 0
        ),
      0
    );

    const correct = records.reduce(
      (sum, item) =>
        sum + (
          Number(
            item.firstTryCorrect ??
            item.independentCorrect
          ) || 0
        ),
      0
    );

    return {
      game,

      sessions: records.length,

      questions,

      correct,

      accuracy: percentage(correct, questions),

      stars: records.reduce(
        (sum, item) =>
          sum + (Number(item.stars) || 0),
        0
      )
    };
  });

  // COMPREHENSION PERFORMANCE

  const storySessions = sessions.filter(
    item => item.game === "Story Castle"
  );

  const storyResults = storySessions.flatMap(
    item =>
      Array.isArray(item.results)
        ? item.results
        : []
  );

  const withAudio = storyResults.filter(
    item => item.listeningUsed === true
  );

  const withoutAudio = storyResults.filter(
    item => item.listeningUsed === false
  );

  const audioComparison = {

    withAudio: {
      total: withAudio.length,

      correct: withAudio.filter(
        item => item.firstTryCorrect
      ).length
    },

    withoutAudio: {
      total: withoutAudio.length,

      correct: withoutAudio.filter(
        item => item.firstTryCorrect
      ).length
    }
  };

  audioComparison.withAudio.score = percentage(
    audioComparison.withAudio.correct,
    audioComparison.withAudio.total
  );

  audioComparison.withoutAudio.score = percentage(
    audioComparison.withoutAudio.correct,
    audioComparison.withoutAudio.total
  );

  // SKILL PERFORMANCE

  const skills = profile.skills.map(skill => {

    if (skill.id === "comprehension") {

      const game = gamePerformance.find(
        item => item.game === "Story Castle"
      );

      return {
        ...skill,

        score: game?.accuracy ?? null,

        attempts: game?.questions || 0
      };
    }

    return skill;
  });

  // VOCABULARY MASTERY

  const masteryGroups = [
    {
      name: "Not yet practised",

      count: words.filter(
        item => !item.practiceCount
      ).length,

      color: "#D8E4EA"
    },
    {
      name: "Developing",

      count: words.filter(
        item =>
          item.practiceCount > 0 &&
          (item.mastery || 0) < 40
      ).length,

      color: "#EAD9C9"
    },
    {
      name: "Growing confidence",

      count: words.filter(
        item =>
          item.practiceCount > 0 &&
          item.mastery >= 40 &&
          !(
            item.mastery >= 85 &&
            item.practiceCount >= 6
          )
      ).length,

      color: "#E8C581"
    },
    {
      name: "High mastery",

      count: words.filter(
        item =>
          item.mastery >= 85 &&
          item.practiceCount >= 6
      ).length,

      color: "#789B83"
    }
  ];

  // WEEKLY ACTIVITY

  const weeklyActivity = Array.from(
    { length: 7 },

    (_, index) => {

      const day = new Date();

      day.setDate(
        day.getDate() - (6 - index)
      );

      const records = sessions.filter(item => {

        const sessionDate = new Date(item.date);

        return (
          sessionDate.toDateString() ===
          day.toDateString()
        );
      });

      return {
        date: day.toDateString(),

        label: day.toLocaleDateString(
          "en-IN",
          { weekday: "short" }
        ),

        sessions: records.length,

        stars: records.reduce(
          (sum, item) =>
            sum + (Number(item.stars) || 0),
          0
        )
      };
    }
  );

  // RECENT ACTIVITY

  const recentActivity = [...sessions]
    .sort(
      (a, b) =>
        new Date(b.date) - new Date(a.date)
    )
    .slice(0, 8);

  // PERSONALIZED NEXT STEP

  let insight = {

    title: "Start your learning journey",

    description:
      "Save a word in NeuroLens or complete a reading adventure to begin.",

    action: "Open Smart Reader",

    page: "Read"
  };

  if (dueWords.length > 0) {

    insight = {

      title: "Time to revisit your words",

      description:
        `${dueWords.length} saved words are ready for revision. ` +
        "Revisit them through Memory Island.",

      action: "Explore NeuroQuest",

      page: "Play"
    };

  } else if (words.length > 0) {

    insight = {

      title: "Keep exploring",

      description:
        "Your saved vocabulary is growing. Explore new reading passages and practise at your own pace.",

      action: "Open Learning DNA",

      page: "DNA"
    };
  }

  // PRIORITIZE ACTIVE LEARNING CYCLE

  if (readingProgress.activeCycle) {

    const active = readingProgress.activeCycle;

    if (active.interventions.length > 0) {

      insight = {

        title: "Ready for your reading check",

        description:
          "You have completed targeted practice. Explore an unfamiliar passage to compare your reading performance.",

        action: "Open NeuroVoice",

        page: "Voice"
      };

    } else {

      insight = {

        title: "Continue your learning cycle",

        description:
          "Complete a recommended adventure to practise the skills identified in your baseline reading.",

        action: "Open NeuroQuest",

        page: "Play"
      };
    }
  }

  return {

    totalWords: words.length,

    masteredWords: profile.masteredWords,

    averageMastery: profile.averageMastery,

    dueCount: dueWords.length,

    totalAttempts: profile.totalAttempts,

    stars: Number(quest.stars) || 0,

    gamesCompleted:
      Number(quest.gamesCompleted) || 0,

    storiesCompleted:
      Number(quest.storiesCompleted) || 0,

    wordsPracticed:
      Number(quest.wordsCompleted) || 0,

    skills,

    masteryGroups,

    gamePerformance,

    audioComparison,

    weeklyActivity,

    recentActivity,

    recommendations,

    dueWords,

    insight,

    readingProgress
  };
}