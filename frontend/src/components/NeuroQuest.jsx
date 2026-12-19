import { useState, useRef } from "react";

import StoryCastle from "../games/StoryCastle";

import {
  Gamepad2,
  Trees,
  House,
  Mountain,
  Castle,
  Brain,
  CaseSensitive,
  Star,
  Compass,
  Trophy,
  ArrowRight,
  Sparkles,
  Target,
  CheckCircle2,
  BookOpen,
  AlertCircle
} from "lucide-react";

import WordVillage from "../games/WordVillage";
import EchoForest from "../games/EchoForest";
import SyllableMountains from "../games/SyllableMountains";
import MemoryIsland from "../games/MemoryIsland";
import LetterKingdom from "../games/LetterKingdom";

import {
  beginInterventionTracking,
  finishInterventionTracking,
  getInterventionStatus,
  getActiveCycle
} from "../utils/interventionTracker";

import {
  analyzeWordPattern
} from "../utils/learningEngine";

import "../styles/NeuroQuest.css";

const worlds = [
  {
    id: "phonics",
    name: "Echo Forest",
    description: "Discover the sounds hidden inside words.",
    skill: "Sound patterns",
    icon: Trees,
    color: "forest",
    available: true
  },
  {
    id: "letters",
    name: "Letter Kingdom",
    description: "Explore letters and their unique shapes.",
    skill: "Letter recognition",
    icon: CaseSensitive,
    color: "kingdom",
    available: true
  },
  {
    id: "spelling",
    name: "Word Village",
    description: "Build words and bring your village to life.",
    skill: "Spelling",
    icon: House,
    color: "village",
    available: true
  },
  {
    id: "decoding",
    name: "Syllable Mountains",
    description: "Break big words into smaller adventures.",
    skill: "Word decoding",
    icon: Mountain,
    color: "mountains",
    available: true
  },
  {
    id: "memory",
    name: "Memory Island",
    description: "Rediscover words from your learning journey.",
    skill: "Word recall",
    icon: Brain,
    color: "island",
    available: true
  },
  {
    id: "comprehension",
    name: "Story Castle",
    description: "Explore stories and discover their meaning.",
    skill: "Comprehension",
    icon: Castle,
    color: "castle",
    available: true
  }
];

const gameComponents = {
  phonics: EchoForest,
  letters: LetterKingdom,
  spelling: WordVillage,
  decoding: SyllableMountains,
  memory: MemoryIsland,
  comprehension: StoryCastle
};

// GET PERSONALIZED RECOMMENDATION

function getRecommendation() {
  try {
    return JSON.parse(
      sessionStorage.getItem(
        "nb-recommended-practice"
      ) || "null"
    );
  } catch {
    return null;
  }
}

// GET GAME PROGRESS

function getProgress() {
  try {
    return JSON.parse(
      localStorage.getItem(
        "nb-quest-progress"
      ) || "{}"
    ) || {};
  } catch {
    return {};
  }
}

function NeuroQuest({ onOpenVoice }) {

  const [activeGame, setActiveGame] =
    useState(null);

  const [recommendation, setRecommendation] =
    useState(getRecommendation);

  const [progress, setProgress] =
    useState(getProgress);

  const [practiceWords, setPracticeWords] =
    useState([]);

  // INTERVENTION TRACKING

  const [interventionStatus, setInterventionStatus] =
    useState(getInterventionStatus);

  const [trackingMessage, setTrackingMessage] =
    useState("");

  const [trackingError, setTrackingError] =
    useState("");

  const trackingRef = useRef(null);

  // START SELECTED GAME

  function startGame(
    world,
    selectedRecommendation = recommendation
  ) {
    if (!world?.available) return;

    setTrackingMessage("");
    setTrackingError("");

    const words =
      selectedRecommendation?.skill === world.id &&
      Array.isArray(selectedRecommendation.words)
        ? selectedRecommendation.words
        : [];

    trackingRef.current = null;

    try {
      trackingRef.current =
        beginInterventionTracking(
          world,
          selectedRecommendation
        );

    } catch (error) {
      setTrackingError(
        error.message ||
        "Unable to connect this learning cycle."
      );
    }

    setPracticeWords(words);

    setActiveGame(world.id);

    if (
      selectedRecommendation?.skill === world.id
    ) {
      sessionStorage.removeItem(
        "nb-recommended-practice"
      );

      setRecommendation(null);
    }

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  // START TARGETED INTERVENTION

  function startTargetedPractice(item) {

    const cycle = getActiveCycle();

    if (!cycle) {
      setTrackingError(
        "No active learning cycle was found."
      );

      return;
    }

    const world = worlds.find(
      (entry) =>
        entry.id === item.skill &&
        entry.available
    );

    if (!world) {
      setTrackingError(
        "This learning adventure is unavailable."
      );

      return;
    }

    const words =
      cycle.baseline.difficultWords.filter(
        (word) =>
          analyzeWordPattern(word)
            .skills.includes(item.skill)
      );

    const targetedRecommendation = {
      skill: item.skill,
      game: item.game,
      words,
      cycleId: cycle.id
    };

    startGame(
      world,
      targetedRecommendation
    );
  }

  // START ADVENTURE

  function startAdventure() {

    const recommendedWorld = worlds.find(
      (world) =>
        world.id === recommendation?.skill &&
        world.available
    );

    if (recommendedWorld) {
      startGame(recommendedWorld);
      return;
    }

    const cycle = getActiveCycle();

    if (cycle?.barriers.length) {

      const nextGame = cycle.barriers.find(
        (item) =>
          !cycle.interventions.some(
            (entry) =>
              entry.skill === item.skill
          )
      ) || cycle.barriers[0];

      startTargetedPractice(nextGame);

      return;
    }

    const defaultWorld = worlds.find(
      (world) => world.id === "spelling"
    );

    startGame(defaultWorld);
  }

  // RETURN FROM GAME

  function backToMap() {

    try {
      const result =
        finishInterventionTracking(
          trackingRef.current
        );

      if (result.recorded > 0) {
        setTrackingMessage(
          `${result.recorded} completed practice session(s) added to your learning cycle.`
        );
      }

      if (result.errors.length > 0) {
        setTrackingError(
          result.errors.join(" ")
        );
      }

    } catch (error) {
      setTrackingError(
        error.message ||
        "Unable to update your learning cycle."
      );
    }

    trackingRef.current = null;

    setActiveGame(null);

    setProgress(getProgress());

    setInterventionStatus(
      getInterventionStatus()
    );

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  // OPEN SELECTED GAME

  const ActiveGame =
    gameComponents[activeGame];

  if (ActiveGame) {
    return (
      <ActiveGame
        recommendedWords={practiceWords}
        onBack={backToMap}
      />
    );
  }

  // NEUROQUEST WORLD MAP

  return (

    <div className="neuroquest">

      {/* HEADER */}

      <header className="quest-header">

        <div className="quest-kicker">
          <Gamepad2 size={20} />
          YOUR LEARNING ADVENTURE
        </div>

        <h1>NeuroQuest</h1>

        <p>
          A universe where every mind
          has its own adventure.
        </p>

      </header>

      {/* HERO */}

      <section className="quest-hero">

        <div className="quest-hero-text">

          <span className="quest-eyebrow">
            THE QUIET UNIVERSE
          </span>

          <h2>
            Small steps.
            <br />
            Extraordinary adventures.
          </h2>

          <p>
            Explore magical worlds, practice
            your words and discover what
            makes your mind unique.
          </p>

          <button
            className="quest-gold"
            onClick={startAdventure}
          >
            <Compass size={21} />
            Start adventure
          </button>

        </div>

        <div
          className="quest-universe"
          aria-hidden="true"
        >

          <div className="quest-orbit orbit-one" />

          <div className="quest-orbit orbit-two" />

          <div className="quest-moon">
            <Compass
              size={65}
              strokeWidth={1}
            />
          </div>

          <span className="universe-star s1">✦</span>
          <span className="universe-star s2">✧</span>
          <span className="universe-star s3">✦</span>
          <span className="universe-star s4">✧</span>

          <div className="quest-planet planet-one" />

          <div className="quest-planet planet-two" />

        </div>

      </section>

      {/* STATISTICS */}

      <section className="quest-stats">

        <article>

          <Star size={25} />

          <strong>
            {progress.stars || 0}
          </strong>

          <span>Adventure stars</span>

        </article>

        <article>

          <Trophy size={25} />

          <strong>
            {progress.gamesCompleted || 0}
          </strong>

          <span>Adventures completed</span>

        </article>

        <article>

          <Sparkles size={25} />

          <strong>
            {progress.wordsCompleted || 0}
          </strong>

          <span>Words practiced</span>

        </article>

      </section>

      {/* TRACKING MESSAGES */}

      {trackingMessage && (

        <div
          className="quest-cycle-success"
          role="status"
        >

          <CheckCircle2 size={25} />

          <span>{trackingMessage}</span>

        </div>

      )}

      {trackingError && (

        <div
          className="quest-cycle-error"
          role="alert"
        >

          <AlertCircle size={25} />

          <span>{trackingError}</span>

        </div>

      )}

      {/* ACTIVE LEARNING CYCLE */}

      {interventionStatus && (

        <section className="quest-cycle">

          <div className="quest-cycle-heading">

            <div className="quest-cycle-icon">

              <Target size={30} />

            </div>

            <div>

              <span className="quest-cycle-kicker">
                PERSONALIZED LEARNING JOURNEY
              </span>

              <h2>Your learning cycle</h2>

              <p>
                Practice the skills suggested by
                your reading session.
              </p>

            </div>

          </div>

          <div className="quest-cycle-stats">

            <article>

              <span>Baseline word match</span>

              <strong>
                {interventionStatus.baselineAccuracy}%
              </strong>

            </article>

            <article>

              <span>Practice sessions completed</span>

              <strong>
                {interventionStatus.completedInterventions}
              </strong>

            </article>

            <article>

              <span>Skills practiced</span>

              <strong>
                {interventionStatus.practicedGames.length}
              </strong>

            </article>

          </div>

          <h3>Your targeted adventures</h3>

          {interventionStatus.recommendedGames.length === 0 ? (

            <p>
              No targeted practice areas were identified
              in your baseline reading.
            </p>

          ) : (

            <div className="quest-cycle-games">

              {interventionStatus.recommendedGames.map(
                (item) => {

                  const completed =
                    interventionStatus.practicedGames
                      .includes(item.game);

                  return (

                    <article
                      key={item.skill}
                      className="quest-cycle-game"
                    >

                      <div className="quest-cycle-game-icon">

                        {completed ? (

                          <CheckCircle2 size={26} />

                        ) : (

                          <Gamepad2 size={26} />

                        )}

                      </div>

                      <div className="quest-cycle-game-text">

                        <h3>{item.game}</h3>

                        <p>
                          {item.count} related words
                        </p>

                        <span>
                          {completed
                            ? "Practice completed"
                            : "Recommended practice"}
                        </span>

                      </div>

                      <button
                        className="quest-cycle-button"
                        onClick={() =>
                          startTargetedPractice(item)
                        }
                      >

                        {completed
                          ? "Practice again"
                          : "Start practice"}

                        <ArrowRight size={18} />

                      </button>

                    </article>

                  );

                }
              )}

            </div>

          )}

          {/* REASSESSMENT STATUS */}

          {interventionStatus.readyForReassessment ? (

            <div className="quest-reassessment">

              <BookOpen size={30} />

              <div>

                <h3>Practice milestone reached!</h3>

                <p>
                  You have completed targeted practice.
                  The next step is to compare your reading
                  performance using unfamiliar material.
                </p>

                {onOpenVoice && (

                  <button
                    className="quest-cycle-button"
                    onClick={onOpenVoice}
                  >
                    Return to NeuroVoice
                    <ArrowRight size={18} />
                  </button>

                )}

                <small>
                  Independent reassessment will be
                  connected in the next development step.
                </small>

              </div>

            </div>

          ) : (

            <div className="quest-cycle-tip">

              <Brain size={24} />

              <p>
                Complete a recommended adventure
                to record your first intervention.
                Take your time and enjoy learning.
              </p>

            </div>

          )}

        </section>

      )}

      {/* PERSONALIZED RECOMMENDATIONS */}

      {recommendation && (

        <section className="quest-recommended">

          <Sparkles size={30} />

          <div>

            <h3>
              Recommended by Learning DNA
            </h3>

            <p>
              {recommendation.game}
              {" — "}
              personalized practice for you.
            </p>

            <div className="quest-tags">

              {Array.isArray(recommendation.words) &&
                recommendation.words.map(
                  (word, index) => (

                    <span key={`${word}-${index}`}>
                      {word}
                    </span>

                  )
                )}

            </div>

            {!worlds.some(
              (world) =>
                world.id === recommendation.skill &&
                world.available
            ) && (

              <small>
                This activity is still being developed.
                You can explore the other available
                worlds meanwhile.
              </small>

            )}

          </div>

        </section>

      )}

      {/* WORLD MAP */}

      <section className="quest-world-section">

        <h2>Explore your worlds</h2>

        <p>
          Choose an adventure. There is no rush.
        </p>

        <div className="quest-world-grid">

          {worlds.map((world) => {

            const Icon = world.icon;

            return (

              <article
                key={world.id}
                className={`quest-world ${world.color}`}
              >

                <div className="world-landscape">

                  <span className="landscape-star ls1">
                    ✦
                  </span>

                  <span className="landscape-star ls2">
                    ✧
                  </span>

                  <span className="landscape-star ls3">
                    ✦
                  </span>

                  <div className="world-hill hill-one" />

                  <div className="world-hill hill-two" />

                  <div className="world-symbol">

                    <Icon
                      size={65}
                      strokeWidth={1.4}
                    />

                  </div>

                </div>

                <div className="world-content">

                  <span className="world-skill">
                    {world.skill}
                  </span>

                  <h3>{world.name}</h3>

                  <p>{world.description}</p>

                  <button
                    className="world-button"
                    disabled={!world.available}
                    onClick={() =>
                      startGame(world)
                    }
                  >

                    {world.available
                      ? "Explore world"
                      : "Coming soon"}

                    {world.available && (

                      <ArrowRight size={19} />

                    )}

                  </button>

                </div>

              </article>

            );

          })}

        </div>

      </section>

      {/* ENCOURAGEMENT */}

      <section className="quest-message">

        <Star size={26} />

        <div>

          <strong>
            Your adventure belongs to you.
          </strong>

          <p>
            No leaderboards. No compulsory timers.
            No comparison with other learners.
            Just your own progress.
          </p>

        </div>

      </section>

    </div>

  );
}

export default NeuroQuest;