import { useState, useEffect, useRef } from "react";

import {
  Castle,
  Crown,
  Star,
  Volume2,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  Trophy,
  RotateCcw
} from "lucide-react";

import {
  getDueWords,
  getWordMemory,
  recordPractice
} from "../utils/learningEngine";

import "../styles/LetterKingdom.css";

const letterGroups = [
  ["b", "d", "p", "q"],
  ["m", "n", "u", "w"],
  ["v", "u", "w", "y"],
  ["f", "t", "l", "i"]
];

const defaultWords = [
  "book",
  "door",
  "plant",
  "queen",
  "moon",
  "water",
  "bird",
  "garden"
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
  const savedWords = getWordMemory().map(
    item => item.word
  );

  const dueWords = getDueWords().map(
    item => item.word
  );

  const words = [...new Set([
    ...recommendedWords,
    ...dueWords,
    ...savedWords,
    ...shuffle(defaultWords)
  ])]
    .filter(word =>
      typeof word === "string" &&
      /^[a-z]+$/.test(word)
    )
    .filter(word =>
      letterGroups.some(group =>
        group.some(letter => word.includes(letter))
      )
    );

  const selectedWords = words.slice(0, 3);

  const matchingQuestions = shuffle(letterGroups)
    .slice(0, 2)
    .map((group, index) => {
      const letter = shuffle(group)[0];

      return {
        id: `letter-${index}`,
        type: index === 0 ? "match" : "listen",
        letter,
        answer: letter,
        options: shuffle(group),
        word: null
      };
    });

  const wordQuestions = selectedWords.map(
    (word, index) => {
      const positions = [...word]
        .map((letter, position) => ({
          letter,
          position
        }))
        .filter(item =>
          letterGroups.some(group =>
            group.includes(item.letter)
          )
        );

      const target = shuffle(positions)[0];

      const group = letterGroups.find(
        item => item.includes(target.letter)
      );

      return {
        id: `word-${index}`,
        type: "missing",
        word,
        letter: target.letter,
        answer: target.letter,
        display:
          word.slice(0, target.position) +
          "_" +
          word.slice(target.position + 1),
        options: shuffle(group)
      };
    }
  );

  return [
    ...matchingQuestions,
    ...wordQuestions
  ];
}

function LetterKingdom({
  onBack,
  recommendedWords = []
}) {
  const [questions, setQuestions] = useState(
    () => createQuestions(recommendedWords)
  );

  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState("");
  const [hint, setHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [stars, setStars] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [independent, setIndependent] = useState(0);

  const [audioError, setAudioError] = useState("");
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [storageError, setStorageError] = useState("");

  const sessionSaved = useRef(false);
  const answerLocked = useRef(false);

  const question = questions[round];

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speak() {
    if (!("speechSynthesis" in window)) {
      setAudioError(
        "Audio is unavailable. Use the hint to continue."
      );
      return;
    }

    setAudioError("");

    window.speechSynthesis.cancel();

    const content =
      question.type === "missing"
        ? question.word
        : `The letter ${question.letter.toUpperCase()}`;

    const speech =
      new SpeechSynthesisUtterance(content);

    speech.lang = "en-IN";
    speech.rate = 0.75;

    speech.onend = () => {
      setAudioPlayed(true);
    };

    speech.onerror = event => {
      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setAudioError(
          "Audio could not play. You can use the hint."
        );
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function selectAnswer(letter) {
    if (completed) return;

    setSelected(letter);
    setFeedback("");
  }

  function checkAnswer() {
    if (
      !selected ||
      completed ||
      answerLocked.current
    ) return;

    setAttempts(previous => previous + 1);

    if (selected !== question.answer) {
      setMistakes(previous => previous + 1);
      setFeedback("retry");
      return;
    }

    answerLocked.current = true;

    const independentAnswer =
      mistakes === 0 && !hint;

    setCompleted(true);
    setFeedback("correct");
    setStars(previous => previous + 10);

    if (independentAnswer) {
      setIndependent(previous => previous + 1);
    }

    // Only actual saved words affect Learning DNA.
    // Hint-assisted answers do not increase mastery.

    if (
      question.type === "missing" &&
      question.word &&
      !hint
    ) {
      try {
        recordPractice(
          question.word,
          "letters",
          independentAnswer
        );
      } catch {
        setStorageError(
          "Your learning progress could not be saved."
        );
      }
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

      const wordsPracticed = questions.filter(
        item => item.type === "missing"
      ).length;

      const progress = {
        ...saved,

        stars:
          (Number(saved.stars) || 0) + stars,

        gamesCompleted:
          (Number(saved.gamesCompleted) || 0) + 1,

        wordsCompleted:
          (Number(saved.wordsCompleted) || 0) +
          wordsPracticed,

        sessions: [
          ...(Array.isArray(saved.sessions)
            ? saved.sessions
            : []),

          {
            game: "Letter Kingdom",
            skill: "letters",
            date: new Date().toISOString(),
            words: wordsPracticed,
            questions: questions.length,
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

    answerLocked.current = false;

    setRound(previous => previous + 1);
    setSelected("");
    setHint(false);
    setMistakes(0);
    setFeedback("");
    setCompleted(false);
    setAudioError("");
    setAudioPlayed(false);
  }

  function playAgain() {
    window.speechSynthesis?.cancel();

    sessionSaved.current = false;
    answerLocked.current = false;

    setQuestions(
      createQuestions(recommendedWords)
    );

    setRound(0);
    setSelected("");
    setHint(false);
    setMistakes(0);
    setFeedback("");
    setCompleted(false);
    setFinished(false);
    setStars(0);
    setAttempts(0);
    setIndependent(0);
    setAudioError("");
    setAudioPlayed(false);
    setStorageError("");
  }

  // COMPLETION SCREEN

  if (finished) {
    return (
      <div className="letter-kingdom">

        <section className="kingdom-finish">

          <div className="kingdom-medallion">
            <Crown size={65} strokeWidth={1.5} />
          </div>

          <span className="kingdom-kicker">
            ADVENTURE COMPLETE
          </span>

          <h1>Your kingdom is shining!</h1>

          <p>
            Every letter you explored helped
            build your wonderful kingdom.
          </p>

          <div className="kingdom-finish-stats">

            <article>
              <Star size={25} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </article>

            <article>
              <Castle size={25} />
              <strong>{questions.length}</strong>
              <span>Challenges completed</span>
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

          <div className="kingdom-actions">

            <button
              className="kingdom-primary"
              onClick={playAgain}
            >
              <RotateCcw size={20} />
              Play again
            </button>

            <button
              className="kingdom-outline"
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

  const heading =
    question.type === "match"
      ? "Find the matching letter"
      : question.type === "listen"
        ? "Listen and find the letter"
        : "Find the missing letter";

  return (
    <div className="letter-kingdom">

      <header className="kingdom-header">

        <button
          className="kingdom-outline"
          onClick={onBack}
        >
          <ArrowLeft size={20} />
          World map
        </button>

        <div className="kingdom-stars">
          <Star size={23} fill="#e8c581" />
          {stars}
        </div>

      </header>

      {/* KINGDOM BANNER */}

      <section className="kingdom-banner">

        <div className="kingdom-banner-text">

          <span className="kingdom-kicker">
            LETTER RECOGNITION ADVENTURE
          </span>

          <h1>Letter Kingdom</h1>

          <p>
            Discover the little differences
            that make every letter special.
          </p>

        </div>

        <div
          className="kingdom-art"
          aria-hidden="true"
        >

          <div className="kingdom-moon" />

          <Castle
            size={145}
            strokeWidth={1.2}
            className="kingdom-castle"
          />

          <span className="kingdom-spark one">✦</span>
          <span className="kingdom-spark two">✧</span>
          <span className="kingdom-spark three">✦</span>

        </div>

      </section>

      {/* PROGRESS */}

      <section className="kingdom-progress">

        <div className="kingdom-progress-heading">

          <span>Build your kingdom</span>

          <strong>
            {round + 1} of {questions.length}
          </strong>

        </div>

        <div className="kingdom-checkpoints">

          {questions.map((item, index) => (
            <div
              key={item.id}
              className={`kingdom-checkpoint ${
                index < progress ? "built" : ""
              } ${
                index === round && !completed
                  ? "current"
                  : ""
              }`}
            >
              {index < progress ? (
                <CheckCircle2 size={25} />
              ) : (
                <Castle size={25} />
              )}
            </div>
          ))}

        </div>

        <progress
          value={progress}
          max={questions.length}
          aria-label="Kingdom building progress"
        />

      </section>

      {/* GAME AREA */}

      <section className="kingdom-game">

        <span className="kingdom-task">
          LETTER DISCOVERY
        </span>

        <h2>{heading}</h2>

        <p>
          {question.type === "match"
            ? "Look carefully at the letter and choose its matching shape."
            : question.type === "listen"
              ? "Listen to the letter name and choose the correct letter."
              : "Listen to the word and choose the letter that completes it."}
        </p>

        <div className="kingdom-letter-card">

          {question.type === "match" && (
            <strong className="kingdom-large-letter">
              {question.letter}
            </strong>
          )}

          {question.type === "listen" && (
            <>
              {hint || completed ? (
                <strong className="kingdom-large-letter">
                  {question.letter}
                </strong>
              ) : (
                <Volume2 size={65} />
              )}
            </>
          )}

          {question.type === "missing" && (
            <strong className="kingdom-missing-word">
              {completed
                ? question.word
                : question.display}
            </strong>
          )}

          <button
            className="kingdom-audio"
            onClick={speak}
          >
            <Volume2 size={23} />

            {question.type === "missing"
              ? "Listen to word"
              : "Listen to letter"}
          </button>

        </div>

        {audioError && (
          <p role="alert">{audioError}</p>
        )}

        <div className="kingdom-options">

          {question.options.map(letter => (
            <button
              key={letter}
              className={`kingdom-option ${
                selected === letter
                  ? "selected"
                  : ""
              } ${
                completed &&
                letter === question.answer
                  ? "correct"
                  : ""
              }`}
              disabled={completed}
              aria-pressed={selected === letter}
              onClick={() => selectAnswer(letter)}
            >
              {letter}
            </button>
          ))}

        </div>

        {!completed && (
          <button
            className="kingdom-outline"
            onClick={() => setHint(true)}
          >
            <Lightbulb size={20} />
            I need a hint
          </button>
        )}

        {hint && !completed && (
          <div className="kingdom-hint">

            <Lightbulb size={25} />

            <div>
              <strong>
                Look for the letter:
                {" "}{question.answer}
              </strong>

              <p>
                Compare its shape with
                the available choices.
              </p>
            </div>

          </div>
        )}

        {feedback === "retry" && (
          <div
            className="kingdom-feedback retry"
            role="status"
          >
            <Lightbulb size={25} />

            Good try! Take another look
            and choose a different letter.
          </div>
        )}

        {feedback === "correct" && (
          <div
            className="kingdom-feedback correct"
            role="status"
          >

            <CheckCircle2 size={25} />

            <div>
              <strong>
                Wonderful! +10 stars
              </strong>

              <p>
                You found the letter
                {" "}{question.answer}.
                Your kingdom is growing!
              </p>
            </div>

          </div>
        )}

        {storageError && (
          <p role="alert">{storageError}</p>
        )}

        {completed ? (
          <button
            className="kingdom-primary kingdom-submit"
            onClick={nextQuestion}
          >
            {round === questions.length - 1
              ? "Complete kingdom"
              : "Next challenge"}

            <ArrowRight size={21} />
          </button>
        ) : (
          <button
            className="kingdom-primary kingdom-submit"
            disabled={
              !selected ||
              (
                question.type !== "match" &&
                !audioPlayed &&
                !hint
              )
            }
            onClick={checkAnswer}
          >
            Check my answer
            <CheckCircle2 size={21} />
          </button>
        )}

      </section>

      <section className="kingdom-encouragement">

        <Crown size={27} />

        <p>
          Letters can look similar.
          Taking your time to notice their
          differences is part of learning.
        </p>

      </section>

    </div>
  );
}

export default LetterKingdom;