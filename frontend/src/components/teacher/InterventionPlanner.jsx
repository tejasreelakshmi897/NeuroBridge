
import { useState } from "react";

import {
  CalendarCheck,
  Plus,
  Target,
  Gamepad2,
  Users,
  Clock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  CalendarDays,
  Trash2,
  ShieldCheck,
  MessageSquare,
  Sparkles
} from "lucide-react";

import {
  getClassrooms
} from "../../utils/classroomEngine";

import {
  interventionSkills,
  getInterventions,
  createIntervention,
  updateInterventionStatus,
  addObservation,
  deleteIntervention
} from "../../utils/interventionEngine";

import "../../styles/InterventionPlanner.css";

const emptyForm = {
  classroomId: "",
  studentId: "",
  skill: "",
  goal: "",
  frequency: "3 days per week",
  duration: "10 minutes",
  startDate: "",
  reviewDate: "",
  notes: ""
};

function InterventionPlanner({ onOpenClassroom }) {

  const [classrooms] = useState(getClassrooms);

  const [plans, setPlans] =
    useState(getInterventions);

  const [form, setForm] =
    useState({ ...emptyForm });

  const [showForm, setShowForm] =
    useState(false);

  const [selectedId, setSelectedId] =
    useState(null);

  const [filter, setFilter] =
    useState("All");

  const [message, setMessage] =
    useState("");

  const [note, setNote] =
    useState("");

  const [outcome, setOutcome] =
    useState("Continue observing");

  const selected = plans.find(
    item => item.id === selectedId
  );

  const selectedClassroom = classrooms.find(
    item => item.id === form.classroomId
  );

  const selectedSkill = interventionSkills.find(
    item => item.id === form.skill
  );

  const filteredPlans = plans.filter(
    item => filter === "All" ||
      item.status === filter
  );

  function refresh() {
    setPlans(getInterventions());
  }

  function changeField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function openCreate() {
    setForm({ ...emptyForm });
    setShowForm(true);
    setSelectedId(null);
    setMessage("");
  }

  function getStudentName(plan) {

    const classroom = classrooms.find(
      item => item.id === plan.classroomId
    );

    const student = classroom?.students.find(
      item => item.id === plan.studentId
    );

    return student?.name ||
      plan.studentName ||
      "Removed student";
  }

  function handleCreate(event) {

    event.preventDefault();

    try {

      const classroom = classrooms.find(
        item => item.id === form.classroomId
      );

      const student = classroom?.students.find(
        item => item.id === form.studentId
      );

      if (!student) {
        throw new Error("Select a valid student.");
      }

      const plan = createIntervention({
        ...form,
        studentName: student.name,
        classroomName: classroom.name
      });

      refresh();

      setShowForm(false);
      setSelectedId(plan.id);
      setMessage("Intervention plan created.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function changeStatus(status) {

    try {

      updateInterventionStatus(
        selectedId,
        status
      );

      refresh();

      setMessage(
        `Intervention marked as ${status.toLowerCase()}.`
      );

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleObservation(event) {

    event.preventDefault();

    try {

      addObservation(
        selectedId,
        note,
        outcome
      );

      refresh();

      setNote("");
      setOutcome("Continue observing");

      setMessage("Observation recorded.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleDelete() {

    if (!window.confirm(
      "Delete this intervention and its observations?"
    )) return;

    try {

      deleteIntervention(selectedId);

      refresh();

      setSelectedId(null);
      setMessage("Intervention deleted.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function formatDate(date) {

    if (!date) return "Not scheduled";

    const value = new Date(
      date.length === 10
        ? `${date}T00:00:00`
        : date
    );

    return value.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // CREATE INTERVENTION

  if (showForm) {

    return (

      <div className="intervention-page">

        <button
          className="intervention-secondary"
          onClick={() => {
            setShowForm(false);
            setMessage("");
          }}
        >
          <ArrowLeft size={19} />
          Back to planner
        </button>

        <section className="intervention-card">

          <h1>Create a learning support plan</h1>

          <p>
            Choose a focused learning goal and
            an appropriate practice activity.
          </p>

          <form
            className="intervention-form"
            onSubmit={handleCreate}
          >

            <label>
              Classroom

              <select
                required
                value={form.classroomId}
                onChange={event =>
                  setForm(previous => ({
                    ...previous,
                    classroomId: event.target.value,
                    studentId: ""
                  }))
                }
              >

                <option value="">
                  Select classroom
                </option>

                {classrooms.map(item => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name} · {item.grade}
                  </option>

                ))}

              </select>

            </label>

            <label>
              Student

              <select
                required
                disabled={!selectedClassroom}
                value={form.studentId}
                onChange={event =>
                  changeField(
                    "studentId",
                    event.target.value
                  )
                }
              >

                <option value="">
                  Select student
                </option>

                {selectedClassroom?.students.map(
                  student => (

                    <option
                      key={student.id}
                      value={student.id}
                    >
                      {student.name} · {student.rollNumber}
                    </option>

                  )
                )}

              </select>

            </label>

            {selectedClassroom &&
              selectedClassroom.students.length === 0 && (

                <p>
                  Add a student profile to this
                  classroom before creating a plan.
                </p>

              )}

            <label>
              Learning skill

              <select
                required
                value={form.skill}
                onChange={event => {

                  const skill = interventionSkills.find(
                    item => item.id === event.target.value
                  );

                  setForm(previous => ({
                    ...previous,
                    skill: event.target.value,
                    goal: skill?.goal || ""
                  }));

                }}
              >

                <option value="">
                  Select learning skill
                </option>

                {interventionSkills.map(item => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name}
                  </option>

                ))}

              </select>

            </label>

            {selectedSkill && (

              <div className="intervention-game">

                <Gamepad2 size={32} />

                <div>

                  <small>
                    SUGGESTED NEUROQUEST ACTIVITY
                  </small>

                  <h3>{selectedSkill.game}</h3>

                  <p>
                    Practice {selectedSkill.name.toLowerCase()}
                    {" "}through guided activities.
                  </p>

                </div>

              </div>

            )}

            <label>
              Learning goal

              <textarea
                required
                rows={3}
                value={form.goal}
                onChange={event =>
                  changeField("goal", event.target.value)
                }
                placeholder="Describe the learning outcome..."
              />

            </label>

            <div className="intervention-form-grid">

              <label>
                Practice frequency

                <select
                  value={form.frequency}
                  onChange={event =>
                    changeField(
                      "frequency",
                      event.target.value
                    )
                  }
                >

                  {[
                    "2 days per week",
                    "3 days per week",
                    "4 days per week",
                    "5 days per week",
                    "Flexible schedule"
                  ].map(item => (

                    <option key={item}>
                      {item}
                    </option>

                  ))}

                </select>

              </label>

              <label>
                Suggested session length

                <select
                  value={form.duration}
                  onChange={event =>
                    changeField(
                      "duration",
                      event.target.value
                    )
                  }
                >

                  {[
                    "5 minutes",
                    "10 minutes",
                    "15 minutes",
                    "20 minutes",
                    "Flexible duration"
                  ].map(item => (

                    <option key={item}>
                      {item}
                    </option>

                  ))}

                </select>

              </label>

              <label>
                Start date

                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={event =>
                    changeField(
                      "startDate",
                      event.target.value
                    )
                  }
                />

              </label>

              <label>
                Review date

                <input
                  type="date"
                  required
                  min={form.startDate || undefined}
                  value={form.reviewDate}
                  onChange={event =>
                    changeField(
                      "reviewDate",
                      event.target.value
                    )
                  }
                />

              </label>

            </div>

            <label>
              Additional support instructions

              <textarea
                rows={4}
                value={form.notes}
                onChange={event =>
                  changeField("notes", event.target.value)
                }
                placeholder="Preferred reading supports, breaks, instructions..."
              />

            </label>

            {message && (

              <div
                className="intervention-message"
                role="status"
              >
                {message}
              </div>

            )}

            <button className="intervention-primary">

              <CheckCircle2 size={20} />

              Create intervention plan

            </button>

          </form>

        </section>

      </div>

    );
  }

  // INDIVIDUAL INTERVENTION

  if (selected) {

    return (

      <div className="intervention-page">

        <button
          className="intervention-secondary"
          onClick={() => {
            setSelectedId(null);
            setMessage("");
            setNote("");
          }}
        >

          <ArrowLeft size={19} />

          All interventions

        </button>

        <section className="intervention-hero">

          <div>

            <span>PERSONALIZED LEARNING SUPPORT</span>

            <h1>{getStudentName(selected)}</h1>

            <p>
              {selected.classroomName}
              {" · "}
              {selected.skillName}
            </p>

            <span className="intervention-status">
              {selected.status}
            </span>

          </div>

          <div className="intervention-hero-icon">

            <Target size={48} />

          </div>

        </section>

        {message && (

          <div
            className="intervention-message"
            role="status"
          >
            {message}
          </div>

        )}

        <div className="intervention-details">

          <article className="intervention-card">

            <Target size={28} />

            <h3>Learning goal</h3>

            <p>{selected.goal}</p>

          </article>

          <article className="intervention-card">

            <Gamepad2 size={28} />

            <h3>Practice activity</h3>

            <p>{selected.game}</p>

          </article>

          <article className="intervention-card">

            <Clock size={28} />

            <h3>Practice schedule</h3>

            <p>{selected.frequency}</p>

            <p>{selected.duration} per session</p>

          </article>

          <article className="intervention-card">

            <CalendarDays size={28} />

            <h3>Review schedule</h3>

            <p>
              Start: {formatDate(selected.startDate)}
            </p>

            <p>
              Review: {formatDate(selected.reviewDate)}
            </p>

          </article>

        </div>

        {selected.notes && (

          <section className="intervention-card">

            <h2>Support instructions</h2>

            <p className="intervention-prewrap">
              {selected.notes}
            </p>

          </section>

        )}

        <section className="intervention-card">

          <h2>Intervention status</h2>

          <p>
            Update the status as the learning
            support plan progresses.
          </p>

          <div className="intervention-actions">

            {[
              "Planned",
              "Active",
              "Completed"
            ].map(status => (

              <button
                key={status}
                className={
                  selected.status === status
                    ? "intervention-primary"
                    : "intervention-secondary"
                }
                aria-pressed={selected.status === status}
                onClick={() => changeStatus(status)}
              >

                {status}

              </button>

            ))}

          </div>

        </section>

        <section className="intervention-card">

          <div className="intervention-heading">

            <MessageSquare size={27} />

            <h2>Teacher observations</h2>

          </div>

          <p>
            Record what the student finds helpful,
            difficult or comfortable during practice.
          </p>

          <form
            className="intervention-form"
            onSubmit={handleObservation}
          >

            <label>
              Observed outcome

              <select
                value={outcome}
                onChange={event =>
                  setOutcome(event.target.value)
                }
              >

                {[
                  "Continue observing",
                  "Improvement observed",
                  "Additional support needed",
                  "Adjust practice activity",
                  "Goal achieved"
                ].map(item => (

                  <option key={item}>
                    {item}
                  </option>

                ))}

              </select>

            </label>

            <label>
              Observation

              <textarea
                required
                rows={4}
                value={note}
                onChange={event =>
                  setNote(event.target.value)
                }
                placeholder="Describe the activity, assistance provided and observed response..."
              />

            </label>

            <button className="intervention-primary">

              <Plus size={19} />

              Record observation

            </button>

          </form>

          <div className="intervention-timeline">

            {(selected.observations || []).length === 0 ? (

              <p>No observations recorded yet.</p>

            ) : (

              selected.observations.map(item => (

                <article
                  key={item.id}
                  className="intervention-observation"
                >

                  <div className="intervention-observation-icon">

                    <ClipboardList size={22} />

                  </div>

                  <div>

                    <small>
                      {formatDate(item.date)}
                    </small>

                    <h3>{item.outcome}</h3>

                    <p className="intervention-prewrap">
                      {item.note}
                    </p>

                  </div>

                </article>

              ))

            )}

          </div>

        </section>

        <button
          className="intervention-danger"
          onClick={handleDelete}
        >

          <Trash2 size={18} />

          Delete intervention

        </button>

      </div>

    );
  }

  // MAIN PLANNER

  return (

    <div className="intervention-page">

      <section className="intervention-hero">

        <div>

          <span>EVERY LEARNER, A DIFFERENT JOURNEY</span>

          <h1>Intervention Planner</h1>

          <p>
            Turn learning observations into
            meaningful, personalized support plans.
          </p>

          <button
            className="intervention-gold"
            onClick={openCreate}
            disabled={!classrooms.some(
              item => item.students.length > 0
            )}
          >

            <Plus size={20} />

            Create intervention

          </button>

        </div>

        <div className="intervention-hero-icon">

          <CalendarCheck size={55} />

        </div>

      </section>

      <div className="intervention-stats">

        {[
          {
            label: "Total plans",
            value: plans.length,
            icon: ClipboardList,
            color: "sage"
          },
          {
            label: "Active plans",
            value: plans.filter(
              item => item.status === "Active"
            ).length,
            icon: Target,
            color: "amber"
          },
          {
            label: "Completed",
            value: plans.filter(
              item => item.status === "Completed"
            ).length,
            icon: CheckCircle2,
            color: "mist"
          }
        ].map(item => {

          const Icon = item.icon;

          return (

            <article
              className="intervention-stat"
              key={item.label}
            >

              <div
                className={`intervention-stat-icon ${item.color}`}
              >

                <Icon size={25} />

              </div>

              <strong>{item.value}</strong>

              <p>{item.label}</p>

            </article>

          );
        })}

      </div>

      {!classrooms.some(
        item => item.students.length > 0
      ) && (

        <section className="intervention-game">

          <Users size={32} />

          <div>

            <h3>Set up your classroom first</h3>

            <p>
              Add a student profile before creating
              personalized interventions.
            </p>

            <button
              className="intervention-primary"
              onClick={onOpenClassroom}
            >

              Open My Classroom

            </button>

          </div>

        </section>

      )}

      {message && (

        <div
          className="intervention-message"
          role="status"
        >
          {message}
        </div>

      )}

      <div className="intervention-heading">

        <div>

          <h2>Learning support plans</h2>

          <p>
            Manage and review individual interventions.
          </p>

        </div>

      </div>

      <nav
        className="intervention-filters"
        aria-label="Filter interventions"
      >

        {[
          "All",
          "Planned",
          "Active",
          "Completed"
        ].map(item => (

          <button
            key={item}
            className={
              filter === item
                ? "intervention-primary"
                : "intervention-secondary"
            }
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
          >

            {item}

          </button>

        ))}

      </nav>

      {filteredPlans.length === 0 ? (

        <section className="intervention-empty">

          <CalendarCheck size={55} />

          <h2>
            {plans.length === 0
              ? "Every small step matters."
              : "No matching interventions"}
          </h2>

          <p>
            {plans.length === 0
              ? "Create your first personalized learning support plan."
              : "Choose another status to view more plans."}
          </p>

        </section>

      ) : (

        <div className="intervention-grid">

          {filteredPlans.map(item => (

            <button
              className="intervention-plan"
              key={item.id}
              onClick={() => {
                setSelectedId(item.id);
                setMessage("");
                setNote("");
                setOutcome("Continue observing");
                window.scrollTo({ top: 0 });
              }}
            >

              <div className="intervention-plan-top">

                <div className="intervention-avatar">

                  {getStudentName(item)[0].toUpperCase()}

                </div>

                <span className="intervention-status">

                  {item.status}

                </span>

              </div>

              <h2>{getStudentName(item)}</h2>

              <p>{item.classroomName}</p>

              <div className="intervention-plan-detail">

                <Target size={19} />

                {item.skillName}

              </div>

              <div className="intervention-plan-detail">

                <Gamepad2 size={19} />

                {item.game}

              </div>

              <div className="intervention-plan-detail">

                <CalendarDays size={19} />

                Review: {formatDate(item.reviewDate)}

              </div>

              <div className="intervention-plan-footer">

                <span>View support plan</span>

                <ArrowRight size={20} />

              </div>

            </button>

          ))}

        </div>

      )}

      <section className="intervention-note">

        <Sparkles size={28} />

        <div>

          <h3>Support, not pressure.</h3>

          <p>
            Adapt practice to the student's comfort.
            Encourage breaks and celebrate meaningful
            progress rather than speed alone.
          </p>

        </div>

      </section>

      <section className="intervention-note">

        <ShieldCheck size={28} />

        <div>

          <h3>Teacher-guided educational support</h3>

          <p>
            These plans are educational tools,
            not clinical treatment recommendations.
            Observations are stored in this browser.
            Use fictional student information until
            secure accounts are implemented.
          </p>

        </div>

      </section>

    </div>

  );
}

export default InterventionPlanner;
