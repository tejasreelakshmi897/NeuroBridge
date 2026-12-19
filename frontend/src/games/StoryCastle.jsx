import { useState, useEffect, useRef } from "react";

import {
  Castle,
  BookOpen,
  Volume2,
  Square,
  Star,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  Trophy,
  RotateCcw
} from "lucide-react";

import "../styles/StoryCastle.css";

const stories = [
  {
    title: "The Secret of the Garden",
    subject: "Environmental Science",
    passage:
      "Maya planted a small seed in her garden. Every morning, she watered the soil. She placed the pot near a window where it received sunlight. After a few days, a tiny green shoot appeared. Maya learned that plants need water, sunlight and suitable conditions to grow.",
    questions: [
      {
        question: "What did Maya plant?",
        options: ["A seed", "A stone", "A feather", "A shell"],
        answer: 0,
        hint: "Look at the first sentence.",
        explanation: "Maya planted a small seed in her garden."
      },
      {
        question: "Why did Maya place the pot near a window?",
        options: [
          "To hide it",
          "To keep it cold",
          "To receive sunlight",
          "To decorate the window"
        ],
        answer: 2,
        hint: "Think about what comes through a window.",
        explanation: "The window allowed the plant to receive sunlight."
      },
      {
        question: "What helped the seed grow?",
        options: [
          "Darkness alone",
          "Water and suitable growing conditions",
          "Plastic",
          "Noise"
        ],
        answer: 1,
        hint: "Think about how Maya cared for the seed.",
        explanation: "Water and suitable conditions helped the seed germinate. Sunlight supports the growing plant."
      }
    ]
  },
  {
    title: "The Journey of a Water Drop",
    subject: "Science",
    passage:
      "A small drop of water lived in a lake. When the sun warmed the lake, some water changed into water vapour and rose into the air. As the vapour cooled, it formed tiny droplets in clouds. Eventually, water returned to the ground as rain. This continuous journey is called the water cycle.",
    questions: [
      {
        question: "What warmed the water in the lake?",
        options: ["The moon", "The sun", "The wind", "The clouds"],
        answer: 1,
        hint: "Look at the second sentence.",
        explanation: "Heat from the sun warmed the lake."
      },
      {
        question: "What formed when water vapour cooled?",
        options: ["Sand", "Rocks", "Leaves", "Tiny water droplets"],
        answer: 3,
        hint: "Think about how clouds form.",
        explanation: "Cooling water vapour condensed into tiny droplets."
      },
      {
        question: "What is this continuous journey called?",
        options: [
          "The water cycle",
          "The food chain",
          "The solar system",
          "The seasons"
        ],
        answer: 0,
        hint: "Read the final sentence.",
        explanation: "The movement of water through these stages is called the water cycle."
      }
    ]
  },
  {
    title: "The Helpful Village",
    subject: "Social Studies",
    passage:
      "A village faced a shortage of clean water during summer. The villagers decided to work together. Some repaired the old well, while others collected rainwater and taught children how to save water. By sharing responsibilities, the village improved its water supply. Everyone learned the importance of cooperation.",
    questions: [
      {
        question: "What problem did the village face?",
        options: [
          "Too much food",
          "Heavy snowfall",
          "A shortage of clean water",
          "Too many trees"
        ],
        answer: 2,
        hint: "Read the beginning of the story.",
        explanation: "The village faced a shortage of clean water."
      },
      {
        question: "How did the villagers solve the problem?",
        options: [
          "They worked together",
          "They ignored it",
          "They wasted water",
          "They closed the well"
        ],
        answer: 0,
        hint: "Think about how they shared responsibilities.",
        explanation: "The villagers cooperated and shared different tasks."
      },
      {
        question: "What is the main lesson of the story?",
        options: [
          "Water is unlimited",
          "Summer never ends",
          "Everyone should work alone",
          "Cooperation helps solve problems"
        ],
        answer: 3,
        hint: "Think about what everyone learned.",
        explanation: "Working together helped the community solve its problem."
      }
    ]
  }
];

function StoryCastle({ onBack }) {
  const [story, setStory] = useState(null);
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [hint, setHint] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [listeningUsed, setListeningUsed] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [fontSize, setFontSize] = useState(21);
  const [feedback, setFeedback] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [stars, setStars] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [results, setResults] = useState([]);

  const [audioError, setAudioError] = useState("");
  const [storageError, setStorageError] = useState("");

  const sessionSaved = useRef(false);
  const answerLocked = useRef(false);

  const question = story?.questions[round];

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stopAudio() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function startStory(item) {
    stopAudio();

    sessionSaved.current = false;
    answerLocked.current = false;

    setStory(item);
    setRound(0);
    setSelected(null);
    setHint(false);
    setUsedHint(false);
    setListeningUsed(false);
    setFeedback("");
    setMistakes(0);
    setCompleted(false);
    setFinished(false);
    setStars(0);
    setAttempts(0);
    setFirstTry(0);
    setResults([]);
    setAudioError("");
    setStorageError("");
  }

  function listenToPassage() {
    if (!("speechSynthesis" in window)) {
      setAudioError(
        "Audio is unavailable in this browser. You can read the passage instead."
      );
      return;
    }

    stopAudio();
    setAudioError("");

    const speech = new SpeechSynthesisUtterance(
      story.passage
    );

    speech.lang = "en-IN";
    speech.rate = 0.8;

    speech.onstart = () => {
      setSpeaking(true);
      setListeningUsed(true);
    };

    speech.onend = () => {
      setSpeaking(false);
    };

    speech.onerror = event => {
      setSpeaking(false);

      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setAudioError("Audio could not play.");
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function checkAnswer() {
    if (
      selected === null ||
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

    const correctFirstTry =
      mistakes === 0 && !hint;

    if (correctFirstTry) {
      setFirstTry(previous => previous + 1);
    }

    setResults(previous => [
      ...previous,
      {
        question: question.question,
        firstTryCorrect: correctFirstTry,
        hintUsed: hint,
        listeningUsed: listeningUsed,
        mistakes
      }
    ]);

    setStars(previous => previous + 10);
    setCompleted(true);
    setFeedback("correct");
  }

  function saveSession() {
    if (sessionSaved.current) return;

    try {
      const saved = JSON.parse(
        localStorage.getItem("nb-quest-progress") || "{}"
      ) || {};

      const progress = {
        ...saved,

        stars:
          (Number(saved.stars) || 0) + stars,

        gamesCompleted:
          (Number(saved.gamesCompleted) || 0) + 1,

        storiesCompleted:
          (Number(saved.storiesCompleted) || 0) + 1,

        sessions: [
          ...(Array.isArray(saved.sessions)
            ? saved.sessions
            : []),

          {
            game: "Story Castle",
            skill: "comprehension",
            story: story.title,
            subject: story.subject,
            date: new Date().toISOString(),
            words: 0,
            questions: story.questions.length,
            firstTryCorrect: firstTry,
            listeningUsed,
            hintUsed: usedHint,
            attempts,
            stars,
            results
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

    if (round === story.questions.length - 1) {
      stopAudio();
      saveSession();
      setFinished(true);
      return;
    }

    answerLocked.current = false;

    setRound(previous => previous + 1);
    setSelected(null);
    setHint(false);
    setFeedback("");
    setMistakes(0);
    setCompleted(false);
  }

  function returnToStories() {
    stopAudio();
    setStory(null);
    setFinished(false);
  }

  // STORY SELECTION

  if (!story) {
    return (
      <div className="story-castle">

        <button
          className="story-outline"
          onClick={onBack}
        >
          <ArrowLeft size={20} />
          World map
        </button>

        <section className="story-banner">

          <div>
            <span className="story-kicker">
              THE LIBRARY OF WONDERS
            </span>

            <h1>Story Castle</h1>

            <p>
              Every story opens a door
              to a new world of understanding.
            </p>
          </div>

          <Castle
            size={120}
            strokeWidth={1.2}
            aria-hidden="true"
          />

        </section>

        <h2>Choose your story</h2>

        <div className="story-grid">

          {stories.map(item => (
            <article
              className="story-card"
              key={item.title}
            >

              <div className="story-book-icon">
                <BookOpen size={42} />
              </div>

              <span>{item.subject}</span>

              <h3>{item.title}</h3>

              <p>
                Short reading adventure · 3 questions
              </p>

              <button
                className="story-primary"
                onClick={() => startStory(item)}
              >
                Open story
                <ArrowRight size={20} />
              </button>

            </article>
          ))}

        </div>

        <section className="story-note">
          <Lightbulb size={26} />

          <p>
            You can read or listen to any story.
            Both are valuable ways to learn.
          </p>
        </section>

      </div>
    );
  }

  // COMPLETION SCREEN

  if (finished) {
    return (
      <div className="story-castle">

        <section className="story-finish">

          <div className="story-medallion">
            <Trophy size={65} />
          </div>

          <span className="story-kicker">
            ADVENTURE COMPLETE
          </span>

          <h1>Another story discovered!</h1>

          <p>
            You explored a new world
            and discovered its meaning.
          </p>

          <div className="story-stats">

            <article>
              <Star size={25} />
              <strong>{stars}</strong>
              <span>Stars earned</span>
            </article>

            <article>
              <CheckCircle2 size={25} />

              <strong>
                {firstTry}/{story.questions.length}
              </strong>

              <span>First-try answers without hints</span>
            </article>

            <article>
              <BookOpen size={25} />
              <strong>1</strong>
              <span>Story completed</span>
            </article>

          </div>

          <div className="story-summary">

            <h3>Your learning approach</h3>

            <p>
              {listeningUsed
                ? "You used audio support while exploring this story."
                : "You explored this story without using audio."}
            </p>

            <p>
              {usedHint
                ? "You also used helpful hints."
                : "You completed the questions without hints."}
            </p>

          </div>

          {storageError && (
            <p role="alert">{storageError}</p>
          )}

          <div className="story-actions">

            <button
              className="story-primary"
              onClick={returnToStories}
            >
              <BookOpen size={20} />
              Explore another story
            </button>

            <button
              className="story-outline"
              onClick={() => startStory(story)}
            >
              <RotateCcw size={20} />
              Read again
            </button>

            <button
              className="story-outline"
              onClick={onBack}
            >
              World map
            </button>

          </div>

        </section>

      </div>
    );
  }

  // READING AND QUESTION AREA

  return (
    <div className="story-castle">

      <header className="story-header">

        <button
          className="story-outline"
          onClick={returnToStories}
        >
          <ArrowLeft size={20} />
          Stories
        </button>

        <div className="story-stars">
          <Star size={22} fill="#e8c581" />
          {stars}
        </div>

      </header>

      <section className="story-banner">

        <div>
          <span className="story-kicker">
            {story.subject}
          </span>

          <h1>{story.title}</h1>

          <p>Read, listen and discover.</p>
        </div>

        <BookOpen
          size={100}
          strokeWidth={1.3}
          aria-hidden="true"
        />

      </section>

      <section className="story-reader">

        <div className="story-reader-header">

          <h2>Your story</h2>

          <div className="story-font-controls">

            <button
              className="story-outline"
              aria-label="Decrease text size"
              disabled={fontSize <= 18}
              onClick={() =>
                setFontSize(size => Math.max(18, size - 2))
              }
            >
              A-
            </button>

            <button
              className="story-outline"
              aria-label="Increase text size"
              disabled={fontSize >= 32}
              onClick={() =>
                setFontSize(size => Math.min(32, size + 2))
              }
            >
              A+
            </button>

          </div>

        </div>

        <p
          className="story-passage"
          style={{ fontSize: `${fontSize}px` }}
        >
          {story.passage}
        </p>

        <button
          className="story-primary"
          onClick={speaking ? stopAudio : listenToPassage}
        >
          {speaking ? (
            <Square size={20} />
          ) : (
            <Volume2 size={22} />
          )}

          {speaking ? "Stop audio" : "Listen to story"}
        </button>

        {audioError && (
          <p role="alert">{audioError}</p>
        )}

      </section>

      <section className="story-question">

        <div className="story-progress-heading">

          <span>Discover the meaning</span>

          <strong>
            {round + 1} of {story.questions.length}
          </strong>

        </div>

        <progress
          value={round + (completed ? 1 : 0)}
          max={story.questions.length}
          aria-label="Story progress"
        />

        <h2>{question.question}</h2>

        <div className="story-options">

          {question.options.map((option, index) => (
            <button
              key={index}
              className={`story-option ${
                selected === index ? "selected" : ""
              } ${
                completed && index === question.answer
                  ? "correct"
                  : ""
              }`}
              aria-pressed={selected === index}
              disabled={completed}
              onClick={() => {
                setSelected(index);
                setFeedback("");
              }}
            >

              <span className="story-option-letter">
                {String.fromCharCode(65 + index)}
              </span>

              <span>{option}</span>

            </button>
          ))}

        </div>

        {!completed && (
          <button
            className="story-outline"
            onClick={() => {
              setHint(true);
              setUsedHint(true);
            }}
          >
            <Lightbulb size={20} />
            Give me a hint
          </button>
        )}

        {hint && !completed && (
          <div className="story-hint">
            <Lightbulb size={24} />
            <p>{question.hint}</p>
          </div>
        )}

        {feedback === "retry" && (
          <div className="story-feedback retry" role="status">
            <Lightbulb size={24} />

            <p>
              Good try! Revisit the story
              and choose another answer.
            </p>
          </div>
        )}

        {feedback === "correct" && (
          <div className="story-feedback correct" role="status">

            <CheckCircle2 size={25} />

            <div>
              <strong>Wonderful! +10 stars</strong>
              <p>{question.explanation}</p>
            </div>

          </div>
        )}

        {completed ? (
          <button
            className="story-primary"
            onClick={nextQuestion}
          >
            {round === story.questions.length - 1
              ? "Complete story"
              : "Next question"}

            <ArrowRight size={20} />
          </button>
        ) : (
          <button
            className="story-primary"
            disabled={selected === null}
            onClick={checkAnswer}
          >
            Check my answer
            <CheckCircle2 size={20} />
          </button>
        )}

      </section>

      <section className="story-note">

        <BookOpen size={26} />

        <p>
          Understanding matters more than reading speed.
          Take your time and revisit the story whenever you need.
        </p>

      </section>

    </div>
  );
}

export default StoryCastle;