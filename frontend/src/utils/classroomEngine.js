const STORAGE_KEY = "nb-classrooms";
const ENROLLMENT_KEY = "nb-student-enrollments";

// GET CLASSROOMS

export function getClassrooms() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// SAVE CLASSROOMS

function saveClassrooms(classrooms) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(classrooms)
  );

  window.dispatchEvent(
    new Event("nb-classrooms-updated")
  );
}

// GENERATE ID

function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

// GENERATE CLASSROOM CODE

function generateClassCode(classrooms) {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let code;

  do {
    code = "";

    for (let i = 0; i < 6; i++) {
      code += characters[
        Math.floor(Math.random() * characters.length)
      ];
    }
  } while (
    classrooms.some(item => item.code === code)
  );

  return code;
}

// CREATE CLASSROOM - TEACHER

export function createClassroom(name, grade, subject) {
  if (!name.trim() || !grade.trim()) {
    throw new Error(
      "Enter a classroom name and grade."
    );
  }

  const classrooms = getClassrooms();

  const classroom = {
    id: createId(),
    name: name.trim(),
    grade: grade.trim(),
    subject: subject.trim(),
    code: generateClassCode(classrooms),
    createdAt: new Date().toISOString(),
    students: []
  };

  saveClassrooms([...classrooms, classroom]);

  return classroom;
}

// ADD STUDENT - TEACHER

export function addStudent(
  classroomId,
  name,
  rollNumber
) {
  const classrooms = getClassrooms();

  const classroom = classrooms.find(
    item => item.id === classroomId
  );

  if (!classroom) {
    throw new Error("Classroom not found.");
  }

  if (!name.trim() || !rollNumber.trim()) {
    throw new Error(
      "Enter student name and roll number."
    );
  }

  const duplicate = classroom.students.some(
    student =>
      student.rollNumber.toLowerCase() ===
      rollNumber.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error(
      "This roll number already exists in the classroom."
    );
  }

  const student = {
    id: createId(),
    name: name.trim(),
    rollNumber: rollNumber.trim(),
    joinedAt: new Date().toISOString()
  };

  classroom.students.push(student);

  saveClassrooms(classrooms);

  return student;
}

// GET STUDENT ENROLLMENTS

export function getEnrollments() {
  try {
    const data = JSON.parse(
      localStorage.getItem(ENROLLMENT_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// SAVE STUDENT ENROLLMENTS

function saveEnrollments(enrollments) {
  localStorage.setItem(
    ENROLLMENT_KEY,
    JSON.stringify(enrollments)
  );

  window.dispatchEvent(
    new Event("nb-classrooms-updated")
  );
}

// FIND CLASSROOM BY CODE

export function findClassroomByCode(code) {
  return getClassrooms().find(
    classroom =>
      classroom.code.toUpperCase() ===
      String(code || "").trim().toUpperCase()
  ) || null;
}

// JOIN CLASSROOM - STUDENT

export function joinClassroom(
  code,
  name,
  rollNumber
) {
  if (
    !String(code || "").trim() ||
    !String(name || "").trim() ||
    !String(rollNumber || "").trim()
  ) {
    throw new Error(
      "Enter classroom code, name and roll number."
    );
  }

  const classroom = findClassroomByCode(code);

  if (!classroom) {
    throw new Error(
      "Invalid classroom code. Ask your teacher."
    );
  }

  const enrollments = getEnrollments();

  const alreadyJoined = enrollments.some(
    item => item.classroomId === classroom.id
  );

  if (alreadyJoined) {
    throw new Error(
      "You have already joined this classroom."
    );
  }

  const existingStudent = classroom.students.find(
    student =>
      student.rollNumber.toLowerCase() ===
      rollNumber.trim().toLowerCase()
  );

  let student;

  if (existingStudent) {

    if (
      existingStudent.name.trim().toLowerCase() !==
      name.trim().toLowerCase()
    ) {
      throw new Error(
        "Student details do not match the classroom record."
      );
    }

    student = existingStudent;

  } else {

    student = addStudent(
      classroom.id,
      name,
      rollNumber
    );
  }

  const enrollment = {
    id: createId(),
    classroomId: classroom.id,
    studentId: student.id,
    studentName: student.name,
    rollNumber: student.rollNumber,
    joinedAt: new Date().toISOString()
  };

  saveEnrollments([
    ...enrollments,
    enrollment
  ]);

  return enrollment;
}

// GET STUDENT'S JOINED CLASSROOMS

export function getMyClassrooms() {
  const classrooms = getClassrooms();
  const enrollments = getEnrollments();

  return enrollments
    .map(enrollment => {

      const classroom = classrooms.find(
        item =>
          item.id === enrollment.classroomId
      );

      if (!classroom) return null;

      const student = classroom.students.find(
        item =>
          item.id === enrollment.studentId
      );

      if (!student) return null;

      return {
        id: classroom.id,
        name: classroom.name,
        grade: classroom.grade,
        subject: classroom.subject,
        code: classroom.code,
        studentCount: classroom.students.length,
        enrollment,
        student
      };
    })
    .filter(Boolean);
}

// LEAVE CLASSROOM - STUDENT

export function leaveClassroom(classroomId) {
  const enrollment = getEnrollments().find(
    item => item.classroomId === classroomId
  );

  if (!enrollment) return;

  removeStudent(
    classroomId,
    enrollment.studentId
  );
}

// REMOVE STUDENT - TEACHER

export function removeStudent(
  classroomId,
  studentId
) {
  const classrooms = getClassrooms();

  const classroom = classrooms.find(
    item => item.id === classroomId
  );

  if (!classroom) return;

  classroom.students = classroom.students.filter(
    student => student.id !== studentId
  );

  saveClassrooms(classrooms);

  saveEnrollments(
    getEnrollments().filter(
      item =>
        !(
          item.classroomId === classroomId &&
          item.studentId === studentId
        )
    )
  );
}

// DELETE CLASSROOM - TEACHER

export function deleteClassroom(classroomId) {
  const classrooms = getClassrooms().filter(
    item => item.id !== classroomId
  );

  saveClassrooms(classrooms);

  saveEnrollments(
    getEnrollments().filter(
      item => item.classroomId !== classroomId
    )
  );
}