import {
  getClassrooms,
  getMyClassrooms
} from "./classroomEngine";

const STORAGE_KEY = "nb-learning-materials";

// GET ALL MATERIALS

export function getMaterials() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// SAVE MATERIALS

function saveMaterials(materials) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(materials)
  );

  window.dispatchEvent(
    new Event("nb-materials-updated")
  );
}

// CREATE MATERIAL

export function createMaterial({
  title,
  subject = "General",
  grade = "All grades",
  content,
  source = "Manual",
  approved = false
}) {
  if (!title.trim() || !content.trim()) {
    throw new Error(
      "Enter a title and learning content."
    );
  }

  const material = {
    id: globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36) +
      Math.random().toString(36).slice(2),

    title: title.trim(),
    subject: subject.trim() || "General",
    grade: grade.trim() || "All grades",
    content: content.trim(),
    source,
    approved: Boolean(approved),

    classroomIds: [],

    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  saveMaterials([
    material,
    ...getMaterials()
  ]);

  return material;
}

// UPDATE MATERIAL

export function updateMaterial(id, changes) {
  const materials = getMaterials();

  const existing = materials.find(
    item => item.id === id
  );

  if (!existing) {
    throw new Error("Material not found.");
  }

  const title = changes.title ?? existing.title;
  const content = changes.content ?? existing.content;
  const subject = changes.subject ?? existing.subject;
  const grade = changes.grade ?? existing.grade;

  if (!title.trim() || !content.trim()) {
    throw new Error(
      "Title and content are required."
    );
  }

  const contentChanged =
    content.trim() !== existing.content;

  const approved =
    changes.approved !== undefined
      ? Boolean(changes.approved)
      : contentChanged
        ? false
        : existing.approved;

  const updated = {
    ...existing,

    title: title.trim(),
    subject: subject.trim() || "General",
    grade: grade.trim() || "All grades",
    content: content.trim(),

    approved,

    classroomIds: existing.classroomIds || [],

    updatedAt: new Date().toISOString()
  };

  saveMaterials(
    materials.map(item =>
      item.id === id ? updated : item
    )
  );

  return updated;
}

// DELETE MATERIAL

export function deleteMaterial(id) {
  saveMaterials(
    getMaterials().filter(
      item => item.id !== id
    )
  );
}

// GET APPROVED MATERIALS

export function getApprovedMaterials() {
  return getMaterials().filter(
    item => item.approved === true
  );
}

// ASSIGN MATERIAL TO CLASSROOM

export function assignMaterial(
  materialId,
  classroomId
) {
  const materials = getMaterials();

  const material = materials.find(
    item => item.id === materialId
  );

  if (!material) {
    throw new Error("Material not found.");
  }

  if (!material.approved) {
    throw new Error(
      "Review and approve the material before assigning it."
    );
  }

  const classroom = getClassrooms().find(
    item => item.id === classroomId
  );

  if (!classroom) {
    throw new Error("Classroom not found.");
  }

  const classroomIds =
    material.classroomIds || [];

  if (classroomIds.includes(classroomId)) {
    throw new Error(
      "This material is already assigned to the classroom."
    );
  }

  const updated = {
    ...material,

    classroomIds: [
      ...classroomIds,
      classroomId
    ],

    updatedAt: new Date().toISOString()
  };

  saveMaterials(
    materials.map(item =>
      item.id === materialId
        ? updated
        : item
    )
  );

  return updated;
}

// REMOVE MATERIAL FROM CLASSROOM

export function unassignMaterial(
  materialId,
  classroomId
) {
  const materials = getMaterials();

  const material = materials.find(
    item => item.id === materialId
  );

  if (!material) {
    throw new Error("Material not found.");
  }

  const updated = {
    ...material,

    classroomIds: (
      material.classroomIds || []
    ).filter(
      id => id !== classroomId
    ),

    updatedAt: new Date().toISOString()
  };

  saveMaterials(
    materials.map(item =>
      item.id === materialId
        ? updated
        : item
    )
  );

  return updated;
}

// GET MATERIALS ASSIGNED TO A CLASSROOM

export function getClassroomMaterials(
  classroomId
) {
  const classroomExists = getClassrooms().some(
    item => item.id === classroomId
  );

  if (!classroomExists) {
    return [];
  }

  return getMaterials().filter(
    material =>
      material.approved === true &&
      (material.classroomIds || [])
        .includes(classroomId)
  );
}

// GET STUDENT'S LEARNING MATERIALS

export function getStudentMaterials() {
  const classrooms = getMyClassrooms();

  const classroomIds = classrooms.map(
    classroom => classroom.id
  );

  return getMaterials()
    .filter(
      material =>
        material.approved === true &&
        (material.classroomIds || []).some(
          id => classroomIds.includes(id)
        )
    )
    .map(material => ({
      ...material,

      classrooms: classrooms
        .filter(classroom =>
          (material.classroomIds || [])
            .includes(classroom.id)
        )
        .map(classroom => ({
          id: classroom.id,
          name: classroom.name,
          subject: classroom.subject,
          grade: classroom.grade
        }))
    }));
}

// GET MATERIALS FOR A STUDENT'S SPECIFIC CLASS

export function getStudentClassroomMaterials(
  classroomId
) {
  const enrolled = getMyClassrooms().some(
    classroom => classroom.id === classroomId
  );

  if (!enrolled) {
    return [];
  }

  return getClassroomMaterials(classroomId);
}

// GET ASSIGNED CLASSROOMS FOR A MATERIAL

export function getAssignedClassrooms(
  materialId
) {
  const material = getMaterials().find(
    item => item.id === materialId
  );

  if (!material) {
    return [];
  }

  return getClassrooms().filter(
    classroom =>
      (material.classroomIds || [])
        .includes(classroom.id)
  );
}