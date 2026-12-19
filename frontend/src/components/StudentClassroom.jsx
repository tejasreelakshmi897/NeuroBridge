import { useState, useEffect } from "react";

import {
  GraduationCap,
  BookOpen,
  Users,
  Plus,
  ArrowRight,
  ArrowLeft,
  LogOut,
  CheckCircle2,
  Sparkles,
  X,
  Hand,
  School
} from "lucide-react";

import {
  getMyClassrooms,
  joinClassroom,
  leaveClassroom
} from "../utils/classroomEngine";

import {
  getStudentClassroomMaterials
} from "../utils/materialEngine";

import "../styles/StudentClassroom.css";

function StudentClassroom({
  onOpenReader,
  onOpenHelp
}) {
  const [classrooms, setClassrooms] =
    useState(getMyClassrooms);

  const [selectedId, setSelectedId] =
    useState(null);

  const [materials, setMaterials] =
    useState([]);

  const [showJoin, setShowJoin] =
    useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [rollNumber, setRollNumber] =
    useState("");

  const [message, setMessage] =
    useState("");

  const selected = classrooms.find(
    item => item.id === selectedId
  );

  function refresh() {
    setClassrooms(getMyClassrooms());

    if (selectedId) {
      setMaterials(
        getStudentClassroomMaterials(selectedId)
      );
    }
  }

  useEffect(() => {
    refresh();

    window.addEventListener(
      "nb-classrooms-updated", refresh
    );

    window.addEventListener(
      "nb-materials-updated", refresh
    );

    window.addEventListener(
      "storage", refresh
    );

    return () => {
      window.removeEventListener(
        "nb-classrooms-updated", refresh
      );

      window.removeEventListener(
        "nb-materials-updated", refresh
      );

      window.removeEventListener(
        "storage", refresh
      );
    };
  }, [selectedId]);

  // JOIN CLASSROOM

  function handleJoin(event) {
    event.preventDefault();

    try {
      const enrollment = joinClassroom(
        code,
        name,
        rollNumber
      );

      refresh();

      setCode("");
      setName("");
      setRollNumber("");
      setShowJoin(false);

      setSelectedId(enrollment.classroomId);

      setMessage(
        "Welcome! You have joined your classroom."
      );

    } catch (error) {
      setMessage(error.message);
    }
  }

  // OPEN CLASSROOM

  function openClassroom(id) {
    setSelectedId(id);

    setMaterials(
      getStudentClassroomMaterials(id)
    );

    setMessage("");

    window.scrollTo({ top: 0 });
  }

  // OPEN LESSON IN NEUROLENS

  function openLesson(material) {
    sessionStorage.setItem(
      "nb-scanned-text",
      material.content
    );

    onOpenReader?.();
  }

  // LEAVE CLASSROOM

  function handleLeave() {
    if (!selected) return;

    if (!window.confirm(
      `Leave ${selected.name}?`
    )) return;

    try {
      leaveClassroom(selected.id);

      setSelectedId(null);
      setMaterials([]);

      refresh();

      setMessage("You have left the classroom.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  // INDIVIDUAL CLASSROOM

  if (selected) {
    return (
      <div className="sc-page">

        <button
          className="sc-secondary"
          onClick={() => {
            setSelectedId(null);
            setMessage("");
          }}
        >
          <ArrowLeft size={20} />
          All my classrooms
        </button>

        <section className="sc-hero">

          <div>
            <span className="sc-kicker">
              YOUR LEARNING COMMUNITY
            </span>

            <h1>{selected.name}</h1>

            <p>
              {selected.grade}
              {selected.subject &&
                ` · ${selected.subject}`}
            </p>

            <p>
              Welcome, {selected.student.name}!
            </p>
          </div>

          <div className="sc-hero-icon">
            <GraduationCap size={65} />
          </div>

        </section>

        {message && (
          <div className="sc-message" role="status">
            {message}
          </div>
        )}

        <div className="sc-stats">

          <article className="sc-stat">
            <BookOpen size={28} />
            <strong>{materials.length}</strong>
            <span>Learning materials</span>
          </article>

          <article className="sc-stat">
            <Users size={28} />
            <strong>{selected.studentCount}</strong>
            <span>Classroom members</span>
          </article>

          <article className="sc-stat">
            <CheckCircle2 size={28} />
            <strong>Joined</strong>
            <span>Classroom status</span>
          </article>

        </div>

        <section className="sc-lessons">

          <div className="sc-heading">
            <div>
              <h2>Your learning materials</h2>

              <p>
                Explore lessons shared by your teacher.
              </p>
            </div>
          </div>

          {materials.length === 0 ? (

            <div className="sc-empty">
              <BookOpen size={48} />

              <h3>No lessons yet</h3>

              <p>
                Your teacher's approved lessons
                will appear here.
              </p>
            </div>

          ) : (

            <div className="sc-lesson-grid">

              {materials.map(material => (

                <article
                  className="sc-lesson"
                  key={material.id}
                >

                  <div className="sc-lesson-icon">
                    <BookOpen size={29} />
                  </div>

                  <div className="sc-tags">

                    <span>
                      <CheckCircle2 size={15} />
                      Teacher approved
                    </span>

                    {material.source ===
                      "BarrierLens AI" && (
                      <span className="sc-ai">
                        <Sparkles size={15} />
                        AI-assisted
                      </span>
                    )}

                  </div>

                  <h3>{material.title}</h3>

                  <p className="sc-subject">
                    {material.subject} · {material.grade}
                  </p>

                  <p className="sc-description">
                    {material.content.length > 160
                      ? material.content.slice(0, 160) + "..."
                      : material.content}
                  </p>

                  <button
                    className="sc-primary"
                    onClick={() => openLesson(material)}
                  >
                    Open in Smart Reader
                    <ArrowRight size={19} />
                  </button>

                </article>

              ))}

            </div>

          )}

        </section>

        <section className="sc-support">

          <div className="sc-support-icon">
            <Hand size={30} />
          </div>

          <div>
            <h3>Need a little help?</h3>

            <p>
              It's okay to ask for support.
              You can use Silent Help.
            </p>
          </div>

          <button
            className="sc-secondary"
            onClick={onOpenHelp}
          >
            Ask for help
            <ArrowRight size={18} />
          </button>

        </section>

        <button
          className="sc-leave"
          onClick={handleLeave}
        >
          <LogOut size={18} />
          Leave classroom
        </button>

      </div>
    );
  }

  // CLASSROOM OVERVIEW

  return (
    <div className="sc-page">

      <section className="sc-hero">

        <div>
          <span className="sc-kicker">
            LEARNING TOGETHER
          </span>

          <h1>My Classroom</h1>

          <p>
            A welcoming space to learn, explore
            and grow with your classroom.
          </p>

          <button
            className="sc-gold"
            onClick={() => {
              setShowJoin(true);
              setMessage("");
            }}
          >
            <Plus size={21} />
            Join a classroom
          </button>

        </div>

        <div className="sc-hero-icon">
          <School size={70} />
        </div>

      </section>

      {showJoin && (

        <form
          className="sc-form"
          onSubmit={handleJoin}
        >

          <div className="sc-form-heading">

            <div>
              <h2>Join your classroom</h2>

              <p>
                Enter the code given by your teacher.
              </p>
            </div>

            <button
              type="button"
              className="sc-close"
              aria-label="Close join form"
              onClick={() => setShowJoin(false)}
            >
              <X size={23} />
            </button>

          </div>

          <label htmlFor="sc-code">
            Classroom code
          </label>

          <input
            id="sc-code"
            className="sc-code-input"
            value={code}
            onChange={event =>
              setCode(event.target.value.toUpperCase())
            }
            placeholder="ABC123"
            maxLength={6}
            autoComplete="off"
            required
          />

          <label htmlFor="sc-name">
            Your name
          </label>

          <input
            id="sc-name"
            value={name}
            onChange={event =>
              setName(event.target.value)
            }
            placeholder="Enter your name"
            maxLength={80}
            required
          />

          <label htmlFor="sc-roll">
            Roll number
          </label>

          <input
            id="sc-roll"
            value={rollNumber}
            onChange={event =>
              setRollNumber(event.target.value)
            }
            placeholder="Enter your roll number"
            maxLength={30}
            required
          />

          <button
            className="sc-primary"
            type="submit"
          >
            <GraduationCap size={21} />
            Join classroom
          </button>

        </form>

      )}

      {message && (
        <div className="sc-message" role="status">
          {message}
        </div>
      )}

      <div className="sc-heading">
        <div>
          <h2>Your classrooms</h2>

          <p>
            You have joined {classrooms.length} classrooms.
          </p>
        </div>
      </div>

      {classrooms.length === 0 ? (

        <section className="sc-empty">

          <GraduationCap size={58} />

          <h2>Your classroom adventure awaits!</h2>

          <p>
            Ask your teacher for a classroom code
            to get started.
          </p>

          <button
            className="sc-primary"
            onClick={() => setShowJoin(true)}
          >
            <Plus size={20} />
            Join my first classroom
          </button>

        </section>

      ) : (

        <div className="sc-class-grid">

          {classrooms.map(classroom => (

            <button
              className="sc-class-card"
              key={classroom.id}
              onClick={() =>
                openClassroom(classroom.id)
              }
            >

              <div className="sc-class-top">

                <div className="sc-lesson-icon">
                  <GraduationCap size={32} />
                </div>

                <span className="sc-joined">
                  <CheckCircle2 size={15} />
                  Joined
                </span>

              </div>

              <h2>{classroom.name}</h2>

              <p>
                {classroom.grade}
                {classroom.subject &&
                  ` · ${classroom.subject}`}
              </p>

              <div className="sc-class-details">

                <span>
                  <Users size={18} />
                  {classroom.studentCount} members
                </span>

                <span>
                  <BookOpen size={18} />

                  {getStudentClassroomMaterials(
                    classroom.id
                  ).length} lessons
                </span>

              </div>

              <div className="sc-class-link">
                Explore classroom
                <ArrowRight size={21} />
              </div>

            </button>

          ))}

        </div>

      )}

      <section className="sc-encouragement">
        <Sparkles size={29} />

        <div>
          <h3>Every learner belongs.</h3>

          <p>
            Your classroom is a place to ask questions,
            make discoveries and learn at your own pace.
          </p>
        </div>
      </section>

      <p className="sc-local-note">
        Demo mode: classrooms are shared within this
        browser. Use fictional student details.
      </p>

    </div>
  );
}

export default StudentClassroom;