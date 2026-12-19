import { useState } from "react";

import {
  Dna,
  Brain,
  BookOpen,
  AudioLines,
  Puzzle,
  Pencil,
  CaseSensitive,
  BookOpenCheck,
  Gamepad2,
  ArrowRight,
  RefreshCw,
  CalendarDays,
  Sprout,
  Bookmark
} from "lucide-react";

import {
  getLearningProfile,
  getPracticeQueue,
  getRecommendations
} from "../utils/learningEngine";

import "../styles/LearningDNA.css";

const skillIcons = {
  letters: CaseSensitive,
  phonics: AudioLines,
  decoding: Puzzle,
  spelling: Pencil,
  memory: Brain,
  comprehension: BookOpenCheck
};

function LearningDNA({ onOpenGames, onOpenReader }) {
  const [version, setVersion] = useState(0);

  const profile = getLearningProfile();
  const queue = getPracticeQueue();
  const recommendations = getRecommendations();

  function openPractice(item) {
    sessionStorage.setItem(
      "nb-recommended-practice",
      JSON.stringify({
        skill: item.id,
        game: item.game,
        words: item.words.map((word) => word.word)
      })
    );

    onOpenGames?.();
  }

  return (
    <div className="learning-dna">

      <header className="dna-header">
        <div>
          <div className="dna-kicker">
            <Dna size={20} />
            YOUR UNIQUE LEARNING JOURNEY
          </div>

          <h1>Learning DNA</h1>

          <p>
            Discover how you learn, one word at a time.
          </p>
        </div>

        <button
          className="dna-icon-button"
          aria-label="Refresh learning profile"
          onClick={() => setVersion(version + 1)}
        >
          <RefreshCw size={22} />
        </button>
      </header>

      <section className="dna-hero">
        <div className="dna-hero-content">
          <span>YOUR LEARNING UNIVERSE</span>

          <h2>
            Every mind grows differently.
          </h2>

          <p>
            Your reading and practice activities help
            us recommend exercises suited to you.
          </p>

          <button
            className="dna-gold-button"
            onClick={onOpenGames}
          >
            <Gamepad2 size={21} />
            Explore practice
          </button>
        </div>

        <div className="dna-orbit" aria-hidden="true">
          <div className="dna-ring ring-one" />
          <div className="dna-ring ring-two" />
          <div className="dna-ring ring-three" />

          <div className="dna-core">
            <Dna size={65} strokeWidth={1.3} />
          </div>

          <span className="dna-star star-one">✦</span>
          <span className="dna-star star-two">✧</span>
          <span className="dna-star star-three">✦</span>
          <span className="dna-star star-four">✧</span>
        </div>
      </section>

      <section className="dna-stat-grid">
        <article className="dna-stat sage">
          <Bookmark size={25} />

          <strong>{profile.totalWords}</strong>

          <span>Saved words</span>
        </article>

        <article className="dna-stat mist">
          <CalendarDays size={25} />

          <strong>{profile.dueWords}</strong>

          <span>Ready to practice</span>
        </article>

        <article className="dna-stat amber">
          <Sprout size={25} />

          <strong>{profile.masteredWords}</strong>

          <span>High-mastery words</span>
        </article>

        <article className="dna-stat clay">
          <Brain size={25} />

          <strong>
            {profile.averageMastery === null
              ? "—"
              : `${profile.averageMastery}%`}
          </strong>

          <span>Average word mastery</span>
        </article>
      </section>

      <section className="dna-panel">
        <div className="dna-section-heading">
          <h2>Your learning skills</h2>

          <p>
            Each skill develops through practice.
            There is no need to rush.
          </p>
        </div>

        <div className="dna-skill-grid">
          {profile.skills.map((skill) => {
            const Icon = skillIcons[skill.id];

            return (
              <article
                className="dna-skill-card"
                key={skill.id}
              >
                <div className="dna-skill-icon">
                  <Icon size={26} />
                </div>

                <h3>{skill.name}</h3>

                <p>{skill.description}</p>

                <div className="dna-skill-score">
                  <span>
                    {skill.score === null
                      ? "Not assessed yet"
                      : "Practice accuracy"}
                  </span>

                  <strong>
                    {skill.score === null
                      ? "—"
                      : `${skill.score}%`}
                  </strong>
                </div>

                {skill.score !== null && (
                  <progress
                    value={skill.score}
                    max="100"
                    aria-label={`${skill.name} practice accuracy`}
                  />
                )}

                <small>
                  {skill.attempts} practice attempts
                </small>

                <small>
                  {skill.relatedWords} suggested words
                </small>
              </article>
            );
          })}
        </div>
      </section>

      <section className="dna-panel">
        <div className="dna-section-heading">
          <h2>Your personalized adventures</h2>

          <p>
            Suggested activities based on your
            saved words and revision schedule.
          </p>
        </div>

        {recommendations.length === 0 ? (
          <div className="dna-empty">
            <Sprout size={38} />

            <h3>
              {queue.length === 0
                ? "Your journey is just beginning"
                : "You're all caught up"}
            </h3>

            <p>
              {queue.length === 0
                ? "Save words in NeuroLens or NeuroVoice to receive personalized practice."
                : "No saved words are currently due for revision."}
            </p>

            <button
              className="dna-primary"
              onClick={onOpenReader}
            >
              <BookOpen size={20} />
              Open Smart Reader
            </button>
          </div>
        ) : (
          <div className="dna-recommendations">
            {recommendations.map((item) => {
              const Icon = skillIcons[item.id];

              return (
                <article
                  className="dna-recommendation"
                  key={item.id}
                >
                  <div className="dna-game-icon">
                    <Icon size={30} />
                  </div>

                  <div className="dna-game-content">
                    <h3>{item.game}</h3>

                    <p>{item.description}</p>

                    <div className="dna-word-tags">
                      {item.words.map((word) => (
                        <span key={word.word}>
                          {word.word}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    className="dna-primary"
                    onClick={() => openPractice(item)}
                  >
                    Explore
                    <ArrowRight size={19} />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="dna-panel">
        <div className="dna-section-heading">
          <h2>My Word Journey</h2>

          <p>
            Explore your saved words and their
            individual practice progress.
          </p>
        </div>

        {queue.length === 0 ? (
          <div className="dna-empty">
            <Bookmark size={32} />

            <p>Your saved words will appear here.</p>
          </div>
        ) : (
          <div className="dna-word-grid">
            {queue.map((item) => (
              <article
                className="dna-word-card"
                key={item.word}
              >
                <h3>{item.word}</h3>

                <div className="dna-word-tags">
                  {item.patterns.map((pattern) => (
                    <span key={pattern}>
                      {pattern}
                    </span>
                  ))}
                </div>

                <div className="dna-skill-score">
                  <span>Word mastery</span>

                  <strong>
                    {item.practiceCount
                      ? `${item.mastery || 0}%`
                      : "Not practiced"}
                  </strong>
                </div>

                <progress
                  value={item.mastery || 0}
                  max="100"
                  aria-label={`${item.word} mastery`}
                />

                <small>
                  {item.practiceCount || 0} attempts
                </small>

                <div className="dna-review-date">
                  <CalendarDays size={17} />

                  {!item.nextReview ||
                  new Date(item.nextReview) <= new Date()
                    ? "Ready to practice"
                    : `Next review: ${new Date(
                        item.nextReview
                      ).toLocaleDateString("en-IN")}`}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dna-note">
        <Brain size={26} />

        <div>
          <strong>
            Your learning profile is not a label.
          </strong>

          <p>
            Word patterns suggest possible practice
            activities. They do not identify or diagnose
            a learning disability. Your progress is
            measured through actual practice.
          </p>
        </div>
      </section>

    </div>
  );
}

export default LearningDNA;