
import { useState, useRef } from "react";

import {
  ScanText,
  Upload,
  FileText,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  AlignLeft,
  ListChecks,
  Copy,
  Trash2,
  Download,
  ShieldCheck,
  Lightbulb
} from "lucide-react";

import * as pdfjs from "pdfjs-dist";

import pdfWorker from
  "pdfjs-dist/build/pdf.worker.min.mjs?url";

import {
  analyzeMaterial
} from "../../utils/barrierEngine";

import {
  createMaterial
} from "../../utils/materialEngine";

import "../../styles/BarrierLens.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const sampleText = `Photosynthesis is a fundamental biological process through which plants utilize sunlight, carbon dioxide and water to manufacture glucose, which provides sufficient energy for their growth and subsequent development.

Chlorophyll facilitates the absorption of sunlight. Consequently, plants are capable of producing their own food.

Read the passage, identify the essential components of photosynthesis, explain the function of chlorophyll and draw a labelled diagram to demonstrate the complete process.

Approximately 20 minutes are allocated for this activity.`;

function BarrierLens() {

  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  const [tab, setTab] = useState("Overview");

  const [draft, setDraft] = useState("");
  const [approved, setApproved] = useState(false);

  const [savedToLibrary, setSavedToLibrary] =
    useState(false);

  const uploadRef = useRef(null);

  function resetReview() {
    setResult(null);
    setDraft("");
    setApproved(false);
    setSavedToLibrary(false);
    setTab("Overview");
  }

  function loadSample() {

    setText(sampleText);
    setFileName("Sample science lesson");
    setMessage("");

    resetReview();
  }

  function clearAll() {

    setText("");
    setFileName("");
    setMessage("");

    resetReview();

    if (uploadRef.current) {
      uploadRef.current.value = "";
    }
  }

  // DOCUMENT UPLOAD

  async function handleUpload(event) {

    const file = event.currentTarget.files?.[0];

    event.currentTarget.value = "";

    if (!file || loading) return;

    setLoading(true);
    setMessage("Opening document...");

    let pdf = null;
    let task = null;

    try {

      if (file.size > 30 * 1024 * 1024) {

        throw new Error(
          "Please select a document under 30 MB."
        );
      }

      let extracted = "";

      if (file.name.toLowerCase().endsWith(".txt")) {

        extracted = await file.text();

      } else if (
        file.name.toLowerCase().endsWith(".pdf")
      ) {

        const buffer = await file.arrayBuffer();

        task = pdfjs.getDocument({
          data: new Uint8Array(buffer),
          isEvalSupported: false
        });

        pdf = await task.promise;

        const pages = [];

        for (let i = 1; i <= pdf.numPages; i++) {

          setMessage(
            `Reading page ${i} of ${pdf.numPages}...`
          );

          const page = await pdf.getPage(i);

          const content = await page.getTextContent();

          pages.push(
            content.items
              .map(item =>
                typeof item.str === "string"
                  ? item.str +
                    (item.hasEOL ? "\n" : " ")
                  : ""
              )
              .join("")
          );

          page.cleanup();
        }

        extracted = pages.join("\n\n");

      } else {

        throw new Error(
          "Please upload a PDF or TXT document."
        );
      }

      if (!extracted.trim()) {

        throw new Error(
          "No selectable text found. Use Scan & Learn to extract scanned text first."
        );
      }

      setText(extracted);
      setFileName(file.name);

      resetReview();

      setMessage("Document loaded successfully.");

    } catch (error) {

      setMessage(
        error.message || "Unable to open document."
      );

    } finally {

      setLoading(false);

      if (pdf || task) {

        Promise.resolve()
          .then(() =>
            pdf ? pdf.destroy() : task.destroy()
          )
          .catch(console.warn);
      }
    }
  }

  // ACCESSIBILITY ANALYSIS

  function runAnalysis() {

    if (text.trim().length < 30) {

      setMessage(
        "Please enter a longer passage for analysis."
      );

      return;
    }

    try {

      const analysis = analyzeMaterial(text);

      setResult(analysis);
      setDraft(text);
      setApproved(false);
      setSavedToLibrary(false);
      setTab("Overview");

      setMessage("Accessibility review completed.");

    } catch (error) {

      setMessage(
        error.message || "Unable to analyze material."
      );
    }
  }

  // APPLY VOCABULARY SUGGESTION

  function applySuggestion(original, suggestion) {

    if (
      typeof original !== "string" ||
      typeof suggestion !== "string" ||
      !original ||
      !suggestion
    ) return;

    const escaped = original.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const pattern = new RegExp(
      `\\b${escaped}\\b`,
      "gi"
    );

    setDraft(previous =>
      previous.replace(pattern, match => {

        if (
          match[0] === match[0].toUpperCase()
        ) {

          return (
            suggestion[0].toUpperCase() +
            suggestion.slice(1)
          );
        }

        return suggestion;
      })
    );

    setApproved(false);
    setSavedToLibrary(false);

    setMessage(
      "Draft updated. Review the meaning before approving."
    );
  }

  // COPY APPROVED DRAFT

  async function copyDraft() {

    if (!approved || !draft.trim()) return;

    try {

      await navigator.clipboard.writeText(draft);

      setMessage("Approved material copied.");

    } catch {

      setMessage(
        "Clipboard unavailable. You can download the text instead."
      );
    }
  }

  // DOWNLOAD APPROVED DRAFT

  function downloadDraft() {

    if (!approved || !draft.trim()) return;

    const blob = new Blob(
      [draft],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const title =
      fileName.replace(/\.[^.]+$/, "") ||
      "accessible-learning-material";

    link.href = url;

    link.download =
      title.replace(/[^a-z0-9]+/gi, "-") +
      ".txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    setMessage("Material downloaded successfully.");
  }

  // SAVE TO LEARNING MATERIALS LIBRARY

  function saveToLibrary() {

    if (!approved || !draft.trim()) {

      setMessage(
        "Please review and approve the draft first."
      );

      return;
    }

    if (savedToLibrary) {

      setMessage(
        "This draft has already been saved to your library."
      );

      return;
    }

    const defaultTitle =
      fileName.replace(/\.[^.]+$/, "") ||
      "Accessible lesson";

    const title = window.prompt(
      "Enter a title for this learning material:",
      defaultTitle
    );

    if (!title?.trim()) return;

    try {

      createMaterial({
        title: title.trim(),
        subject: "General",
        grade: "All grades",
        content: draft,
        source: "BarrierLens",
        approved: true
      });

      setSavedToLibrary(true);

      setMessage(
        "Material saved successfully! Open Learning Materials to view it."
      );

    } catch (error) {

      setMessage(
        error.message || "Unable to save material."
      );
    }
  }

  return (

    <div className="barrier-lens">

      {/* HERO */}

      <section className="barrier-hero">

        <div>

          <span className="barrier-kicker">
            EDUCATIONAL ACCESSIBILITY
          </span>

          <h1>BarrierLens</h1>

          <p>
            Find unnecessary reading barriers.
            Make learning materials more accessible
            without losing their educational purpose.
          </p>

        </div>

        <div className="barrier-hero-icon">
          <ScanText size={65} />
        </div>

      </section>

      {/* DOCUMENT INPUT */}

      <section className="barrier-card">

        <div className="barrier-heading">

          <FileText size={25} />

          <div>

            <h2>Learning material</h2>

            <p>
              Upload a document or paste classroom content.
            </p>

          </div>

        </div>

        <textarea
          className="barrier-textarea"
          aria-label="Original learning material"
          placeholder="Paste a textbook passage, worksheet or classroom instructions..."
          rows={8}
          value={text}
          disabled={loading}
          onChange={event => {

            setText(event.target.value);
            setFileName("");
            setMessage("");

            resetReview();
          }}
        />

        {fileName && (

          <p className="barrier-filename">

            <FileText size={17} />

            {fileName}

          </p>

        )}

        <div className="barrier-actions">

          <input
            type="file"
            ref={uploadRef}
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={handleUpload}
            disabled={loading}
            hidden
          />

          <button
            className="barrier-secondary"
            disabled={loading}
            onClick={() =>
              uploadRef.current?.click()
            }
          >

            <Upload size={19} />

            {loading
              ? "Opening..."
              : "Upload document"}

          </button>

          <button
            className="barrier-secondary"
            disabled={loading}
            onClick={loadSample}
          >

            <BookOpen size={19} />

            Try sample

          </button>

          <button
            className="barrier-secondary"
            disabled={loading}
            onClick={clearAll}
          >

            <Trash2 size={18} />

            Clear

          </button>

          <button
            className="barrier-primary"
            disabled={loading || !text.trim()}
            onClick={runAnalysis}
          >

            <ScanText size={20} />

            Analyze material

          </button>

        </div>

      </section>

      {message && (

        <div
          className="barrier-message"
          role="status"
        >
          {message}
        </div>

      )}

      {/* ANALYSIS RESULTS */}

      {result && (

        <>

          <section className="barrier-result-header">

            <div>

              <h2>Accessibility review</h2>

              <p>
                Potential barriers identified by
                our rule-based analysis engine.
              </p>

            </div>

            <div className="barrier-score">

              <strong>
                {result.reviewScore}/100
              </strong>

              <span>
                Prototype review score
              </span>

            </div>

          </section>

          <div className="barrier-metrics">

            {[
              ["Words", result.wordCount],

              ["Sentences", result.sentenceCount],

              [
                "Average sentence length",
                result.averageSentenceLength
              ],

              [
                "Reading ease",
                result.readability ?? "N/A"
              ]

            ].map(([label, value]) => (

              <article
                className="barrier-metric"
                key={label}
              >

                <strong>{value}</strong>

                <span>{label}</span>

              </article>

            ))}

          </div>

          {/* NAVIGATION TABS */}

          <nav
            className="barrier-tabs"
            aria-label="Review sections"
          >

            {[
              "Overview",
              "Vocabulary",
              "Structure",
              "Accessible Draft"

            ].map(item => (

              <button
                key={item}
                className={
                  tab === item
                    ? "barrier-active"
                    : ""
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

            <section className="barrier-card">

              <h2>Potential reading barriers</h2>

              {result.barriers.length === 0 ? (

                <div className="barrier-success">

                  <CheckCircle2 size={25} />

                  No barriers were flagged by
                  the current rules. Teacher review
                  is still recommended.

                </div>

              ) : (

                <div className="barrier-findings">

                  {result.barriers.map(item => (

                    <article
                      key={item.id}
                      className="barrier-finding"
                    >

                      <div className="barrier-finding-icon">

                        <AlertCircle size={24} />

                      </div>

                      <div>

                        <h3>
                          {item.title} ({item.count})
                        </h3>

                        <p>{item.description}</p>

                        <div className="barrier-recommendation">

                          <Lightbulb size={18} />

                          <span>
                            {item.recommendation}
                          </span>

                        </div>

                      </div>

                    </article>

                  ))}

                </div>

              )}

            </section>

          )}

          {/* VOCABULARY */}

          {tab === "Vocabulary" && (

            <section className="barrier-card">

              <h2>Vocabulary support</h2>

              <p>
                Review simpler alternatives.
                Keep important subject-specific words.
              </p>

              {result.vocabulary.length === 0 && (

                <p>
                  No dictionary matches found.
                </p>

              )}

              <div className="barrier-vocabulary">

                {result.vocabulary.map(item => (

                  <article
                    key={item.original}
                    className="barrier-word-row"
                  >

                    <div>

                      <small>Original</small>

                      <strong>
                        {item.original}
                      </strong>

                    </div>

                    <div>

                      <small>
                        Suggested alternative
                      </small>

                      <strong>
                        {item.suggestion}
                      </strong>

                    </div>

                    <button
                      className="barrier-secondary"
                      onClick={() =>
                        applySuggestion(
                          item.original,
                          item.suggestion
                        )
                      }
                    >

                      Apply to draft

                    </button>

                  </article>

                ))}

              </div>

              <h3>
                Words that may need explanations
              </h3>

              <div className="barrier-word-tags">

                {result.longWords.length === 0 && (

                  <p>No long words flagged.</p>

                )}

                {result.longWords.map(item => (

                  <span key={item.word}>
                    {item.word}
                  </span>

                ))}

              </div>

              <h3>Abbreviations to review</h3>

              <div className="barrier-word-tags">

                {result.abbreviations.length
                  ? result.abbreviations.map(item => (

                      <span key={item}>
                        {item}
                      </span>

                    ))

                  : <p>No abbreviations detected.</p>
                }

              </div>

              <div className="barrier-actions">

                <button
                  className="barrier-primary"
                  onClick={() =>
                    setTab("Accessible Draft")
                  }
                >

                  <FileText size={19} />

                  Review accessible draft

                </button>

              </div>

            </section>

          )}

          {/* STRUCTURE */}

          {tab === "Structure" && (

            <section className="barrier-card">

              <div className="barrier-heading">

                <AlignLeft size={25} />

                <h2>Sentence structure</h2>

              </div>

              {result.longSentences.length === 0 && (

                <p>
                  No sentences above 20 words found.
                </p>

              )}

              {result.longSentences.map(
                (item, index) => (

                  <article
                    className="barrier-structure-item"
                    key={index}
                  >

                    <span>
                      {item.words} words
                    </span>

                    <p>{item.text}</p>

                    <small>
                      Consider splitting this into
                      shorter statements.
                    </small>

                  </article>

                )
              )}

              <h2>Dense paragraphs</h2>

              {result.denseParagraphs.length === 0 && (

                <p>
                  No paragraphs above 100 words found.
                </p>

              )}

              {result.denseParagraphs.map(item => (

                <article
                  className="barrier-structure-item"
                  key={item.number}
                >

                  <span>

                    Paragraph {item.number} ·
                    {" "}{item.words} words

                  </span>

                  <p>{item.text}</p>

                </article>

              ))}

              <div className="barrier-heading">

                <ListChecks size={25} />

                <h2>Classroom instructions</h2>

              </div>

              {result.complexInstructions.length === 0 && (

                <p>
                  No multi-action instructions flagged.
                </p>

              )}

              {result.complexInstructions.map(
                (item, index) => (

                  <article
                    className="barrier-structure-item"
                    key={index}
                  >

                    <p>{item}</p>

                    <small>
                      Separate the required actions
                      into numbered steps.
                    </small>

                  </article>

                )
              )}

              <div className="barrier-actions">

                <button
                  className="barrier-primary"
                  onClick={() =>
                    setTab("Accessible Draft")
                  }
                >

                  <FileText size={19} />

                  Edit accessible draft

                </button>

              </div>

            </section>

          )}

          {/* ACCESSIBLE DRAFT */}

          {tab === "Accessible Draft" && (

            <section className="barrier-card">

              <div className="barrier-heading">

                <Sparkles size={25} />

                <div>

                  <h2>
                    Accessible learning draft
                  </h2>

                  <p>
                    Edit the material while preserving
                    its original learning objectives.
                  </p>

                </div>

              </div>

              <div className="barrier-draft-grid">

                <div>

                  <h3>Original material</h3>

                  <div className="barrier-original">

                    {text}

                  </div>

                </div>

                <div>

                  <h3>Editable draft</h3>

                  <textarea
                    aria-label="Accessible material draft"
                    className="barrier-textarea"
                    rows={12}
                    value={draft}
                    onChange={event => {

                      setDraft(event.target.value);
                      setApproved(false);
                      setSavedToLibrary(false);
                      setMessage("");

                    }}
                  />

                </div>

              </div>

              {/* TEACHER APPROVAL */}

              <label className="barrier-approval">

                <input
                  type="checkbox"
                  checked={approved}
                  disabled={!draft.trim()}
                  onChange={event =>
                    setApproved(event.target.checked)
                  }
                />

                I have reviewed the draft and verified
                that the original meaning, academic
                vocabulary and learning objectives
                are preserved.

              </label>

              {/* DRAFT ACTIONS */}

              <div className="barrier-actions">

                <button
                  className="barrier-secondary"
                  onClick={() => {

                    setDraft(text);
                    setApproved(false);
                    setSavedToLibrary(false);
                    setMessage("Draft reset.");

                  }}
                >

                  Reset draft

                </button>

                <button
                  className="barrier-secondary"
                  disabled={!approved}
                  onClick={copyDraft}
                >

                  <Copy size={18} />

                  Copy material

                </button>

                <button
                  className="barrier-primary"
                  disabled={!approved}
                  onClick={downloadDraft}
                >

                  <Download size={19} />

                  Download material

                </button>

                <button
                  className="barrier-primary"
                  disabled={
                    !approved ||
                    !draft.trim() ||
                    savedToLibrary
                  }
                  onClick={saveToLibrary}
                >

                  {savedToLibrary ? (

                    <CheckCircle2 size={19} />

                  ) : (

                    <BookOpen size={19} />

                  )}

                  {savedToLibrary
                    ? "Saved to library"
                    : "Save to library"}

                </button>

              </div>

              {savedToLibrary && (

                <div
                  className="barrier-success"
                  role="status"
                >

                  <CheckCircle2 size={25} />

                  Your approved material is saved.
                  Open Learning Materials from the
                  teacher dashboard to view your lesson.

                </div>

              )}

            </section>

          )}

        </>

      )}

      {/* DISCLAIMER */}

      <section className="barrier-disclaimer">

        <ShieldCheck size={28} />

        <div>

          <h3>Teacher-guided accessibility</h3>

          <p>
            BarrierLens provides preliminary
            text-based suggestions, not a clinical
            assessment or validated accessibility
            certification. Teachers must review all
            changes before sharing learning materials.
          </p>

        </div>

      </section>

    </div>
  );
}

export default BarrierLens;
