import { analyzeReading } from "./readingAnalysis";
import { analyzeWordPattern } from "./learningEngine";

const STORAGE_KEY = "nb-effectiveness-cycles";

function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/* GET ALL LEARNING CYCLES */

export function getLearningCycles() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/* SAVE LEARNING CYCLES */

function saveCycles(cycles) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(cycles)
  );
}

/* IDENTIFY POSSIBLE PRACTICE AREAS */

export function identifyBarriers(words = []) {
  const counts = {};

  words.forEach((word) => {
    const pattern = analyzeWordPattern(word);

    pattern.skills.forEach((skill) => {
      counts[skill] = (counts[skill] || 0) + 1;
    });
  });

  const games = {
    letters: "Letter Kingdom",
    phonics: "Echo Forest",
    decoding: "Syllable Mountains",
    spelling: "Word Village",
    memory: "Memory Island",
    comprehension: "Story Castle"
  };

  return Object.entries(counts)
    .map(([skill, count]) => ({
      skill,
      count,
      game: games[skill]
    }))
    .sort((a, b) => b.count - a.count);
}

/* CREATE REVIEWED READING RECORD */

function createReadingRecord({
  passage,
  transcript,
  reviewed,
  assisted = false
}) {
  if (!passage?.trim() || !transcript?.trim()) {
    throw new Error(
      "Passage and transcript are required."
    );
  }

  if (!reviewed) {
    throw new Error(
      "Review the transcript before saving."
    );
  }

  if (assisted) {
    throw new Error(
      "Use independent reading for this comparison."
    );
  }

  const analysis = analyzeReading(
    passage,
    transcript
  );

  if (analysis.totalWords < 20) {
    throw new Error(
      "Use a passage containing at least 20 words."
    );
  }

  return {
    passage: passage.trim(),
    transcript: transcript.trim(),
    accuracy: analysis.accuracy,
    totalWords: analysis.totalWords,
    correct: analysis.correct,
    omissions: analysis.omissions,
    substitutions: analysis.substitutions,
    insertions: analysis.insertions,
    repetitions: analysis.repetitions,
    wordErrorRate: analysis.wordErrorRate,
    difficultWords: analysis.difficultWords,
    reviewed: true,
    assisted: false,
    date: new Date().toISOString()
  };
}

/* CREATE BASELINE */

export function createBaseline(data) {
  const baseline = createReadingRecord(data);

  const cycle = {
    id: createId(),
    createdAt: new Date().toISOString(),

    status: "Baseline recorded",

    baseline,

    barriers: identifyBarriers(
      baseline.difficultWords
    ),

    interventions: [],

    reassessment: null,

    outcome: null
  };

  const cycles = getLearningCycles();

  saveCycles([cycle, ...cycles]);

  return cycle;
}

/* RECORD COMPLETED INTERVENTION */

export function recordIntervention(
  cycleId,
  intervention
) {
  const cycles = getLearningCycles();

  const cycle = cycles.find(
    (item) => item.id === cycleId
  );

  if (!cycle) {
    throw new Error("Learning cycle not found.");
  }

  if (cycle.reassessment) {
    throw new Error("This cycle is already complete.");
  }

  if (
    !intervention.sessionId ||
    !intervention.game ||
    !intervention.skill
  ) {
    throw new Error(
      "A completed game session is required."
    );
  }

  const alreadyRecorded = cycles.some((item) =>
    item.interventions.some(
      (entry) =>
        entry.sessionId === intervention.sessionId
    )
  );

  if (alreadyRecorded) {
    throw new Error("Session already recorded.");
  }

  const completedAt = Date.parse(
    intervention.date
  );

  if (
    !Number.isFinite(completedAt) ||
    completedAt < Date.parse(cycle.baseline.date) ||
    completedAt > Date.now()
  ) {
    throw new Error(
      "Practice must occur after the baseline."
    );
  }

  const record = {
    id: createId(),
    sessionId: intervention.sessionId,
    game: intervention.game,
    skill: intervention.skill,
    date: intervention.date
  };

  cycle.interventions.push(record);

  cycle.status = "Intervention in progress";

  saveCycles(cycles);

  return cycle;
}

/* CHECK REASSESSMENT MATERIAL */

function getWords(text) {
  return (
    text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []
  );
}

function validateReassessment(
  cycle,
  passage,
  comparableMaterial
) {
  const original = getWords(
    cycle.baseline.passage
  );

  const newWords = getWords(passage);

  if (
    original.join(" ") === newWords.join(" ")
  ) {
    throw new Error(
      "Use a different passage for reassessment."
    );
  }

  const lengthRatio =
    newWords.length / original.length;

  if (lengthRatio < 0.8 || lengthRatio > 1.2) {
    throw new Error(
      "Use a passage of approximately the same length."
    );
  }

  if (!comparableMaterial) {
    throw new Error(
      "Confirm that the new passage is unfamiliar " +
      "and has comparable reading difficulty."
    );
  }
}

/* COMPARE BEFORE AND AFTER */

export function comparePerformance(
  baseline,
  reassessment
) {
  const accuracyChange = Number(
    (
      reassessment.accuracy -
      baseline.accuracy
    ).toFixed(2)
  );

  const baselineErrors =
    baseline.omissions +
    baseline.substitutions;

  const reassessmentErrors =
    reassessment.omissions +
    reassessment.substitutions;

  const errorRateBefore =
    (baselineErrors / baseline.totalWords) * 100;

  const errorRateAfter =
    (reassessmentErrors /
      reassessment.totalWords) * 100;

  const errorRateChange = Number(
    (errorRateAfter - errorRateBefore).toFixed(2)
  );

  let result = "Similar performance";

  if (accuracyChange >= 5) {
    result = "Improvement observed";
  } else if (accuracyChange <= -5) {
    result = "Additional support suggested";
  }

  return {
    accuracyBefore: baseline.accuracy,
    accuracyAfter: reassessment.accuracy,

    accuracyChange,

    errorsBefore: baselineErrors,
    errorsAfter: reassessmentErrors,

    errorRateBefore: Number(
      errorRateBefore.toFixed(2)
    ),

    errorRateAfter: Number(
      errorRateAfter.toFixed(2)
    ),

    errorRateChange,

    wordErrorRateBefore:
      baseline.wordErrorRate,

    wordErrorRateAfter:
      reassessment.wordErrorRate,

    result,

    interpretation:
      "Observed change between two reading samples. " +
      "This does not establish that the intervention " +
      "caused the change."
  };
}

/* COMPLETE REASSESSMENT */

export function completeReassessment(
  cycleId,
  data
) {
  const cycles = getLearningCycles();

  const cycle = cycles.find(
    (item) => item.id === cycleId
  );

  if (!cycle) {
    throw new Error("Learning cycle not found.");
  }

  if (cycle.reassessment) {
    throw new Error("Cycle already completed.");
  }

  if (cycle.interventions.length === 0) {
    throw new Error(
      "Complete an intervention before reassessment."
    );
  }

  const reassessment = createReadingRecord(data);

  validateReassessment(
    cycle,
    reassessment.passage,
    data.comparableMaterial
  );

  cycle.reassessment = reassessment;

  cycle.outcome = comparePerformance(
    cycle.baseline,
    reassessment
  );

  cycle.status = "Completed";

  cycle.completedAt =
    new Date().toISOString();

  saveCycles(cycles);

  return cycle;
}

/* GENERATE NEXT LEARNING RECOMMENDATION */

export function getNextIntervention(cycle) {
  if (!cycle.reassessment) {
    return {
      action: "Continue practice",
      recommendations: cycle.barriers
    };
  }

  const remainingBarriers = identifyBarriers(
    cycle.reassessment.difficultWords
  );

  if (remainingBarriers.length === 0) {
    return {
      action: "Explore new reading material",
      recommendations: []
    };
  }

  return {
    action:
      cycle.outcome.accuracyChange >= 5
        ? "Continue targeted practice"
        : "Review and adjust learning support",

    recommendations: remainingBarriers
  };
}

/* OVERALL EFFECTIVENESS SUMMARY */

export function getEffectivenessSummary() {
  const cycles = getLearningCycles();

  const completed = cycles.filter(
    (cycle) => cycle.status === "Completed"
  );

  const improved = completed.filter(
    (cycle) =>
      cycle.outcome.accuracyChange >= 5
  );

  const averageChange = completed.length
    ? completed.reduce(
        (sum, cycle) =>
          sum + cycle.outcome.accuracyChange,
        0
      ) / completed.length
    : null;

  return {
    totalCycles: cycles.length,

    completedCycles: completed.length,

    activeCycles:
      cycles.length - completed.length,

    improvedCycles: improved.length,

    averageAccuracyChange:
      averageChange === null
        ? null
        : Number(averageChange.toFixed(2)),

    cycles
  };
}