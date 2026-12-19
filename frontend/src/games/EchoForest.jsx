import { useState, useEffect, useRef } from "react";

import {
  Trees,
  Volume2,
  ArrowLeft,
  ArrowRight,
  Star,
  Lightbulb,
  CheckCircle2,
  Trophy,
  RotateCcw
} from "lucide-react";

import {
  getDueWords,
  recordPractice
} from "../utils/learningEngine";

import "../styles/EchoForest.css";

const questionBank = [
  {
    word: "ship",
    sound: "sh",
    position: "beginning",
    hint: "The same starting sound as shoe."
  },
  {
    word: "chair",
    sound: "ch",
    position: "beginning",
    hint: "The same starting sound as cheese."
  },
  {
    word: "think",
    sound: "th",
    position: "beginning",
    hint: "The same starting sound as thin."
  },
  {
    word: "phone",
    sound: "ph",
    position: "beginning",
    hint: "Two letters that make an f sound."
  },
  {
    word: "duck",
    sound: "ck",
    position: "end",
    hint: "Two letters that make a k sound."
  },
  {
    word: "ring",
    sound: "ng",
    position: "end",
    hint: "The same ending sound as sing."
  },
  {
    word: "flower",
    sound: "fl",
    position: "beginning",
    hint: "The same starting sounds as fly."
  },
  {
    word: "elephant",
    sound: "ph",
    position: "middle",
    hint: "Listen for the f sound."
  },
  {
    word: "brush",
    sound: "sh",
    position: "end",
    hint: "The same ending sound as fish."
  },
  {
    word: "school",
    sound: "ch",
    position: "middle",
    hint: "In this word, ch represents a k sound."
  },
  {
    word: "fish",
    sound: "sh",
    position: "end",
    hint: "The same ending sound as dish."
  },
  {
    word: "light",
    sound: "igh",
    position: "middle",
    hint: "These three letters make a long i sound."
  },
  {
    word: "book",
    sound: "oo",
    position: "middle",
    hint: "The same vowel sound as look."
  },
  {
    word: "cheese",
    sound: "ch",
    position: "beginning",
    hint: "The same starting sound as chair."
  },
  {
    word: "photosynthesis",
    sound: "ph",
    position: "beginning",
    hint: "Listen for the f sound at the start."
  }
];

const soundOptions = [
  "sh", "ch", "th", "ph",
  "ck", "ng", "fl", "igh", "oo"
];

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] =
      [result[j], result[i]];
  }

  return result;
}

function createQuestions(recommendedWords) {
  const dueWords = getDueWords().map(
    item => item.word
  );

  const preferred = new Set(
    [...recommendedWords, ...dueWords]
      .map(word => word.toLowerCase())
  );

  const personalized = questionBank.filter(
    question => preferred.has(question.word)
  );

  const remaining = shuffle(
    questionBank.filter(
      question => !preferred.has(question.word)
    )
  );

  return [...personalized, ...remaining]
    .slice(0, 5)
    .map(question => ({
      ...question,

      options: shuffle([
        question.sound,
        ...shuffle(
          soundOptions.filter(
            sound => sound !== question.sound
          )
        ).slice(0, 3)
      ])
    }));
}

function EchoForest({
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

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speakWord() {
    if (!("speechSynthesis" in window)) {
      setAudioError(
        "Audio is unavailable. Use the written hint."
      );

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
          "Audio could not play. Use the hint."
        );
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function selectSound(sound) {
    if (completed) return;

    setSelected(sound);
    setFeedback("");
  }

  function checkAnswer() {
    if (!selected || completed) return;

    setAttempts(previous => previous + 1);

    if (selected === question.sound) {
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
          "phonics",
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
            game: "Echo Forest",
            skill: "phonics",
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
    window.speechSynthesis?.cancel();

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
      <div className="echo-forest">

        <section className="echo-finish">

          <div className="echo-trophy">
            <Trophy size={65} strokeWidth={1.5} />
          </div>

          <span className="echo-kicker">
            ADVENTURE COMPLETE
          </span>

          <h1>The forest is glowing!</h1>

          <p>
            You discovered new sound patterns
            and helped the forest come to life.
          </p>

          <div className="echo-finish-stats">

            <article>
              <Star size={25} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </article>

            <article>
              <Trees size={25} />
              <strong>{questions.length}</strong>
              <span>Sounds explored</span>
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

          <div className="echo-actions">

            <button
              className="echo-primary"
              onClick={playAgain}
            >
              <RotateCcw size={20} />
              Play again
            </button>

            <button
              className="echo-outline"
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
    <div className="echo-forest">

      <header className="echo-header">

        <button
          className="echo-outline"
          onClick={onBack}
        >
          <ArrowLeft size={20} />
          World map
        </button>

        <div className="echo-stars">
          <Star size={23} fill="#e8c581" />
          {stars}
        </div>

      </header>

      <section className="echo-banner">

        <div className="echo-banner-text">

          <span className="echo-kicker">
            SOUND ADVENTURE
          </span>

          <h1>Echo Forest</h1>

          <p>
            Every sound lights up a little
            corner of the forest.
          </p>

        </div>

        <div
          className="echo-landscape"
          aria-hidden="true"
        >
          <div className="echo-moon" />

          <Trees
            size={115}
            strokeWidth={1.2}
          />

          <span className="echo-spark spark-one">
            ✦
          </span>

          <span className="echo-spark spark-two">
            ✧
          </span>

          <span className="echo-spark spark-three">
            ✦
          </span>

        </div>

      </section>

      <section className="echo-progress">

        <div>
          <span>Your forest journey</span>

          <strong>
            {round + 1} of {questions.length}
          </strong>
        </div>

        <progress
          value={round + (completed ? 1 : 0)}
          max={questions.length}
          aria-label="Forest adventure progress"
        />

      </section>

      <section className="echo-game">

        <span className="echo-task">
          LISTEN AND DISCOVER
        </span>

        <h2>Find the hidden sound</h2>

        <p>
          Listen to the word. Choose the letters
          that represent the sound at the
          {" "}<strong>{question.position}</strong>
          {" "}of the word.
        </p>

        <button
          className="echo-listen"
          onClick={speakWord}
        >
          <Volume2 size={38} />
          Listen to word
        </button>

        {audioError && (
          <p role="alert">{audioError}</p>
        )}

        <div className="echo-options">

          {question.options.map(sound => (
            <button
              key={sound}
              className={`echo-option ${
                selected === sound
                  ? "echo-selected"
                  : ""
              } ${
                completed &&
                sound === question.sound
                  ? "echo-correct"
                  : ""
              }`}
              aria-pressed={selected === sound}
              disabled={completed}
              onClick={() => selectSound(sound)}
            >
              {sound}
            </button>
          ))}

        </div>

        {!completed && (
          <button
            className="echo-hint-button"
            onClick={() => setHint(true)}
          >
            <Lightbulb size={20} />
            I need a hint
          </button>
        )}

        {hint && !completed && (
          <div className="echo-hint">

            <Lightbulb size={25} />

            <div>
              <strong>{question.word}</strong>
              <p>{question.hint}</p>
            </div>

          </div>
        )}

        {feedback === "retry" && (
          <div
            className="echo-feedback retry"
            role="status"
          >
            <Lightbulb size={25} />

            Good try! Listen again and choose
            another sound.
          </div>
        )}

        {feedback === "correct" && (
          <div
            className="echo-feedback correct"
            role="status"
          >
            <CheckCircle2 size={25} />

            <div>
              <strong>
                Wonderful! +10 stars
              </strong>

              <p>
                The word {question.word} contains
                the letter pattern {question.sound}.
              </p>
            </div>

          </div>
        )}

        {storageError && (
          <p role="alert">{storageError}</p>
        )}

        {completed ? (
          <button
            className="echo-primary echo-submit"
            onClick={nextQuestion}
          >
            {round === questions.length - 1
              ? "Finish adventure"
              : "Next sound"}

            <ArrowRight size={21} />
          </button>
        ) : (
          <button
            className="echo-primary echo-submit"
            disabled={!selected}
            onClick={checkAnswer}
          >
            Check my answer
            <CheckCircle2 size={21} />
          </button>
        )}

      </section>

      <section className="echo-encouragement">
        <Trees size={27} />

        <p>
          Just like trees, learning takes time.
          Every little step helps you grow.
        </p>
      </section>

    </div>
  );
}

export default EchoForest;