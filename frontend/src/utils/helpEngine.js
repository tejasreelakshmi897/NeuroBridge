const STORAGE_KEY = "nb-help-requests";

export const helpTypes = [
  {
    id: "instructions",
    title: "Help with instructions",
    description: "I am not sure what I need to do."
  },
  {
    id: "reading",
    title: "Help with reading",
    description: "I am finding a word or passage difficult."
  },
  {
    id: "time",
    title: "More time",
    description: "I need a little more time."
  },
  {
    id: "explanation",
    title: "Private explanation",
    description: "I would like something explained again."
  },
  {
    id: "break",
    title: "Short break",
    description: "I need a moment to rest."
  },
  {
    id: "other",
    title: "Something else",
    description: "I would like to ask for other support."
  }
];

export function getHelpRequests() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveRequests(requests) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(requests)
  );

  window.dispatchEvent(
    new Event("nb-help-updated")
  );
}

export function createHelpRequest(data) {

  const type = helpTypes.find(
    item => item.id === data.type
  );

  if (!type) {
    throw new Error("Choose a support request.");
  }

  if (!data.studentId || !data.classroomId) {
    throw new Error("Select your demo student profile.");
  }

  const request = {
    id: globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36) +
      Math.random().toString(36).slice(2),

    studentId: data.studentId,
    studentName: data.studentName,
    classroomId: data.classroomId,
    classroomName: data.classroomName,

    type: type.id,
    title: type.title,
    message: (data.message || "").trim(),

    status: "Pending",
    responses: [],

    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  saveRequests([
    request,
    ...getHelpRequests()
  ]);

  return request;
}

export function updateHelpStatus(id, status) {

  if (
    !["Pending", "Acknowledged", "Resolved"]
      .includes(status)
  ) {
    throw new Error("Invalid request status.");
  }

  saveRequests(
    getHelpRequests().map(item =>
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

export function respondToHelp(id, message) {

  if (!message.trim()) {
    throw new Error("Enter a response.");
  }

  const requests = getHelpRequests();

  if (!requests.some(item => item.id === id)) {
    throw new Error("Request not found.");
  }

  saveRequests(
    requests.map(item =>
      item.id === id
        ? {
            ...item,

            status:
              item.status === "Pending"
                ? "Acknowledged"
                : item.status,

            responses: [
              ...(item.responses || []),
              {
                message: message.trim(),
                date: new Date().toISOString()
              }
            ],

            updatedAt: new Date().toISOString()
          }
        : item
    )
  );
}

export function getStudentRequests(studentId) {
  return getHelpRequests().filter(
    item => item.studentId === studentId
  );
}