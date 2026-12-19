
import { useState } from "react";

import {
  Heart,
  Sprout,
  BookOpen,
  Star,
  Gamepad2,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Lightbulb,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Lock,
  X
} from "lucide-react";

import {
  getParentProgress
} from "../../utils/parentProgressEngine";

import "../../styles/ChildProgress.css";

function ChildProgress({ onNavigate }) {

  const [demoMode, setDemoMode] = useState(false);

  const [data, setData] = useState(null);

  const [tab, setTab] = useState("Overview");

  const [message, setMessage] = useState("");

  function loadProgress() {

    try {

      setData(getParentProgress());

      setDemoMode(true);

      setMessage("");

    } catch {

      setMessage("Learning records could not be loaded.");

    }
  }

  function closeDemo() {

    setDemoMode(false);

    setData(null);

    setTab("Overview");

    setMessage("");
  }

  function getStatusClass(status) {

    if (status === "Doing well in practice") {
      return "cp-good";
    }

    if (status === "Developing") {
      return "cp-growing";
    }

    if (status === "May benefit from support") {
      return "cp-support";
    }

    return "cp-neutral";
  }

  const tabs = [
    "Overview",
    "Learning skills",
    "Activity",
    "Home support"
  ];

  if (!demoMode || !data) {

    return (

      <div className="cp-page">

        <section className="cp-hero">

          <div>

            <span className="cp-kicker">
              EVERY LITTLE STEP COUNTS
            </span>

            <h1>Child's Learning Journey</h1>

            <p>
              Understand learning progress and
              discover meaningful ways to help.
            </p>

          </div>

          <div className="cp-hero-icon">

            <Sprout size={48} />

          </div>

        </section>

        <section className="cp-connection">

          <div className="cp-lock">

            <Lock size={38} />

          </div>

          <h2>No child account connected</h2>

          <p>
            Secure parent-child account linking
            will be available after backend
            integration.
          </p>

          <div className="cp-demo-note">

            For development purposes, you can
            preview the learning records stored
            in this browser. These records are
            not linked to a verified child account.
            Use fictional demonstration data only.

          </div>

          <button
            className="cp-primary"
            onClick={loadProgress}
          >

            <ChartNoAxesCombined size={20} />

            Open local demonstration

          </button>

          {message && (

            <p role="status">{message}</p>

          )}

        </section>

      </div>

    );
  }

  return (

    <div className="cp-page">

      <section className="cp-hero">

        <div>

          <span className="cp-kicker">
            EVERY LITTLE STEP COUNTS
          </span>

          <h1>Child's Learning Journey</h1>

          <p>
            Celebrate learning achievements
            and understand where encouragement
            and practice can help.
          </p>

        </div>

        <div className="cp-hero-icon">

          <Sprout size={48} />

        </div>

      </section>

      <div className="cp-demo-banner">

        <ShieldCheck size={23} />

        <div>

          <strong>Local demonstration</strong>

          <p>
            Showing this browser's learning records,
            not a verified child's account.
          </p>

        </div>

        <button
          className="cp-secondary"
          onClick={closeDemo}
        >

          <X size={18} />

          Close

        </button>

      </div>

      <div className="cp-heading">

        <h2>Learning at a glance</h2>

        <button
          className="cp-secondary"
          onClick={loadProgress}
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>

      {message && (

        <p role="status">{message}</p>

      )}

      <div className="cp-stats">

        <article className="cp-stat">

          <div className="cp-icon sage">

            <BookOpen size={26} />

          </div>

          <strong>{data.totalWords}</strong>

          <h3>Words discovered</h3>

          <p>Saved for learning and revision</p>

        </article>

        <article className="cp-stat">

          <div className="cp-icon mist">

            <Gamepad2 size={26} />

          </div>

          <strong>{data.gamesCompleted}</strong>

          <h3>Learning adventures</h3>

          <p>Activities completed</p>

        </article>

        <article className="cp-stat">

          <div className="cp-icon amber">

            <Star size={26} />

          </div>

          <strong>{data.stars}</strong>

          <h3>Adventure stars</h3>

          <p>Rewards for participation</p>

        </article>

      </div>

      <nav
        className="cp-tabs"
        aria-label="Learning journey sections"
      >

        {tabs.map(item => (

          <button
            key={item}
            aria-pressed={tab === item}
            className={
              tab === item
                ? "cp-primary"
                : "cp-secondary"
            }
            onClick={() => setTab(item)}
          >

            {item}

          </button>

        ))}

      </nav>

      {/* OVERVIEW */}

      {tab === "Overview" && (

        <>

          <div className="cp-grid">

            <section className="cp-card">

              <div className="cp-icon sage">

                <Sprout size={28} />

              </div>

              <h2>Learning strengths</h2>

              <p>
                Skills showing encouraging
                results during practice.
              </p>

              {data.strengths.length === 0 ? (

                <div className="cp-empty">

                  More practice is needed before
                  identifying consistent strengths.

                </div>

              ) : (

                data.strengths.map(skill => (

                  <div
                    className="cp-strength"
                    key={skill.id}
                  >

                    <CheckCircle2 size={22} />

                    <div>

                      <strong>{skill.title}</strong>

                      <p>{skill.status}</p>

                    </div>

                  </div>

                ))

              )}

            </section>

            <section className="cp-card">

              <div className="cp-icon amber">

                <Heart size={28} />

              </div>

              <h2>Areas to nurture</h2>

              <p>
                Skills that may benefit from
                additional guided practice.
              </p>

              {data.supportAreas.length === 0 ? (

                <div className="cp-empty">

                  No additional support areas
                  identified from sufficient
                  practice records yet.

                </div>

              ) : (

                data.supportAreas.map(skill => (

                  <article
                    className="cp-support-item"
                    key={skill.id}
                  >

                    <strong>{skill.title}</strong>

                    <p>{skill.activity}</p>

                  </article>

                ))

              )}

            </section>

          </div>

          <section className="cp-card">

            <h2>Little victories</h2>

            <p>
              Recognize participation and
              learning achievements.
            </p>

            {data.milestones.length === 0 && (

              <div className="cp-empty">

                Learning milestones will appear
                after completing activities.

              </div>

            )}

            {data.milestones.map(item => (

              <article
                className="cp-milestone"
                key={item.title}
              >

                <div className="cp-icon amber">

                  <Star size={23} />

                </div>

                <div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                </div>

              </article>

            ))}

          </section>

          <section className="cp-recommendation">

            <Lightbulb size={34} />

            <div>

              <span>TODAY'S LEARNING MOMENT</span>

              <h2>

                {data.nextActivity?.title ||
                  "Enjoy reading together"}

              </h2>

              <p>

                {data.nextActivity?.activity ||
                  "Choose a short story and enjoy reading it together without time pressure."}

              </p>

              <button
                className="cp-primary"
                onClick={() =>
                  onNavigate?.("Activities")
                }
              >

                Explore home activities

                <ArrowRight size={19} />

              </button>

            </div>

          </section>

        </>

      )}

      {/* LEARNING SKILLS */}

      {tab === "Learning skills" && (

        <>

          <h2>Understanding learning skills</h2>

          <p>
            Every skill develops at a different pace.
            These indicators describe recorded practice,
            not a child's overall ability.
          </p>

          <div className="cp-grid">

            {data.skills.map(skill => (

              <article
                className="cp-card cp-skill"
                key={skill.id}
              >

                <span
                  className={
                    `cp-status ${getStatusClass(skill.status)}`
                  }
                >

                  {skill.status}

                </span>

                <h2>{skill.title}</h2>

                <p>{skill.description}</p>

                {skill.score !== null &&
                 skill.attempts >= 5 ? (

                  <>

                    <div className="cp-heading">

                      <span>Practice results</span>

                      <strong>{skill.score}%</strong>

                    </div>

                    <progress
                      className="cp-progress"
                      value={skill.score}
                      max={100}
                      aria-label={
                        `${skill.title} practice results`
                      }
                    />

                    <small>

                      Based on {skill.attempts}
                      {" recorded attempts"}

                    </small>

                  </>

                ) : (

                  <div className="cp-empty">

                    Not enough practice data
                    to summarize this skill yet.

                  </div>

                )}

                <div className="cp-home-tip">

                  <strong>Try this at home</strong>

                  <p>{skill.activity}</p>

                </div>

                <span className="cp-game">

                  <Gamepad2 size={18} />

                  {skill.game}

                </span>

              </article>

            ))}

          </div>

        </>

      )}

      {/* ACTIVITY */}

      {tab === "Activity" && (

        <>

          <section className="cp-card">

            <div className="cp-heading">

              <h2>Learning this week</h2>

              <CalendarDays size={25} />

            </div>

            <p>
              Completed learning adventures
              during the last seven days.
            </p>

            <div className="cp-week">

              {data.weeklyActivity.map((day, index) => {

                const count =
                  Number(day.sessions) || 0;

                const maximum = Math.max(
                  1,
                  ...data.weeklyActivity.map(
                    item => Number(item.sessions) || 0
                  )
                );

                const height = count / maximum * 100;

                return (

                  <div
                    className="cp-day"
                    key={index}
                  >

                    <strong>{count}</strong>

                    <div className="cp-bar-track">

                      <div
                        className="cp-bar"
                        style={{
                          height: `${height}%`
                        }}
                      />

                    </div>

                    <span>

                      {day.label ||
                        day.day ||
                        day.date ||
                        `Day ${index + 1}`}

                    </span>

                  </div>

                );
              })}

            </div>

          </section>

          <section className="cp-card">

            <h2>Recent learning adventures</h2>

            {data.recentActivity.length === 0 && (

              <div className="cp-empty">

                No completed adventures recorded yet.

              </div>

            )}

            {data.recentActivity.map((item, index) => (

              <article
                className="cp-milestone"
                key={index}
              >

                <div className="cp-icon mist">

                  <Gamepad2 size={23} />

                </div>

                <div className="cp-activity-text">

                  <h3>{item.game || "Learning activity"}</h3>

                  <p>

                    {item.date
                      ? new Date(item.date)
                          .toLocaleDateString("en-IN")
                      : "Date unavailable"}

                  </p>

                </div>

                <div className="cp-stars">

                  <Star size={19} />

                  {item.stars || 0}

                </div>

              </article>

            ))}

          </section>

        </>

      )}

      {/* HOME SUPPORT */}

      {tab === "Home support" && (

        <>

          <section className="cp-card">

            <h2>Small steps at home</h2>

            <p>
              Keep learning relaxed, manageable
              and encouraging.
            </p>

            <div className="cp-home-tip">

              <strong>Review familiar words</strong>

              <p>

                {data.dueCount > 0
                  ? `${data.dueCount} saved words are ready for revision. Choose a few at a time.`
                  : "Read a few familiar words together and revisit them another day."}

              </p>

            </div>

            <div className="cp-home-tip">

              <strong>Read together</strong>

              <p>
                Take turns reading a short passage.
                Offer help when requested and
                avoid unnecessary time pressure.
              </p>

            </div>

            <div className="cp-home-tip">

              <strong>Celebrate effort</strong>

              <p>
                Recognize useful strategies,
                persistence and individual progress.
              </p>

            </div>

            <div className="cp-home-tip">

              <strong>Stay connected</strong>

              <p>
                Discuss learning observations
                with the child's teacher and
                agree on suitable next steps.
              </p>

            </div>

            <div className="cp-actions">

              <button
                className="cp-primary"
                onClick={() =>
                  onNavigate?.("Activities")
                }
              >

                Explore activities

                <ArrowRight size={19} />

              </button>

              <button
                className="cp-secondary"
                onClick={() =>
                  onNavigate?.("Guide")
                }
              >

                Parent Guide

              </button>

            </div>

          </section>

        </>

      )}

      <section className="cp-note">

        <ShieldCheck size={27} />

        <div>

          <h3>More than a score</h3>

          <p>
            Practice results are not a diagnosis,
            intelligence score or standardized
            literacy assessment. They should be
            interpreted alongside teacher observations
            and individual learning needs.
          </p>

        </div>

      </section>

    </div>

  );
}

export default ChildProgress;
