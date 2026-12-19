const STORAGE_KEY = "nb-assessments";

export const accommodations = [
  {
    id: "largeText",
    label: "Adjustable text size"
  },
  {
    id: "spacing",
    label: "Increased text and line spacing"
  },
  {
    id: "background",
    label: "Comfortable background color"
  },
  {
    id: "ruler",
    label: "Reading ruler"
  },
  {
    id: "extraTime",
    label: "Authorized additional time"
  },
  {
    id: "readAloud",
    label: "Authorized question read-aloud"
  }
];

export function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

export function getAssessments() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveAssessments(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items)
  );
}

export function createQuestion() {
  return {
    id: createId(),
    original: "",
    accessible: "",
    objective: "",
    marks: 1
  };
}

export function getTotalMarks(questions) {
  return questions.reduce(
    (total, question) =>
      total + (Number(question.marks) || 0),
    0
  );
}

export function saveAssessment(data) {

  if (!data.title.trim()) {
    throw new Error("Enter an assessment title.");
  }

  if (!data.questions.length) {
    throw new Error("Add at least one question.");
  }

  for (const question of data.questions) {

    if (
      !question.original.trim() ||
      !question.objective.trim()
    ) {
      throw new Error(
        "Every question needs original text and a learning objective."
      );
    }

    if (
      !Number.isFinite(Number(question.marks)) ||
      Number(question.marks) <= 0
    ) {
      throw new Error("Question marks must be positive.");
    }

    if (
      data.approved &&
      !question.accessible.trim()
    ) {
      throw new Error(
        "Complete every accessible question before approval."
      );
    }
  }

  const items = getAssessments();

  const existing = items.find(
    item => item.id === data.id
  );

  const assessment = {
    ...data,
    id: data.id || createId(),
    title: data.title.trim(),
    totalMarks: getTotalMarks(data.questions),
    createdAt:
      existing?.createdAt ||
      new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  saveAssessments([
    assessment,
    ...items.filter(
      item => item.id !== assessment.id
    )
  ]);

  return assessment;
}

export function deleteAssessment(id) {
  saveAssessments(
    getAssessments().filter(
      item => item.id !== id
    )
  );
}

export function buildQuestionPaper(
  assessment,
  accessible = false
) {

  if (accessible && !assessment.approved) {
    throw new Error(
      "Teacher approval is required."
    );
  }

  const questions = assessment.questions.map(
    (question, index) =>
      `${index + 1}. ${
        accessible
          ? question.accessible
          : question.original
      }\n[${question.marks} marks]`
  );

  return [
    assessment.title,
    `${assessment.subject} | ${assessment.grade}`,
    `Duration: ${assessment.duration} minutes`,
    `Total marks: ${assessment.totalMarks}`,
    "",
    "INSTRUCTIONS",
    assessment.instructions ||
      "Read each question carefully.",
    "",
    ...questions.map(question => question + "\n")
  ].join("\n");
}