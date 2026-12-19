
import { useState } from "react";

import {
  ChartNoAxesCombined,
  Users,
  GraduationCap,
  Target,
  CalendarDays,
  Hand,
  CheckCircle2,
  Network,
  Search,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  BookOpen,
  Gamepad2,
  MessageSquare,
  ClipboardList,
  Clock
} from "lucide-react";

import {
  getTeacherAnalytics
} from "../../utils/teacherAnalyticsEngine";

import "../../styles/TeacherAnalytics.css";

function TeacherAnalytics({
  initialTab = "Overview",
  onNavigate
}) {

  const [data, setData] =
    useState(getTeacherAnalytics);

  const [tab, setTab] =
    useState(initialTab);

  const [selectedId, setSelectedId] =
    useState(null);

  const [search, setSearch] =
    useState("");

  const [classFilter, setClassFilter] =
    useState("All");

  const selected = data.studentProfiles.find(
    item => item.id === selectedId
  );

  const filteredStudents =
    data.studentProfiles.filter(student => {

      const matchesSearch =
        `${student.name} ${student.rollNumber}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesClass =
        classFilter === "All" ||
        student.classroomId === classFilter;

      return matchesSearch && matchesClass;
    });

  const maxSkillCount = Math.max(
    1,
    ...data.skills.map(item => item.count)
  );

  function refresh() {
    setData(getTeacherAnalytics());
  }

  function formatDate(date) {

    if (!date) return "Not scheduled";

    return new Date(
      date.length === 10
        ? `${date}T00:00:00`
        : date
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function openStudent(id) {
    setSelectedId(id);
    window.scrollTo({ top: 0 });
  }

  const stats = [
    {
      label: "Students",
      value: data.totalStudents,
      icon: Users,
      color: "sage"
    },
    {
      label: "Active interventions",
      value: data.activePlans,
      icon: Target,
      color: "amber"
    },
    {
      label: "Pending help requests",
      value: data.pendingRequests,
      icon: Hand,
      color: "mist"
    },
    {
      label: "Completed plans",
      value: data.completedPlans,
      icon: CheckCircle2,
      color: "clay"
    }
  ];

  // INDIVIDUAL STUDENT PROFILE

  if (selected) {

    return (

      <div className="ta-page">

        <button
          className="ta-secondary"
          onClick={() => setSelectedId(null)}
        >
          <ArrowLeft size={19} />
          Back to students
        </button>

        <section className="ta-hero">

          <div>

            <span>INDIVIDUAL LEARNING JOURNEY</span>

            <h1>{selected.name}</h1>

            <p>
              {selected.classroomName}
              {" · "}
              {selected.grade}
            </p>

            <p>
              Roll number: {selected.rollNumber}
            </p>

          </div>

          <div className="ta-hero-icon">
            <Network size={48} />
          </div>

        </section>

        <div className="ta-stats">

          {[
            {
              label: "Active plans",
              value: selected.activePlans
            },
            {
              label: "Completed plans",
              value: selected.completedPlans
            },
            {
              label: "Pending requests",
              value: selected.pendingRequests
            }
          ].map(item => (

            <article
              className="ta-stat"
              key={item.label}
            >
              <strong>{item.value}</strong>
              <p>{item.label}</p>
            </article>

          ))}

        </div>

        <section className="ta-card">

          <div className="ta-heading">
            <Network size={28} />
            <h2>Student Learning DNA</h2>
          </div>

          <p>
            Learning areas currently selected for
            teacher-guided support.
          </p>

          <div className="ta-dna-grid">

            {data.skills.map(skill => {

              const plans = selected.plans.filter(
                item =>
                  item.skill === skill.id &&
                  item.status !== "Completed"
              );

              return (

                <article
                  className="ta-dna-card"
                  key={skill.id}
                >

                  <BookOpen size={25} />

                  <h3>{skill.name}</h3>

                  <span className="ta-status">

                    {plans.length > 0
                      ? "Support planned"
                      : "Not assessed"}

                  </span>

                  <p>
                    {plans.length > 0
                      ? `${plans.length} current support plan(s)`
                      : "No current support plan recorded."}
                  </p>

                </article>

              );
            })}

          </div>

          <div className="ta-note">

            Individual game scores, screening
            results and reading mastery are not
            linked to student accounts yet.
            These cards describe teacher plans,
            not measured student ability.

          </div>

        </section>

        <section className="ta-card">

          <div className="ta-heading">

            <Target size={27} />

            <h2>Intervention plans</h2>

          </div>

          {selected.plans.length === 0 && (
            <p>No intervention plans recorded.</p>
          )}

          {selected.plans.map(plan => (

            <article
              className="ta-record"
              key={plan.id}
            >

              <div className="ta-row">

                <h3>{plan.skillName}</h3>

                <span className="ta-status">
                  {plan.status}
                </span>

              </div>

              <p>{plan.goal}</p>

              <div className="ta-detail">
                <Gamepad2 size={19} />
                {plan.game}
              </div>

              <div className="ta-detail">
                <Clock size={19} />
                {plan.duration} · {plan.frequency}
              </div>

              <div className="ta-detail">
                <CalendarDays size={19} />
                Review: {formatDate(plan.reviewDate)}
              </div>

            </article>

          ))}

          <button
            className="ta-primary"
            onClick={() =>
              onNavigate?.("Interventions")
            }
          >
            Open Intervention Planner
            <ArrowRight size={19} />
          </button>

        </section>

        <section className="ta-card">

          <div className="ta-heading">

            <MessageSquare size={27} />

            <h2>Teacher observations</h2>

          </div>

          {selected.observations.length === 0 && (
            <p>No observations recorded yet.</p>
          )}

          {selected.observations.map((item, index) => (

            <article
              className="ta-record"
              key={item.id || index}
            >

              <small>{formatDate(item.date)}</small>

              <h3>{item.outcome}</h3>

              <small>{item.skillName}</small>

              <p>{item.note}</p>

            </article>

          ))}

        </section>

        <section className="ta-card">

          <div className="ta-heading">

            <Hand size={27} />

            <h2>SilentConnect history</h2>

          </div>

          {selected.requests.length === 0 && (
            <p>No support requests recorded.</p>
          )}

          {selected.requests.map(item => (

            <article
              className="ta-record"
              key={item.id}
            >

              <div className="ta-row">

                <h3>{item.title}</h3>

                <span className="ta-status">
                  {item.status}
                </span>

              </div>

              <small>
                {formatDate(item.createdAt)}
              </small>

              <p>
                {item.message ||
                  "No additional message."}
              </p>

              {(item.responses || []).map(
                (response, index) => (

                  <div
                    className="ta-response"
                    key={index}
                  >

                    <strong>Teacher response</strong>

                    <p>{response.message}</p>

                  </div>

                )
              )}

            </article>

          ))}

        </section>

      </div>

    );
  }

  // MAIN ANALYTICS DASHBOARD

  return (

    <div className="ta-page">

      <section className="ta-hero">

        <div>

          <span>UNDERSTAND. SUPPORT. EMPOWER.</span>

          <h1>Teacher Analytics</h1>

          <p>
            Understand classroom support needs
            and follow every learner's journey.
          </p>

          <button
            className="ta-gold"
            onClick={refresh}
          >
            <RefreshCw size={18} />
            Refresh analytics
          </button>

        </div>

        <div className="ta-hero-icon">
          <ChartNoAxesCombined size={52} />
        </div>

      </section>

      <div className="ta-stats">

        {stats.map(item => {

          const Icon = item.icon;

          return (

            <article
              className="ta-stat"
              key={item.label}
            >

              <div className={`ta-icon ${item.color}`}>
                <Icon size={25} />
              </div>

              <strong>{item.value}</strong>

              <p>{item.label}</p>

            </article>

          );
        })}

      </div>

      <nav
        className="ta-tabs"
        aria-label="Analytics sections"
      >

        {[
          "Overview",
          "Students",
          "Interventions",
          "Reviews"
        ].map(item => (

          <button
            key={item}
            className={
              tab === item
                ? "ta-primary"
                : "ta-secondary"
            }
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
          >
            {item}
          </button>

        ))}

      </nav>

      {/* OVERVIEW */}

      {tab === "Overview" && (

        <>

          <div className="ta-two-column">

            <section className="ta-card">

              <h2>Learning support distribution</h2>

              <p>
                Current intervention plans by skill.
              </p>

              <div className="ta-chart">

                {data.skills.map(item => (

                  <div
                    className="ta-chart-item"
                    key={item.id}
                  >

                    <div className="ta-row">

                      <span>{item.name}</span>

                      <strong>{item.count}</strong>

                    </div>

                    <div
                      className="ta-bar"
                      role="img"
                      aria-label={
                        `${item.name}: ${item.count} plans`
                      }
                    >

                      <div
                        className="ta-bar-fill"
                        style={{
                          width:
                            `${item.count /
                              maxSkillCount * 100}%`
                        }}
                      />

                    </div>

                  </div>

                ))}

              </div>

            </section>

            <section className="ta-card">

              <h2>Support activity</h2>

              {[
                {
                  label: "Classrooms",
                  value: data.totalClassrooms,
                  icon: GraduationCap
                },
                {
                  label: "Total intervention plans",
                  value: data.totalPlans,
                  icon: Target
                },
                {
                  label: "Resolved help requests",
                  value: data.resolvedRequests,
                  icon: CheckCircle2
                },
                {
                  label: "Reviewed assessments",
                  value: data.approvedAssessments,
                  icon: ClipboardList
                },
                {
                  label: "Overdue reviews",
                  value: data.overdueReviews,
                  icon: CalendarDays
                }
              ].map(item => {

                const Icon = item.icon;

                return (

                  <div
                    className="ta-summary-row"
                    key={item.label}
                  >

                    <Icon size={22} />

                    <span>{item.label}</span>

                    <strong>{item.value}</strong>

                  </div>

                );
              })}

            </section>

          </div>

          <section className="ta-card">

            <h2>Classroom overview</h2>

            {data.classroomSummaries.length === 0 && (

              <p>
                Create a classroom to begin
                viewing classroom analytics.
              </p>

            )}

            <div className="ta-class-grid">

              {data.classroomSummaries.map(item => (

                <button
                  className="ta-class-card"
                  key={item.id}
                  onClick={() => {

                    setClassFilter(item.id);
                    setTab("Students");

                  }}
                >

                  <GraduationCap size={30} />

                  <h3>{item.name}</h3>

                  <p>{item.grade}</p>

                  <div className="ta-detail">
                    <Users size={18} />
                    {item.studentCount} students
                  </div>

                  <div className="ta-detail">
                    <Target size={18} />
                    {item.activePlans} active plans
                  </div>

                  <div className="ta-detail">
                    <Hand size={18} />
                    {item.pendingRequests} pending requests
                  </div>

                  <div className="ta-class-footer">
                    View students
                    <ArrowRight size={18} />
                  </div>

                </button>

              ))}

            </div>

          </section>

        </>

      )}

      {/* STUDENTS */}

      {tab === "Students" && (

        <section className="ta-card">

          <h2>Student Learning DNA</h2>

          <p>
            Select a student to explore their
            individual support journey.
          </p>

          <div className="ta-filters">

            <label>

              Search students

              <div className="ta-search">

                <Search size={21} />

                <input
                  value={search}
                  placeholder="Name or roll number"
                  onChange={event =>
                    setSearch(event.target.value)
                  }
                />

              </div>

            </label>

            <label>

              Classroom

              <select
                value={classFilter}
                onChange={event =>
                  setClassFilter(event.target.value)
                }
              >

                <option value="All">
                  All classrooms
                </option>

                {data.classroomSummaries.map(item => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name}
                  </option>

                ))}

              </select>

            </label>

          </div>

          {filteredStudents.length === 0 && (
            <p>No matching students found.</p>
          )}

          <div className="ta-student-list">

            {filteredStudents.map(student => (

              <button
                className="ta-student"
                key={student.id}
                onClick={() =>
                  openStudent(student.id)
                }
              >

                <div className="ta-avatar">
                  {student.name[0]?.toUpperCase()}
                </div>

                <div className="ta-student-info">

                  <h3>{student.name}</h3>

                  <p>
                    {student.classroomName}
                    {" · "}
                    {student.rollNumber}
                  </p>

                  <small>
                    {student.activePlans} active plans
                    {" · "}
                    {student.pendingRequests} pending requests
                  </small>

                </div>

                <ArrowRight size={21} />

              </button>

            ))}

          </div>

        </section>

      )}

      {/* INTERVENTIONS */}

      {tab === "Interventions" && (

        <section className="ta-card">

          <h2>Intervention activity</h2>

          <p>
            Review the status of recorded learning
            support plans.
          </p>

          <div className="ta-three-column">

            {[
              {
                label: "Planned",
                value:
                  data.totalPlans -
                  data.activePlans -
                  data.completedPlans
              },
              {
                label: "Active",
                value: data.activePlans
              },
              {
                label: "Completed",
                value: data.completedPlans
              }
            ].map(item => (

              <article
                className="ta-dna-card"
                key={item.label}
              >

                <strong className="ta-number">
                  {item.value}
                </strong>

                <h3>{item.label}</h3>

              </article>

            ))}

          </div>

          <h2>Recent teacher observations</h2>

          {data.studentProfiles
            .flatMap(student =>
              student.observations.map(item => ({
                ...item,
                studentName: student.name,
                studentId: student.id
              }))
            )
            .sort((a, b) =>
              new Date(b.date) - new Date(a.date)
            )
            .slice(0, 10)
            .map((item, index) => (

              <article
                className="ta-record"
                key={item.id || index}
              >

                <small>
                  {item.studentName}
                  {" · "}
                  {formatDate(item.date)}
                </small>

                <h3>{item.outcome}</h3>

                <p>{item.note}</p>

                <button
                  className="ta-secondary"
                  onClick={() =>
                    openStudent(item.studentId)
                  }
                >
                  View student
                </button>

              </article>

            ))}

          {!data.studentProfiles.some(
            item => item.observations.length > 0
          ) && (
            <p>No teacher observations recorded.</p>
          )}

          <div className="ta-note">

            Completing an intervention does not
            automatically demonstrate improved
            reading ability. Independent learning
            assessments are needed to measure outcomes.

          </div>

        </section>

      )}

      {/* REVIEWS */}

      {tab === "Reviews" && (

        <section className="ta-card">

          <h2>Intervention review calendar</h2>

          <p>
            Follow up on personalized support plans.
          </p>

          {data.upcomingReviews.length === 0 && (
            <p>No pending reviews scheduled.</p>
          )}

          {data.upcomingReviews.map(item => (

            <article
              className="ta-record"
              key={item.id}
            >

              <div className="ta-row">

                <div>

                  <h3>{item.studentName}</h3>

                  <p>{item.skillName}</p>

                </div>

                <span className={
                  `ta-status ${
                    item.overdue ? "ta-overdue" : ""
                  }`
                }>

                  {item.overdue
                    ? "Overdue"
                    : "Scheduled"}

                </span>

              </div>

              <div className="ta-detail">

                <CalendarDays size={20} />

                {formatDate(item.reviewDate)}

              </div>

              <button
                className="ta-secondary"
                onClick={() =>
                  openStudent(item.studentId)
                }
              >
                View student
                <ArrowRight size={18} />
              </button>

            </article>

          ))}

        </section>

      )}

      <section className="ta-privacy">

        <ShieldCheck size={30} />

        <div>

          <h3>Responsible learning analytics</h3>

          <p>
            These analytics describe recorded
            educational support activities.
            They do not diagnose dyslexia or rank
            students by intelligence. This prototype
            uses local browser storage and fictional
            student profiles.

          </p>

        </div>

      </section>

    </div>

  );
}

export default TeacherAnalytics;
