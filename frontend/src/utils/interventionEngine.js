const STORAGE_KEY = "nb-interventions";

export const interventionSkills = [
  {
    id: "letters",
    name: "Letter recognition",
    game: "Letter Kingdom",
    goal: "Improve accurate letter recognition."
  },
  {
    id: "phonics",
    name: "Sound patterns",
    game: "Echo Forest",
    goal: "Recognize common letter and sound patterns."
  },
  {
    id: "decoding",
    name: "Word decoding",
    game: "Syllable Mountains",
    goal: "Break unfamiliar words into manageable parts."
  },
  {
    id: "spelling",
    name: "Spelling",
    game: "Word Village",
    goal: "Improve independent spelling accuracy."
  },
  {
    id: "memory",
    name: "Word recall",
    game: "Memory Island",
    goal: "Improve recall of previously practiced words."
  },
  {
    id: "comprehension",
    name: "Comprehension",
    game: "Story Castle",
    goal: "Improve understanding of reading passages."
  }
];

export function getInterventions() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveInterventions(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items)
  );
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

export function createIntervention(data) {

  if (
    !data.classroomId ||
    !data.studentId ||
    !data.skill ||
    !data.goal.trim()
  ) {
    throw new Error("Complete all required fields.");
  }

  const skill = interventionSkills.find(
    item => item.id === data.skill
  );

  if (!skill) {
    throw new Error("Select a valid learning skill.");
  }

  if (
    data.startDate &&
    data.reviewDate &&
    data.reviewDate < data.startDate
  ) {
    throw new Error(
      "Review date cannot be before the start date."
    );
  }

  const intervention = {
    ...data,
    id: createId(),
    game: skill.game,
    skillName: skill.name,
    goal: data.goal.trim(),
    status: "Planned",
    observations: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  saveInterventions([
    intervention,
    ...getInterventions()
  ]);

  return intervention;
}

export function updateInterventionStatus(id, status) {

  if (
    !["Planned", "Active", "Completed"].includes(status)
  ) {
    throw new Error("Invalid intervention status.");
  }

  saveInterventions(
    getInterventions().map(item =>
      item.id === id
        ? {
            ...item,
            status,
            updatedAt: new Date().toISOString()
          }
        : item
    )
  );
}

export function addObservation(id, note, outcome) {

  if (!note.trim()) {
    throw new Error("Enter an observation.");
  }

  const items = getInterventions();

  if (!items.some(item => item.id === id)) {
    throw new Error("Intervention not found.");
  }

  const observation = {
    id: createId(),
    note: note.trim(),
    outcome,
    date: new Date().toISOString()
  };

  saveInterventions(
    items.map(item =>
      item.id === id
        ? {
            ...item,
            observations: [
              observation,
              ...(item.observations || [])
            ],
            updatedAt: new Date().toISOString()
          }
        : item
    )
  );
}

export function deleteIntervention(id) {
  saveInterventions(
    getInterventions().filter(
      item => item.id !== id
    )
  );
}