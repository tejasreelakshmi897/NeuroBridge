import { useState, useRef, useEffect } from "react";

import LearningCycleStart from "./LearningCycleStart";
import ReadingReassessment from "./ReadingReassessment";

import {
  getActiveCycle
} from "../utils/interventionTracker";

import {
  Mic,
  MicOff,
  BookOpen,
  Volume2,
  Brain,
  RotateCcw,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  AudioLines
} from "lucide-react";

import {
  analyzeReading,
  tokenize
} from "../utils/readingAnalysis";

import "../styles/NeuroVoice.css";

const passages = [
  {
    title: "Nature Explorer",
    level: "Beginner",
    text: "Plants need sunlight and water to grow. Their roots absorb water from the soil. Green leaves help plants make their own food."
  },
  {
    title: "Ocean Adventure",
    level: "Intermediate",
    text: "The ocean is home to many fascinating creatures. Dolphins communicate with each other using different sounds. Sea turtles travel across the ocean to find food."
  },
  {
    title: "Science Discovery",
    level: "Advanced",
    text: "Photosynthesis is the process by which plants convert sunlight into chemical energy. Chlorophyll helps plants absorb light. This process produces oxygen and supports life on Earth."
  }
];

function normalizePassage(text) {
  return tokenize(text).join(" ");
}

function NeuroVoice({ onOpenGames }) {

  const [passage, setPassage] = useState(
    passages[0].text
  );

  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [recording, setRecording] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedWords, setSelectedWords] = useState([]);

  // ADAPTIVE LEARNING CYCLE

  const [analysisVersion, setAnalysisVersion] =
    useState(0);

  const [assisted, setAssisted] =
    useState(false);

  const [activeCycle, setActiveCycle] =
    useState(getActiveCycle);

  const heardPassagesRef = useRef(new Set());

  const recognitionRef = useRef(null);

  // CLEANUP

  useEffect(() => {

    return () => {

      const recognition = recognitionRef.current;

      recognitionRef.current = null;

      if (recognition) {

        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        recognition.onstart = null;

        try {
          recognition.abort();
        } catch {
          // Recognition may already be stopped.
        }

      }

      window.speechSynthesis?.cancel();

    };

  }, []);

  // START SPEECH RECOGNITION

  function startRecording() {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      setError(
        "Speech recognition is unavailable in this browser. Try Chrome or enter your spoken text manually."
      );

      return;

    }

    if (recognitionRef.current) return;

    if (!passage.trim()) {

      setError("Please enter a reading passage.");

      return;

    }

    window.speechSynthesis?.cancel();

    setError("");
    setMessage("");
    setTranscript("");
    setInterim("");
    setAnalysis(null);
    setSelectedWords([]);

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognitionRef.current = recognition;

    recognition.onstart = () => {

      setRecording(true);

    };

    recognition.onresult = (event) => {

      let finalText = "";
      let temporaryText = "";

      for (
        let i = 0;
        i < event.results.length;
        i++
      ) {

        const result = event.results[i];

        if (result.isFinal) {

          finalText +=
            result[0].transcript + " ";

        } else {

          temporaryText +=
            result[0].transcript + " ";

        }

      }

      setTranscript(finalText.trim());

      setInterim(temporaryText.trim());

    };

    recognition.onerror = (event) => {

      if (event.error === "not-allowed") {

        setError(
          "Please allow microphone access in your browser."
        );

      } else if (event.error === "no-speech") {

        setError(
          "No speech was detected. Please try again."
        );

      } else if (event.error !== "aborted") {

        setError(
          "Speech recognition could not continue. You can enter the transcript manually."
        );

      }

    };

    recognition.onend = () => {

      setRecording(false);

      setInterim("");

      if (
        recognitionRef.current === recognition
      ) {

        recognitionRef.current = null;

      }

    };

    try {

      recognition.start();

      setRecording(true);

    } catch {

      recognitionRef.current = null;

      setRecording(false);

      setError("Unable to start the microphone.");

    }

  }

  // STOP SPEECH RECOGNITION

  function stopRecording() {

    try {

      recognitionRef.current?.stop();

    } catch {

      setError("Unable to stop the microphone.");

    }

  }

  // TEXT TO SPEECH

  function readExample() {

    if (recording) return;

    if (!("speechSynthesis" in window)) {

      setError("Read aloud is not supported.");

      return;

    }

    if (!passage.trim()) {

      setError("Please enter a reading passage.");

      return;

    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(passage);

    speech.lang = "en-IN";

    speech.rate = 0.8;

    // Remember audio-assisted passages.

    heardPassagesRef.current.add(
      normalizePassage(passage)
    );

    setAssisted(true);

    setAnalysis(null);

    setSelectedWords([]);

    setMessage("");

    setError("");

    window.speechSynthesis.speak(speech);

  }

  // RESET PRACTICE

  function resetPractice() {

    if (recording) return;

    setTranscript("");

    setInterim("");

    setAnalysis(null);

    setSelectedWords([]);

    setError("");

    setMessage("");

    setActiveCycle(getActiveCycle());

    window.speechSynthesis?.cancel();

    // Audio-assistance history is preserved
    // while this component remains mounted.

  }

  // CHANGE READING PASSAGE

  function changePassage(value) {

    if (recording) return;

    setPassage(value);

    resetPractice();

    setAssisted(
      heardPassagesRef.current.has(
        normalizePassage(value)
      )
    );

  }

  // ANALYZE READING

  function runAnalysis() {

    if (recording) return;

    if (!tokenize(passage).length) {

      setError("Please enter a reading passage.");

      return;

    }

    if (!tokenize(transcript).length) {

      setError(
        "Record your reading or enter a transcript first."
      );

      return;

    }

    if (
      tokenize(passage).length > 300 ||
      tokenize(transcript).length > 500
    ) {

      setError(
        "Please use a shorter passage for this practice session."
      );

      return;

    }

    window.speechSynthesis?.cancel();

    if (analysis) return;

    const result = analyzeReading(
      passage,
      transcript
    );

    // Refresh the current learning cycle.

    setActiveCycle(getActiveCycle());

    setAnalysis(result);

    setAnalysisVersion(
      (previous) => previous + 1
    );

    setSelectedWords([]);

    setError("");

    setMessage("");

  }

  // SELECT DIFFICULT WORDS

  function toggleWord(word) {

    setSelectedWords((previous) =>

      previous.includes(word)

        ? previous.filter(
            (item) => item !== word
          )

        : [...previous, word]

    );

  }

  // SAVE WORDS TO LEARNING DNA

  function saveDifficultWords() {

    try {

      const stored = JSON.parse(
        localStorage.getItem(
          "nb-word-memory"
        ) || "[]"
      );

      const memory = Array.isArray(stored)
        ? stored
        : [];

      const newWords = selectedWords

        .filter(
          (word) =>
            !memory.some(
              (item) => item.word === word
            )
        )

        .map((word) => ({

          word,

          addedAt: new Date().toISOString(),

          practiceCount: 0,

          mastery: 0,

          source: "NeuroVoice"

        }));

      localStorage.setItem(

        "nb-word-memory",

        JSON.stringify([
          ...memory,
          ...newWords
        ])

      );

      setMessage(

        newWords.length

          ? `${newWords.length} words saved for practice.`

          : "These words are already in your memory."

      );

      setError("");

    } catch {

      setError("Unable to save words.");

    }

  }

  return (

    <div className="neurovoice">

      {/* HEADER */}

      <header className="voice-header">

        <div className="voice-kicker">

          <AudioLines size={20} />

          YOUR READING COMPANION

        </div>

        <h1>NeuroVoice</h1>

        <p>
          Every word is a little step forward.
        </p>

      </header>

      {/* ACTIVE LEARNING CYCLE NOTICE */}

      {activeCycle && !analysis && (

        <div
          className="voice-success"
          role="status"
        >

          <Brain size={25} />

          <div>

            <strong>
              Your learning journey is in progress
            </strong>

            {activeCycle.interventions.length > 0 ? (

              <p>
                Choose a new, unfamiliar passage of
                comparable difficulty for your independent
                reading check. Read without listening
                to the audio example.
              </p>

            ) : (

              <>

                <p>
                  Complete a recommended NeuroQuest
                  adventure before your independent
                  reading check.
                </p>

                {onOpenGames && (

                  <button
                    className="voice-secondary"
                    onClick={onOpenGames}
                  >
                    Open NeuroQuest
                  </button>

                )}

              </>

            )}

          </div>

        </div>

      )}

      {/* READING PASSAGE */}

      <section className="voice-panel">

        <h2>
          Choose your reading adventure
        </h2>

        <div className="voice-passages">

          {passages.map((item) => (

            <button

              key={item.title}

              disabled={recording}

              aria-pressed={
                passage === item.text
              }

              className={`voice-passage-card ${
                passage === item.text
                  ? "voice-selected"
                  : ""
              }`}

              onClick={() =>
                changePassage(item.text)
              }

            >

              <BookOpen size={25} />

              <strong>
                {item.title}
              </strong>

              <span>
                {item.level}
              </span>

            </button>

          ))}

        </div>

        <label htmlFor="voice-passage">

          Your reading passage

        </label>

        <textarea

          id="voice-passage"

          value={passage}

          disabled={recording}

          rows={5}

          onChange={(event) =>
            changePassage(event.target.value)
          }

        />

        <p>
          {tokenize(passage).length} words
        </p>

        <button

          className="voice-secondary"

          disabled={recording}

          onClick={readExample}

        >

          <Volume2 size={20} />

          Listen to the passage

        </button>

        {assisted && (

          <div
            className="voice-success"
            role="status"
          >

            <Volume2 size={22} />

            <div>

              <strong>
                Audio-assisted practice
              </strong>

              <p>
                You can practice with this passage.
                To record an independent baseline or
                reassessment, choose unfamiliar reading
                material without audio assistance.
              </p>

            </div>

          </div>

        )}

      </section>

      {/* MICROPHONE */}

      <section className="voice-recording-panel">

        <div

          className={`voice-mic-circle ${
            recording ? "voice-recording" : ""
          }`}

        >

          {recording ? (

            <AudioLines size={45} />

          ) : (

            <Mic size={45} />

          )}

        </div>

        <h2>

          {recording

            ? "Listening to you..."

            : "Ready when you are"}

        </h2>

        <p>
          Read the passage aloud at your own pace.
          There is no time limit.
        </p>

        <p>
          Your browser's speech recognition service
          may process your voice online. You can also
          enter a transcript manually.
        </p>

        <button

          className={
            recording
              ? "voice-stop"
              : "voice-primary"
          }

          onClick={
            recording
              ? stopRecording
              : startRecording
          }

        >

          {recording ? (

            <MicOff size={22} />

          ) : (

            <Mic size={22} />

          )}

          {recording

            ? "Finish reading"

            : "Start reading"}

        </button>

        <span

          className="voice-recording-status"

          role="status"

        >

          {recording

            ? "Microphone is active"

            : "Microphone is off"}

        </span>

      </section>

      {/* TRANSCRIPT */}

      <section className="voice-panel">

        <h2>What we heard</h2>

        <p>
          Speech recognition can make mistakes.
          Review and correct the transcript before
          analyzing your reading.
        </p>

        <p>
          Correct recognition mistakes only.
          Keep the words you actually skipped,
          repeated or read differently.
        </p>

        <textarea

          aria-label="Recognized speech transcript"

          value={transcript}

          disabled={recording}

          placeholder="Your spoken words will appear here. You can also enter them manually."

          rows={5}

          onChange={(event) => {

            setTranscript(event.target.value);

            setAnalysis(null);

            setSelectedWords([]);

            setMessage("");

            setError("");

          }}

        />

        {interim && (

          <p className="voice-interim">

            Listening: {interim}

          </p>

        )}

        <div className="voice-actions">

          <button

            className="voice-primary"

            disabled={
              recording || Boolean(analysis)
            }

            onClick={runAnalysis}

          >

            <Brain size={21} />

            {analysis

              ? "Reading analyzed"

              : "Analyze reading"}

          </button>

          <button

            className="voice-secondary"

            disabled={recording}

            onClick={resetPractice}

          >

            <RotateCcw size={20} />

            Try again

          </button>

        </div>

      </section>

      {/* ERROR MESSAGE */}

      {error && (

        <div

          className="voice-error"

          role="alert"

        >

          <AlertCircle size={22} />

          {error}

        </div>

      )}

      {/* ANALYSIS RESULTS */}

      {analysis && (

        <>

          <section className="voice-panel">

            <h2>
              Your reading reflection
            </h2>

            <p>
              This comparison helps you discover
              words you may want to practice.
            </p>

            <div className="voice-stats">

              <article className="voice-stat sage">

                <span>
                  Matched words
                </span>

                <strong>

                  {analysis.correct}/
                  {analysis.totalWords}

                </strong>

              </article>

              <article className="voice-stat mist">

                <span>
                  Word match score
                </span>

                <strong>

                  {analysis.accuracy}%

                </strong>

              </article>

              <article className="voice-stat amber">

                <span>
                  Possible omissions
                </span>

                <strong>

                  {analysis.omissions}

                </strong>

              </article>

              <article className="voice-stat clay">

                <span>
                  Possible substitutions
                </span>

                <strong>

                  {analysis.substitutions}

                </strong>

              </article>

              <article className="voice-stat mist">

                <span>
                  Extra words
                </span>

                <strong>

                  {analysis.insertions}

                </strong>

              </article>

              <article className="voice-stat sage">

                <span>
                  Possible repetitions
                </span>

                <strong>

                  {analysis.repetitions}

                </strong>

              </article>

            </div>

          </section>

          {/* WORD ALIGNMENT */}

          <section className="voice-panel">

            <h2>
              Let's explore the words
            </h2>

            <div className="voice-alignment">

              {analysis.results.map(

                (item, index) => (

                  <div

                    key={index}

                    className={`voice-word ${item.type}`}

                  >

                    <strong>

                      {item.expected ||
                        item.spoken}

                    </strong>

                    {item.type ===
                      "substitution" && (

                      <span>

                        Heard: {item.spoken}

                      </span>

                    )}

                    <small>

                      {item.type === "correct"

                        ? "Matched"

                        : item.type === "omission"

                        ? "Possibly skipped"

                        : item.type === "substitution"

                        ? "Different word"

                        : item.type === "repetition"

                        ? "Repeated"

                        : "Extra word"}

                    </small>

                  </div>

                )

              )}

            </div>

          </section>

          {/* PERSONAL WORD MEMORY */}

          <section className="voice-panel">

            <h2>
              Words to practice
            </h2>

            <p>
              Choose only the words you actually
              found difficult.
            </p>

            {analysis.difficultWords.length === 0 ? (

              <div className="voice-success">

                <CheckCircle2 size={25} />

                No omitted or substituted words
                were detected in this comparison.

              </div>

            ) : (

              <>

                <div className="voice-word-options">

                  {analysis.difficultWords.map(

                    (word) => (

                      <label

                        className="voice-word-option"

                        key={word}

                      >

                        <input

                          type="checkbox"

                          checked={
                            selectedWords.includes(word)
                          }

                          onChange={() =>
                            toggleWord(word)
                          }

                        />

                        {word}

                      </label>

                    )

                  )}

                </div>

                <button

                  className="voice-primary"

                  disabled={
                    selectedWords.length === 0
                  }

                  onClick={saveDifficultWords}

                >

                  <Bookmark size={20} />

                  Save selected words

                </button>

              </>

            )}

            {message && (

              <div

                className="voice-success"

                role="status"

              >

                <CheckCircle2 size={22} />

                {message}

              </div>

            )}

          </section>

          {/* ADAPTIVE LEARNING CYCLE */}

          {activeCycle ? (

            <ReadingReassessment

              key={`reassessment-${analysisVersion}`}

              passage={passage}

              transcript={transcript}

              analysis={analysis}

              assisted={assisted}

              onOpenGames={onOpenGames}

            />

          ) : (

            <LearningCycleStart

              key={`baseline-${analysisVersion}`}

              passage={passage}

              transcript={transcript}

              analysis={analysis}

              assisted={assisted}

              onOpenGames={onOpenGames}

            />

          )}

        </>

      )}

      {/* EDUCATIONAL DISCLAIMER */}

      <section className="voice-note">

        <Brain size={24} />

        <div>

          <strong>
            Learning is different for everyone.
          </strong>

          <p>
            NeuroVoice provides reading practice
            feedback, not a medical diagnosis.
            Speech recognition may be affected by
            accents, background noise and
            microphone quality.
          </p>

        </div>

      </section>

    </div>

  );

}

export default NeuroVoice;