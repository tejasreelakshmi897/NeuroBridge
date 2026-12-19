
import { useState } from "react";

import {
  BookOpen,
  Plus,
  Search,
  FileText,
  ArrowLeft,
  ArrowRight,
  Download,
  Trash2,
  Pencil,
  CheckCircle2,
  Volume2,
  Square,
  LibraryBig,
  ScanText,
  ShieldCheck,
  X
} from "lucide-react";

import {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial
} from "../../utils/materialEngine";

import "../../styles/LearningMaterials.css";

const emptyForm = {
  title: "",
  subject: "",
  grade: "",
  content: "",
  approved: false
};

function LearningMaterials({ onOpenBarrierLens }) {

  const [materials, setMaterials] =
    useState(getMaterials);

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] =
    useState("All");

  const [selectedId, setSelectedId] =
    useState(null);

  const [showForm, setShowForm] =
    useState(false);

  const [editingId, setEditingId] =
    useState(null);

  const [form, setForm] =
    useState({ ...emptyForm });

  const [message, setMessage] = useState("");
  const [fontSize, setFontSize] = useState(20);
  const [theme, setTheme] = useState("parchment");

  const selected = materials.find(
    item => item.id === selectedId
  );

  const subjects = [
    "All",
    ...new Set(materials.map(item => item.subject))
  ];

  const approvedCount = materials.filter(
    item => item.approved
  ).length;

  const filteredMaterials = materials.filter(item => {

    const query = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.subject.toLowerCase().includes(query) ||
      item.grade.toLowerCase().includes(query);

    const matchesSubject =
      subjectFilter === "All" ||
      item.subject === subjectFilter;

    return matchesSearch && matchesSubject;
  });

  function refresh() {
    setMaterials(getMaterials());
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

  function openCreate() {
    stopReading();
    setSelectedId(null);
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
    setMessage("");
  }

  function openEdit(material) {
    stopReading();

    setEditingId(material.id);

    setForm({
      title: material.title,
      subject: material.subject,
      grade: material.grade,
      content: material.content,
      approved: material.approved
    });

    setShowForm(true);
    setMessage("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
  }

  function handleSave(event) {
    event.preventDefault();

    try {
      let saved;

      if (editingId) {
        saved = updateMaterial(editingId, form);
      } else {
        saved = createMaterial(form);
      }

      refresh();

      setSubjectFilter("All");
      setSelectedId(saved.id);
      closeForm();

      setMessage("Learning material saved successfully.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleDelete(material) {

    if (!window.confirm(
      `Delete "${material.title}"?`
    )) return;

    try {
      stopReading();
      deleteMaterial(material.id);
      refresh();
      setSelectedId(null);
      setSubjectFilter("All");
      setMessage("Learning material deleted.");

    } catch (error) {
      setMessage(error.message);
    }
  }

  function readMaterial(content) {

    if (!("speechSynthesis" in window)) {
      setMessage(
        "Read aloud is unavailable in this browser."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(content);

    speech.lang = "en-IN";
    speech.rate = 0.8;

    speech.onerror = () => {
      setMessage("Unable to read the material aloud.");
    };

    window.speechSynthesis.speak(speech);
  }

  function stopReading() {
    window.speechSynthesis?.cancel();
  }

  function downloadMaterial(material) {

    const content =
      `${material.title}\n\n${material.content}`;

    const blob = new Blob(
      [content],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      material.title.replace(/[^a-z0-9]+/gi, "-") +
      ".txt";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function goBack() {
    stopReading();
    setSelectedId(null);
    setMessage("");
  }

  // CREATE OR EDIT MATERIAL

  if (showForm) {

    return (

      <div className="materials-page">

        <button
          className="materials-secondary"
          onClick={closeForm}
        >
          <ArrowLeft size={19} />
          Cancel
        </button>

        <section className="materials-form-card">

          <div className="materials-heading">

            <div>
              <h1>
                {editingId
                  ? "Edit learning material"
                  : "Create learning material"}
              </h1>

              <p>
                Prepare content that supports
                different learning needs.
              </p>
            </div>

            <button
              className="materials-icon-button"
              aria-label="Close form"
              onClick={closeForm}
            >
              <X size={22} />
            </button>

          </div>

          <form
            className="materials-form"
            onSubmit={handleSave}
          >

            <label>
              Lesson title

              <input
                value={form.title}
                maxLength={120}
                required
                placeholder="e.g. Introduction to plants"
                onChange={event =>
                  changeField("title", event.target.value)
                }
              />
            </label>

            <div className="materials-form-grid">

              <label>
                Subject

                <select
                  value={form.subject}
                  onChange={event =>
                    changeField("subject", event.target.value)
                  }
                >
                  <option value="">Select subject</option>

                  {[
                    "English",
                    "Science",
                    "Mathematics",
                    "Social Studies",
                    "Computer Science",
                    "General"
                  ].map(subject => (
                    <option key={subject}>
                      {subject}
                    </option>
                  ))}

                </select>
              </label>

              <label>
                Grade

                <select
                  value={form.grade}
                  onChange={event =>
                    changeField("grade", event.target.value)
                  }
                >

                  <option value="">All grades</option>

                  {[4, 5, 6, 7, 8, 9, 10, 11, 12].map(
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

            </div>

            <label>
              Learning content

              <textarea
                rows={12}
                required
                value={form.content}
                placeholder="Write or paste your learning material..."
                onChange={event =>
                  changeField("content", event.target.value)
                }
              />
            </label>

            <label className="materials-approval">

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
                I have reviewed this material for
                accessibility, accuracy and preservation
                of its learning objectives.
              </span>

            </label>

            {message && (
              <div
                className="materials-message"
                role="status"
              >
                {message}
              </div>
            )}

            <button className="materials-primary">
              <CheckCircle2 size={20} />
              Save learning material
            </button>

          </form>

        </section>

      </div>
    );
  }

  // MATERIAL PREVIEW

  if (selected) {

    return (

      <div className="materials-page">

        <button
          className="materials-secondary"
          onClick={goBack}
        >
          <ArrowLeft size={19} />
          All materials
        </button>

        <section className="materials-preview-header">

          <span className="materials-kicker">
            LEARNING MATERIAL
          </span>

          <h1>{selected.title}</h1>

          <p>
            {selected.subject} · {selected.grade}
          </p>

          <div className="materials-tags">

            <span>{selected.source}</span>

            <span
              className={
                selected.approved
                  ? "materials-approved"
                  : "materials-draft"
              }
            >
              {selected.approved
                ? "Teacher reviewed"
                : "Draft"}
            </span>

          </div>

        </section>

        {message && (
          <div
            className="materials-message"
            role="status"
          >
            {message}
          </div>
        )}

        <section className="materials-reader">

          <div className="materials-heading">

            <div>
              <h2>Reading preview</h2>
              <p>
                Explore a comfortable reading layout.
              </p>
            </div>

            <BookOpen size={28} />

          </div>

          <div className="materials-reader-tools">

            <button
              className="materials-primary"
              onClick={() =>
                readMaterial(selected.content)
              }
            >
              <Volume2 size={19} />
              Read aloud
            </button>

            <button
              className="materials-secondary"
              onClick={stopReading}
            >
              <Square size={17} />
              Stop
            </button>

            <label>
              Text size

              <select
                value={fontSize}
                onChange={event =>
                  setFontSize(Number(event.target.value))
                }
              >
                <option value={18}>18 px</option>
                <option value={20}>20 px</option>
                <option value={24}>24 px</option>
                <option value={28}>28 px</option>
              </select>
            </label>

            <label>
              Background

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

          <div
            className={`materials-reading-content ${theme}`}
            style={{ fontSize: `${fontSize}px` }}
          >
            {selected.content}
          </div>

        </section>

        <div className="materials-actions">

          <button
            className="materials-primary"
            onClick={() => openEdit(selected)}
          >
            <Pencil size={18} />
            Edit material
          </button>

          <button
            className="materials-secondary"
            onClick={() => downloadMaterial(selected)}
          >
            <Download size={19} />
            Download text
          </button>

          <button
            className="materials-danger"
            onClick={() => handleDelete(selected)}
          >
            <Trash2 size={18} />
            Delete
          </button>

        </div>

      </div>
    );
  }

  // MATERIALS LIBRARY

  return (

    <div className="materials-page">

      <section className="materials-hero">

        <div>

          <span className="materials-kicker">
            YOUR TEACHING LIBRARY
          </span>

          <h1>Learning Materials</h1>

          <p>
            Build a collection of accessible lessons
            that help every learner explore,
            understand and grow.
          </p>

          <button
            className="materials-gold"
            onClick={openCreate}
          >
            <Plus size={20} />
            Create material
          </button>

        </div>

        <div className="materials-hero-icon">
          <LibraryBig size={58} />
        </div>

      </section>

      <div className="materials-stats">

        {[
          {
            label: "Total materials",
            value: materials.length,
            icon: BookOpen,
            color: "sage"
          },
          {
            label: "Teacher reviewed",
            value: approvedCount,
            icon: CheckCircle2,
            color: "mist"
          },
          {
            label: "Draft materials",
            value: materials.length - approvedCount,
            icon: FileText,
            color: "amber"
          }
        ].map(item => {

          const Icon = item.icon;

          return (

            <article
              className="materials-stat"
              key={item.label}
            >

              <div
                className={`materials-stat-icon ${item.color}`}
              >
                <Icon size={25} />
              </div>

              <strong>{item.value}</strong>
              <span>{item.label}</span>

            </article>

          );
        })}

      </div>

      <section className="materials-barrier-banner">

        <div className="materials-barrier-icon">
          <ScanText size={32} />
        </div>

        <div>
          <h2>Make your lessons more accessible.</h2>

          <p>
            Review vocabulary, sentence structure
            and reading barriers using BarrierLens.
          </p>
        </div>

        <button
          className="materials-primary"
          onClick={onOpenBarrierLens}
        >
          Open BarrierLens
          <ArrowRight size={18} />
        </button>

      </section>

      {message && (
        <div
          className="materials-message"
          role="status"
        >
          {message}
        </div>
      )}

      <div className="materials-heading">

        <div>
          <h2>Your library</h2>
          <p>Organize and explore your learning materials.</p>
        </div>

      </div>

      <div className="materials-filters">

        <div className="materials-search">

          <Search size={21} />

          <input
            aria-label="Search learning materials"
            placeholder="Search title, subject or grade..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
          />

        </div>

        <select
          aria-label="Filter by subject"
          value={subjectFilter}
          onChange={event =>
            setSubjectFilter(event.target.value)
          }
        >

          {subjects.map(subject => (
            <option key={subject}>
              {subject}
            </option>
          ))}

        </select>

      </div>

      {filteredMaterials.length === 0 ? (

        <section className="materials-empty">

          <BookOpen size={52} />

          <h2>
            {materials.length === 0
              ? "Your library is waiting."
              : "No matching materials"}
          </h2>

          <p>
            {materials.length === 0
              ? "Create your first lesson or save an approved draft from BarrierLens."
              : "Try a different search or subject."}
          </p>

          {materials.length === 0 && (

            <button
              className="materials-primary"
              onClick={openCreate}
            >
              <Plus size={19} />
              Create first material
            </button>

          )}

        </section>

      ) : (

        <div className="materials-grid">

          {filteredMaterials.map(item => (

            <button
              key={item.id}
              className="materials-card"
              onClick={() => {
                setSelectedId(item.id);
                setMessage("");
                window.scrollTo({ top: 0 });
              }}
            >

              <div className="materials-card-top">

                <div className="materials-book-icon">
                  <BookOpen size={28} />
                </div>

                <span
                  className={
                    item.approved
                      ? "materials-approved"
                      : "materials-draft"
                  }
                >
                  {item.approved
                    ? "Reviewed"
                    : "Draft"}
                </span>

              </div>

              <h3>{item.title}</h3>

              <p>
                {item.subject} · {item.grade}
              </p>

              <div className="materials-excerpt">
                {item.content.slice(0, 120)}
                {item.content.length > 120 ? "..." : ""}
              </div>

              <div className="materials-card-footer">

                <span>Open lesson</span>

                <ArrowRight size={20} />

              </div>

            </button>

          ))}

        </div>
      )}

      <section className="materials-note">

        <ShieldCheck size={28} />

        <div>
          <h3>Teacher-controlled learning</h3>

          <p>
            Materials remain in this browser for now.
            Teacher review is required before sharing
            lessons with students.
          </p>
        </div>

      </section>

    </div>
  );
}

export default LearningMaterials;
