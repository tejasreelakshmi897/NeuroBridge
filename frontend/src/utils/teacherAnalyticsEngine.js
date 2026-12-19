import { getClassrooms } from "./classroomEngine";
import { getInterventions } from "./interventionEngine";
import { getHelpRequests } from "./helpEngine";
import { getAssessments } from "./assessmentEngine";

export function getTeacherAnalytics() {
  const classrooms = getClassrooms();
  const interventions = getInterventions();
  const requests = getHelpRequests();
  const assessments = getAssessments();

  const students = classrooms.flatMap(classroom =>
    classroom.students.map(student => ({
      ...student,
      classroomId: classroom.id,
      classroomName: classroom.name,
      grade: classroom.grade
    }))
  );

  const studentIds = new Set(
    students.map(student => student.id)
  );

  const plans = interventions.filter(
    item => studentIds.has(item.studentId)
  );

  const helpRequests = requests.filter(
    item => studentIds.has(item.studentId)
  );

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const upcomingReviews = plans
    .filter(item =>
      item.status !== "Completed" &&
      item.reviewDate
    )
    .sort((a, b) =>
      a.reviewDate.localeCompare(b.reviewDate)
    )
    .map(item => ({
      ...item,
      overdue: item.reviewDate < todayString
    }));

  const studentProfiles = students.map(student => {
    const studentPlans = plans.filter(
      item => item.studentId === student.id
    );

    const studentRequests = helpRequests.filter(
      item => item.studentId === student.id
    );

    const observations = studentPlans.flatMap(plan =>
      (plan.observations || []).map(item => ({
        ...item,
        skillName: plan.skillName,
        game: plan.game
      }))
    ).sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );

    return {
      ...student,
      plans: studentPlans,
      requests: studentRequests,
      observations,
      activePlans: studentPlans.filter(
        item => item.status === "Active"
      ).length,
      completedPlans: studentPlans.filter(
        item => item.status === "Completed"
      ).length,
      pendingRequests: studentRequests.filter(
        item => item.status === "Pending"
      ).length
    };
  });

  const skills = [
    { id: "letters", name: "Letter recognition" },
    { id: "phonics", name: "Sound patterns" },
    { id: "decoding", name: "Word decoding" },
    { id: "spelling", name: "Spelling" },
    { id: "memory", name: "Word recall" },
    { id: "comprehension", name: "Comprehension" }
  ].map(skill => ({
    ...skill,
    count: plans.filter(
      item => item.skill === skill.id &&
      item.status !== "Completed"
    ).length
  }));

  const classroomSummaries = classrooms.map(classroom => ({
    ...classroom,
    studentCount: classroom.students.length,
    activePlans: plans.filter(
      item => item.classroomId === classroom.id &&
      item.status === "Active"
    ).length,
    pendingRequests: helpRequests.filter(
      item => item.classroomId === classroom.id &&
      item.status === "Pending"
    ).length
  }));

  return {
    totalClassrooms: classrooms.length,
    totalStudents: students.length,
    totalPlans: plans.length,

    activePlans: plans.filter(
      item => item.status === "Active"
    ).length,

    completedPlans: plans.filter(
      item => item.status === "Completed"
    ).length,

    pendingRequests: helpRequests.filter(
      item => item.status === "Pending"
    ).length,

    resolvedRequests: helpRequests.filter(
      item => item.status === "Resolved"
    ).length,

    approvedAssessments: assessments.filter(
      item => item.approved
    ).length,

    overdueReviews: upcomingReviews.filter(
      item => item.overdue
    ).length,

    upcomingReviews,
    studentProfiles,
    classroomSummaries,
    skills
  };
}