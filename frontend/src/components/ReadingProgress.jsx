import { useState } from "react";

import {
  BookOpen,
  TrendingUp,
  Target,
  Gamepad2,
  CalendarDays,
  Brain,
  ArrowRight,
  CheckCircle2,
  Lightbulb
} from "lucide-react";

import "../styles/ReadingProgress.css";

function formatChange(value) {

  if (value === null || value === undefined) {
    return "—";
  }

  return `${value > 0 ? "+" : ""}${value} pp`;
}

function formatDate(value) {

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
}

// READING COMPARISON BAR

function ReadingBar({ label, value, color }) {

  return (

    <div className="rp-bar-row">

      <div className="rp-bar-label">

        <span>{label}</span>

        <strong>{value}%</strong>

      </div>

      <div
        className="rp-bar-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >

        <div
          className={`rp-bar-fill ${color}`}
          style={{
            width: `${Math.max(
              0,
              Math.min(100, value)
            )}%`
          }}
        />

      </div>

    </div>
  );
}

// READING HISTORY GRAPH

function ReadingGraph({ history }) {

  const records = history.slice(-6);

  return (

    <div className="rp-chart">

      <div className="rp-chart-legend">

        <span>
          <i className="rp-before-dot" />
          Before practice
        </span>

        <span>
          <i className="rp-after-dot" />
          After practice
        </span>

      </div>

      <div className="rp-chart-body">

        <div
          className="rp-chart-axis"
          aria-hidden="true"
        >

          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0%</span>

        </div>

        <div
          className="rp-chart-columns"
          style={{
            gridTemplateColumns:
              `repeat(${records.length}, minmax(0, 1fr))`
          }}
        >

          {records.map(item => (

            <div
              className="rp-chart-group"
              key={item.id}
            >

              <div className="rp-chart-bars">

                <div
                  className="rp-chart-bar before"
                  style={{
                    height: `${item.before}%`
                  }}
                  title={`Before: ${item.before}%`}
                />

                <div
                  className="rp-chart-bar after"
                  style={{
                    height: `${item.after}%`
                  }}
                  title={`After: ${item.after}%`}
                />

              </div>

              <span>{item.label}</span>

              <small>
                {item.before}% / {item.after}%
              </small>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

function ReadingProgress({ data, onNavigate }) {

  const [selectedId, setSelectedId] =
    useState(null);

  const selected = data.history.find(
    item => item.id === selectedId
  ) || data.latest;

  const active = data.activeCycle;

  const stats = [
    {
      label: "Completed learning cycles",
      value: data.completedCycles,
      icon: CheckCircle2,
      color: "sage"
    },
    {
      label: "Targeted practice sessions",
      value: data.totalInterventions,
      icon: Gamepad2,
      color: "mist"
    },
    {
      label: "Average word match change",
      value: formatChange(data.averageChange),
      icon: TrendingUp,
      color: "amber"
    },
    {
      label: "Cycles in progress",
      value: data.activeCycles,
      icon: Target,
      color: "clay"
    }
  ];

  function startRecommendedPractice(item) {

    const words = selected?.difficultWords || [];

    sessionStorage.setItem(
      "nb-recommended-practice",

      JSON.stringify({
        skill: item.skill,
        game: item.game,
        words
      })
    );

    onNavigate?.("Play");
  }

  return (

    <div className="reading-progress">

      {/* HEADER */}

      <section className="rp-hero">

        <div>

          <span className="rp-kicker">
            YOUR READING JOURNEY
          </span>

          <h2>
            Small steps, meaningful progress.
          </h2>

          <p>
            Explore how your reading performance
            changes across learning adventures.
          </p>

        </div>

        <div
          className="rp-hero-icon"
          aria-hidden="true"
        >
          <TrendingUp size={60} />
        </div>

      </section>

      {/* SUMMARY */}

      <section className="rp-stats">

        {stats.map(item => {

          const Icon = item.icon;

          return (

            <article
              key={item.label}
              className={`rp-stat ${item.color}`}
            >

              <Icon size={26} />

              <strong>{item.value}</strong>

              <span>{item.label}</span>

            </article>
          );
        })}

      </section>

      {/* ACTIVE LEARNING CYCLE */}

      {active && (

        <section className="rp-active">

          <Target size={30} />

          <div>

            <h3>
              Your current learning cycle
            </h3>

            <p>
              Baseline word match:
              {" "}
              {active.baseline.accuracy}%
            </p>

            <p>
              {active.interventions.length}
              {" "}
              targeted practice sessions completed.
            </p>

            <button
              className="rp-button"
              onClick={() =>
                onNavigate?.(
                  active.interventions.length > 0
                    ? "Voice"
                    : "Play"
                )
              }
            >

              {active.interventions.length > 0
                ? "Independent reading check"
                : "Continue targeted practice"}

              <ArrowRight size={19} />

            </button>

          </div>

        </section>

      )}

      {/* EMPTY STATE */}

      {!selected ? (

        <section className="rp-panel rp-empty">

          <BookOpen size={55} />

          <h2>
            Your reading story starts here.
          </h2>

          <p>
            Complete a reading baseline, practise
            recommended skills and return for
            an independent reading check.
          </p>

          <button
            className="rp-button"
            onClick={() =>
              onNavigate?.(
                active &&
                active.interventions.length === 0
                  ? "Play"
                  : "Voice"
              )
            }
          >

            {active
              ? "Continue learning cycle"
              : "Open NeuroVoice"}

            <ArrowRight size={20} />

          </button>

        </section>

      ) : (

        <>

          {/* PERFORMANCE GRAPH */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Reading performance</h2>

                <p>
                  Word match scores from completed
                  learning cycles.
                </p>

              </div>

              <TrendingUp size={28} />

            </div>

            <ReadingGraph history={data.history} />

            <p className="rp-muted">

              Showing up to six recent completed cycles.
              Each pair represents different reading
              passages.

            </p>

          </section>

          {/* SELECT LEARNING CYCLE */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Explore a learning cycle</h2>

                <p>
                  Review your individual reading results.
                </p>

              </div>

              <CalendarDays size={28} />

            </div>

            <label htmlFor="rp-cycle-select">
              Choose a completed learning cycle
            </label>

            <select
              id="rp-cycle-select"
              className="rp-select"
              value={selected.id}
              onChange={event =>
                setSelectedId(event.target.value)
              }
            >

              {[...data.history]
                .reverse()
                .map(item => (

                  <option
                    key={item.id}
                    value={item.id}
                  >

                    {item.label}
                    {" — "}
                    {formatDate(item.date)}

                  </option>

                ))}

            </select>

            <div className="rp-comparison">

              <ReadingBar
                label="Before practice"
                value={selected.before}
                color="before"
              />

              <ReadingBar
                label="After practice"
                value={selected.after}
                color="after"
              />

            </div>

            <div className="rp-outcome">

              <TrendingUp size={28} />

              <div>

                <span>
                  Observed word match change
                </span>

                <strong>
                  {formatChange(selected.change)}
                </strong>

                <h3>{selected.result}</h3>

                <p>{selected.interpretation}</p>

              </div>

            </div>

          </section>

          {/* READING ERROR ANALYSIS */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Understanding reading errors</h2>

                <p>
                  Compare omissions and substitutions
                  between your reading samples.
                </p>

              </div>

              <Brain size={28} />

            </div>

            <div className="rp-error-table">

              <div className="rp-error-row rp-table-head">

                <strong>Reading indicator</strong>

                <strong>Before</strong>

                <strong>After</strong>

              </div>

              {[
                {
                  label: "Passage length",
                  before: selected.wordsBefore,
                  after: selected.wordsAfter
                },
                {
                  label: "Omissions",
                  before: selected.omissionsBefore,
                  after: selected.omissionsAfter
                },
                {
                  label: "Substitutions",
                  before: selected.substitutionsBefore,
                  after: selected.substitutionsAfter
                },
                {
                  label: "Total omissions and substitutions",
                  before: selected.errorsBefore,
                  after: selected.errorsAfter
                },
                {
                  label: "Omission and substitution rate",
                  before: `${selected.errorRateBefore}%`,
                  after: `${selected.errorRateAfter}%`
                }
              ].map(item => (

                <div
                  className="rp-error-row"
                  key={item.label}
                >

                  <span>{item.label}</span>

                  <strong>{item.before}</strong>

                  <strong>{item.after}</strong>

                </div>

              ))}

            </div>

            <p className="rp-muted">

              Error rates account for differences
              in passage length, but do not account
              for all differences in reading difficulty.

            </p>

          </section>

          {/* INTERVENTION HISTORY */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Your targeted adventures</h2>

                <p>
                  Practice sessions recorded during
                  this learning cycle.
                </p>

              </div>

              <Gamepad2 size={28} />

            </div>

            <div className="rp-intervention-list">

              {selected.interventions.map(
                (item, index) => (

                  <article
                    key={item.id || index}
                  >

                    <div className="rp-game-icon">
                      <Gamepad2 size={26} />
                    </div>

                    <div>

                      <strong>{item.game}</strong>

                      <p>
                        {formatDate(item.date)}
                      </p>

                    </div>

                    <CheckCircle2 size={24} />

                  </article>

                )
              )}

            </div>

          </section>

          {/* REMAINING DIFFICULT WORDS */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Words to explore next</h2>

                <p>
                  Words identified during your
                  independent reading check.
                </p>

              </div>

              <BookOpen size={28} />

            </div>

            {selected.difficultWords.length > 0 ? (

              <div className="rp-word-tags">

                {selected.difficultWords.map(word => (

                  <span key={word}>
                    {word}
                  </span>

                ))}

              </div>

            ) : (

              <p>
                No omitted or substituted words
                were identified in this reading check.
              </p>

            )}

          </section>

          {/* ADAPTIVE RECOMMENDATIONS */}

          <section className="rp-panel">

            <div className="rp-heading">

              <div>

                <h2>Your next little step</h2>

                <p>
                  Suggestions based on your
                  selected learning cycle.
                </p>

              </div>

              <Lightbulb size={28} />

            </div>

            <p>
              {selected.nextStep?.action}
            </p>

            <div className="rp-intervention-list">

              {(selected.nextStep?.recommendations || [])
                .map(item => (

                  <article key={item.skill}>

                    <div className="rp-game-icon">
                      <Brain size={25} />
                    </div>

                    <div>

                      <strong>{item.game}</strong>

                      <p>
                        Suggested skill practice
                      </p>

                    </div>

                    <button
                      className="rp-button"
                      onClick={() =>
                        startRecommendedPractice(item)
                      }
                    >

                      Practice

                      <ArrowRight size={18} />

                    </button>

                  </article>

                ))}

            </div>

          </section>

        </>

      )}

      {/* RESPONSIBLE INTERPRETATION */}

      <section className="rp-note">

        <Lightbulb size={26} />

        <p>
          These results describe changes between
          reading samples. They are not standardized
          dyslexia assessments and cannot establish
          that a particular game caused an improvement.
          Every learner progresses differently.
        </p>

      </section>

    </div>
  );
}

export default ReadingProgress;