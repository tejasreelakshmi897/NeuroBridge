import { useState, useEffect } from "react";

import {
  Volume2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Star,
  CheckCircle2,
  Lightbulb,
  Trophy,
  House
} from "lucide-react";

import {
  getDueWords,
  recordPractice
} from "../utils/learningEngine";

const starterWords = [
  "chair",
  "plant",
  "water",
  "school",
  "flower",
  "garden",
  "light",
  "friend"
];

function shuffleLetters(word) {
  const letters = [...word].map((letter, index) => ({
    letter,
    id: index
  }));

  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [letters[i], letters[j]] = [
      letters[j],
      letters[i]
    ];
  }

  if (
    letters.length > 1 &&
    letters.map((item) => item.letter).join("") === word
  ) {
    letters.push(letters.shift());
  }

  return letters;
}

function createWordList(recommendedWords) {
  const dueWords = getDueWords().map(
    (item) => item.word
  );

  const words = [
    ...recommendedWords,
    ...dueWords,
    ...starterWords
  ];

  return [...new Set(
    words
      .map((word) => word.toLowerCase().trim())
      .filter((word) => /^[a-z]{3,18}$/.test(word))
  )].slice(0, 5);
}

function WordVillage({
  onBack,
  recommendedWords = []
}) {
  const [words] = useState(() =>
    createWordList(recommendedWords)
  );

  const [round, setRound] = useState(0);

  const [letters, setLetters] = useState(() =>
    shuffleLetters(words[0])
  );

  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [hint, setHint] = useState(false);
  const [stars, setStars] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [audioError, setAudioError] = useState("");
  const [storageError, setStorageError] = useState("");

  const currentWord = words[round];

  const answer = selected
    .map((id) =>
      letters.find((item) => item.id === id)?.letter
    )
    .join("");

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakWord() {
    if (!("speechSynthesis" in window)) {
      setAudioError(
        "Audio is unavailable. Use the word hint instead."
      );
      return;
    }

    setAudioError("");

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(currentWord);

    speech.lang = "en-IN";
    speech.rate = 0.75;

    speech.onerror = () => {
      setAudioError(
        "Unable to play audio. You can use the hint."
      );
    };

    window.speechSynthesis.speak(speech);
  }

  function selectLetter(id) {
    if (completed || selected.includes(id)) return;

    setSelected((previous) => [...previous, id]);
    setFeedback("");
  }

  function removeLetter(index) {
    if (completed) return;

    setSelected((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setFeedback("");
  }

  function resetLetters() {
    if (completed) return;

    setSelected([]);
    setFeedback("");
  }

  function showHint() {
    setHint(true);
  }

  function checkAnswer() {
    if (
      completed ||
      selected.length !== currentWord.length
    ) {
      return;
    }

    const correct = answer === currentWord;

    setAttempts((previous) => previous + 1);

    if (correct) {
      setFeedback("correct");
      setCompleted(true);

      setStars((previous) => previous + 10);

      const independent =
        mistakes === 0 && !hint;

      if (independent) {
        setFirstTry((previous) => previous + 1);
      }

      try {
        // Only independent success increases mastery.
        // Assisted success is still rewarded in the game.
        recordPractice(
          currentWord,
          "spelling",
          independent
        );
      } catch {
        setStorageError(
          "Your progress could not be saved."
        );
      }
    } else {
      setFeedback("retry");

      setMistakes((previous) => previous + 1);
    }
  }

  function saveSession() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(
          "nb-quest-progress"
        ) || "{}"
      );

      const progress = {
        stars: (Number(saved.stars) || 0) + stars,

        gamesCompleted:
          (Number(saved.gamesCompleted) || 0) + 1,

        wordsCompleted:
          (Number(saved.wordsCompleted) || 0) +
          words.length,

        sessions: [
          ...(Array.isArray(saved.sessions)
            ? saved.sessions
            : []),

          {
            game: "Word Village",
            skill: "spelling",
            date: new Date().toISOString(),
            words: words.length,
            independentCorrect: firstTry,
            attempts,
            stars
          }
        ]
      };

      localStorage.setItem(
        "nb-quest-progress",
        JSON.stringify(progress)
      );
    } catch {
      setStorageError(
        "Your game is complete, but progress could not be saved."
      );
    }
  }

  function nextWord() {
    if (!completed || finished) return;

    if (round === words.length - 1) {
      saveSession();
      setFinished(true);
      return;
    }

    const next = round + 1;

    setRound(next);
    setLetters(shuffleLetters(words[next]));
    setSelected([]);
    setFeedback("");
    setCompleted(false);
    setHint(false);
    setMistakes(0);
    setAudioError("");
  }

  function playAgain() {
    setRound(0);
    setLetters(shuffleLetters(words[0]));
    setSelected([]);
    setFeedback("");
    setCompleted(false);
    setFinished(false);
    setHint(false);
    setStars(0);
    setAttempts(0);
    setFirstTry(0);
    setMistakes(0);
    setStorageError("");
    setAudioError("");
  }

  if (finished) {
    return (
      <div className="word-village">

        <section className="quest-finish">

          <div className="quest-trophy">
            <Trophy size={64} strokeWidth={1.5} />
          </div>

          <span className="quest-eyebrow">
            ADVENTURE COMPLETE
          </span>

          <h1>You built a wonderful village!</h1>

          <p>
            Every word you practiced helped your
            learning journey grow.
          </p>

          <div className="quest-finish-stats">

            <article>
              <Star size={26} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </article>

            <article>
              <CheckCircle2 size={26} />
              <strong>{words.length}</strong>
              <span>Words completed</span>
            </article>

            <article>
              <House size={26} />
              <strong>
                {firstTry}/{words.length}
              </strong>
              <span>Independent answers</span>
            </article>

          </div>

          {storageError && (
            <p role="alert">{storageError}</p>
          )}

          <div className="quest-finish-actions">

            <button
              className="quest-gold"
              onClick={playAgain}
            >
              <RotateCcw size={20} />
              Play again
            </button>

            <button
              className="quest-outline"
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

  return (
    <div className="word-village">

      <header className="village-header">

        <button
          className="quest-outline"
          onClick={onBack}
        >
          <ArrowLeft size={20} />
          World map
        </button>

        <div className="village-stars">
          <Star size={24} fill="#e8c581" />
          {stars}
        </div>

      </header>

      <section className="village-banner">

        <House size={44} strokeWidth={1.5} />

        <div>
          <span className="quest-eyebrow">
            SPELLING ADVENTURE
          </span>

          <h1>Word Village</h1>

          <p>
            Build words. Build your village.
          </p>
        </div>

      </section>

      <div className="village-progress">

        <div>
          <span>Your adventure</span>

          <strong>
            {round + 1} of {words.length}
          </strong>
        </div>

        <progress
          value={round + (completed ? 1 : 0)}
          max={words.length}
          aria-label="Adventure progress"
        />

      </div>

      <section className="village-game">

        <span className="village-task-label">
          LISTEN AND BUILD
        </span>

        <h2>Can you build this word?</h2>

        <p>
          Listen to the word and tap the letters
          in the correct order.
        </p>

        <button
          className="village-listen"
          onClick={speakWord}
        >
          <Volume2 size={34} />
          Listen to word
        </button>

        {audioError && (
          <p role="alert">{audioError}</p>
        )}

        <div className="village-answer">

          {[...currentWord].map((_, index) => (
            <button
              key={index}
              className={`village-slot ${
                selected[index] !== undefined
                  ? "filled"
                  : ""
              }`}
              disabled={
                completed ||
                selected[index] === undefined
              }
              aria-label={
                selected[index] !== undefined
                  ? `Remove letter ${index + 1}`
                  : `Empty letter position ${index + 1}`
              }
              onClick={() => removeLetter(index)}
            >
              {answer[index] || "·"}
            </button>
          ))}

        </div>

        <div className="village-letters">

          {letters.map((item) => (
            <button
              key={item.id}
              className="village-letter"
              disabled={
                selected.includes(item.id) ||
                completed
              }
              onClick={() => selectLetter(item.id)}
            >
              {item.letter}
            </button>
          ))}

        </div>

        {!completed && (
          <div className="village-tools">

            <button onClick={resetLetters}>
              <RotateCcw size={19} />
              Clear letters
            </button>

            <button onClick={showHint}>
              <Lightbulb size={19} />
              Show hint
            </button>

          </div>
        )}

        {hint && !completed && (
          <div className="village-hint">
            <Lightbulb size={23} />

            <div>
              <strong>Take a little look</strong>

              <p>{currentWord}</p>
            </div>
          </div>
        )}

        {feedback === "retry" && (
          <div
            className="village-feedback retry"
            role="status"
          >
            <Lightbulb size={25} />

            Almost there! You can rearrange
            the letters and try again.
          </div>
        )}

        {feedback === "correct" && (
          <div
            className="village-feedback correct"
            role="status"
          >
            <CheckCircle2 size={25} />

            Wonderful! You built the word
            {" "}{currentWord}. +10 stars!
          </div>
        )}

        {storageError && (
          <p role="alert">{storageError}</p>
        )}

        {completed ? (
          <button
            className="quest-gold village-submit"
            onClick={nextWord}
          >
            {round === words.length - 1
              ? "Finish adventure"
              : "Next word"}

            <ArrowRight size={22} />
          </button>
        ) : (
          <button
            className="quest-gold village-submit"
            disabled={
              selected.length !== currentWord.length
            }
            onClick={checkAnswer}
          >
            Check my word
            <CheckCircle2 size={22} />
          </button>
        )}

      </section>

      <div className="village-encouragement">
        <Star size={23} />

        Take your time. There is no countdown
        and no penalty for trying again.
      </div>

    </div>
  );
}

export default WordVillage;