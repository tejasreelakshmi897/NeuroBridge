import { useState, useEffect, useRef } from "react";
import { createWorker } from "tesseract.js";

import NeuroAdapt from "./NeuroAdapt";

import {
  BookOpen,
  Upload,
  Volume2,
  Pause,
  Play,
  Square,
  Settings2,
  Bookmark,
  Trash2,
  Maximize,
  Minimize,
  X,
  ScanLine
} from "lucide-react";

import * as pdfjs from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import "../styles/NeuroLens.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const sampleText =
  "Plants make their own food through a process called photosynthesis. They use sunlight, water and carbon dioxide to produce glucose and oxygen. Chlorophyll is the green pigment that helps plants absorb sunlight.";

const themes = {
  parchment: "#F5EFE3",
  sage: "#E1EAD9",
  mist: "#DFEAF3",
  peach: "#F4E1D4"
};

function NeuroLens() {

  const [text, setText] = useState(
    () => sessionStorage.getItem("nb-scanned-text") || sampleText
  );

  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [ruler, setRuler] = useState(false);
  const [rulerY, setRulerY] = useState(0);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("nb-theme") || "parchment"
  );

  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("nb-font")) || 20
  );

  const [spacing, setSpacing] = useState(
    () => Number(localStorage.getItem("nb-spacing")) || 0
  );

  const [lineHeight, setLineHeight] = useState(
    () => Number(localStorage.getItem("nb-line")) || 1.8
  );

  const [font, setFont] = useState("Atkinson Hyperlegible");
  const [speed, setSpeed] = useState(0.85);

  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activeWord, setActiveWord] = useState(-1);
  const [selectedWord, setSelectedWord] = useState("");

  const [savedWords, setSavedWords] = useState(() => {

    try {

      const data = JSON.parse(
        localStorage.getItem("nb-word-memory") || "[]"
      );

      return Array.isArray(data) ? data : [];

    } catch {

      return [];
    }
  });

  const utteranceRef = useRef(null);
  const uploadRef = useRef(null);
  const uploadingRef = useRef(false);
  const uploadIdRef = useRef(0);

  const tokens = Array.from(
    text.matchAll(/\S+|\s+/g),

    match => ({
      value: match[0],
      start: match.index
    })
  );

  // SESSION TEXT

  useEffect(() => {

    sessionStorage.removeItem("nb-scanned-text");

  }, []);

  // SAVE WORD MEMORY

  useEffect(() => {

    try {

      localStorage.setItem(
        "nb-word-memory",
        JSON.stringify(savedWords)
      );

    } catch (error) {

      console.error(
        "Unable to save vocabulary:",
        error
      );
    }

  }, [savedWords]);

  // CLEANUP

  useEffect(() => {

    return () => {

      uploadIdRef.current += 1;

      uploadingRef.current = false;

      utteranceRef.current = null;

      if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();
      }
    };

  }, []);

  // ESCAPE KEY

  useEffect(() => {

    function handleKey(event) {

      if (event.key === "Escape") {

        setFocusMode(false);
        setSettingsOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () =>

      window.removeEventListener(
        "keydown",
        handleKey
      );

  }, []);

  // STOP READING

  function stopReading() {

    utteranceRef.current = null;

    if ("speechSynthesis" in window) {

      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
    setPaused(false);
    setActiveWord(-1);
  }

  // TEXT TO SPEECH

  function startReading(content = text) {

    if (!("speechSynthesis" in window)) {

      setMessage(
        "Text-to-speech is not supported by this browser."
      );

      return;
    }

    if (!content.trim()) {

      setMessage(
        "Please add some text to read."
      );

      return;
    }

    stopReading();

    setMessage("");

    const speech =
      new SpeechSynthesisUtterance(content);

    speech.lang = "en-IN";

    speech.rate = speed;

    utteranceRef.current = speech;

    speech.onstart = () => {

      if (
        utteranceRef.current !== speech
      ) return;

      setSpeaking(true);
      setPaused(false);
    };

    speech.onboundary = event => {

      if (
        utteranceRef.current === speech &&
        content === text &&
        event.name === "word"
      ) {

        setActiveWord(event.charIndex);
      }
    };

    speech.onend = () => {

      if (
        utteranceRef.current !== speech
      ) return;

      utteranceRef.current = null;

      setSpeaking(false);
      setPaused(false);
      setActiveWord(-1);
    };

    speech.onerror = event => {

      if (
        utteranceRef.current !== speech
      ) return;

      utteranceRef.current = null;

      setSpeaking(false);
      setPaused(false);
      setActiveWord(-1);

      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {

        setMessage(
          "Unable to read aloud. Please try again."
        );
      }
    };

    window.speechSynthesis.speak(speech);
  }

  // PAUSE AND RESUME

  function pauseReading() {

    if (!("speechSynthesis" in window)) return;

    if (paused) {

      window.speechSynthesis.resume();

      setPaused(false);

    } else {

      window.speechSynthesis.pause();

      setPaused(true);
    }
  }

  // CLEAR DOCUMENT

  function clearDocument() {

    uploadIdRef.current += 1;

    uploadingRef.current = false;

    stopReading();

    setText("");
    setFileName("");
    setSelectedWord("");
    setMessage("");
    setUploadMessage("");
    setLoading(false);

    if (uploadRef.current) {

      uploadRef.current.value = "";
    }
  }

  // PDF AND TXT UPLOAD

  async function handleUpload(event) {

    const input = event.currentTarget;

    const file = input.files?.[0];

    // Allow the same file to be uploaded again.

    input.value = "";

    if (
      !file ||
      uploadingRef.current
    ) return;

    const uploadId =
      ++uploadIdRef.current;

    uploadingRef.current = true;

    const isCurrent = () =>

      uploadIdRef.current === uploadId;

    function updateStatus(status) {

      if (isCurrent()) {

        setUploadMessage(status);
      }
    }

    stopReading();

    setLoading(true);
    setMessage("");
    setSelectedWord("");

    updateStatus(
      `Opening ${file.name}...`
    );

    let pdf = null;
    let worker = null;
    let loadingTask = null;

    let currentPage = 1;
    let totalPages = 0;

    try {

      let extractedText = "";

      const name =
        file.name.toLowerCase();

      if (
        file.size >
        30 * 1024 * 1024
      ) {

        throw new Error(
          "Please select a file smaller than 30 MB."
        );
      }

      // TXT DOCUMENT

      if (name.endsWith(".txt")) {

        extractedText =
          await file.text();
      }

      // PDF DOCUMENT

      else if (name.endsWith(".pdf")) {

        const buffer =
          await file.arrayBuffer();

        if (!isCurrent()) return;

        updateStatus(
          "Loading PDF document..."
        );

        loadingTask =
          pdfjs.getDocument({

            data: new Uint8Array(buffer),

            isEvalSupported: false
          });

        pdf = await loadingTask.promise;

        totalPages = pdf.numPages;

        const pages = [];

        for (
          let i = 1;
          i <= totalPages;
          i++
        ) {

          if (!isCurrent()) return;

          currentPage = i;

          updateStatus(
            `Reading page ${i} of ${totalPages}...`
          );

          const page =
            await pdf.getPage(i);

          try {

            const content =
              await page.getTextContent();

            let pageText = content.items

              .map(item =>

                typeof item.str === "string"

                  ? item.str +
                    (item.hasEOL ? "\n" : " ")

                  : ""
              )

              .join("")
              .trim();

            // OCR FOR SCANNED PDF PAGES

            if (!pageText) {

              updateStatus(
                `Scanning page ${i} of ${totalPages}...`
              );

              if (!worker) {

                worker =
                  await createWorker(
                    "eng",
                    1,
                    {

                      logger: info => {

                        if (
                          info.status ===
                          "recognizing text"
                        ) {

                          updateStatus(

                            `Scanning page ${currentPage} of ${totalPages}: ${Math.round(
                              info.progress * 100
                            )}%`

                          );
                        }
                      }
                    }
                  );
              }

              if (!isCurrent()) return;

              const baseViewport =
                page.getViewport({
                  scale: 1
                });

              const scale = Math.min(

                2,

                2400 / Math.max(
                  baseViewport.width,
                  baseViewport.height
                )
              );

              const viewport =
                page.getViewport({
                  scale
                });

              const canvas =
                document.createElement("canvas");

              canvas.width =
                Math.ceil(viewport.width);

              canvas.height =
                Math.ceil(viewport.height);

              const context =
                canvas.getContext("2d");

              if (!context) {

                throw new Error(
                  "Unable to prepare scanned page."
                );
              }

              try {

                await page.render({

                  canvas,

                  canvasContext: context,

                  viewport

                }).promise;

                if (!isCurrent()) return;

                const result =
                  await worker.recognize(canvas);

                pageText =
                  result.data.text.trim();

              } finally {

                canvas.width = 0;

                canvas.height = 0;
              }
            }

            pages.push(pageText);

          } finally {

            page.cleanup();
          }
        }

        extractedText =
          pages.join("\n\n");

      } else {

        throw new Error(
          "Please upload a PDF or TXT file."
        );
      }

      if (!isCurrent()) return;

      if (!extractedText.trim()) {

        throw new Error(
          "No readable text was found in this document."
        );
      }

      setText(extractedText);

      setFileName(file.name);

      updateStatus(
        "Document loaded successfully! You can now start reading."
      );

    } catch (error) {

      console.error(
        "NeuroLens upload error:",
        error
      );

      updateStatus(
        `Upload failed: ${error.message || String(error)}`
      );

    } finally {

      // Unlock upload controls before cleanup.

      if (isCurrent()) {

        uploadingRef.current = false;

        setLoading(false);

        if (uploadRef.current) {

          uploadRef.current.value = "";
        }
      }

      // Clean OCR resources.

      if (worker) {

        Promise.resolve()

          .then(() => worker.terminate())

          .catch(error => {

            console.warn(
              "OCR cleanup error:",
              error
            );
          });
      }

      // Clean PDF resources.

      if (pdf || loadingTask) {

        Promise.resolve()

          .then(() => {

            if (pdf) {

              return pdf.destroy();
            }

            return loadingTask.destroy();
          })

          .catch(error => {

            console.warn(
              "PDF cleanup error:",
              error
            );
          });
      }
    }
  }

  // SELECT WORD

  function chooseWord(word) {

    const cleaned = word

      .replace(
        /^[^\p{L}]+|[^\p{L}]+$/gu,
        ""
      )

      .toLowerCase();

    setSelectedWord(cleaned);

    setMessage("");
  }

  // SAVE WORD

  function saveWord() {

    if (!selectedWord) return;

    if (

      savedWords.some(
        item => item.word === selectedWord
      )

    ) {

      setMessage(
        "This word is already in your memory."
      );

      return;
    }

    setSavedWords(previous => [

      ...previous,

      {
        word: selectedWord,

        addedAt:
          new Date().toISOString(),

        practiceCount: 0,

        mastery: 0
      }

    ]);

    setMessage(
      `"${selectedWord}" saved for practice.`
    );
  }

  // REMOVE SAVED WORD

  function removeWord(word) {

    setSavedWords(previous =>

      previous.filter(
        item => item.word !== word
      )
    );

    setMessage(
      `"${word}" removed from word memory.`
    );
  }

  return (

    <div

      className={`neurolens ${
        focusMode ? "lens-focus-mode" : ""
      }`}

    >

      {/* HEADER */}

      <header className="lens-header">

        <div>

          <div className="lens-kicker">

            <BookOpen size={18} />

            YOUR READING SPACE

          </div>

          <h1>NeuroLens</h1>

          <p>
            Read your way. Learn at your pace.
          </p>

        </div>

        <div className="lens-header-actions">

          <button

            className="lens-icon-button"

            aria-label="Reading settings"

            aria-expanded={settingsOpen}

            onClick={() =>
              setSettingsOpen(!settingsOpen)
            }

          >

            <Settings2 size={23} />

          </button>

          <button

            className="lens-icon-button"

            aria-label={
              focusMode
                ? "Exit focus mode"
                : "Enter focus mode"
            }

            onClick={() => {

              stopReading();

              setFocusMode(!focusMode);

            }}

          >

            {focusMode

              ? <Minimize />

              : <Maximize />

            }

          </button>

        </div>

      </header>

      {/* DOCUMENT UPLOAD */}

      {!focusMode && (

        <section className="lens-import">

          <h2>
            What would you like to read?
          </h2>

          <textarea

            aria-label="Text to read"

            value={text}

            disabled={loading}

            onChange={event => {

              stopReading();

              setText(event.target.value);

              setFileName("");

              setSelectedWord("");

              setUploadMessage("");

              setMessage("");

            }}

            placeholder="Paste your textbook content here..."

            rows={5}

          />

          <div className="lens-import-actions">

            <input

              ref={uploadRef}

              type="file"

              accept=".pdf,.txt,application/pdf,text/plain"

              onChange={handleUpload}

              disabled={loading}

              hidden

            />

            <button

              type="button"

              className="lens-primary"

              disabled={loading}

              onClick={() =>
                uploadRef.current?.click()
              }

            >

              <Upload size={20} />

              {loading

                ? "Opening..."

                : "Upload PDF or TXT"

              }

            </button>

            <button

              type="button"

              className="lens-secondary"

              onClick={clearDocument}

            >

              <Trash2 size={19} />

              {loading

                ? "Cancel & clear"

                : "Clear text"

              }

            </button>

          </div>

          {/* UPLOAD STATUS */}

          {uploadMessage && (

            <p

              className="lens-message"

              role="status"

              style={{

                padding: "14px",

                marginTop: "15px",

                background: "#D9E3D2",

                borderRadius: "12px",

                color: "#203F46"

              }}

            >

              {uploadMessage}

            </p>

          )}

          {fileName && (

            <p className="lens-file-name">

              Document: {fileName}

            </p>

          )}

        </section>

      )}

      {/* READING SETTINGS */}

      {settingsOpen && (

        <section className="lens-settings">

          <div className="lens-settings-heading">

            <h2>Reading comfort</h2>

            <button

              className="lens-icon-button"

              aria-label="Close reading settings"

              onClick={() =>
                setSettingsOpen(false)
              }

            >

              <X size={20} />

            </button>

          </div>

          <label htmlFor="lens-font">

            Reading font

          </label>

          <select

            id="lens-font"

            value={font}

            onChange={event =>
              setFont(event.target.value)
            }

          >

            <option value="Atkinson Hyperlegible">

              Atkinson Hyperlegible

            </option>

            <option value="Arial">

              Arial

            </option>

            <option value="Verdana">

              Verdana

            </option>

          </select>

          <p>Background color</p>

          <div className="lens-theme-options">

            {Object.entries(themes).map(
              ([name, color]) => (

                <button

                  key={name}

                  style={{
                    background: color
                  }}

                  className={

                    theme === name

                      ? "lens-selected"

                      : ""

                  }

                  aria-pressed={theme === name}

                  onClick={() =>
                    setTheme(name)
                  }

                >

                  {name}

                </button>

              )
            )}

          </div>

          <label htmlFor="lens-size">

            Text size: {fontSize}px

          </label>

          <input

            id="lens-size"

            type="range"

            min="16"

            max="36"

            value={fontSize}

            onChange={event =>
              setFontSize(
                Number(event.target.value)
              )
            }

          />

          <label htmlFor="lens-spacing">

            Letter spacing: {spacing}px

          </label>

          <input

            id="lens-spacing"

            type="range"

            min="0"

            max="4"

            step="0.5"

            value={spacing}

            onChange={event =>
              setSpacing(
                Number(event.target.value)
              )
            }

          />

          <label htmlFor="lens-line-height">

            Line spacing: {lineHeight}

          </label>

          <input

            id="lens-line-height"

            type="range"

            min="1.4"

            max="2.6"

            step="0.1"

            value={lineHeight}

            onChange={event =>
              setLineHeight(
                Number(event.target.value)
              )
            }

          />

        </section>

      )}

      {/* ==================================== */}
      {/* NEUROADAPT AI INTEGRATION            */}
      {/* ==================================== */}

      {!focusMode && !loading && (

        <NeuroAdapt text={text} />

      )}

      {/* SMART READER */}

      <section className="lens-reader">

        <div className="lens-toolbar">

          <button

            className="lens-primary"

            onClick={() => startReading()}

            disabled={
              loading ||
              speaking ||
              !text.trim()
            }

          >

            <Volume2 size={21} />

            Read aloud

          </button>

          <button

            className="lens-secondary"

            disabled={!speaking}

            onClick={pauseReading}

          >

            {paused

              ? <Play size={19} />

              : <Pause size={19} />

            }

            {paused ? "Resume" : "Pause"}

          </button>

          <button

            className="lens-secondary"

            onClick={stopReading}

            disabled={!speaking}

          >

            <Square size={17} />

            Stop

          </button>

          <button

            className={`lens-secondary ${
              ruler ? "lens-selected" : ""
            }`}

            aria-pressed={ruler}

            onClick={() =>
              setRuler(!ruler)
            }

          >

            <ScanLine size={20} />

            Reading ruler

          </button>

        </div>

        {/* READING SPEED */}

        <div className="lens-speed">

          <label htmlFor="lens-speed">

            Reading speed: {speed.toFixed(2)}x

          </label>

          <input

            id="lens-speed"

            type="range"

            min="0.5"

            max="1.5"

            step="0.05"

            value={speed}

            onChange={event => {

              stopReading();

              setSpeed(
                Number(event.target.value)
              );

            }}

          />

        </div>

        {/* READING AREA */}

        <div

          className="lens-reading-area"

          style={{

            background:
              themes[theme] ||
              themes.parchment,

            fontFamily:
              `"${font}", Arial, sans-serif`,

            fontSize: `${fontSize}px`,

            letterSpacing: `${spacing}px`,

            lineHeight

          }}

          onPointerMove={event => {

            if (!ruler) return;

            const rect =

              event.currentTarget
                .getBoundingClientRect();

            setRulerY(
              event.clientY - rect.top
            );

          }}

          onPointerDown={event => {

            if (!ruler) return;

            const rect =

              event.currentTarget
                .getBoundingClientRect();

            setRulerY(
              event.clientY - rect.top
            );

          }}

        >

          {ruler && (

            <div

              className="lens-ruler"

              aria-hidden="true"

              style={{

                top: Math.max(

                  0,

                  rulerY -
                    (fontSize * lineHeight) / 2

                ),

                height:
                  `${fontSize * lineHeight}px`

              }}

            />

          )}

          <div className="lens-reading-text">

            {text.trim() ? (

              tokens.map(token => {

                if (/^\s+$/.test(token.value)) {

                  return (

                    <span key={token.start}>

                      {token.value}

                    </span>

                  );
                }

                const highlighted =

                  activeWord >= token.start &&

                  activeWord <
                    token.start +
                    token.value.length;

                return (

                  <button

                    key={token.start}

                    className={`lens-word ${
                      highlighted
                        ? "lens-highlight"
                        : ""
                    }`}

                    onClick={() =>
                      chooseWord(token.value)
                    }

                  >

                    {token.value}

                  </button>

                );

              })

            ) : (

              <p>
                Add some text to begin reading.
              </p>

            )}

          </div>

        </div>

        <p className="lens-tip">

          Tap any difficult word to hear it
          or save it for future practice.

        </p>

        {/* SELECTED WORD */}

        {selectedWord && (

          <div className="lens-word-panel">

            <div>

              <p>Selected word</p>

              <h2>{selectedWord}</h2>

            </div>

            <div className="lens-word-actions">

              <button

                className="lens-secondary"

                onClick={() =>
                  startReading(selectedWord)
                }

              >

                <Volume2 size={19} />

                Pronounce

              </button>

              <button

                className="lens-primary"

                onClick={saveWord}

              >

                <Bookmark size={19} />

                Save word

              </button>

            </div>

          </div>

        )}

        {message && (

          <p

            className="lens-message"

            role="status"

          >

            {message}

          </p>

        )}

      </section>

      {/* WORD MEMORY */}

      {!focusMode && (

        <section className="lens-memory">

          <div className="lens-memory-heading">

            <Bookmark size={28} />

            <div>

              <h2>My Word Memory</h2>

              <p>

                Words you want to practice again.

              </p>

            </div>

          </div>

          {savedWords.length === 0 ? (

            <div className="lens-empty">

              Your saved words will appear here.

            </div>

          ) : (

            <div className="lens-memory-grid">

              {savedWords.map(item => (

                <article

                  className="lens-memory-card"

                  key={item.word}

                >

                  <strong>{item.word}</strong>

                  <div className="lens-memory-actions">

                    <button

                      className="lens-icon-button"

                      aria-label={
                        `Pronounce ${item.word}`
                      }

                      onClick={() =>
                        startReading(item.word)
                      }

                    >

                      <Volume2 size={19} />

                    </button>

                    <button

                      className="lens-icon-button"

                      aria-label={
                        `Remove ${item.word}`
                      }

                      onClick={() =>
                        removeWord(item.word)
                      }

                    >

                      <Trash2 size={18} />

                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      )}

    </div>

  );
}

export default NeuroLens;