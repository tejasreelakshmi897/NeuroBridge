
import { useState } from "react";

import {
  ClipboardList,
  Plus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  FileText,
  ScanText,
  CheckCircle2,
  Trash2,
  Download,
  Pencil,
  BookOpen,
  Clock,
  Target
} from "lucide-react";

import {
  accommodations,
  getAssessments,
  createQuestion,
  getTotalMarks,
  saveAssessment,
  deleteAssessment,
  buildQuestionPaper
} from "../../utils/assessmentEngine";

import {
  analyzeMaterial
} from "../../utils/barrierEngine";

import "../../styles/AssessmentStudio.css";

function emptyAssessment() {
  return {
    id: null,
    title: "",
    subject: "Science",
    grade: "Grade 6",
    duration: 30,
    instructions: "",
    questions: [createQuestion()],
    accommodations: [],
    approved: false
  };
}

function AssessmentStudio() {

  const [assessments, setAssessments] =
    useState(getAssessments);

  const [form, setForm] =
    useState(emptyAssessment);

  const [mode, setMode] =
    useState("library");

  const [selectedId, setSelectedId] =
    useState(null);

  const [preview, setPreview] =
    useState("Standard");

  const [reviews, setReviews] =
    useState({});

  const [message, setMessage] =
    useState("");

  const [fontSize, setFontSize] =
    useState(20);

  const [theme, setTheme] =
    useState("parchment");

  const selected = assessments.find(
    item => item.id === selectedId
  );

  function refresh() {
    setAssessments(getAssessments());
  }

  function changeField(field, value) {

    setForm(previous => ({
      ...previous,
      [field]: value,
      ...(field !== "approved"
        ? { approved: false }
        : {})
    }));
  }

  function changeQuestion(id, field, value) {

    setForm(previous => ({
      ...previous,
      approved: false,
      questions: previous.questions.map(
        question =>
          question.id === id
            ? {
                ...question,
                [field]: value
              }
            : question
      )
    }));

    if (field === "original") {
      setReviews(previous => {
        const next = { ...previous };
        delete next[id];
        return next;
      });
    }
  }

  function addQuestion() {

    setForm(previous => ({
      ...previous,
      approved: false,
      questions: [
        ...previous.questions,
        createQuestion()
      ]
    }));
  }

  function removeQuestion(id) {

    setForm(previous => ({
      ...previous,
      approved: false,
      questions: previous.questions.filter(
        question => question.id !== id
      )
    }));
  }

  function toggleAccommodation(id) {

    setForm(previous => ({
      ...previous,
      approved: false,
      accommodations:
        previous.accommodations.includes(id)
          ? previous.accommodations.filter(
              item => item !== id
            )
          : [...previous.accommodations, id]
    }));
  }

  function openCreate() {

    setForm(emptyAssessment());
    setReviews({});
    setMessage("");
    setMode("editor");
  }

  function openEdit(assessment) {

    setForm(
      JSON.parse(JSON.stringify(assessment))
    );

    setReviews({});
    setMessage("");
    setMode("editor");
  }

  function goBack() {

    setMode("library");
    setSelectedId(null);
    setMessage("");
  }

  function reviewQuestion(question) {

    if (!question.original.trim()) {
      setMessage("Enter the original question first.");
      return;
    }

    try {

      const result = analyzeMaterial(
        question.original
      );

      setReviews(previous => ({
        ...previous,
        [question.id]: result
      }));

      setMessage("");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function copyOriginal(question) {

    changeQuestion(
      question.id,
      "accessible",
      question.original
    );
  }

  function handleSave(event) {

    event.preventDefault();

    try {

      if (
        !Number.isFinite(Number(form.duration)) ||
        Number(form.duration) <= 0
      ) {
        throw new Error(
          "Enter a valid assessment duration."
        );
      }

      const saved = saveAssessment(form);

      refresh();

      setSelectedId(saved.id);
      setPreview("Standard");
      setMode("preview");

      setMessage("Assessment saved successfully.");

      window.scrollTo({ top: 0 });

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleDelete() {

    if (!window.confirm(
      "Delete this assessment?"
    )) return;

    try {

      deleteAssessment(selectedId);
      refresh();
      goBack();

    } catch (error) {
      setMessage(error.message);
    }
  }

  function downloadPaper(accessible) {

    try {

      const content = buildQuestionPaper(
        selected,
        accessible
      );

      const blob = new Blob(
        [content],
        { type: "text/plain;charset=utf-8" }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        selected.title.replace(
          /[^a-z0-9]+/gi,
          "-"
        ) +
        (accessible
          ? "-accessible.txt"
          : "-standard.txt");

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );

    } catch (error) {
      setMessage(error.message);
    }
  }

  // ASSESSMENT EDITOR

  if (mode === "editor") {

    return (

      <div className="assessment-page">

        <button
          className="assessment-secondary"
          onClick={goBack}
        >
          <ArrowLeft size={19} />
          Back to assessments
        </button>

        <section className="assessment-card">

          <h1>Prepare an assessment</h1>

          <p>
            Remove unnecessary reading barriers
            while preserving academic expectations.
          </p>

          <form
            className="assessment-form"
            onSubmit={handleSave}
          >

            <label>
              Assessment title

              <input
                required
                value={form.title}
                placeholder="e.g. Science Unit Test"
                onChange={event =>
                  changeField(
                    "title",
                    event.target.value
                  )
                }
              />

            </label>

            <div className="assessment-form-grid">

              <label>
                Subject

                <select
                  value={form.subject}
                  onChange={event =>
                    changeField(
                      "subject",
                      event.target.value
                    )
                  }
                >

                  {[
                    "English",
                    "Science",
                    "Mathematics",
                    "Social Studies",
                    "Computer Science",
                    "General"
                  ].map(item => (
                    <option key={item}>
                      {item}
                    </option>
                  ))}

                </select>

              </label>

              <label>
                Grade

                <select
                  value={form.grade}
                  onChange={event =>
                    changeField(
                      "grade",
                      event.target.value
                    )
                  }
                >

                  {[4,5,6,7,8,9,10,11,12].map(
                    grade => (
                      <option
                        key={grade}
                        value={`Grade ${grade}`}
                      >
                        Grade {grade}
                      </option>
                    )
                  )}

                </select>

              </label>

              <label>
                Duration (minutes)

                <input
                  type="number"
                  min="1"
                  max="300"
                  required
                  value={form.duration}
                  onChange={event =>
                    changeField(
                      "duration",
                      event.target.value
                    )
                  }
                />

              </label>

              <div className="assessment-marks">

                <span>Total marks</span>

                <strong>
                  {getTotalMarks(form.questions)}
                </strong>

              </div>

            </div>

            <label>
              General instructions

              <textarea
                rows={3}
                value={form.instructions}
                placeholder="Enter examination instructions..."
                onChange={event =>
                  changeField(
                    "instructions",
                    event.target.value
                  )
                }
              />

            </label>

            <div className="assessment-heading">

              <h2>Assessment questions</h2>

              <button
                type="button"
                className="assessment-secondary"
                onClick={addQuestion}
              >
                <Plus size={19} />
                Add question
              </button>

            </div>

            {form.questions.map(
              (question, index) => (

                <article
                  className="assessment-question"
                  key={question.id}
                >

                  <div className="assessment-heading">

                    <h3>Question {index + 1}</h3>

                    <button
                      type="button"
                      className="assessment-danger"
                      disabled={
                        form.questions.length === 1
                      }
                      onClick={() =>
                        removeQuestion(question.id)
                      }
                    >
                      <Trash2 size={17} />
                      Remove
                    </button>

                  </div>

                  <div className="assessment-form-grid">

                    <label>
                      Learning objective

                      <input
                        required
                        value={question.objective}
                        placeholder="What knowledge is being assessed?"
                        onChange={event =>
                          changeQuestion(
                            question.id,
                            "objective",
                            event.target.value
                          )
                        }
                      />

                    </label>

                    <label>
                      Marks

                      <input
                        type="number"
                        min="1"
                        required
                        value={question.marks}
                        onChange={event =>
                          changeQuestion(
                            question.id,
                            "marks",
                            event.target.value
                          )
                        }
                      />

                    </label>

                  </div>

                  <label>
                    Original question

                    <textarea
                      required
                      rows={4}
                      value={question.original}
                      placeholder="Enter the original examination question..."
                      onChange={event =>
                        changeQuestion(
                          question.id,
                          "original",
                          event.target.value
                        )
                      }
                    />

                  </label>

                  <button
                    type="button"
                    className="assessment-secondary"
                    onClick={() =>
                      reviewQuestion(question)
                    }
                  >
                    <ScanText size={19} />
                    Check reading barriers
                  </button>

                  {reviews[question.id] && (

                    <div className="assessment-review">

                      <h3>BarrierLens review</h3>

                      {reviews[question.id]
                        .barriers.length === 0 ? (

                        <p>
                          No barriers flagged by the
                          current rules. Review manually.
                        </p>

                      ) : (

                        reviews[question.id]
                          .barriers.map(item => (

                            <div
                              className="assessment-finding"
                              key={item.id}
                            >

                              <strong>
                                {item.title}
                              </strong>

                              <p>
                                {item.recommendation}
                              </p>

                            </div>

                          ))

                      )}

                      {reviews[question.id]
                        .vocabulary.map(item => (

                          <p key={item.original}>

                            {item.original}
                            {" → "}
                            {item.suggestion}

                          </p>

                        ))}

                    </div>

                  )}

                  <label>
                    Accessible question

                    <textarea
                      rows={4}
                      value={question.accessible}
                      placeholder="Rewrite the question without changing its meaning or giving hints..."
                      onChange={event =>
                        changeQuestion(
                          question.id,
                          "accessible",
                          event.target.value
                        )
                      }
                    />

                  </label>

                  <button
                    type="button"
                    className="assessment-secondary"
                    onClick={() =>
                      copyOriginal(question)
                    }
                  >
                    Use original as starting point
                  </button>

                  <div className="assessment-reminder">

                    <ShieldCheck size={20} />

                    Preserve the learning objective,
                    marks, essential terminology
                    and academic difficulty.

                  </div>

                </article>

              )
            )}

            <section className="assessment-options">

              <h2>Permitted accommodations</h2>

              <p>
                Select only accommodations authorized
                for this assessment.
              </p>

              {accommodations.map(item => (

                <label
                  className="assessment-checkbox"
                  key={item.id}
                >

                  <input
                    type="checkbox"
                    checked={
                      form.accommodations.includes(
                        item.id
                      )
                    }
                    onChange={() =>
                      toggleAccommodation(item.id)
                    }
                  />

                  <span>{item.label}</span>

                </label>

              ))}

            </section>

            <label className="assessment-approval">

              <input
                type="checkbox"
                checked={form.approved}
                onChange={event =>
                  changeField(
                    "approved",
                    event.target.checked
                  )
                }
              />

              <span>

                I have reviewed both versions and
                verified that they assess the same
                knowledge, retain the same marks
                and academic difficulty, and do
                not reveal answers or unintended hints.

              </span>

            </label>

            {message && (

              <div
                className="assessment-message"
                role="status"
              >
                {message}
              </div>

            )}

            <button className="assessment-primary">

              <CheckCircle2 size={20} />

              Save assessment

            </button>

          </form>

        </section>

      </div>

    );
  }

  // QUESTION PAPER PREVIEW

  if (mode === "preview" && selected) {

    return (

      <div className="assessment-page">

        <button
          className="assessment-secondary"
          onClick={goBack}
        >
          <ArrowLeft size={19} />
          All assessments
        </button>

        <section className="assessment-hero">

          <div>

            <span>ASSESSMENT PREVIEW</span>

            <h1>{selected.title}</h1>

            <p>
              {selected.subject}
              {" · "}
              {selected.grade}
            </p>

            <p>
              {selected.duration} minutes
              {" · "}
              {selected.totalMarks} marks
            </p>

          </div>

          <div className="assessment-hero-icon">

            <FileText size={48} />

          </div>

        </section>

        {message && (

          <div
            className="assessment-message"
            role="status"
          >
            {message}
          </div>

        )}

        <section className="assessment-card">

          <div className="assessment-heading">

            <h2>Compare question papers</h2>

            <span className="assessment-status">

              {selected.approved
                ? "Teacher reviewed"
                : "Draft"}

            </span>

          </div>

          <div className="assessment-actions">

            {["Standard", "Accessible"].map(item => (

              <button
                key={item}
                className={
                  preview === item
                    ? "assessment-primary"
                    : "assessment-secondary"
                }
                aria-pressed={preview === item}
                onClick={() => setPreview(item)}
              >

                {item} version

              </button>

            ))}

          </div>

          {preview === "Accessible" && (

            <div className="assessment-preview-tools">

              <label>
                Preview text size

                <select
                  value={fontSize}
                  onChange={event =>
                    setFontSize(
                      Number(event.target.value)
                    )
                  }
                >

                  {[18,20,24,28].map(size => (

                    <option
                      key={size}
                      value={size}
                    >
                      {size} px
                    </option>

                  ))}

                </select>

              </label>

              <label>
                Preview background

                <select
                  value={theme}
                  onChange={event =>
                    setTheme(event.target.value)
                  }
                >

                  <option value="parchment">
                    Parchment
                  </option>

                  <option value="sage">
                    Soft sage
                  </option>

                  <option value="mist">
                    Blue mist
                  </option>

                  <option value="peach">
                    Warm peach
                  </option>

                </select>

              </label>

            </div>

          )}

          <div
            className={
              `assessment-paper ${
                preview === "Accessible"
                  ? theme
                  : "standard"
              }`
            }
            style={{
              fontSize:
                preview === "Accessible"
                  ? `${fontSize}px`
                  : "18px"
            }}
          >

            <h2>{selected.title}</h2>

            <div className="assessment-paper-meta">

              <span>
                Duration: {selected.duration} minutes
              </span>

              <span>
                Total: {selected.totalMarks} marks
              </span>

            </div>

            <hr />

            <h3>Instructions</h3>

            <p>
              {selected.instructions ||
                "Read each question carefully."}
            </p>

            {selected.questions.map(
              (question, index) => (

                <article
                  className="assessment-paper-question"
                  key={question.id}
                >

                  <div className="assessment-heading">

                    <strong>
                      Question {index + 1}
                    </strong>

                    <span>
                      {question.marks} marks
                    </span>

                  </div>

                  <p>
                    {preview === "Accessible"
                      ? question.accessible ||
                        "Accessible draft not prepared."
                      : question.original}
                  </p>

                </article>

              )
            )}

          </div>

        </section>

        <section className="assessment-card">

          <h2>Authorized accommodations</h2>

          {selected.accommodations.length === 0 ? (

            <p>No accommodations selected.</p>

          ) : (

            accommodations
              .filter(item =>
                selected.accommodations.includes(
                  item.id
                )
              )
              .map(item => (

                <div
                  className="assessment-permitted"
                  key={item.id}
                >

                  <CheckCircle2 size={19} />

                  {item.label}

                </div>

              ))

          )}

          <p>
            These are recorded permissions.
            Examination enforcement will require
            the authenticated assessment system.
          </p>

        </section>

        <div className="assessment-actions">

          <button
            className="assessment-primary"
            onClick={() => openEdit(selected)}
          >
            <Pencil size={19} />
            Edit assessment
          </button>

          <button
            className="assessment-secondary"
            onClick={() => downloadPaper(false)}
          >
            <Download size={19} />
            Standard paper
          </button>

          <button
            className="assessment-secondary"
            disabled={!selected.approved}
            onClick={() => downloadPaper(true)}
          >
            <Download size={19} />
            Accessible paper
          </button>

          <button
            className="assessment-danger"
            onClick={handleDelete}
          >
            <Trash2 size={19} />
            Delete
          </button>

        </div>

      </div>

    );
  }

  // ASSESSMENT LIBRARY

  return (

    <div className="assessment-page">

      <section className="assessment-hero">

        <div>

          <span>KNOWLEDGE WITHOUT BARRIERS</span>

          <h1>NeuroAssess</h1>

          <p>
            Create fair and accessible assessments
            that allow students to demonstrate
            what they truly understand.
          </p>

          <button
            className="assessment-gold"
            onClick={openCreate}
          >
            <Plus size={20} />
            Create assessment
          </button>

        </div>

        <div className="assessment-hero-icon">

          <ClipboardList size={55} />

        </div>

      </section>

      <div className="assessment-stats">

        {[
          {
            label: "Assessments",
            value: assessments.length,
            icon: ClipboardList
          },
          {
            label: "Teacher reviewed",
            value: assessments.filter(
              item => item.approved
            ).length,
            icon: CheckCircle2
          },
          {
            label: "Drafts",
            value: assessments.filter(
              item => !item.approved
            ).length,
            icon: FileText
          }
        ].map(item => {

          const Icon = item.icon;

          return (

            <article
              className="assessment-stat"
              key={item.label}
            >

              <div className="assessment-icon">

                <Icon size={25} />

              </div>

              <strong>{item.value}</strong>

              <p>{item.label}</p>

            </article>

          );
        })}

      </div>

      <section className="assessment-integrity">

        <ShieldCheck size={32} />

        <div>

          <h2>Accessibility with academic integrity</h2>

          <p>
            NeuroAssess supports teacher preparation.
            It does not generate answers, provide
            examination hints or reduce the
            required academic knowledge.
          </p>

        </div>

      </section>

      <div className="assessment-heading">

        <div>

          <h2>Your assessments</h2>

          <p>
            Prepare and manage accessible question papers.
          </p>

        </div>

      </div>

      {assessments.length === 0 ? (

        <section className="assessment-empty">

          <ClipboardList size={55} />

          <h2>A fair chance to succeed.</h2>

          <p>
            Create your first accessible assessment.
          </p>

          <button
            className="assessment-primary"
            onClick={openCreate}
          >
            <Plus size={19} />
            Create first assessment
          </button>

        </section>

      ) : (

        <div className="assessment-grid">

          {assessments.map(item => (

            <button
              className="assessment-tile"
              key={item.id}
              onClick={() => {

                setSelectedId(item.id);
                setPreview("Standard");
                setMessage("");
                setMode("preview");

                window.scrollTo({ top: 0 });

              }}
            >

              <div className="assessment-heading">

                <div className="assessment-icon">

                  <FileText size={27} />

                </div>

                <span className="assessment-status">

                  {item.approved
                    ? "Reviewed"
                    : "Draft"}

                </span>

              </div>

              <h2>{item.title}</h2>

              <p>
                {item.subject} · {item.grade}
              </p>

              <div className="assessment-tile-detail">

                <BookOpen size={18} />

                {item.questions.length} questions

              </div>

              <div className="assessment-tile-detail">

                <Target size={18} />

                {item.totalMarks} marks

              </div>

              <div className="assessment-tile-detail">

                <Clock size={18} />

                {item.duration} minutes

              </div>

              <div className="assessment-tile-footer">

                Open assessment

                <ArrowRight size={20} />

              </div>

            </button>

          ))}

        </div>

      )}

    </div>

  );
}

export default AssessmentStudio;
