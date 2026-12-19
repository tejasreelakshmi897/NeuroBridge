import { useState, useEffect } from "react";

import {
  Brain,
  Compass,
  Volume2,
  ArrowRight,
  BookOpen,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Lightbulb
} from "lucide-react";

import {
  screeningQuestions,
  analyzeScreening,
  saveScreening,
  getScreening
} from "../utils/screeningEngine";

import "../styles/NeuroScreen.css";

function NeuroScreen({ onOpenGames }) {
  const [stage, setStage] = useState("intro");
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(getScreening);
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [message, setMessage] = useState("");

  const question = screeningQuestions[round];

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function startScreening() {
    setRound(0);
    setSelected(null);
    setAnswers([]);
    setAudioPlayed(false);
    setMessage("");
    setStage("questions");
  }

  function playAudio() {
    if (!("speechSynthesis" in window)) {
      setMessage(
        "Audio is unavailable. You may skip this question."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
      question.audio || question.passage
    );

    speech.lang = "en-IN";
    speech.rate = 0.75;

    speech.onend = () => {
      setAudioPlayed(true);
      setMessage("");
    };

    speech.onerror = event => {
      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setMessage(
          "Audio could not play. You may skip this question."
        );
      }
    };

    window.speechSynthesis.speak(speech);
  }

  function nextQuestion(skipped = false) {
    if (
      !skipped &&
      (
        selected === null ||
        (question.audio && !audioPlayed)
      )
    ) return;

    window.speechSynthesis?.cancel();

    const updatedAnswers = [
      ...answers,
      {
        skill: question.skill,
        selected,
        skipped,
        audioUsed: audioPlayed,
        correct:
          !skipped &&
          selected === question.answer
      }
    ];

    setAnswers(updatedAnswers);

    if (round === screeningQuestions.length - 1) {
      const report = analyzeScreening(updatedAnswers);

      setResult(report);
      setMessage("");

      try {
        saveScreening(report);
      } catch {
        setMessage("Your results could not be saved.");
      }

      setStage("results");
      return;
    }

    setRound(previous => previous + 1);
    setSelected(null);
    setAudioPlayed(false);
    setMessage("");
  }

  function openRecommendedGame(skill) {
    try {
      sessionStorage.setItem(
        "nb-recommended-practice",
        JSON.stringify({
          skill: skill.id,
          game: skill.game,
          words: []
        })
      );
    } catch {
      // Open NeuroQuest without a recommendation.
    }

    onOpenGames?.();
  }

  // INTRODUCTION

  if (stage === "intro") {
    return (
      <div className="neuroscreen">

        <section className="screen-hero">

          <div>
            <span className="screen-kicker">
              DISCOVER YOUR LEARNING STYLE
            </span>

            <h1>NeuroScreen</h1>

            <p>
              Every mind learns differently.
              Discover which activities could
              help you on your learning journey.
            </p>
          </div>

          <Brain size={110} strokeWidth={1.3} />

        </section>

        <section className="screen-panel">

          <h2>Let's discover your strengths</h2>

          <p>
            Explore six learning areas through
            twelve short activities.
          </p>

          <div className="screen-features">

            {[
              "Letter recognition",
              "Sound patterns",
              "Spelling",
              "Word decoding",
              "Spoken word recognition",
              "Comprehension"
            ].map(item => (
              <article key={item}>
                <CheckCircle2 size={24} />
                {item}
              </article>
            ))}

          </div>

          <div className="screen-note">

            <Lightbulb size={26} />

            <p>
              There is no timer, no pass or fail,
              and no need to rush. You can skip
              any activity.
            </p>

          </div>

          <button
            className="screen-primary"
            onClick={startScreening}
          >
            <Compass size={22} />
            Begin discovery
            <ArrowRight size={20} />
          </button>

          {result && (
            <button
              className="screen-outline"
              onClick={() => setStage("results")}
            >
              View previous results
            </button>
          )}

        </section>

        <p className="screen-disclaimer">
          This activity provides informal educational
          practice suggestions. It cannot diagnose dyslexia.
        </p>

      </div>
    );
  }

  // RESULTS

  if (stage === "results" && result) {
    return (
      <div className="neuroscreen">

        <section className="screen-hero">

          <div>
            <span className="screen-kicker">
              YOUR PERSONAL LEARNING JOURNEY
            </span>

            <h1>Discovery complete!</h1>

            <p>
              You explored {result.answered} of{" "}
              {result.totalQuestions} activities.
              Let's discover your next steps.
            </p>
          </div>

          <Sparkles size={100} strokeWidth={1.3} />

        </section>

        <section className="screen-panel">

          <h2>Your learning profile</h2>

          <div className="screen-results">

            {result.results.map(skill => (
              <article key={skill.id}>

                <div className="screen-result-heading">

                  <h3>{skill.name}</h3>

                  <strong>
                    {skill.score === null
                      ? "Not assessed"
                      : `${skill.correct}/${skill.total}`}
                  </strong>

                </div>

                {skill.score !== null && (
                  <progress
                    value={skill.score}
                    max={100}
                    aria-label={skill.name}
                  />
                )}

                <p>{skill.status}</p>

              </article>
            ))}

          </div>

        </section>

        <section className="screen-panel">

          <h2>Your recommended adventures</h2>

          {result.recommendations.length === 0 ? (
            <p>
              No specific practice priority was identified
              from your completed activities.
              You can explore any NeuroQuest world.
            </p>
          ) : (
            result.recommendations.map(skill => (
              <article
                className="screen-recommendation"
                key={skill.id}
              >

                <div>
                  <h3>{skill.game}</h3>
                  <p>Practise {skill.name.toLowerCase()}.</p>
                </div>

                <button
                  className="screen-primary"
                  onClick={() =>
                    openRecommendedGame(skill)
                  }
                >
                  Explore
                  <ArrowRight size={19} />
                </button>

              </article>
            ))
          )}

          <button
            className="screen-outline"
            onClick={startScreening}
          >
            <RotateCcw size={20} />
            Start again
          </button>

          {message && (
            <p role="alert">{message}</p>
          )}

        </section>

        <p className="screen-disclaimer">
          Each skill has only two activities.
          These results are preliminary practice indicators,
          not standardized literacy scores.
        </p>

      </div>
    );
  }

  // QUESTIONS

  return (
    <div className="neuroscreen">

      <section className="screen-panel">

        <div className="screen-progress-heading">

          <strong>Your discovery journey</strong>

          <span>
            {round + 1}/{screeningQuestions.length}
          </span>

        </div>

        <progress
          value={round}
          max={screeningQuestions.length}
          aria-label="Screening progress"
        />

      </section>

      <section className="screen-question">

        <span className="screen-question-label">
          ACTIVITY {round + 1}
        </span>

        <h2>{question.question}</h2>

        {question.display && (
          <div className="screen-display">
            {question.display}
          </div>
        )}

        {question.passage && (
          <div className="screen-passage">

            <BookOpen size={26} />

            <p>{question.passage}</p>

          </div>
        )}

        {(question.audio || question.passage) && (
          <button
            className="screen-listen"
            onClick={playAudio}
          >
            <Volume2 size={28} />

            {question.audio
              ? "Listen to word"
              : "Listen to passage"}
          </button>
        )}

        {message && (
          <p role="alert">{message}</p>
        )}

        <div className="screen-options">

          {question.options.map((option, index) => (
            <button
              key={index}
              className={`screen-option ${
                selected === index
                  ? "selected"
                  : ""
              }`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {option}
            </button>
          ))}

        </div>

        <div className="screen-actions">

          <button
            className="screen-outline"
            onClick={() => nextQuestion(true)}
          >
            Skip for now
          </button>

          <button
            className="screen-primary"
            disabled={
              selected === null ||
              Boolean(question.audio && !audioPlayed)
            }
            onClick={() => nextQuestion()}
          >
            {round === screeningQuestions.length - 1
              ? "View my results"
              : "Continue"}

            <ArrowRight size={20} />
          </button>

        </div>

      </section>

      <div className="screen-note">

        <Lightbulb size={25} />

        <p>
          Take your time. This is about discovering
          what helps you learn.
        </p>

      </div>

    </div>
  );
}

export default NeuroScreen;