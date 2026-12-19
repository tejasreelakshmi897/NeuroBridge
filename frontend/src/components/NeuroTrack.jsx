import { useState } from "react";

import ReadingProgress from "./ReadingProgress";

import {
  ChartNoAxesCombined,
  BookOpen,
  Brain,
  Star,
  CalendarDays,
  Trophy,
  Gamepad2,
  TrendingUp,
  Volume2,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Clock,
  CheckCircle2
} from "lucide-react";

import {
  getNeuroTrackData
} from "../utils/progressEngine";

import "../styles/NeuroTrack.css";

function NeuroTrack({ onNavigate }) {

  const [data, setData] = useState(
    getNeuroTrackData
  );

  const [activeTab, setActiveTab] =
    useState("Overview");

  const tabs = [
    "Overview",
    "Reading progress",
    "Skills",
    "Adventures",
    "Learning insights"
  ];

  const stats = [
    {
      label: "Saved words",
      value: data.totalWords,
      icon: BookOpen,
      color: "sage"
    },
    {
      label: "High-mastery words",
      value: data.masteredWords,
      icon: Brain,
      color: "mist"
    },
    {
      label: "Adventure stars",
      value: data.stars,
      icon: Star,
      color: "amber"
    },
    {
      label: "Words due for review",
      value: data.dueCount,
      icon: CalendarDays,
      color: "clay"
    }
  ];

  const maxActivity = Math.max(
    1,
    ...data.weeklyActivity.map(
      item => item.sessions
    )
  );

  // REFRESH DASHBOARD

  function refreshData() {
    setData(getNeuroTrackData());
  }

  // NAVIGATION

  function navigate(page) {

    const latestData = getNeuroTrackData();

    if (
      page === "Play" &&
      latestData.dueCount > 0 &&
      !latestData.readingProgress?.activeCycle
    ) {

      try {

        sessionStorage.setItem(
          "nb-recommended-practice",

          JSON.stringify({
            skill: "memory",
            game: "Memory Island",

            words: latestData.dueWords
              .slice(0, 5)
              .map(item => item.word)
          })
        );

      } catch {
        // NeuroQuest can still open.
      }
    }

    onNavigate?.(page);
  }

  // FORMAT DATE

  function formatDate(date) {

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "Date unavailable"
      : parsed.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        });
  }

  return (

    <div className="neurotrack">

      {/* HEADER */}

      <header className="track-header">

        <div>

          <div className="track-kicker">

            <ChartNoAxesCombined size={20} />

            YOUR LEARNING JOURNEY

          </div>

          <h1>NeuroTrack</h1>

          <p>
            Discover how far you have come,
            one little step at a time.
          </p>

        </div>

        <button
          className="track-outline"
          onClick={refreshData}
        >

          <RefreshCw size={19} />

          Refresh

        </button>

      </header>

      {/* HERO */}

      <section className="track-hero">

        <div>

          <span className="track-eyebrow">

            GROW AT YOUR OWN PACE

          </span>

          <h2>
            Progress is a journey,
            not a race.
          </h2>

          <p>
            Every word explored and every
            adventure completed is worth celebrating.
          </p>

        </div>

        <div
          className="track-hero-art"
          aria-hidden="true"
        >

          <div className="track-orbit" />

          <div className="track-hero-circle">

            <TrendingUp
              size={80}
              strokeWidth={1.4}
            />

          </div>

          <span className="track-spark one">
            ✦
          </span>

          <span className="track-spark two">
            ✧
          </span>

          <span className="track-spark three">
            ✦
          </span>

        </div>

      </section>

      {/* STATISTICS */}

      <section className="track-stats">

        {stats.map(item => {

          const Icon = item.icon;

          return (

            <article
              className={`track-stat ${item.color}`}
              key={item.label}
            >

              <Icon size={27} />

              <strong>{item.value}</strong>

              <span>{item.label}</span>

            </article>

          );
        })}

      </section>

      {/* NAVIGATION TABS */}

      <nav
        className="track-tabs"
        aria-label="Progress sections"
      >

        {tabs.map(tab => (

          <button

            key={tab}

            className={
              activeTab === tab ? "active" : ""
            }

            aria-pressed={activeTab === tab}

            onClick={() => {
              refreshData();
              setActiveTab(tab);
            }}

          >

            {tab}

          </button>

        ))}

      </nav>

      {/* READING INTERVENTION EFFECTIVENESS */}

      {activeTab === "Reading progress" && (

        data.readingProgress ? (

          <ReadingProgress
            data={data.readingProgress}
            onNavigate={onNavigate}
          />

        ) : (

          <section className="track-panel">

            <div className="track-empty">

              <BookOpen size={40} />

              <h2>
                Reading progress unavailable
              </h2>

              <p>
                Reading progress data is not available.
                Make sure the updated progress engine
                is connected.
              </p>

              <button
                className="track-primary"
                onClick={refreshData}
              >

                <RefreshCw size={20} />

                Refresh

              </button>

            </div>

          </section>

        )

      )}

      {/* OVERVIEW */}

      {activeTab === "Overview" && (

        <>

          {/* WEEKLY ACTIVITY */}

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>Your weekly activity</h2>

                <p>
                  Adventures completed in the last 7 days.
                </p>

              </div>

              <CalendarDays size={27} />

            </div>

            <div className="track-week-chart">

              {data.weeklyActivity.map(item => (

                <div
                  className="track-day"
                  key={item.date}
                >

                  <strong>{item.sessions}</strong>

                  <div className="track-bar-space">

                    <div

                      className="track-bar"

                      style={{
                        height:
                          `${item.sessions / maxActivity * 100}%`
                      }}

                      aria-hidden="true"

                    />

                  </div>

                  <span>{item.label}</span>

                </div>

              ))}

            </div>

            {data.gamesCompleted === 0 && (

              <p className="track-muted">

                Complete an adventure to start
                building your activity history.

              </p>

            )}

          </section>

          {/* READING PROGRESS SUMMARY */}

          {data.readingProgress && (

            <section className="track-panel">

              <div className="track-panel-heading">

                <div>

                  <h2>Your reading journey</h2>

                  <p>
                    Explore changes in your reading
                    after personalized practice.
                  </p>

                </div>

                <TrendingUp size={28} />

              </div>

              <div className="track-comparison">

                <article>

                  <CheckCircle2 size={29} />

                  <span>
                    Completed learning cycles
                  </span>

                  <strong>

                    {data.readingProgress.completedCycles}

                  </strong>

                </article>

                <article>

                  <TrendingUp size={29} />

                  <span>
                    Average word match change
                  </span>

                  <strong>

                    {data.readingProgress.averageChange === null

                      ? "—"

                      : `${
                          data.readingProgress.averageChange > 0
                            ? "+"
                            : ""
                        }${data.readingProgress.averageChange} pp`}

                  </strong>

                </article>

              </div>

              <p className="track-muted">

                These results describe observed changes
                between reading samples.

              </p>

              <button

                className="track-primary"

                onClick={() => {
                  refreshData();
                  setActiveTab("Reading progress");
                }}

              >

                <BookOpen size={20} />

                Explore reading progress

                <ArrowRight size={20} />

              </button>

            </section>

          )}

          {/* VOCABULARY */}

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>Your vocabulary journey</h2>

                <p>
                  See how your saved words are developing.
                </p>

              </div>

              <Brain size={27} />

            </div>

            <div className="track-mastery-summary">

              <strong>

                {data.averageMastery === null

                  ? "—"

                  : `${data.averageMastery}%`}

              </strong>

              <span>
                Average practice mastery
              </span>

            </div>

            <div className="track-mastery-bar">

              {data.masteryGroups.map(group => (

                <div

                  key={group.name}

                  style={{

                    width: data.totalWords

                      ? `${group.count / data.totalWords * 100}%`

                      : "0%",

                    background: group.color

                  }}

                  title={`${group.name}: ${group.count}`}

                />

              ))}

            </div>

            <div className="track-mastery-legend">

              {data.masteryGroups.map(group => (

                <div key={group.name}>

                  <span

                    className="track-dot"

                    style={{
                      background: group.color
                    }}

                  />

                  <span>{group.name}</span>

                  <strong>{group.count}</strong>

                </div>

              ))}

            </div>

          </section>

          {/* RECENT ACTIVITY */}

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>Recent adventures</h2>

                <p>
                  Celebrate your latest learning moments.
                </p>

              </div>

              <Clock size={26} />

            </div>

            {data.recentActivity.length === 0 ? (

              <div className="track-empty">

                <Gamepad2 size={40} />

                <p>No completed adventures yet.</p>

              </div>

            ) : (

              <div className="track-activity-list">

                {data.recentActivity.map(
                  (item, index) => (

                    <article
                      key={`${item.date}-${index}`}
                    >

                      <div className="track-activity-icon">

                        <Trophy size={23} />

                      </div>

                      <div className="track-activity-text">

                        <strong>{item.game}</strong>

                        <span>
                          {formatDate(item.date)}
                        </span>

                      </div>

                      <span className="track-earned-stars">

                        <Star size={18} />

                        +{item.stars || 0}

                      </span>

                    </article>

                  )
                )}

              </div>

            )}

          </section>

        </>

      )}

      {/* SKILLS */}

      {activeTab === "Skills" && (

        <section className="track-panel">

          <div className="track-panel-heading">

            <div>

              <h2>Your skill development</h2>

              <p>
                Practice results from your
                learning adventures.
              </p>

            </div>

            <Brain size={28} />

          </div>

          <div className="track-skill-list">

            {data.skills.map(skill => (

              <article

                className="track-skill"

                key={skill.id}

              >

                <div className="track-skill-heading">

                  <strong>{skill.name}</strong>

                  <span>

                    {skill.score === null

                      ? "Not yet measured"

                      : `${skill.score}%`}

                  </span>

                </div>

                <p>{skill.description}</p>

                {skill.score !== null && (

                  <progress

                    value={skill.score}

                    max="100"

                    aria-label={
                      `${skill.name}: ${skill.score}%`
                    }

                  />

                )}

                <div className="track-skill-bottom">

                  <span>

                    {skill.attempts} recorded results

                  </span>

                  <span>{skill.game}</span>

                </div>

              </article>

            ))}

          </div>

          <p className="track-muted">

            These are practice indicators, not
            diagnostic scores or standardized assessments.

          </p>

        </section>

      )}

      {/* GAME PERFORMANCE */}

      {activeTab === "Adventures" && (

        <>

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>Your adventures</h2>

                <p>
                  Explore your performance across
                  all six worlds.
                </p>

              </div>

              <Gamepad2 size={28} />

            </div>

            <div className="track-game-grid">

              {data.gamePerformance.map(game => (

                <article

                  className="track-game-card"

                  key={game.game}

                >

                  <Gamepad2 size={28} />

                  <h3>{game.game}</h3>

                  <div className="track-game-stat">

                    <span>Adventures</span>

                    <strong>{game.sessions}</strong>

                  </div>

                  <div className="track-game-stat">

                    <span>
                      First-try answers without hints
                    </span>

                    <strong>

                      {game.accuracy === null

                        ? "—"

                        : `${game.accuracy}%`}

                    </strong>

                  </div>

                  <div className="track-game-stat">

                    <span>Stars earned</span>

                    <strong>{game.stars}</strong>

                  </div>

                </article>

              ))}

            </div>

          </section>

          <button

            className="track-primary"

            onClick={() => onNavigate?.("Play")}

          >

            <Gamepad2 size={21} />

            Explore NeuroQuest

            <ArrowRight size={20} />

          </button>

        </>

      )}

      {/* LEARNING INSIGHTS */}

      {activeTab === "Learning insights" && (

        <>

          {/* AUDIO COMPARISON */}

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>
                  Understanding with audio support
                </h2>

                <p>
                  Comprehension practice from Story Castle.
                </p>

              </div>

              <Volume2 size={28} />

            </div>

            <div className="track-comparison">

              <article>

                <Volume2 size={29} />

                <span>Audio support used</span>

                <strong>

                  {data.audioComparison.withAudio.score === null

                    ? "—"

                    : `${data.audioComparison.withAudio.score}%`}

                </strong>

                <small>

                  {data.audioComparison.withAudio.total}

                  {" "}questions

                </small>

              </article>

              <article>

                <BookOpen size={29} />

                <span>No audio support used</span>

                <strong>

                  {data.audioComparison.withoutAudio.score === null

                    ? "—"

                    : `${data.audioComparison.withoutAudio.score}%`}

                </strong>

                <small>

                  {data.audioComparison.withoutAudio.total}

                  {" "}questions

                </small>

              </article>

            </div>

            <div className="track-information">

              <Lightbulb size={25} />

              <p>

                These results describe practice performance.
                Different stories, repeated questions and
                individual choices can affect the scores.
                They do not prove that audio caused an
                improvement.

              </p>

            </div>

          </section>

          {/* REVISION SCHEDULE */}

          <section className="track-panel">

            <div className="track-panel-heading">

              <div>

                <h2>Ready for revision</h2>

                <p>
                  Words selected by your learning algorithm.
                </p>

              </div>

              <CalendarDays size={27} />

            </div>

            {data.dueWords.length === 0 ? (

              <div className="track-empty">

                <CheckCircle2 size={40} />

                <p>
                  No saved words are currently due.
                </p>

              </div>

            ) : (

              <div className="track-review-list">

                {data.dueWords.slice(0, 10).map(item => (

                  <article key={item.word}>

                    <div>

                      <strong>{item.word}</strong>

                      <span>

                        Mastery: {item.mastery || 0}%

                      </span>

                    </div>

                    <span className="track-review-label">

                      Ready to practise

                    </span>

                  </article>

                ))}

              </div>

            )}

            {data.dueWords.length > 0 && (

              data.readingProgress?.activeCycle ? (

                <div className="track-information">

                  <Lightbulb size={25} />

                  <div>

                    <p>
                      You have an active learning cycle.
                      Continue it before starting a separate
                      vocabulary revision session.
                    </p>

                    <button

                      className="track-primary"

                      onClick={() => navigate(
                        data.readingProgress.activeCycle
                          .interventions.length > 0
                          ? "Voice"
                          : "Play"
                      )}

                    >

                      Continue learning cycle

                      <ArrowRight size={20} />

                    </button>

                  </div>

                </div>

              ) : (

                <button

                  className="track-primary"

                  onClick={() => navigate("Play")}

                >

                  Start revision

                  <ArrowRight size={20} />

                </button>

              )

            )}

          </section>

        </>

      )}

      {/* PERSONALIZED RECOMMENDATION */}

      <section className="track-insight">

        <div className="track-insight-icon">

          <Lightbulb size={34} />

        </div>

        <div className="track-insight-text">

          <span>

            YOUR NEXT LITTLE STEP

          </span>

          <h2>{data.insight.title}</h2>

          <p>{data.insight.description}</p>

          <button

            className="track-primary"

            onClick={() =>
              navigate(data.insight.page)
            }

          >

            {data.insight.action}

            <ArrowRight size={20} />

          </button>

        </div>

      </section>

      {/* ENCOURAGEMENT */}

      <section className="track-note">

        <Star size={26} />

        <p>

          Your progress belongs to you.
          These numbers are here to guide your
          learning, never to compare you with others.

        </p>

      </section>

    </div>

  );

}

export default NeuroTrack;