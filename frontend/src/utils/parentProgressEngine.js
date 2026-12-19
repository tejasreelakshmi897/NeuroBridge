
import { getNeuroTrackData } from "./progressEngine";

const skillSupport = {
  letters: {
    title: "Recognizing letters",
    description: "Identifying letters and their differences.",
    activity: "Choose two similar-looking letters and practice identifying them together.",
    game: "Letter Kingdom"
  },

  phonics: {
    title: "Understanding sounds",
    description: "Connecting spoken sounds with written letters.",
    activity: "Say a simple word slowly and identify its individual sounds together.",
    game: "Echo Forest"
  },

  decoding: {
    title: "Reading unfamiliar words",
    description: "Breaking unfamiliar words into manageable parts.",
    activity: "Choose a few unfamiliar words and practice sounding them out together.",
    game: "Syllable Mountains"
  },

  spelling: {
    title: "Spelling words",
    description: "Remembering and applying spelling patterns.",
    activity: "Practice three words that share a spelling pattern without rushing.",
    game: "Word Village"
  },

  memory: {
    title: "Remembering words",
    description: "Recalling previously practiced words.",
    activity: "Revisit a few previously learned words after a short break.",
    game: "Memory Island"
  },

  comprehension: {
    title: "Understanding stories",
    description: "Understanding and explaining what has been read.",
    activity: "Read a short story together and discuss its main idea.",
    game: "Story Castle"
  }
};

function getSkillStatus(score, attempts) {

  if (score == null || attempts === 0) {
    return "Not explored yet";
  }

  if (attempts < 5) {
    return "Getting started";
  }

  if (score >= 80) {
    return "Doing well in practice";
  }

  if (score >= 50) {
    return "Developing";
  }

  return "May benefit from support";
}

export function getParentProgress() {

  const data = getNeuroTrackData();

  const skills = (data.skills || []).map(skill => {

    const support = skillSupport[skill.id] || {};

    const score =
      skill.score == null
        ? null
        : Number(skill.score);

    const attempts = Number(skill.attempts) || 0;

    return {
      id: skill.id,

      title: support.title || skill.name,

      description: support.description || "",

      activity: support.activity || "",

      game: support.game || skill.game,

      score,

      attempts,

      status: getSkillStatus(score, attempts)
    };
  });

  const strengths = skills.filter(
    skill =>
      skill.score !== null &&
      skill.score >= 80 &&
      skill.attempts >= 5
  );

  const supportAreas = skills.filter(
    skill =>
      skill.score !== null &&
      skill.score < 80 &&
      skill.attempts >= 5
  ).sort((a, b) => a.score - b.score);

  const nextActivity =
    supportAreas[0] ||
    skills.find(skill => skill.attempts === 0) ||
    null;

  const milestones = [];

  if (data.totalWords > 0) {
    milestones.push({
      title: "Building a personal vocabulary",
      description:
        `${data.totalWords} words saved for learning and revision.`
    });
  }

  if (data.gamesCompleted > 0) {
    milestones.push({
      title: "Learning through adventures",
      description:
        `${data.gamesCompleted} learning adventures completed.`
    });
  }

  if (data.masteredWords > 0) {
    milestones.push({
      title: "Strengthening word memory",
      description:
        `${data.masteredWords} words reached the app's practice mastery threshold.`
    });
  }

  return {
    totalWords: data.totalWords || 0,

    masteredWords: data.masteredWords || 0,

    gamesCompleted: data.gamesCompleted || 0,

    stars: data.stars || 0,

    dueCount: data.dueCount || 0,

    totalAttempts: data.totalAttempts || 0,

    skills,

    strengths,

    supportAreas,

    nextActivity,

    milestones,

    weeklyActivity: data.weeklyActivity || [],

    recentActivity: data.recentActivity || []
  };
}
