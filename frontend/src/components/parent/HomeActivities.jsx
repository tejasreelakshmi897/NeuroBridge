

import { useEffect, useState } from "react";

import {
  House,
  Heart,
  BookOpen,
  Brain,
  Ear,
  Pencil,
  Puzzle,
  Sprout,
  Clock,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Square,
  CheckCircle2,
  CalendarDays,
  NotebookPen,
  Lightbulb,
  Trash2,
  ShieldCheck,
  Sparkles
} from "lucide-react";

import {
  HOME_ACTIVITIES,
  getHomeJournal,
  saveHomeActivity,
  deleteHomeActivity,
  getHomeRecommendations
} from "../../utils/homeActivityEngine";

import "../../styles/HomeActivities.css";

const icons = {
  letters: Puzzle,
  phonics: Ear,
  spelling: Pencil,
  decoding: Sparkles,
  memory: Brain,
  comprehension: BookOpen
};

function HomeActivities() {
  const [tab, setTab] = useState("Activities");

  const [journal, setJournal] =
    useState(getHomeJournal);

  const [selected, setSelected] = useState(null);

  const [step, setStep] = useState(0);

  const [wordIndex, setWordIndex] = useState(0);

  const [showAnswers, setShowAnswers] =
    useState([]);

  const [experience, setExperience] =
    useState("");

  const [notes, setNotes] = useState("");

  const [finished, setFinished] =
    useState(false);

  const [message, setMessage] = useState("");

  const [personalized, setPersonalized] =
    useState(false);

  const [recommendations, setRecommendations] =
    useState([]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speak(text) {
    if (!window.speechSynthesis) {
      setMessage(
        "Audio is unavailable in this browser."
      );
      return;
    }

    window.speechSynthesis.cancel();

    const speech =
      new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 0.8;

    window.speechSynthesis.speak(speech);
  }

  function stopAudio() {
    window.speechSynthesis?.cancel();
  }

  function enableRecommendations() {
    try {
      setRecommendations(
        getHomeRecommendations()
      );

      setPersonalized(true);
      setMessage("");
    } catch {
      setMessage(
        "Personalized recommendations are unavailable."
      );
    }
  }

  function openActivity(activity) {
    stopAudio();

    setSelected(activity);
    setStep(0);
    setWordIndex(0);
    setExperience("");
    setNotes("");
    setShowAnswers([]);
    setFinished(false);
    setMessage("");

    window.scrollTo(0, 0);
  }

  function goBack() {
    stopAudio();
    setSelected(null);
    setFinished(false);
    setMessage("");

    window.scrollTo(0, 0);
  }

  function completeActivity() {
    if (!experience) {
      setMessage(
        "Please select how the activity went."
      );
      return;
    }

    try {
      saveHomeActivity({
        activityId: selected.id,
        experience,
        notes
      });

      setJournal(getHomeJournal());
      setFinished(true);
      setMessage("");

      stopAudio();
      window.scrollTo(0, 0);
    } catch {
      setMessage(
        "Unable to save the activity. Please try again."
      );
    }
  }

  function removeEntry(id) {
    if (!window.confirm(
      "Delete this journal entry?"
    )) {
      return;
    }

    try {
      deleteHomeActivity(id);
      setJournal(getHomeJournal());
    } catch {
      setMessage("Unable to delete the entry.");
    }
  }

  function toggleAnswer(index) {
    setShowAnswers(previous =>
      previous.includes(index)
        ? previous.filter(item => item !== index)
        : [...previous, index]
    );
  }

  function nextWord() {
    setWordIndex(previous =>
      (previous + 1) % selected.words.length
    );
  }

  function previousWord() {
    setWordIndex(previous =>
      (
        previous - 1 + selected.words.length
      ) % selected.words.length
    );
  }

  const uniqueActivities = new Set(
    journal.map(item => item.activityId)
  ).size;

  const learningDays = new Set(
    journal.map(item =>
      new Date(item.date).toLocaleDateString("en-IN")
    )
  ).size;

  function renderCard(activity, recommended = false) {
    const Icon = icons[activity.skill] || BookOpen;

    return (
      <article
        className="ha-activity-card"
        key={activity.id}
      >
        <div className="ha-card-top">

          <div className={`ha-icon ${activity.color}`}>
            <Icon size={29} />
          </div>

          {recommended && (
            <span className="ha-tag">
              Suggested activity
            </span>
          )}

        </div>

        <span className="ha-category">
          {activity.category}
        </span>

        <h2>{activity.title}</h2>

        <p>{activity.description}</p>

        <div className="ha-duration">
          <Clock size={18} />
          {activity.duration}
        </div>

        <button
          className="ha-primary"
          onClick={() => openActivity(activity)}
        >
          Start activity
          <ArrowRight size={19} />
        </button>

      </article>
    );
  }

  /* COMPLETION SCREEN */

  if (selected && finished) {
    return (
      <div className="ha-page">

        <section className="ha-finish">

          <div className="ha-finish-icon">
            <Sprout size={58} />
          </div>

          <span className="ha-kicker">
            A MOMENT WORTH CELEBRATING
          </span>

          <h1>Wonderful work together!</h1>

          <p>
            You completed {selected.title}.
            Every positive learning experience matters.
          </p>

          <div className="ha-saved">
            <CheckCircle2 size={22} />
            Saved to your home learning journal
          </div>

          <div className="ha-actions">

            <button
              className="ha-primary"
              onClick={goBack}
            >
              Explore more activities
            </button>

            <button
              className="ha-secondary"
              onClick={() => {
                goBack();
                setTab("Journal");
              }}
            >
              View journal
            </button>

          </div>

        </section>

      </div>
    );
  }

  /* GUIDED ACTIVITY */

  if (selected) {
    const Icon = icons[selected.skill] || BookOpen;

    return (
      <div className="ha-page">

        <button
          className="ha-secondary"
          onClick={goBack}
        >
          <ArrowLeft size={19} />
          Back to activities
        </button>

        <section className={`ha-hero ${selected.color}`}>

          <div>

            <span className="ha-kicker">
              LEARN TOGETHER
            </span>

            <h1>{selected.title}</h1>

            <p>{selected.description}</p>

            <div className="ha-duration">
              <Clock size={19} />
              {selected.duration}
            </div>

          </div>

          <div className="ha-hero-icon">
            <Icon size={48} />
          </div>

        </section>

        <section className="ha-materials">

          <BookOpen size={26} />

          <div>
            <strong>What you need</strong>
            <p>{selected.materials}</p>
          </div>

        </section>

        {/* GUIDED STEPS */}

        <section className="ha-panel">

          <div className="ha-heading">

            <h2>Let's do it together</h2>

            <span>
              Step {step + 1} of {selected.steps.length}
            </span>

          </div>

          <progress
            className="ha-progress"
            value={step + 1}
            max={selected.steps.length}
            aria-label="Activity steps"
          />

          <div className="ha-step">

            <div className="ha-step-number">
              {step + 1}
            </div>

            <p>{selected.steps[step]}</p>

          </div>

          <div className="ha-actions">

            <button
              className="ha-secondary"
              disabled={step === 0}
              onClick={() =>
                setStep(previous => previous - 1)
              }
            >
              <ArrowLeft size={19} />
              Previous
            </button>

            <button
              className="ha-secondary"
              onClick={() =>
                speak(selected.steps[step])
              }
            >
              <Volume2 size={20} />
              Listen
            </button>

            <button
              className="ha-primary"
              disabled={
                step === selected.steps.length - 1
              }
              onClick={() =>
                setStep(previous => previous + 1)
              }
            >
              Next step
              <ArrowRight size={19} />
            </button>

          </div>

        </section>

        {/* INTERACTIVE PRACTICE CARDS */}

        <section className="ha-panel">

          <h2>Practice together</h2>

          <p>
            Explore these cards at your own pace.
            There is no time limit.
          </p>

          <div className="ha-word-card">

            <span>
              Card {wordIndex + 1} of {selected.words.length}
            </span>

            <h1>{selected.words[wordIndex]}</h1>

            <button
              className="ha-primary"
              onClick={() =>
                speak(selected.words[wordIndex])
              }
            >
              <Volume2 size={22} />
              Listen
            </button>

          </div>

          <div className="ha-word-navigation">

            <button
              className="ha-secondary"
              onClick={previousWord}
            >
              <ArrowLeft size={20} />
              Previous
            </button>

            <button
              className="ha-secondary"
              onClick={stopAudio}
            >
              <Square size={17} />
              Stop audio
            </button>

            <button
              className="ha-secondary"
              onClick={nextWord}
            >
              Next card
              <ArrowRight size={20} />
            </button>

          </div>

        </section>

        {/* STORY DISCUSSION */}

        {selected.passage && (

          <section className="ha-panel">

            <h2>Read together</h2>

            <div className="ha-story">
              {selected.passage}
            </div>

            <button
              className="ha-secondary"
              onClick={() => speak(selected.passage)}
            >
              <Volume2 size={20} />
              Listen to story
            </button>

            <h2>Talk about the story</h2>

            {selected.questions.map((item, index) => (

              <div
                className="ha-question"
                key={index}
              >

                <h3>{item.question}</h3>

                <button
                  className="ha-secondary"
                  aria-expanded={showAnswers.includes(index)}
                  onClick={() => toggleAnswer(index)}
                >
                  {showAnswers.includes(index)
                    ? "Hide suggested answer"
                    : "Show suggested answer"}
                </button>

                {showAnswers.includes(index) && (
                  <p>{item.answer}</p>
                )}

              </div>

            ))}

          </section>

        )}

        <section className="ha-tip">

          <Lightbulb size={30} />

          <div>
            <h3>A little tip for parents</h3>
            <p>{selected.tip}</p>
          </div>

        </section>

        {/* REFLECTION */}

        <section className="ha-panel">

          <h2>How did it go?</h2>

          <p>
            Record your observations without
            grading or comparing your child.
          </p>

          <div className="ha-experiences">

            {[
              {
                title: "Enjoyed the activity",
                description: "Engaged comfortably."
              },
              {
                title: "Needed some support",
                description: "We worked through it together."
              },
              {
                title: "Try again another day",
                description: "Taking a break is okay."
              }
            ].map(item => (

              <button
                key={item.title}
                aria-pressed={experience === item.title}
                className={
                  `ha-experience ${
                    experience === item.title
                      ? "ha-selected"
                      : ""
                  }`
                }
                onClick={() => setExperience(item.title)}
              >

                <strong>{item.title}</strong>

                <span>{item.description}</span>

              </button>

            ))}

          </div>

          <label
            className="ha-label"
            htmlFor="home-notes"
          >
            Your observations (optional)
          </label>

          <textarea
            id="home-notes"
            value={notes}
            maxLength={1000}
            onChange={event =>
              setNotes(event.target.value)
            }
            placeholder="What worked well? What would you like to try next time?"
            rows={4}
          />

          {message && (
            <p role="status" className="ha-message">
              {message}
            </p>
          )}

          <button
            className="ha-primary"
            onClick={completeActivity}
          >
            <CheckCircle2 size={21} />
            Finish and save reflection
          </button>

        </section>

      </div>
    );
  }

  /* MAIN ACTIVITIES PAGE */

  return (
    <div className="ha-page">

      <section className="ha-hero sage">

        <div>

          <span className="ha-kicker">
            LITTLE MOMENTS, BIG POSSIBILITIES
          </span>

          <h1>Home Learning Adventures</h1>

          <p>
            Make learning a positive part of everyday
            life through simple activities you can
            enjoy together.
          </p>

        </div>

        <div className="ha-hero-icon">
          <House size={48} />
        </div>

      </section>

      <div className="ha-stats">

        <article>
          <Heart size={26} />
          <strong>{journal.length}</strong>
          <span>Reflections saved</span>
        </article>

        <article>
          <BookOpen size={26} />
          <strong>{uniqueActivities}</strong>
          <span>Activities explored</span>
        </article>

        <article>
          <CalendarDays size={26} />
          <strong>{learningDays}</strong>
          <span>Learning days</span>
        </article>

      </div>

      <nav
        className="ha-tabs"
        aria-label="Home learning sections"
      >

        {["Activities", "Journal"].map(item => (

          <button
            key={item}
            aria-pressed={tab === item}
            className={
              tab === item
                ? "ha-primary"
                : "ha-secondary"
            }
            onClick={() => {
              setTab(item);
              setMessage("");
            }}
          >
            {item === "Activities"
              ? <Puzzle size={20} />
              : <NotebookPen size={20} />}

            {item === "Journal"
              ? "Learning journal"
              : "Explore activities"}
          </button>

        ))}

      </nav>

      {tab === "Activities" && (

        <>

          <section className="ha-recommendation">

            <Sparkles size={32} />

            <div>

              <h2>Personalized suggestions</h2>

              <p>
                Preview activities suggested using
                learning records in this browser.
                This is a local demonstration,
                not a linked child account.
              </p>

              {!personalized ? (

                <button
                  className="ha-primary"
                  onClick={enableRecommendations}
                >
                  Show local suggestions
                  <ArrowRight size={19} />
                </button>

              ) : (

                <button
                  className="ha-secondary"
                  onClick={() => {
                    setPersonalized(false);
                    setRecommendations([]);
                  }}
                >
                  Hide suggestions
                </button>

              )}

            </div>

          </section>

          {personalized && (

            <section className="ha-section">

              <h2>Suggested for practice</h2>

              <div className="ha-grid">

                {recommendations.map(activity =>
                  renderCard(activity, true)
                )}

              </div>

            </section>

          )}

          <section className="ha-section">

            <h2>Choose your next adventure</h2>

            <p>
              Six simple ways to explore literacy together.
            </p>

            <div className="ha-grid">

              {HOME_ACTIVITIES.map(activity =>
                renderCard(activity)
              )}

            </div>

          </section>

        </>

      )}

      {tab === "Journal" && (

        <section className="ha-panel">

          <h2>Our learning journal</h2>

          <p>
            Remember meaningful learning moments
            and reflect on what helped.
          </p>

          {journal.length === 0 && (

            <div className="ha-empty">

              <NotebookPen size={45} />

              <h3>Your story begins here</h3>

              <p>
                Complete an activity and save
                your first reflection.
              </p>

              <button
                className="ha-primary"
                onClick={() => setTab("Activities")}
              >
                Explore activities
              </button>

            </div>

          )}

          {journal.map(item => (

            <article
              className="ha-journal-entry"
              key={item.id}
            >

              <div className="ha-journal-top">

                <div className="ha-icon sage">
                  <NotebookPen size={25} />
                </div>

                <div className="ha-journal-title">

                  <h3>{item.title}</h3>

                  <span>
                    {new Date(item.date)
                      .toLocaleDateString("en-IN")}
                  </span>

                </div>

                <button
                  className="ha-delete"
                  aria-label={`Delete ${item.title} reflection`}
                  onClick={() => removeEntry(item.id)}
                >
                  <Trash2 size={20} />
                </button>

              </div>

              <div className="ha-journal-experience">
                {item.experience}
              </div>

              {item.notes && <p>{item.notes}</p>}

            </article>

          ))}

        </section>

      )}

      {message && (
        <p role="status" className="ha-message">
          {message}
        </p>
      )}

      <section className="ha-privacy">

        <ShieldCheck size={27} />

        <div>

          <h3>Support without pressure</h3>

          <p>
            These activities complement structured
            literacy instruction. They are not a
            diagnostic assessment or a replacement
            for specialist support. Journal entries
            are stored in this browser only.
            Use fictional data during development.
          </p>

        </div>

      </section>

    </div>
  );
}

export default HomeActivities;