
import { useState, useEffect, useRef } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Volume2,
  Star,
  Gem,
  Lightbulb,
  Trophy,
  RotateCcw,
  BookOpen,
  Sparkles,
  Zap
} from "lucide-react";

import {
  getWordMemory,
  getDueWords,
  recordPractice
} from "../utils/learningEngine";

import "../styles/MemoryIsland.css";

const quickWords = [
  "planet",
  "garden",
  "flower",
  "ocean",
  "forest",
  "bridge",
  "butterfly",
  "rainbow",
  "mountain",
  "adventure",
  "silver",
  "cloud",
  "wonder",
  "castle",
  "river"
];

function createQuestions(mode, recommendedWords = []) {

  if (mode === "quick") {

    const shuffled = [...quickWords];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, 5);
  }

  const saved = getWordMemory();

  const available = new Set(
    saved.map(item => item.word)
  );

  const words = [
    ...getDueWords().map(item => item.word),
    ...recommendedWords,
    ...saved.map(item => item.word)
  ];

  return [...new Set(words)]
    .filter(word =>
      available.has(word) &&
      /^[a-z]+$/i.test(word)
    )
    .slice(0, 5);
}

function MemoryIsland({
  onBack,
  recommendedWords = []
}) {

  const [mode, setMode] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [round, setRound] = useState(0);

  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState("");

  const [completed, setCompleted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [mistakes, setMistakes] = useState(0);
  const [stars, setStars] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [independent, setIndependent] = useState(0);

  const [message, setMessage] = useState("");

  const sessionSaved = useRef(false);
  const practiceRecorded = useRef(false);
  const answerLocked = useRef(false);

  const word = questions[round];

  const savedCount = getWordMemory().filter(
    item => /^[a-z]+$/i.test(item.word)
  ).length;

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function resetRound() {

    window.speechSynthesis?.cancel();

    practiceRecorded.current = false;
    answerLocked.current = false;

    setAnswer("");
    setHint(false);
    setRevealed(false);
    setFeedback("");
    setCompleted(false);
    setMistakes(0);
    setMessage("");
  }

  function startGame(selectedMode) {

    const newQuestions = createQuestions(
      selectedMode,
      recommendedWords
    );

    if (!newQuestions.length) {

      setMessage(
        "Save some words in Smart Reader to begin your personal adventure."
      );

      return;
    }

    sessionSaved.current = false;

    setMode(selectedMode);
    setQuestions(newQuestions);
    setRound(0);
    setFinished(false);
    setStars(0);
    setAttempts(0);
    setIndependent(0);

    resetRound();
  }

  function returnToModes() {

    window.speechSynthesis?.cancel();

    setMode(null);
    setFinished(false);
    setMessage("");

    resetRound();
  }

  function speakWord() {

    if (!word) return;

    if (!("speechSynthesis" in window)) {

      setMessage(
        "Audio is not supported by this browser."
      );

      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(word);

    speech.lang = "en-IN";
    speech.rate = 0.75;

    speech.onerror = event => {

      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setMessage("Audio could not play. Try again.");
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function updateMastery(correct) {

    // Quick Adventure does not change personal mastery.

    if (mode !== "personal") return;

    if (
      practiceRecorded.current ||
      hint ||
      revealed
    ) return;

    practiceRecorded.current = true;

    try {

      const savedWord = getWordMemory().find(
        item => item.word === word
      );

      if (!savedWord) return;

      const due =
        !savedWord.nextReview ||
        new Date(savedWord.nextReview).getTime()
          <= Date.now();

      if (due) {
        recordPractice(word, "memory", correct);
      }

    } catch {

      setMessage(
        "Vocabulary progress could not be saved."
      );
    }
  }

  function finishWord(firstTryCorrect) {

    if (answerLocked.current) return;

    answerLocked.current = true;

    setCompleted(true);
    setFeedback("correct");

    setStars(previous => previous + 10);

    if (firstTryCorrect) {
      setIndependent(previous => previous + 1);
    }
  }

  function checkAnswer(event) {

    event.preventDefault();

    if (
      !answer.trim() ||
      completed ||
      answerLocked.current
    ) return;

    setAttempts(previous => previous + 1);

    const correct =
      answer.trim().toLowerCase() ===
      word.toLowerCase();

    updateMastery(correct);

    if (correct) {

      finishWord(
        mistakes === 0 && !hint && !revealed
      );

    } else {

      setMistakes(previous => previous + 1);
      setFeedback("retry");
    }
  }

  function saveSession() {

    if (sessionSaved.current) return;

    try {

      const saved = JSON.parse(
        localStorage.getItem("nb-quest-progress") ||
        "{}"
      ) || {};

      const sessions = Array.isArray(saved.sessions)
        ? saved.sessions
        : [];

      const updated = {
        ...saved,

        stars: (Number(saved.stars) || 0) + stars,

        gamesCompleted:
          (Number(saved.gamesCompleted) || 0) + 1,

        wordsCompleted:
          (Number(saved.wordsCompleted) || 0) +
          questions.length,

        sessions: [
          ...sessions,
          {
            game: "Memory Island",
            skill: "memory",
            mode,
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
        JSON.stringify(updated)
      );

      sessionSaved.current = true;

    } catch {

      setMessage(
        "Your adventure is complete, but progress could not be saved."
      );
    }
  }

  function nextQuestion() {

    if (!completed || finished) return;

    if (round === questions.length - 1) {

      window.speechSynthesis?.cancel();

      saveSession();
      setFinished(true);

      return;
    }

    setRound(previous => previous + 1);
    resetRound();
  }

  // MODE SELECTION

  if (!mode) {

    return (

      <div className="memory-island">

        <div className="memory-header">

          <button
            className="memory-outline"
            onClick={onBack}
          >
            <ArrowLeft size={20} />
            World map
          </button>

        </div>

        <section className="memory-mode-banner">

          <span className="memory-kicker">
            YOUR VOCABULARY ADVENTURE
          </span>

          <Gem size={48} />

          <h1>Memory Island</h1>

          <p>
            Every word is a treasure waiting
            to be discovered.
          </p>

        </section>

        <div className="memory-mode-heading">

          <h2>Choose your adventure</h2>

          <p>
            Learn at your own pace.
            There is no time limit.
          </p>

        </div>

        <div className="memory-mode-grid">

          <article className="memory-mode-card quick-mode">

            <div className="memory-mode-icon">
              <Zap size={32} />
            </div>

            <span className="memory-mode-tag">
              READY TO PLAY
            </span>

            <h2>Quick Adventure</h2>

            <p>
              Discover five surprise words,
              practise spelling and collect stars.
            </p>

            <div className="memory-mode-details">
              <span>5 words</span>
              <span>No preparation</span>
            </div>

            <button
              className="memory-primary"
              onClick={() => startGame("quick")}
            >
              Start adventure
              <ArrowRight size={19} />
            </button>

          </article>

          <article className="memory-mode-card personal-mode">

            <div className="memory-mode-icon">
              <BookOpen size={32} />
            </div>

            <span className="memory-mode-tag">
              MADE FOR YOU
            </span>

            <h2>My Word Adventure</h2>

            <p>
              Rediscover words from your own
              textbooks and reading activities.
            </p>

            <div className="memory-mode-details">
              <span>{savedCount} saved words</span>
              <span>Personalized practice</span>
            </div>

            <button
              className="memory-primary"
              disabled={savedCount === 0}
              onClick={() => startGame("personal")}
            >
              Practice my words
              <ArrowRight size={19} />
            </button>

            {savedCount === 0 && (

              <p className="memory-mode-note">
                Save words in Smart Reader
                to unlock this adventure.
              </p>

            )}

          </article>

        </div>

        {message && (
          <p role="status">{message}</p>
        )}

        <div className="memory-mode-footer">

          <Sparkles size={23} />

          <p>
            Every attempt helps you learn.
            Take your time and enjoy the journey.
          </p>

        </div>

      </div>
    );
  }

  // COMPLETED ADVENTURE

  if (finished) {

    return (

      <div className="memory-island">

        <section className="memory-finish">

          <div className="memory-trophy">
            <Trophy size={65} />
          </div>

          <h1>Adventure complete!</h1>

          <p>
            You discovered new treasures
            on Memory Island.
          </p>

          <div className="memory-stats">

            <div>
              <Star size={25} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </div>

            <div>
              <Gem size={25} />
              <strong>{questions.length}</strong>
              <span>Words explored</span>
            </div>

            <div>
              <Sparkles size={25} />
              <strong>{independent}</strong>
              <span>First try correct</span>
            </div>

          </div>

          {mode === "personal" && (

            <p className="memory-note">
              Eligible unassisted practice contributes
              to your Learning DNA.
            </p>

          )}

          {message && (
            <p role="status">{message}</p>
          )}

          <div className="memory-actions">

            <button
              className="memory-primary"
              onClick={() => startGame(mode)}
            >
              <RotateCcw size={19} />
              Play again
            </button>

            <button
              className="memory-outline"
              onClick={returnToModes}
            >
              Choose adventure
            </button>

            <button
              className="memory-outline"
              onClick={onBack}
            >
              World map
            </button>

          </div>

        </section>

      </div>
    );
  }

  // GAME SCREEN

  return (

    <div className="memory-island">

      <div className="memory-header">

        <button
          className="memory-outline"
          onClick={returnToModes}
        >
          <ArrowLeft size={20} />
          Adventures
        </button>

        <div className="memory-stars">
          <Star size={21} />
          {stars} stars
        </div>

      </div>

      <section className="memory-banner">

        <div>

          <span className="memory-kicker">

            {mode === "quick"
              ? "QUICK ADVENTURE"
              : "MY WORD ADVENTURE"}

          </span>

          <h1>Memory Island</h1>

          <p>
            Listen carefully and discover
            the hidden word.
          </p>

        </div>

        <div
          className="memory-landscape"
          aria-hidden="true"
        >
          <div className="memory-moon" />
          <div className="memory-wave" />
          <Gem className="memory-spark" size={45} />
        </div>

      </section>

      <div className="memory-progress">

        <p>
          Treasure {round + 1} of {questions.length}
        </p>

        <progress
          aria-label="Adventure progress"
          value={round + (completed ? 1 : 0)}
          max={questions.length}
          style={{
            width: "100%",
            accentColor: "#547866"
          }}
        />

      </div>

      <section className="memory-game">

        <div className="memory-task">

          <Gem size={32} />

          <h2>Discover the hidden word</h2>

          <p>
            Listen to the word and type its spelling.
          </p>

        </div>

        <button
          className="memory-listen"
          onClick={speakWord}
        >
          <Volume2 size={30} />
          Listen to word
        </button>

        <p className="memory-word-length">
          This word has {word.length} letters.
        </p>

        <form onSubmit={checkAnswer}>

          <input
            type="text"
            value={answer}
            aria-label="Your spelling"
            placeholder="Type the word here..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={completed || revealed}
            onChange={event => {
              setAnswer(event.target.value);
              setFeedback("");
            }}
          />

          {!completed && !revealed && (

            <button
              type="submit"
              className="memory-primary"
              disabled={!answer.trim()}
            >
              Check answer
              <ArrowRight size={19} />
            </button>

          )}

        </form>

        {!completed && !revealed && (

          <div className="memory-tools">

            <button
              className="memory-outline"
              onClick={() => setHint(true)}
            >
              <Lightbulb size={19} />
              Get a hint
            </button>

            <button
              className="memory-outline"
              onClick={() => setRevealed(true)}
            >
              <BookOpen size={19} />
              Reveal word
            </button>

          </div>

        )}

        {hint && !completed && !revealed && (

          <div className="memory-hint">

            <Lightbulb size={22} />

            The word begins with{" "}

            <strong>
              {word[0].toUpperCase()}
            </strong>

          </div>

        )}

        {revealed && !completed && (

          <div className="memory-reveal">

            <p>The word is:</p>

            <h2>{word}</h2>

            <button
              className="memory-primary"
              onClick={() => finishWord(false)}
            >
              Practise again later
            </button>

          </div>

        )}

        {feedback === "retry" && !revealed && (

          <div
            className="memory-feedback"
            role="status"
          >
            Keep going! Listen again
            and try another spelling.
          </div>

        )}

        {completed && (

          <div
            className="memory-feedback"
            role="status"
          >

            <h3>
              {revealed
                ? "Treasure explored!"
                : "Wonderful work!"}
            </h3>

            <p>Word: {word}</p>

            <p>+10 adventure stars</p>

            <button
              className="memory-primary"
              onClick={nextQuestion}
            >

              {round === questions.length - 1
                ? "Complete adventure"
                : "Next treasure"}

              <ArrowRight size={19} />

            </button>

          </div>

        )}

        {message && (
          <p role="status">{message}</p>
        )}

        <p className="memory-note">
          No rush. Learning takes practice,
          and every attempt matters.
        </p>

      </section>

    </div>
  );
}

export default MemoryIsland;
