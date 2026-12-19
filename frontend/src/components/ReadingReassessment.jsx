import { useState } from "react";

import {
  BookOpen,
  Target,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Brain
} from "lucide-react";

import {
  completeReassessment,
  getNextIntervention
} from "../utils/effectivenessEngine";

import {
  getActiveCycle
} from "../utils/interventionTracker";

import "../styles/ReadingReassessment.css";

function ReadingReassessment({
  passage,
  transcript,
  analysis,
  assisted = false,
  onOpenGames
}) {
  const [cycle] = useState(getActiveCycle);

  const [reviewed, setReviewed] = useState(false);
  const [independent, setIndependent] = useState(false);
  const [comparable, setComparable] = useState(false);

  const [completed, setCompleted] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!cycle) return null;

  const ready = cycle.interventions.length > 0;

  function submitReassessment() {
    if (saving || completed) return;

    setError("");

    if (!reviewed || !independent || !comparable) {
      setError("Please complete all confirmations.");
      return;
    }

    if (assisted) {
      setError(
        "Choose unfamiliar material and read without audio assistance."
      );
      return;
    }

    setSaving(true);

    try {
      const result = completeReassessment(
        cycle.id,
        {
          passage,
          transcript,
          reviewed: true,
          assisted: false,
          comparableMaterial: true
        }
      );

      setCompleted(result);

      sessionStorage.removeItem(
        "nb-active-learning-cycle"
      );

      sessionStorage.removeItem(
        "nb-recommended-practice"
      );

    } catch (err) {
      setError(
        err.message || "Unable to save reassessment."
      );
    } finally {
      setSaving(false);
    }
  }

  const outcome = completed?.outcome;

  const nextStep = completed
    ? getNextIntervention(completed)
    : null;

  return (
    <section className="reassessment-panel">

      <div className="ra-heading">

        <div className="ra-icon">
          <Target size={30} />
        </div>

        <div>
          <span className="ra-kicker">
            YOUR LEARNING JOURNEY
          </span>

          <h2>Independent Reading Check</h2>
        </div>

      </div>

      {!completed ? (
        <>

          <p>
            Discover how your reading performance
            has changed after personalized practice.
          </p>

          <div className="ra-stats">

            <article>
              <span>Baseline word match</span>
              <strong>
                {cycle.baseline.accuracy}%
              </strong>
            </article>

            <article>
              <span>Practice sessions</span>
              <strong>
                {cycle.interventions.length}
              </strong>
            </article>

            <article>
              <span>Current word match</span>
              <strong>
                {analysis.accuracy}%
              </strong>
            </article>

          </div>

          {!ready ? (
            <div className="ra-notice">

              <Brain size={25} />

              <div>
                <strong>
                  Continue your learning adventure
                </strong>

                <p>
                  Complete a recommended NeuroQuest
                  activity before reassessment.
                </p>

                {onOpenGames && (
                  <button
                    className="ra-button"
                    onClick={onOpenGames}
                  >
                    Open NeuroQuest
                    <ArrowRight size={18} />
                  </button>
                )}
              </div>

            </div>
          ) : (
            <>

              <div className="ra-original">

                <h3>Your original passage</h3>

                <p>{cycle.baseline.passage}</p>

                <small>
                  Do not reuse this passage for
                  reassessment.
                </small>

              </div>

              <div className="ra-confirmations">

                <label>
                  <input
                    type="checkbox"
                    checked={reviewed}
                    onChange={(event) =>
                      setReviewed(event.target.checked)
                    }
                  />

                  <span>
                    I corrected speech recognition
                    mistakes without changing my
                    actual reading mistakes.
                  </span>
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={independent}
                    disabled={assisted}
                    onChange={(event) =>
                      setIndependent(
                        event.target.checked
                      )
                    }
                  />

                  <span>
                    I completed this reading
                    independently.
                  </span>
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={comparable}
                    onChange={(event) =>
                      setComparable(
                        event.target.checked
                      )
                    }
                  />

                  <span>
                    This passage is unfamiliar and
                    has comparable reading difficulty
                    to the original passage.
                  </span>
                </label>

              </div>

              {assisted && (
                <div className="ra-error">
                  <AlertCircle size={22} />

                  Choose a new passage without
                  listening to its audio example.
                </div>
              )}

              <button
                className="ra-button"
                disabled={
                  saving ||
                  assisted ||
                  !reviewed ||
                  !independent ||
                  !comparable
                }
                onClick={submitReassessment}
              >
                <Target size={21} />

                {saving
                  ? "Comparing..."
                  : "Compare My Progress"}

                <ArrowRight size={19} />
              </button>

            </>
          )}

        </>
      ) : (
        <>

          <div className="ra-success">

            <CheckCircle2 size={30} />

            <div>
              <strong>
                Learning cycle completed!
              </strong>

              <p>
                Every practice session is a step
                in your learning journey.
              </p>
            </div>

          </div>

          <h3>Your reading comparison</h3>

          <div className="ra-comparison">

            <div className="ra-bar-row">

              <div>
                <span>Before practice</span>

                <strong>
                  {outcome.accuracyBefore}%
                </strong>
              </div>

              <div className="ra-bar-track">
                <div
                  className="ra-bar-before"
                  style={{
                    width:
                      `${outcome.accuracyBefore}%`
                  }}
                />
              </div>

            </div>

            <div className="ra-bar-row">

              <div>
                <span>After practice</span>

                <strong>
                  {outcome.accuracyAfter}%
                </strong>
              </div>

              <div className="ra-bar-track">
                <div
                  className="ra-bar-after"
                  style={{
                    width:
                      `${outcome.accuracyAfter}%`
                  }}
                />
              </div>

            </div>

          </div>

          <div className="ra-stats">

            <article>
              <span>Word match change</span>

              <strong>
                {outcome.accuracyChange > 0
                  ? "+"
                  : ""}
                {outcome.accuracyChange} pp
              </strong>
            </article>

            <article>
              <span>Errors before</span>

              <strong>
                {outcome.errorsBefore}
              </strong>
            </article>

            <article>
              <span>Errors after</span>

              <strong>
                {outcome.errorsAfter}
              </strong>
            </article>

          </div>

          <div className="ra-notice">

            <TrendingUp size={28} />

            <div>
              <h3>{outcome.result}</h3>

              <p>{outcome.interpretation}</p>
            </div>

          </div>

          <h3>Your next learning step</h3>

          <p>{nextStep.action}</p>

          {nextStep.recommendations.length > 0 && (
            <div className="ra-recommendations">

              {nextStep.recommendations.map(
                (item) => (
                  <article key={item.skill}>

                    <BookOpen size={24} />

                    <div>
                      <strong>{item.game}</strong>

                      <p>
                        {item.count} related words
                      </p>
                    </div>

                  </article>
                )
              )}

            </div>
          )}

          {onOpenGames && (
            <button
              className="ra-button"
              onClick={onOpenGames}
            >
              Continue Learning
              <ArrowRight size={19} />
            </button>
          )}

        </>
      )}

      {error && (
        <div className="ra-error" role="alert">
          <AlertCircle size={22} />
          {error}
        </div>
      )}

      <p className="ra-disclaimer">
        This comparison describes changes between
        reading samples. It is not a clinical
        assessment or proof that practice caused
        the observed change.
      </p>

    </section>
  );
}

export default ReadingReassessment;