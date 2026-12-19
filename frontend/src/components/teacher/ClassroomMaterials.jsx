import { useState, useEffect } from "react";

import {
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles
} from "lucide-react";

import {
  getApprovedMaterials,
  getClassroomMaterials,
  assignMaterial,
  unassignMaterial
} from "../../utils/materialEngine";

import "../../styles/ClassroomMaterials.css";

function ClassroomMaterials({ classroomId }) {
  const [materials, setMaterials] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");

  function refresh() {
    setMaterials(getApprovedMaterials());
    setAssigned(getClassroomMaterials(classroomId));
  }

  useEffect(() => {
    refresh();
    setSelectedId("");
    setMessage("");

    window.addEventListener(
      "nb-materials-updated", refresh
    );

    window.addEventListener(
      "storage", refresh
    );

    return () => {
      window.removeEventListener(
        "nb-materials-updated", refresh
      );

      window.removeEventListener(
        "storage", refresh
      );
    };
  }, [classroomId]);

  const available = materials.filter(
    material =>
      !(material.classroomIds || [])
        .includes(classroomId)
  );

  function handleAssign() {
    if (!selectedId) return;

    try {
      assignMaterial(selectedId, classroomId);

      setSelectedId("");
      setMessage("Lesson assigned successfully.");
      refresh();

    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleRemove(material) {
    if (!window.confirm(
      `Remove "${material.title}" from this classroom?`
    )) return;

    try {
      unassignMaterial(
        material.id,
        classroomId
      );

      setMessage("Lesson removed from classroom.");
      refresh();

    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="cm-section">

      <div className="cm-heading">

        <div className="cm-icon">
          <BookOpen size={27} />
        </div>

        <div>
          <span>ACCESSIBLE EDUCATION</span>
          <h2>Learning Materials</h2>

          <p>
            Share approved lessons with students
            in this classroom.
          </p>
        </div>

      </div>

      <div className="cm-assign">

        <label htmlFor="cm-material">
          Select an approved learning material
        </label>

        <div className="cm-controls">

          <select
            id="cm-material"
            value={selectedId}
            onChange={event =>
              setSelectedId(event.target.value)
            }
          >
            <option value="">
              Choose a lesson
            </option>

            {available.map(material => (
              <option
                key={material.id}
                value={material.id}
              >
                {material.title} — {material.subject}
              </option>
            ))}
          </select>

          <button
            className="classroom-primary"
            disabled={!selectedId}
            onClick={handleAssign}
          >
            <Plus size={19} />
            Assign lesson
          </button>

        </div>

        {available.length === 0 && (
          <p className="cm-note">
            No additional approved lessons available.
            Create and approve lessons in Learning
            Materials or BarrierLens first.
          </p>
        )}

      </div>

      {message && (
        <div className="cm-message" role="status">
          {message}
        </div>
      )}

      <div className="cm-list-heading">
        <h3>Assigned lessons</h3>
        <span>{assigned.length} lessons</span>
      </div>

      {assigned.length === 0 ? (

        <div className="cm-empty">
          <BookOpen size={38} />

          <h3>No lessons assigned yet</h3>

          <p>
            Assign your first accessible lesson
            to this classroom.
          </p>
        </div>

      ) : (

        <div className="cm-list">

          {assigned.map(material => (

            <article
              className="cm-material"
              key={material.id}
            >

              <div className="cm-material-icon">
                <BookOpen size={25} />
              </div>

              <div className="cm-material-info">

                <h3>{material.title}</h3>

                <p>
                  {material.subject} · {material.grade}
                </p>

                <div className="cm-tags">

                  <span>
                    <CheckCircle2 size={14} />
                    Teacher approved
                  </span>

                  {material.source === "BarrierLens AI" && (
                    <span className="cm-ai-tag">
                      <Sparkles size={14} />
                      AI-assisted
                    </span>
                  )}

                </div>

                <details>
                  <summary>Preview lesson</summary>
                  <p className="cm-preview">
                    {material.content}
                  </p>
                </details>

              </div>

              <button
                className="cm-remove"
                aria-label={`Remove ${material.title}`}
                onClick={() =>
                  handleRemove(material)
                }
              >
                <Trash2 size={19} />
                Remove
              </button>

            </article>

          ))}

        </div>

      )}

      <div className="cm-footer">
        <CheckCircle2 size={20} />

        <p>
          Only approved and assigned lessons are
          available to enrolled students.
        </p>
      </div>

    </section>
  );
}

export default ClassroomMaterials;