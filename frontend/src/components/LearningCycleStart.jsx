import { useState, useRef } from "react";

import {
  Brain,
  Target,
  CheckCircle2,
  Gamepad2,
  ArrowRight,
  AlertCircle
} from "lucide-react";

import {
  createBaseline
} from "../utils/effectivenessEngine";

import {
  getWordMemory,
  saveWordMemory,
  analyzeWordPattern
} from "../utils/learningEngine";

import "../styles/LearningCycleStart.css";

function LearningCycleStart({
  passage,
  transcript,
  analysis,
  assisted = false,
  onOpenGames
}) {
  const [reviewed, setReviewed] = useState(false);
  const [independent, setIndependent] = useState(false);
  const [cycle, setCycle] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const savedRef = useRef(false);

  function startCycle() {
    if (savedRef.current || saving) return;

    setError("");

    if (!reviewed) {
      setError("Please confirm that the transcript is accurate.");
      return;
    }

    if (!independent || assisted) {
      setError(
        "Complete a new reading without listening to the example or receiving reading assistance."
      );
      return;
    }

    if (analysis.totalWords < 20) {
      setError(
        "Please use a passage containing at least 20 words."
      );
      return;
    }

    setSaving(true);

    try {
      const newCycle = createBaseline({
        passage,
        transcript,
        reviewed: true,
        assisted: false
      });

      savedRef.current = true;
      setCycle(newCycle);

      try {
        const memory = getWordMemory();

        const newWords = newCycle.baseline.difficultWords
          .filter(
            (word) =>
              !memory.some((item) => item.word === word)
          )
          .map((word) => ({
            word,
            addedAt: new Date().toISOString(),
            practiceCount: 0,
            mastery: 0,
            source: "Learning Cycle"
          }));

        saveWordMemory([...memory, ...newWords]);
      } catch {
        setError(
          "Baseline saved, but word memory could not be updated."
        );
      }

    } catch (err) {
      setError(err.message || "Unable to save baseline.");
    } finally {
      setSaving(false);
    }
  }

  function openRecommendedGame(item) {
    const words = cycle.baseline.difficultWords.filter(
      (word) =>
        analyzeWordPattern(word).skills.includes(item.skill)
    );

    try {
      sessionStorage.setItem(
        "nb-recommended-practice",
        JSON.stringify({
          skill: item.skill,
          game: item.game,
          words,
          cycleId: cycle.id
        })
      );

      sessionStorage.setItem(
        "nb-active-learning-cycle",
        cycle.id
      );

      if (onOpenGames) {
        onOpenGames();
      } else {
        setError(
          "Recommendation saved. Open NeuroQuest to continue."
        );
      }
    } catch {
      setError("Unable to open recommended practice.");
    }
  }

  return (
    <section className="learning-cycle-panel">

      <div className="lc-heading">
        <div className="lc-icon">
          <Target size={28} />
        </div>

        <div>
          <span className="lc-kicker">
            YOUR PERSONALIZED LEARNING JOURNEY
          </span>

          <h2>Adaptive Learning Cycle</h2>
        </div>
      </div>

      {!cycle ? (
        <>
          <p>
            Use this reading session as a starting point.
            We will compare your performance after
            personalized practice.
          </p>

          <div className="lc-baseline">

            <div>
              <span>Reading accuracy</span>
              <strong>{analysis.accuracy}%</strong>
            </div>

            <div>
              <span>Words in passage</span>
              <strong>{analysis.totalWords}</strong>
            </div>

            <div>
              <span>Words to explore</span>
              <strong>
                {analysis.difficultWords.length}
              </strong>
            </div>

          </div>

          {analysis.totalWords < 20 && (
            <div className="lc-warning">
              <AlertCircle size={21} />

              <p>
                Choose a longer passage with at least
                20 words to begin a learning cycle.
              </p>
            </div>
          )}

          {assisted && (
            <div className="lc-warning">
              <AlertCircle size={21} />

              <p>
                You listened to this passage before
                completing the reading. Choose a new,
                unfamiliar passage for an independent
                baseline.
              </p>
            </div>
          )}

          <div className="lc-confirmations">

            <label>
              <input
                type="checkbox"
                checked={reviewed}
                onChange={(event) =>
                  setReviewed(event.target.checked)
                }
              />

              <span>
                I have reviewed the transcript and
                corrected speech recognition mistakes,
                not my actual reading mistakes.
              </span>
            </label>

            <label>
              <input
                type="checkbox"
                checked={independent}
                disabled={assisted}
                onChange={(event) =>
                  setIndependent(event.target.checked)
                }
              />

              <span>
                I read this passage independently,
                without audio examples or help
                identifying the words.
              </span>
            </label>

          </div>

          <button
            className="lc-primary"
            disabled={
              saving ||
              assisted ||
              !reviewed ||
              !independent ||
              analysis.totalWords < 20
            }
            onClick={startCycle}
          >
            <Brain size={22} />

            {saving
              ? "Saving..."
              : "Start Learning Cycle"}

            <ArrowRight size={20} />
          </button>
        </>
      ) : (
        <>
          <div className="lc-success">

            <CheckCircle2 size={30} />

            <div>
              <strong>Baseline successfully recorded!</strong>

              <p>
                Your personalized learning cycle
                has started.
              </p>
            </div>

          </div>

          <div className="lc-baseline">

            <div>
              <span>Baseline accuracy</span>
              <strong>
                {cycle.baseline.accuracy}%
              </strong>
            </div>

            <div>
              <span>Matched words</span>
              <strong>
                {cycle.baseline.correct}/
                {cycle.baseline.totalWords}
              </strong>
            </div>

            <div>
              <span>Status</span>
              <strong className="lc-status">
                Baseline saved
              </strong>
            </div>

          </div>

          <h3>Your recommended adventures</h3>

          <p>
            These suggestions are based on patterns
            in the words identified during your
            reading session.
          </p>

          {cycle.barriers.length === 0 ? (
            <div className="lc-success">
              <CheckCircle2 size={24} />

              <p>
                No omitted or substituted words were
                detected. Explore new reading material
                when you feel ready.
              </p>
            </div>
          ) : (
            <div className="lc-recommendations">

              {cycle.barriers.map((item) => (
                <article
                  className="lc-game"
                  key={item.skill}
                >
                  <div className="lc-game-icon">
                    <Gamepad2 size={26} />
                  </div>

                  <div className="lc-game-content">
                    <h3>{item.game}</h3>

                    <p>
                      Practice area: {item.skill}
                    </p>

                    <span>
                      {item.count} related words
                    </span>
                  </div>

                  <button
                    className="lc-game-button"
                    onClick={() =>
                      openRecommendedGame(item)
                    }
                  >
                    Practice
                    <ArrowRight size={18} />
                  </button>
                </article>
              ))}

            </div>
          )}

          <div className="lc-next">
            <Target size={25} />

            <div>
              <strong>What happens next?</strong>

              <p>
                Complete targeted practice. Later,
                read unfamiliar material of comparable
                difficulty to explore your progress.
              </p>
            </div>
          </div>
        </>
      )}

      {error && (
        <div className="lc-warning" role="alert">
          <AlertCircle size={22} />
          <p>{error}</p>
        </div>
      )}

      <p className="lc-note">
        This learning cycle provides educational
        feedback. Recommendations are based on
        word-pattern rules, not a medical diagnosis.
        Reading records are currently stored in
        this browser.
      </p>

    </section>
  );
}

export default LearningCycleStart;