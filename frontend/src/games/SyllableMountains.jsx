import { useState, useEffect, useRef } from "react";

import {
  Mountain,
  Volume2,
  ArrowLeft,
  ArrowRight,
  Star,
  Lightbulb,
  CheckCircle2,
  Trophy,
  RotateCcw,
  Flag
} from "lucide-react";

import {
  getDueWords,
  recordPractice
} from "../utils/learningEngine";

import "../styles/SyllableMountains.css";

const questionBank = [
  {
    word: "elephant",
    parts: ["el", "e", "phant"],
    options: [
      "el · e · phant",
      "ele · phant",
      "e · leph · ant"
    ]
  },
  {
    word: "banana",
    parts: ["ba", "na", "na"],
    options: [
      "ban · ana",
      "ba · na · na",
      "bana · na"
    ]
  },
  {
    word: "beautiful",
    parts: ["beau", "ti", "ful"],
    options: [
      "beau · ti · ful",
      "beaut · iful",
      "beauti · ful"
    ]
  },
  {
    word: "information",
    parts: ["in", "for", "ma", "tion"],
    options: [
      "infor · mation",
      "in · for · ma · tion",
      "info · rma · tion"
    ]
  },
  {
    word: "photosynthesis",
    parts: ["pho", "to", "syn", "the", "sis"],
    options: [
      "photo · synthesis",
      "pho · to · syn · the · sis",
      "pho · tos · ynth · esis"
    ]
  },
  {
    word: "computer",
    parts: ["com", "pu", "ter"],
    options: [
      "compu · ter",
      "com · puter",
      "com · pu · ter"
    ]
  },
  {
    word: "animal",
    parts: ["an", "i", "mal"],
    options: [
      "an · i · mal",
      "ani · mal",
      "a · nimal"
    ]
  },
  {
    word: "garden",
    parts: ["gar", "den"],
    options: [
      "g · arden",
      "gar · den",
      "ga · r · den"
    ]
  },
  {
    word: "water",
    parts: ["wa", "ter"],
    options: [
      "wat · e · r",
      "w · ater",
      "wa · ter"
    ]
  },
  {
    word: "volcano",
    parts: ["vol", "ca", "no"],
    options: [
      "vol · ca · no",
      "volca · no",
      "vo · lcano"
    ]
  },
  {
    word: "planet",
    parts: ["plan", "et"],
    options: [
      "pla · n · et",
      "plan · et",
      "p · lanet"
    ]
  },
  {
    word: "education",
    parts: ["ed", "u", "ca", "tion"],
    options: [
      "edu · cation",
      "educa · tion",
      "ed · u · ca · tion"
    ]
  },
  {
    word: "adventure",
    parts: ["ad", "ven", "ture"],
    options: [
      "ad · ven · ture",
      "adven · ture",
      "a · dventure"
    ]
  },
  {
    word: "remember",
    parts: ["re", "mem", "ber"],
    options: [
      "remem · ber",
      "re · mem · ber",
      "r · emember"
    ]
  },
  {
    word: "important",
    parts: ["im", "por", "tant"],
    options: [
      "impor · tant",
      "i · mportant",
      "im · por · tant"
    ]
  }
];

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i]
    ];
  }

  return result;
}

function createQuestions(recommendedWords) {
  const dueWords = getDueWords().map(
    item => item.word
  );

  const preferred = new Set([
    ...recommendedWords,
    ...dueWords
  ]);

  const personalized = questionBank.filter(
    item => preferred.has(item.word)
  );

  const remaining = shuffle(
    questionBank.filter(
      item => !preferred.has(item.word)
    )
  );

  return [...personalized, ...remaining]
    .slice(0, 5)
    .map(item => ({
      ...item,
      options: shuffle(item.options)
    }));
}

function SyllableMountains({
  onBack,
  recommendedWords = []
}) {
  const [questions, setQuestions] = useState(
    () => createQuestions(recommendedWords)
  );

  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [hint, setHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [stars, setStars] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [independent, setIndependent] = useState(0);
  const [audioError, setAudioError] = useState("");
  const [storageError, setStorageError] = useState("");

  const sessionSaved = useRef(false);

  const question = questions[round];

  const correctAnswer = question.parts.join(" · ");

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakWord() {
    if (!("speechSynthesis" in window)) {
      setAudioError("Audio is unavailable.");
      return;
    }

    setAudioError("");

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(question.word);

    speech.lang = "en-IN";
    speech.rate = 0.75;

    speech.onerror = event => {
      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setAudioError(
          "Audio could not play. You can continue using the written word."
        );
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function selectAnswer(option) {
    if (completed) return;

    setSelected(option);
    setFeedback("");
  }

  function checkAnswer() {
    if (!selected || completed) return;

    setAttempts(previous => previous + 1);

    if (selected === correctAnswer) {
      const independentAnswer =
        mistakes === 0 && !hint;

      setCompleted(true);
      setFeedback("correct");
      setStars(previous => previous + 10);

      if (independentAnswer) {
        setIndependent(previous => previous + 1);
      }

      try {
        recordPractice(
          question.word,
          "decoding",
          independentAnswer
        );
      } catch {
        setStorageError(
          "Your learning progress could not be saved."
        );
      }

    } else {
      setFeedback("retry");
      setMistakes(previous => previous + 1);
    }
  }

  function saveSession() {
    if (sessionSaved.current) return;

    try {
      const saved = JSON.parse(
        localStorage.getItem(
          "nb-quest-progress"
        ) || "{}"
      ) || {};

      const progress = {
        ...saved,

        stars:
          (Number(saved.stars) || 0) + stars,

        gamesCompleted:
          (Number(saved.gamesCompleted) || 0) + 1,

        wordsCompleted:
          (Number(saved.wordsCompleted) || 0) +
          questions.length,

        sessions: [
          ...(Array.isArray(saved.sessions)
            ? saved.sessions
            : []),

          {
            game: "Syllable Mountains",
            skill: "decoding",
            date: new Date().toISOString(),
            words: questions.length,
            independentCorrect: independent,
            attempts,
            stars
          }
        ]
      };

      localStorage.setItem(
        "nb-quest-progress",
        JSON.stringify(progress)
      );

      sessionSaved.current = true;

    } catch {
      setStorageError(
        "Your adventure is complete, but progress could not be saved."
      );
    }
  }

  function nextQuestion() {
    if (!completed || finished) return;

    window.speechSynthesis?.cancel();

    if (round === questions.length - 1) {
      saveSession();
      setFinished(true);
      return;
    }

    setRound(previous => previous + 1);
    setSelected("");
    setFeedback("");
    setCompleted(false);
    setHint(false);
    setMistakes(0);
    setAudioError("");
  }

  function playAgain() {
    sessionSaved.current = false;

    setQuestions(
      createQuestions(recommendedWords)
    );

    setRound(0);
    setSelected("");
    setFeedback("");
    setCompleted(false);
    setFinished(false);
    setHint(false);
    setMistakes(0);
    setStars(0);
    setAttempts(0);
    setIndependent(0);
    setAudioError("");
    setStorageError("");
  }

  if (finished) {
    return (
      <div className="syllable-mountains">

        <section className="mountain-finish">

          <div className="mountain-trophy">
            <Trophy size={65} strokeWidth={1.5} />
          </div>

          <span className="mountain-kicker">
            ADVENTURE COMPLETE
          </span>

          <h1>You reached the summit!</h1>

          <p>
            Every syllable was a little step
            towards the top of the mountain.
          </p>

          <div className="mountain-finish-stats">

            <article>
              <Star size={25} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </article>

            <article>
              <Mountain size={25} />
              <strong>{questions.length}</strong>
              <span>Words explored</span>
            </article>

            <article>
              <CheckCircle2 size={25} />

              <strong>
                {independent}/{questions.length}
              </strong>

              <span>Independent answers</span>
            </article>

          </div>

          {storageError && (
            <p role="alert">{storageError}</p>
          )}

          <div className="mountain-actions">

            <button
              className="mountain-primary"
              onClick={playAgain}
            >
              <RotateCcw size={20} />
              Play again
            </button>

            <button
              className="mountain-outline"
              onClick={onBack}
            >
              <ArrowLeft size={20} />
              World map
            </button>

          </div>

        </section>

      </div>
    );
  }

  const progress = round + (completed ? 1 : 0);

  return (
    <div className="syllable-mountains">

      <header className="mountain-header">

        <button
          className="mountain-outline"
          onClick={onBack}
        >
          <ArrowLeft size={20} />
          World map
        </button>

        <div className="mountain-stars">
          <Star size={23} fill="#e8c581" />
          {stars}
        </div>

      </header>

      <section className="mountain-banner">

        <div className="mountain-banner-text">

          <span className="mountain-kicker">
            WORD DECODING ADVENTURE
          </span>

          <h1>Syllable Mountains</h1>

          <p>
            Big words become little steps.
            Climb at your own pace.
          </p>

        </div>

        <div
          className="mountain-art"
          aria-hidden="true"
        >

          <svg viewBox="0 0 300 220">

            <circle
              cx="235"
              cy="42"
              r="30"
              fill="#E8C581"
            />

            <path
              d="M0 220 L95 55 L190 220Z"
              fill="#7898A5"
            />

            <path
              d="M70 220 L195 15 L300 220Z"
              fill="#A5BBC2"
            />

            <path
              d="M162 70 L195 15 L225 75
                 L201 60 L187 76 L177 59Z"
              fill="#F5EFE3"
            />

            <path
              d="M65 107 L95 55 L126 109
                 L99 93 L85 108Z"
              fill="#D8E4EA"
            />

            <path
              d="M100 220 Q220 175 155 145
                 Q125 120 195 70"
              fill="none"
              stroke="#E8C581"
              strokeWidth="7"
              strokeDasharray="7 9"
              strokeLinecap="round"
            />

          </svg>

        </div>

      </section>

      <section className="mountain-progress">

        <div className="mountain-progress-heading">

          <span>Your mountain journey</span>

          <strong>
            {round + 1} of {questions.length}
          </strong>

        </div>

        <div className="mountain-checkpoints">

          {questions.map((item, index) => (
            <div
              key={item.word}
              className={`mountain-checkpoint ${
                index < progress ? "reached" : ""
              } ${
                index === round && !completed
                  ? "current"
                  : ""
              }`}
              aria-label={`Checkpoint ${index + 1}`}
            >
              {index < progress ? (
                <CheckCircle2 size={25} />
              ) : index === questions.length - 1 ? (
                <Flag size={25} />
              ) : (
                <Mountain size={25} />
              )}
            </div>
          ))}

        </div>

        <progress
          value={progress}
          max={questions.length}
          aria-label="Mountain journey progress"
        />

      </section>

      <section className="mountain-game">

        <span className="mountain-task">
          BREAK IT DOWN
        </span>

        <h2>Find the syllables</h2>

        <p>
          Read or listen to the word.
          Choose how it can be divided
          into syllables.
        </p>

        <div className="mountain-word">

          <strong>{question.word}</strong>

          <button
            onClick={speakWord}
            aria-label={`Listen to ${question.word}`}
          >
            <Volume2 size={27} />
          </button>

        </div>

        {audioError && (
          <p role="alert">{audioError}</p>
        )}

        <div className="mountain-options">

          {question.options.map(option => (
            <button
              key={option}
              className={`mountain-option ${
                selected === option
                  ? "selected"
                  : ""
              } ${
                completed &&
                option === correctAnswer
                  ? "correct"
                  : ""
              }`}
              aria-pressed={selected === option}
              disabled={completed}
              onClick={() => selectAnswer(option)}
            >
              {option}
            </button>
          ))}

        </div>

        {!completed && (
          <button
            className="mountain-hint-button"
            onClick={() => setHint(true)}
          >
            <Lightbulb size={20} />
            I need a hint
          </button>
        )}

        {hint && !completed && (
          <div className="mountain-hint">

            <Lightbulb size={25} />

            <div>
              <strong>
                This word has {question.parts.length}
                {" "}syllables.
              </strong>

              <p>
                Listen again and notice the
                beats in the word.
              </p>
            </div>

          </div>
        )}

        {feedback === "retry" && (
          <div
            className="mountain-feedback retry"
            role="status"
          >
            <Lightbulb size={25} />

            Good try! Take your time and
            choose another answer.
          </div>
        )}

        {feedback === "correct" && (
          <div
            className="mountain-feedback correct"
            role="status"
          >

            <CheckCircle2 size={25} />

            <div>
              <strong>
                Wonderful! +10 stars
              </strong>

              <p>
                {question.word} has
                {" "}{question.parts.length}
                {" "}syllables.
              </p>

              <div className="mountain-parts">

                {question.parts.map((part, index) => (
                  <span key={index}>{part}</span>
                ))}

              </div>
            </div>

          </div>
        )}

        {storageError && (
          <p role="alert">{storageError}</p>
        )}

        {completed ? (
          <button
            className="mountain-primary mountain-submit"
            onClick={nextQuestion}
          >
            {round === questions.length - 1
              ? "Reach the summit"
              : "Next word"}

            <ArrowRight size={21} />
          </button>
        ) : (
          <button
            className="mountain-primary mountain-submit"
            disabled={!selected}
            onClick={checkAnswer}
          >
            Check my answer
            <CheckCircle2 size={21} />
          </button>
        )}

      </section>

      <section className="mountain-encouragement">

        <Mountain size={27} />

        <p>
          You don't have to climb the whole
          mountain at once. One little step
          is enough.
        </p>

      </section>

    </div>
  );
}

export default SyllableMountains;