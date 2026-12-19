import ClassroomMaterials from "./ClassroomMaterials.jsx";
import { useState } from "react";

import {
  Users,
  Plus,
  GraduationCap,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Search,
  Copy,
  Trash2,
  UserPlus,
  Network,
  ShieldCheck,
  CalendarDays,
  X
} from "lucide-react";

import {
  getClassrooms,
  createClassroom,
  addStudent,
  removeStudent,
  deleteClassroom
} from "../../utils/classroomEngine";

import "../../styles/MyClassroom.css";

function MyClassroom() {

  const [classrooms, setClassrooms] =
    useState(getClassrooms);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [showCreate, setShowCreate] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");

  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const selected = classrooms.find(
    item => item.id === selectedId
  );

  const totalStudents = classrooms.reduce(
    (total, item) => total + item.students.length,
    0
  );

  function refresh() {
    setClassrooms(getClassrooms());
  }

  function handleCreate(event) {
    event.preventDefault();

    try {
      const classroom = createClassroom(
        name, grade, subject
      );

      refresh();

      setName("");
      setGrade("");
      setSubject("");
      setShowCreate(false);

      setSelectedId(classroom.id);
      setMessage("Classroom created successfully.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleAdd(event) {
    event.preventDefault();

    try {
      addStudent(
        selectedId,
        studentName,
        rollNumber
      );

      refresh();

      setStudentName("");
      setRollNumber("");
      setShowAdd(false);

      setMessage("Student profile added.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function openClassroom(id) {
    setSelectedId(id);
    setSelectedStudent(null);
    setShowAdd(false);
    setSearch("");
    setMessage("");

    window.scrollTo({ top: 0 });
  }

  function goBack() {
    setSelectedId(null);
    setSelectedStudent(null);
    setShowAdd(false);
    setMessage("");
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Classroom code copied.");
    } catch {
      setMessage(`Classroom code: ${code}`);
    }
  }

  function handleRemoveStudent(student) {

    if (!window.confirm(
      `Remove ${student.name} from this classroom?`
    )) return;

    try {
      removeStudent(selectedId, student.id);
      refresh();
      setSelectedStudent(null);
      setMessage("Student removed.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleDeleteClassroom() {

    if (!window.confirm(
      `Delete ${selected.name} and its student profiles?`
    )) return;

    try {
      deleteClassroom(selectedId);
      refresh();
      goBack();
      setMessage("Classroom deleted.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // INDIVIDUAL STUDENT PROFILE

  if (selected && selectedStudent) {

    const student = selected.students.find(
      item => item.id === selectedStudent
    );

    if (student) {

      return (
        <div className="classroom-page">

          <button
            className="classroom-secondary"
            onClick={() => setSelectedStudent(null)}
          >
            <ArrowLeft size={19} />
            Back to classroom
          </button>

          <section className="classroom-profile">

            <div className="classroom-large-avatar">
              {student.name[0].toUpperCase()}
            </div>

            <div>
              <span>STUDENT PROFILE</span>
              <h1>{student.name}</h1>
              <p>Roll number: {student.rollNumber}</p>
              <p>{selected.name} · {selected.grade}</p>
            </div>

          </section>

          <div className="classroom-profile-grid">

            {[
              {
                title: "Learning DNA",
                icon: Network,
                text: "Individual learning patterns and skill development."
              },
              {
                title: "NeuroScreen",
                icon: ShieldCheck,
                text: "Educational screening and practice recommendations."
              },
              {
                title: "Reading progress",
                icon: BookOpen,
                text: "Reading activities and vocabulary practice."
              },
              {
                title: "Intervention plan",
                icon: CalendarDays,
                text: "Personalized educational support."
              }
            ].map(item => {

              const Icon = item.icon;

              return (
                <article
                  className="classroom-card"
                  key={item.title}
                >
                  <div className="classroom-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.text}</p>

                  <small>
                    Awaiting student account connection
                  </small>
                </article>
              );
            })}

          </div>

          <button
            className="classroom-danger"
            onClick={() => handleRemoveStudent(student)}
          >
            <Trash2 size={18} />
            Remove student
          </button>

          {message && (
            <p role="status">{message}</p>
          )}

        </div>
      );
    }
  }

  // SELECTED CLASSROOM

  if (selected) {

    const filteredStudents = selected.students.filter(
      student =>
        student.name.toLowerCase().includes(
          search.toLowerCase()
        ) ||
        student.rollNumber.toLowerCase().includes(
          search.toLowerCase()
        )
    );

    return (

      <div className="classroom-page">

        <button
          className="classroom-secondary"
          onClick={goBack}
        >
          <ArrowLeft size={19} />
          All classrooms
        </button>

        <section className="classroom-hero">

          <div>
            <span>YOUR LEARNING COMMUNITY</span>
            <h1>{selected.name}</h1>

            <p>
              {selected.grade}
              {selected.subject && ` · ${selected.subject}`}
            </p>

            <p>
              {selected.students.length} student profiles
            </p>
          </div>

          <div className="classroom-hero-icon">
            <GraduationCap size={48} />
          </div>

        </section>

        <section className="classroom-code">

          <div>
            <small>Classroom joining code</small>
            <strong>{selected.code}</strong>
            <p> Share this code with students to join
  the classroom in this browser</p>
          </div>

          <button
            className="classroom-secondary"
            onClick={() => copyCode(selected.code)}
          >
            <Copy size={18} />
            Copy code
          </button>

        </section>
        <ClassroomMaterials classroomId={selected.id} />
        <div className="classroom-heading">

          <div>
            <h2>Students</h2>
            <p>Manage your classroom profiles.</p>
          </div>

          <button
            className="classroom-primary"
            onClick={() => {
              setShowAdd(!showAdd);
              setMessage("");
            }}
          >
            <UserPlus size={20} />
            Add student
          </button>

        </div>

        {showAdd && (

          <form
            className="classroom-form"
            onSubmit={handleAdd}
          >

            <div className="classroom-heading">
              <h2>New student profile</h2>

              <button
                type="button"
                className="classroom-close"
                aria-label="Close form"
                onClick={() => setShowAdd(false)}
              >
                <X size={22} />
              </button>
            </div>

            <label>
              Student name

              <input
                value={studentName}
                onChange={event =>
                  setStudentName(event.target.value)
                }
                placeholder="Enter student name"
                maxLength={80}
                required
              />
            </label>

            <label>
              Roll number

              <input
                value={rollNumber}
                onChange={event =>
                  setRollNumber(event.target.value)
                }
                placeholder="Enter roll number"
                maxLength={30}
                required
              />
            </label>

            <button className="classroom-primary">
              <Plus size={19} />
              Create profile
            </button>

          </form>
        )}

        {message && (
          <div className="classroom-message" role="status">
            {message}
          </div>
        )}

        <div className="classroom-search">

          <Search size={21} />

          <input
            aria-label="Search students"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

        </div>

        {filteredStudents.length === 0 ? (

          <div className="classroom-empty">
            <Users size={48} />

            <h2>
              {selected.students.length === 0
                ? "Your classroom is ready!"
                : "No matching students"}
            </h2>

            <p>
              {selected.students.length === 0
                ? "Add your first student profile to begin."
                : "Try another name or roll number."}
            </p>
          </div>

        ) : (

          <div className="classroom-students">

            {filteredStudents.map(student => (

              <button
                key={student.id}
                className="classroom-student"
                onClick={() =>
                  setSelectedStudent(student.id)
                }
              >

                <div className="classroom-avatar">
                  {student.name[0].toUpperCase()}
                </div>

                <div className="classroom-student-info">
                  <h3>{student.name}</h3>
                  <p>Roll number: {student.rollNumber}</p>
                </div>

                <ArrowRight size={21} />

              </button>
            ))}

          </div>
        )}

        <button
          className="classroom-danger"
          onClick={handleDeleteClassroom}
        >
          <Trash2 size={18} />
          Delete classroom
        </button>

      </div>
    );
  }

  // CLASSROOM OVERVIEW

  return (

    <div className="classroom-page">

      <section className="classroom-hero">

        <div>

          <span>INCLUSIVE LEARNING COMMUNITIES</span>

          <h1>My Classroom</h1>

          <p>
            Create welcoming classrooms where every
            student can learn at their own pace.
          </p>

          <button
            className="classroom-gold"
            onClick={() => {
              setShowCreate(true);
              setMessage("");
            }}
          >
            <Plus size={20} />
            Create classroom
          </button>

        </div>

        <div className="classroom-hero-icon">
          <Users size={50} />
        </div>

      </section>

      <div className="classroom-stats">

        <article className="classroom-card">
          <div className="classroom-icon">
            <GraduationCap size={26} />
          </div>

          <strong>{classrooms.length}</strong>
          <p>Classrooms</p>
        </article>

        <article className="classroom-card">
          <div className="classroom-icon">
            <Users size={26} />
          </div>

          <strong>{totalStudents}</strong>
          <p>Student profiles</p>
        </article>

      </div>

      {showCreate && (

        <form
          className="classroom-form"
          onSubmit={handleCreate}
        >

          <div className="classroom-heading">

            <h2>Create a classroom</h2>

            <button
              type="button"
              className="classroom-close"
              aria-label="Close form"
              onClick={() => setShowCreate(false)}
            >
              <X size={22} />
            </button>

          </div>

          <label>
            Classroom name

            <input
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="e.g. Curious Minds"
              maxLength={80}
              required
            />
          </label>

          <label>
            Grade or class

            <select
              value={grade}
              onChange={event => setGrade(event.target.value)}
              required
            >
              <option value="">Select grade</option>

              {[4, 5, 6, 7, 8, 9, 10, 11, 12].map(
                number => (
                  <option
                    key={number}
                    value={`Grade ${number}`}
                  >
                    Grade {number}
                  </option>
                )
              )}

            </select>
          </label>

          <label>
            Subject (optional)

            <input
              value={subject}
              onChange={event =>
                setSubject(event.target.value)
              }
              placeholder="e.g. English, Science"
              maxLength={80}
            />
          </label>

          <button className="classroom-primary">
            <Plus size={19} />
            Create classroom
          </button>

        </form>
      )}

      {message && (
        <div className="classroom-message" role="status">
          {message}
        </div>
      )}

      <div className="classroom-heading">

        <div>
          <h2>Your classrooms</h2>
          <p>Choose a classroom to manage students.</p>
        </div>

      </div>

      {classrooms.length === 0 ? (

        <section className="classroom-empty">

          <GraduationCap size={55} />

          <h2>Your first classroom awaits.</h2>

          <p>
            Create a classroom to begin building
            your learning community.
          </p>

          <button
            className="classroom-primary"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={19} />
            Create first classroom
          </button>

        </section>

      ) : (

        <div className="classroom-grid">

          {classrooms.map(item => (

            <button
              className="classroom-card classroom-tile"
              key={item.id}
              onClick={() => openClassroom(item.id)}
            >

              <div className="classroom-icon">
                <GraduationCap size={30} />
              </div>

              <h2>{item.name}</h2>

              <p>
                {item.grade}
                {item.subject && ` · ${item.subject}`}
              </p>

              <div className="classroom-tile-count">
                <Users size={19} />
                {item.students.length} students
              </div>

              <div className="classroom-tile-link">
                Open classroom
                <ArrowRight size={20} />
              </div>

            </button>

          ))}

        </div>
      )}

      <section className="classroom-privacy">

        <ShieldCheck size={29} />

        <div>
          <h3>Student privacy matters</h3>

          <p>
            This prototype stores profiles on this
            browser. Use fictional student details
            until secure accounts and permissions
            are implemented.
          </p>
        </div>

      </section>

    </div>
  );
}

export default MyClassroom;
