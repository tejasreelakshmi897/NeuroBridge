
import { useState, useEffect } from "react";

import {
  Brain,
  Lightbulb,
  Eye,
  BookOpen,
  Users,
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  Volume2,
  Square,
  Save,
  Trash2,
  Download,
  ShieldCheck,
  Clock,
  Network,
  Sparkles,
  AlertCircle
} from "lucide-react";

import {
  scenarios,
  getRecommendations,
  generateLessonPlan,
  getSavedPlans,
  saveLessonPlan,
  deleteLessonPlan
} from "../../utils/teacherResources";

import {
  getClassrooms
} from "../../utils/classroomEngine";

import {
  getTeacherAnalytics
} from "../../utils/teacherAnalyticsEngine";

import "../../styles/TeacherResources.css";

const sampleText =
  "Photosynthesis is the process by which green plants use sunlight, water and carbon dioxide to produce glucose and oxygen. Chlorophyll absorbs light energy, allowing plants to convert this energy into chemical energy. This process supports plant growth and contributes oxygen to the atmosphere.";

const tabs = [
  {
    id: "scenarios",
    title: "Classroom Scenarios",
    icon: Lightbulb
  },
  {
    id: "lab",
    title: "Accessibility Lab",
    icon: Eye
  },
  {
    id: "planner",
    title: "Lesson Planner",
    icon: ClipboardList
  },
  {
    id: "students",
    title: "Student Support",
    icon: Users
  },
  {
    id: "saved",
    title: "Saved Plans",
    icon: BookOpen
  }
];

const themes = {
  parchment: "#f5efe3",
  sage: "#d9e3d2",
  mist: "#d8e4ea",
  peach: "#ead9c9"
};

function TeacherResources({ onNavigate }) {

  const [tab, setTab] = useState("scenarios");

  const [selected, setSelected] = useState([]);

  const [fontSize, setFontSize] = useState(21);

  const [spacing, setSpacing] = useState(1);

  const [lineHeight, setLineHeight] = useState(1.9);

  const [theme, setTheme] = useState("parchment");

  const [font, setFont] = useState("Arial");

  const [ruler, setRuler] = useState(false);

  const [rulerLine, setRulerLine] = useState(0);

  const [labText, setLabText] = useState(sampleText);

  const [topic, setTopic] = useState("");

  const [grade, setGrade] = useState("6");

  const [duration, setDuration] = useState("40");

  const [plan, setPlan] = useState(null);

  const [savedPlans, setSavedPlans] =
    useState(getSavedPlans);

  const [classrooms] = useState(getClassrooms);

  const [classroomId, setClassroomId] =
    useState("");

  const [studentId, setStudentId] =
    useState("");

  const [studentData, setStudentData] =
    useState(null);

  const [studentBarriers, setStudentBarriers] =
    useState([]);

  const [notice, setNotice] = useState("");

  const [reviewed, setReviewed] = useState(false);

  const recommendations =
    getRecommendations(selected);

  const classroom = classrooms.find(
    item => item.id === classroomId
  );

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function openTab(nextTab) {

    window.speechSynthesis?.cancel();

    setTab(nextTab);

    setNotice("");

    window.scrollTo({ top: 0 });
  }

  function toggleScenario(id) {

    setSelected(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );

    setPlan(null);
    setReviewed(false);
  }

  function speakText() {

    if (!window.speechSynthesis) {

      setNotice("Audio is unavailable in this browser.");
      return;

    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(labText);

    speech.lang = "en-IN";
    speech.rate = 0.8;

    window.speechSynthesis.speak(speech);
  }

  function createPlan(event) {

    event.preventDefault();

    if (!topic.trim()) {

      setNotice("Enter a lesson topic.");
      return;

    }

    if (selected.length === 0) {

      setNotice("Select at least one learning barrier.");
      return;

    }

    setPlan(
      generateLessonPlan({
        topic,
        grade,
        duration,
        barriers: selected
      })
    );

    setReviewed(false);

    setNotice("");
  }

  function savePlan() {

    if (!plan || !reviewed) return;

    try {

      setSavedPlans(saveLessonPlan(plan));

      setNotice("Reviewed lesson plan saved.");

    } catch {

      setNotice("Unable to save the plan.");
    }
  }

  function removePlan(id) {

    if (!window.confirm("Delete this saved plan?")) {
      return;
    }

    try {

      setSavedPlans(deleteLessonPlan(id));

      setNotice("Lesson plan deleted.");

    } catch {

      setNotice("Unable to delete the plan.");
    }
  }

  function downloadPlan(item) {

    const content = [
      "NEUROBRIDGE — NEUROGUIDE",
      "",
      `Topic: ${item.topic}`,
      `Grade: ${item.grade}`,
      `Duration: ${item.duration} minutes`,
      "",
      "LEARNING OBJECTIVE",
      item.objective,
      "",
      "LESSON STRUCTURE",
      ...item.stages.map(stage =>
        `${stage.title} (${stage.minutes} min)\n${stage.description}\n`
      ),
      "TEACHING STRATEGIES",
      ...item.strategies.map(
        strategy => `- ${strategy}`
      ),
      "",
      "RECOMMENDED TOOLS",
      ...item.tools,
      "",
      "PRACTICE ACTIVITIES",
      ...item.games,
      "",
      "FOLLOW-UP MEASURES",
      ...item.measures.map(
        measure => `${measure.title}: ${measure.measure}`
      ),
      "",
      "Teacher-reviewed planning template."
    ].join("\n");

    const blob = new Blob(
      [content],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `${item.topic.replace(/[^a-z0-9]/gi, "_")}_lesson.txt`;

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function loadStudent() {

    if (!studentId) {

      setNotice("Choose a student first.");
      return;

    }

    try {

      const data = getTeacherAnalytics();

      const student = data.studentProfiles.find(
        item =>
          item.id === studentId &&
          item.classroomId === classroomId
      );

      if (!student) {

        setNotice("Student profile not found.");
        return;

      }

      const skills = new Set(
        student.plans
          .filter(item => item.status !== "Completed")
          .map(item => item.skill)
      );

      const matched = scenarios
        .filter(item =>
          item.skill && skills.has(item.skill)
        )
        .map(item => item.id);

      setStudentData(student);

      setStudentBarriers(matched);

      setNotice("");

    } catch {

      setNotice("Unable to load student records.");
    }
  }

  function toggleStudentBarrier(id) {

    setStudentBarriers(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  function renderPlan(item) {

    return (

      <div className="ng-plan-result">

        <div className="ng-heading">

          <div>

            <span className="ng-kicker-dark">
              ACCESSIBLE LESSON PLAN
            </span>

            <h2>{item.topic}</h2>

            <p>
              Grade {item.grade} · {item.duration} minutes
            </p>

          </div>

          <ClipboardList size={35} />

        </div>

        <div className="ng-objective">

          <h3>Learning objective</h3>

          <p>{item.objective}</p>

        </div>

        <h2>Lesson structure</h2>

        <div className="ng-timeline">

          {item.stages.map((stage, index) => (

            <article
              className="ng-stage"
              key={stage.title}
            >

              <div className="ng-stage-number">
                {index + 1}
              </div>

              <div className="ng-stage-content">

                <div className="ng-heading">

                  <h3>{stage.title}</h3>

                  <span className="ng-time">
                    <Clock size={16} />
                    {stage.minutes} min
                  </span>

                </div>

                <p>{stage.description}</p>

              </div>

            </article>

          ))}

        </div>

        <h2>Teaching strategies</h2>

        {item.strategies.map(strategy => (

          <div className="ng-check-row" key={strategy}>

            <CheckCircle2 size={20} />

            <span>{strategy}</span>

          </div>

        ))}

        <h2>Recommended NeuroBridge tools</h2>

        <div className="ng-tags">

          {[...item.tools, ...item.games].map(tool => (

            <span key={tool}>{tool}</span>

          ))}

        </div>

        <h2>How to review progress</h2>

        {item.measures.map(item => (

          <article
            className="ng-measure"
            key={item.title}
          >

            <h3>{item.title}</h3>

            <p>{item.measure}</p>

          </article>

        ))}

      </div>
    );
  }

  return (

    <div className="ng-page">

      <section className="ng-hero">

        <div>

          <span className="ng-kicker">
            PRACTICAL SUPPORT FOR EVERY LEARNER
          </span>

          <h1>NeuroGuide</h1>

          <p>
            Understand classroom barriers.
            Discover teaching strategies.
            Create more accessible lessons.
          </p>

        </div>

        <div className="ng-hero-icon">

          <Brain size={54} />

        </div>

      </section>

      <nav
        className="ng-tabs"
        aria-label="NeuroGuide tools"
      >

        {tabs.map(item => {

          const Icon = item.icon;

          return (

            <button
              key={item.id}
              aria-pressed={tab === item.id}
              className={
                tab === item.id
                  ? "ng-tab ng-active"
                  : "ng-tab"
              }
              onClick={() => openTab(item.id)}
            >

              <Icon size={22} />

              {item.title}

            </button>

          );
        })}

      </nav>

      {notice && (

        <div className="ng-notice" role="status">

          {notice}

        </div>

      )}

      {/* CLASSROOM SCENARIOS */}

      {tab === "scenarios" && (

        <>

          <section className="ng-section-heading">

            <h2>What are you observing?</h2>

            <p>
              Select one or more classroom difficulties
              to discover suitable support strategies.
            </p>

          </section>

          <div className="ng-scenario-grid">

            {scenarios.map(item => (

              <button
                key={item.id}
                aria-pressed={selected.includes(item.id)}
                className={
                  `ng-scenario ${
                    selected.includes(item.id)
                      ? "ng-selected"
                      : ""
                  }`
                }
                onClick={() => toggleScenario(item.id)}
              >

                <div className="ng-heading">

                  <div className="ng-small-icon">

                    <Lightbulb size={25} />

                  </div>

                  {selected.includes(item.id) && (

                    <CheckCircle2 size={25} />

                  )}

                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </button>

            ))}

          </div>

          {selected.length === 0 && (

            <div className="ng-empty">

              <Lightbulb size={40} />

              <h3>Choose a classroom situation</h3>

              <p>
                Personalized teaching suggestions
                will appear here.
              </p>

            </div>

          )}

          {recommendations.scenarios.map(item => (

            <section
              className="ng-card"
              key={item.id}
            >

              <span className="ng-kicker-dark">
                SUGGESTED SUPPORT
              </span>

              <h2>{item.title}</h2>

              <div className="ng-objective">

                <h3>Possible learning barrier</h3>

                <p>{item.barrier}</p>

              </div>

              <h3>What you can do</h3>

              {item.strategies.map(strategy => (

                <div
                  className="ng-check-row"
                  key={strategy}
                >

                  <CheckCircle2 size={20} />

                  <span>{strategy}</span>

                </div>

              ))}

              <div className="ng-warning">

                <AlertCircle size={23} />

                <p>{item.avoid}</p>

              </div>

              <div className="ng-two-column">

                <article className="ng-soft-card">

                  <h3>Suggested activity</h3>

                  <p>{item.activity}</p>

                </article>

                <article className="ng-soft-card">

                  <h3>Review progress</h3>

                  <p>{item.measure}</p>

                </article>

              </div>

              <h3>Recommended tools</h3>

              <div className="ng-tags">

                <span>{item.tool}</span>

                {item.game && (

                  <span>{item.game}</span>

                )}

              </div>

            </section>

          ))}

          {selected.length > 0 && (

            <div className="ng-actions">

              <button
                className="ng-primary"
                onClick={() => openTab("planner")}
              >

                Create accessible lesson plan

                <ArrowRight size={20} />

              </button>

              <button
                className="ng-secondary"
                onClick={() =>
                  onNavigate?.("Interventions")
                }
              >

                Open Intervention Planner

              </button>

            </div>

          )}

        </>

      )}

      {/* ACCESSIBILITY LAB */}

      {tab === "lab" && (

        <>

          <section className="ng-card">

            <h2>Accessibility Experience Lab</h2>

            <p>
              Explore how presentation choices can
              change the reading experience.
            </p>

            <label>

              Text to compare

              <textarea
                rows={5}
                maxLength={4000}
                value={labText}
                onChange={event =>
                  setLabText(event.target.value)
                }
              />

            </label>

            <button
              className="ng-secondary"
              onClick={() => setLabText(sampleText)}
            >

              Restore sample text

            </button>

          </section>

          <div className="ng-comparison">

            <section className="ng-card">

              <span className="ng-kicker-dark">
                ORIGINAL PRESENTATION
              </span>

              <h2>Standard layout</h2>

              <div className="ng-dense-text">

                {labText}

              </div>

            </section>

            <section className="ng-card">

              <span className="ng-kicker-dark">
                ADJUSTABLE PRESENTATION
              </span>

              <h2>Accessible layout</h2>

              <div
                className="ng-reading-preview"
                style={{
                  background: themes[theme],
                  fontSize: `${fontSize}px`,
                  letterSpacing: `${spacing}px`,
                  lineHeight,
                  fontFamily: font
                }}
              >

                {labText
                  .split(/(?<=[.!?])\s+/)
                  .map((sentence, index) => (

                    <p
                      key={index}
                      className={
                        ruler
                          ? index === rulerLine
                            ? "ng-focused-line"
                            : "ng-unfocused-line"
                          : ""
                      }
                    >

                      {sentence}

                    </p>

                  ))}

              </div>

              {ruler && (

                <div className="ng-actions">

                  <button
                    className="ng-secondary"
                    disabled={rulerLine === 0}
                    onClick={() =>
                      setRulerLine(previous =>
                        Math.max(0, previous - 1)
                      )
                    }
                  >

                    Previous sentence

                  </button>

                  <button
                    className="ng-secondary"
                    disabled={
                      rulerLine >=
                      labText.split(/(?<=[.!?])\s+/)
                        .length - 1
                    }
                    onClick={() =>
                      setRulerLine(previous =>
                        previous + 1
                      )
                    }
                  >

                    Next sentence

                  </button>

                </div>

              )}

            </section>

          </div>

          <section className="ng-card">

            <h2>Experiment with reading comfort</h2>

            <div className="ng-controls">

              <label>

                Text size: {fontSize}px

                <input
                  type="range"
                  min="16"
                  max="32"
                  value={fontSize}
                  onChange={event =>
                    setFontSize(Number(event.target.value))
                  }
                />

              </label>

              <label>

                Letter spacing: {spacing}px

                <input
                  type="range"
                  min="0"
                  max="3"
                  step="0.5"
                  value={spacing}
                  onChange={event =>
                    setSpacing(Number(event.target.value))
                  }
                />

              </label>

              <label>

                Line spacing: {lineHeight}

                <input
                  type="range"
                  min="1.4"
                  max="2.5"
                  step="0.1"
                  value={lineHeight}
                  onChange={event =>
                    setLineHeight(Number(event.target.value))
                  }
                />

              </label>

              <label>

                Font style

                <select
                  value={font}
                  onChange={event =>
                    setFont(event.target.value)
                  }
                >

                  <option value="Arial">Arial</option>

                  <option value="Verdana">Verdana</option>

                  <option value="Atkinson Hyperlegible">
                    Atkinson Hyperlegible
                  </option>

                </select>

              </label>

            </div>

            <h3>Background preference</h3>

            <div className="ng-theme-options">

              {Object.entries(themes).map(
                ([name, color]) => (

                  <button
                    key={name}
                    aria-pressed={theme === name}
                    className={
                      theme === name
                        ? "ng-theme ng-theme-selected"
                        : "ng-theme"
                    }
                    style={{ background: color }}
                    onClick={() => setTheme(name)}
                  >

                    {name}

                  </button>

                )
              )}

            </div>

            <div className="ng-actions">

              <button
                className="ng-primary"
                onClick={speakText}
              >

                <Volume2 size={20} />

                Listen to text

              </button>

              <button
                className="ng-secondary"
                onClick={() =>
                  window.speechSynthesis?.cancel()
                }
              >

                <Square size={18} />

                Stop audio

              </button>

              <button
                className="ng-secondary"
                aria-pressed={ruler}
                onClick={() => {

                  setRuler(!ruler);
                  setRulerLine(0);

                }}
              >

                <Eye size={20} />

                {ruler
                  ? "Disable reading focus"
                  : "Enable reading focus"}

              </button>

            </div>

          </section>

          <div className="ng-note">

            <ShieldCheck size={28} />

            <p>
              This lab demonstrates presentation choices.
              It does not simulate what a person with
              dyslexia sees. Reading preferences vary
              between individuals.
            </p>

          </div>

        </>

      )}

      {/* LESSON PLANNER */}

      {tab === "planner" && (

        <>

          <section className="ng-card">

            <div className="ng-heading">

              <h2>Accessible Lesson Planner</h2>

              <Sparkles size={28} />

            </div>

            <p>
              Create a teaching plan based on observed
              learning barriers.
            </p>

            <form onSubmit={createPlan}>

              <label>

                Lesson topic

                <input
                  required
                  value={topic}
                  placeholder="Example: Photosynthesis"
                  onChange={event => {

                    setTopic(event.target.value);
                    setPlan(null);
                    setReviewed(false);

                  }}
                />

              </label>

              <div className="ng-two-column">

                <label>

                  Grade

                  <select
                    value={grade}
                    onChange={event => {

                      setGrade(event.target.value);
                      setPlan(null);

                    }}
                  >

                    {Array.from(
                      { length: 9 },
                      (_, index) => index + 4
                    ).map(item => (

                      <option key={item} value={item}>

                        Grade {item}

                      </option>

                    ))}

                  </select>

                </label>

                <label>

                  Lesson duration

                  <select
                    value={duration}
                    onChange={event => {

                      setDuration(event.target.value);
                      setPlan(null);

                    }}
                  >

                    <option value="20">20 minutes</option>

                    <option value="30">30 minutes</option>

                    <option value="40">40 minutes</option>

                    <option value="45">45 minutes</option>

                    <option value="60">60 minutes</option>

                  </select>

                </label>

              </div>

              <h3>Select learning barriers</h3>

              <div className="ng-checkbox-grid">

                {scenarios.map(item => (

                  <label
                    className="ng-checkbox"
                    key={item.id}
                  >

                    <input
                      type="checkbox"
                      checked={selected.includes(item.id)}
                      onChange={() =>
                        toggleScenario(item.id)
                      }
                    />

                    <span>{item.title}</span>

                  </label>

                ))}

              </div>

              <button className="ng-primary">

                <Sparkles size={20} />

                Generate lesson plan

              </button>

            </form>

          </section>

          {plan && (

            <section className="ng-card">

              {renderPlan(plan)}

              <div className="ng-note">

                <ShieldCheck size={26} />

                <p>
                  Review the suggested activities,
                  curriculum objectives and individual
                  student needs before using this plan.
                </p>

              </div>

              <label className="ng-checkbox">

                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={event =>
                    setReviewed(event.target.checked)
                  }
                />

                <span>
                  I have reviewed this planning template.
                </span>

              </label>

              <div className="ng-actions">

                <button
                  className="ng-primary"
                  disabled={!reviewed}
                  onClick={savePlan}
                >

                  <Save size={20} />

                  Save lesson plan

                </button>

                <button
                  className="ng-secondary"
                  disabled={!reviewed}
                  onClick={() => downloadPlan(plan)}
                >

                  <Download size={20} />

                  Download plan

                </button>

              </div>

            </section>

          )}

        </>

      )}

      {/* STUDENT SUPPORT */}

      {tab === "students" && (

        <>

          <section className="ng-card">

            <div className="ng-heading">

              <h2>Student-specific support</h2>

              <Network size={28} />

            </div>

            <p>
              Use recorded intervention plans and
              teacher observations to explore
              suitable learning strategies.
            </p>

            <div className="ng-two-column">

              <label>

                Classroom

                <select
                  value={classroomId}
                  onChange={event => {

                    setClassroomId(event.target.value);
                    setStudentId("");
                    setStudentData(null);
                    setStudentBarriers([]);

                  }}
                >

                  <option value="">
                    Select classroom
                  </option>

                  {classrooms.map(item => (

                    <option
                      key={item.id}
                      value={item.id}
                    >

                      {item.name}

                    </option>

                  ))}

                </select>

              </label>

              <label>

                Student

                <select
                  value={studentId}
                  disabled={!classroom}
                  onChange={event => {

                    setStudentId(event.target.value);
                    setStudentData(null);
                    setStudentBarriers([]);

                  }}
                >

                  <option value="">
                    Select student
                  </option>

                  {classroom?.students?.map(item => (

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

            <button
              className="ng-primary"
              disabled={!studentId}
              onClick={loadStudent}
            >

              <Brain size={20} />

              Explore student support

            </button>

          </section>

          {studentData && (

            <section className="ng-card">

              <span className="ng-kicker-dark">
                INDIVIDUAL SUPPORT PROFILE
              </span>

              <h2>{studentData.name}</h2>

              <p>{studentData.classroomName}</p>

              <div className="ng-two-column">

                <article className="ng-soft-card">

                  <strong className="ng-number">

                    {studentData.activePlans}

                  </strong>

                  <p>Active interventions</p>

                </article>

                <article className="ng-soft-card">

                  <strong className="ng-number">

                    {studentData.pendingRequests}

                  </strong>

                  <p>Pending help requests</p>

                </article>

              </div>

              <h3>Recorded intervention plans</h3>

              {studentData.plans.length === 0 && (

                <p>No intervention plans recorded.</p>

              )}

              {studentData.plans.map(item => (

                <article
                  className="ng-measure"
                  key={item.id}
                >

                  <h3>{item.skillName}</h3>

                  <p>{item.goal}</p>

                  <span>{item.status}</span>

                </article>

              ))}

              <h3>Teacher observations</h3>

              {studentData.observations.length === 0 && (

                <p>No observations recorded.</p>

              )}

              {studentData.observations.map(
                (item, index) => (

                  <article
                    className="ng-measure"
                    key={item.id || index}
                  >

                    <h3>{item.outcome}</h3>

                    <p>{item.note}</p>

                  </article>

                )
              )}

              <h3>Confirm observed learning barriers</h3>

              <p>
                Suggestions are initially selected from
                recorded support plans. Confirm or
                adjust them before using the guidance.
              </p>

              <div className="ng-checkbox-grid">

                {scenarios.map(item => (

                  <label
                    className="ng-checkbox"
                    key={item.id}
                  >

                    <input
                      type="checkbox"
                      checked={
                        studentBarriers.includes(item.id)
                      }
                      onChange={() =>
                        toggleStudentBarrier(item.id)
                      }
                    />

                    <span>{item.title}</span>

                  </label>

                ))}

              </div>

              {studentBarriers.length > 0 && (

                <>

                  <h2>Suggested teaching strategies</h2>

                  {getRecommendations(studentBarriers)
                    .strategies.map(strategy => (

                      <div
                        className="ng-check-row"
                        key={strategy}
                      >

                        <CheckCircle2 size={20} />

                        <span>{strategy}</span>

                      </div>

                    ))}

                  <h3>Recommended tools</h3>

                  <div className="ng-tags">

                    {getRecommendations(studentBarriers)
                      .tools.map(tool => (

                        <span key={tool}>{tool}</span>

                      ))}

                    {getRecommendations(studentBarriers)
                      .games.map(game => (

                        <span key={game}>{game}</span>

                      ))}

                  </div>

                  <button
                    className="ng-primary"
                    onClick={() => {

                      setSelected([...studentBarriers]);
                      setPlan(null);
                      setReviewed(false);

                      openTab("planner");

                    }}
                  >

                    Create a tailored lesson plan

                    <ArrowRight size={20} />

                  </button>

                </>

              )}

              <div className="ng-note">

                <ShieldCheck size={25} />

                <p>
                  Recommendations use recorded support
                  plans and teacher-selected observations.
                  Individual reading and game scores
                  are not linked to student accounts yet.
                </p>

              </div>

            </section>

          )}

        </>

      )}

      {/* SAVED PLANS */}

      {tab === "saved" && (

        <section className="ng-card">

          <h2>Saved lesson plans</h2>

          <p>
            Review and reuse your teaching plans.
          </p>

          {savedPlans.length === 0 && (

            <div className="ng-empty">

              <BookOpen size={45} />

              <h3>No saved plans yet</h3>

              <button
                className="ng-primary"
                onClick={() => openTab("planner")}
              >

                Create a lesson plan

              </button>

            </div>

          )}

          {savedPlans.map(item => (

            <details
              className="ng-saved-plan"
              key={item.id}
            >

              <summary>

                <strong>{item.topic}</strong>

                <span>

                  Grade {item.grade} · {item.duration} min

                </span>

              </summary>

              {renderPlan(item)}

              <div className="ng-actions">

                <button
                  className="ng-secondary"
                  onClick={() => downloadPlan(item)}
                >

                  <Download size={18} />

                  Download

                </button>

                <button
                  className="ng-danger"
                  onClick={() => removePlan(item.id)}
                >

                  <Trash2 size={18} />

                  Delete

                </button>

              </div>

            </details>

          ))}

        </section>

      )}

      <section className="ng-note">

        <ShieldCheck size={28} />

        <div>

          <h3>Support without labels</h3>

          <p>
            NeuroGuide provides rule-based educational
            suggestions, not a diagnosis or replacement
            for specialist instruction. Use fictional
            student records in this local prototype.
          </p>

        </div>

      </section>

    </div>

  );
}

export default TeacherResources;
