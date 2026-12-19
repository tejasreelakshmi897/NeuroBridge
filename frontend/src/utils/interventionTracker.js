import {
  getLearningCycles,
  recordIntervention
} from "./effectivenessEngine";

const PROGRESS_KEY = "nb-quest-progress";
const ACTIVE_CYCLE_KEY = "nb-active-learning-cycle";

export function getActiveCycle() {
  try {
    const cycleId = sessionStorage.getItem(
      ACTIVE_CYCLE_KEY
    );

    if (!cycleId) return null;

    return getLearningCycles().find(
      (cycle) =>
        cycle.id === cycleId &&
        cycle.status !== "Completed"
    ) || null;

  } catch {
    return null;
  }
}

export function getGameSessions() {
  try {
    const progress = JSON.parse(
      localStorage.getItem(PROGRESS_KEY) || "{}"
    );

    return Array.isArray(progress?.sessions)
      ? progress.sessions
      : [];

  } catch {
    return [];
  }
}

function getSessionId(session, index) {
  return session.id ||
    `${session.game}-${session.date}-${index}`;
}

export function beginInterventionTracking(
  world,
  recommendation
) {
  if (!recommendation?.cycleId) {
    return null;
  }

  const cycle = getLearningCycles().find(
    (item) =>
      item.id === recommendation.cycleId &&
      item.status !== "Completed"
  );

  if (!cycle) return null;

  if (
    recommendation.skill !== world.id ||
    recommendation.game !== world.name
  ) {
    return null;
  }

  const isRecommended = cycle.barriers.some(
    (item) =>
      item.skill === world.id &&
      item.game === world.name
  );

  if (!isRecommended) return null;

  sessionStorage.setItem(
    ACTIVE_CYCLE_KEY,
    cycle.id
  );

  return {
    cycleId: cycle.id,
    game: world.name,
    skill: world.id,
    startedAt: new Date().toISOString(),
    existingSessions: getGameSessions().map(
      getSessionId
    )
  };
}

export function finishInterventionTracking(
  tracking
) {
  if (!tracking) {
    return {
      recorded: 0,
      cycle: getActiveCycle(),
      errors: []
    };
  }

  const sessions = getGameSessions();

  let recorded = 0;

  const errors = [];

  sessions.forEach((session, index) => {
    const sessionId = getSessionId(
      session,
      index
    );

    if (
      tracking.existingSessions.includes(
        sessionId
      )
    ) {
      return;
    }

    if (session.game !== tracking.game) {
      return;
    }

    if (session.skill !== tracking.skill) {
      return;
    }

    const completedAt = Date.parse(
      session.date
    );

    if (
      !Number.isFinite(completedAt) ||
      completedAt < Date.parse(
        tracking.startedAt
      )
    ) {
      return;
    }

    const completedQuestions = Number(
      session.questions ?? session.words ?? 0
    );

    if (completedQuestions <= 0) {
      return;
    }

    const cycles = getLearningCycles();

    const alreadyRecorded = cycles.some(
      (cycle) =>
        cycle.interventions.some(
          (item) =>
            item.sessionId === sessionId
        )
    );

    if (alreadyRecorded) return;

    try {
      recordIntervention(
        tracking.cycleId,
        {
          sessionId,
          game: tracking.game,
          skill: tracking.skill,
          date: session.date
        }
      );

      recorded += 1;

    } catch (error) {
      errors.push(error.message);
    }
  });

  return {
    recorded,
    cycle: getActiveCycle(),
    errors
  };
}

export function getInterventionStatus() {
  const cycle = getActiveCycle();

  if (!cycle) return null;

  return {
    id: cycle.id,

    baselineAccuracy:
      cycle.baseline.accuracy,

    completedInterventions:
      cycle.interventions.length,

    recommendedGames:
      cycle.barriers,

    practicedGames: [
      ...new Set(
        cycle.interventions.map(
          (item) => item.game
        )
      )
    ],

    readyForReassessment:
      cycle.interventions.length > 0,

    status: cycle.status
  };
}