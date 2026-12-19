import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NeuroLens from "../components/NeuroLens";
import NeuroScan from "../components/NeuroScan";
import NeuroVoice from "../components/NeuroVoice";
import NeuroQuest from "../components/NeuroQuest";
import NeuroTrack from "../components/NeuroTrack";
import NeuroScreen from "../components/NeuroScreen";
import LearningDNA from "../components/LearningDNA";
import SilentConnect from "../components/SilentConnect";
import StudentClassroom from "../components/StudentClassroom";
import {
  Sprout,
  Home,
  BookOpen,
  Gamepad2,
  ChartNoAxesCombined,
  ScanLine,
  Mic,
  Network,
  Compass,
  Settings,
  ArrowRight,
  ArrowLeft,
  Star,
  BookMarked,
  Hand,
  GraduationCap,
  Trophy,
  X,
  Volume2,
  CheckCircle2,
  LogOut
} from "lucide-react";

import "../styles/StudentDashboard.css";

const themes = {
  parchment: "#F5EFE3",
  sage: "#E1EAD9",
  mist: "#DFEAF3",
  peach: "#F4E1D4"
};

const modules = [
  {
    title: "Smart Reader",
    description: "Read at your own pace.",
    icon: BookOpen,
    color: "sage",
    page: "Read"
  },
  {
  title: "NeuroScreen",
  description: "Discover your learning strengths.",
  icon: Network,
  color: "sage",
  page: "Screen"
},
  {
    title: "Scan & Learn",
    description: "Bring textbooks to life.",
    icon: ScanLine,
    color: "mist",
    page: "Scan"
  },
  {
    title: "Read Aloud",
    description: "Practice your reading.",
    icon: Mic,
    color: "clay",
    page: "Voice"
  },
  {
    title: "NeuroQuest",
    description: "Learn through adventures.",
    icon: Gamepad2,
    color: "amber",
    page: "Play"
  },
  {
    title: "Learning DNA",
    description: "Discover your strengths.",
    icon: Network,
    color: "mist",
    page: "DNA"
  },
  {
    title: "My Classroom",
    description: "Explore your lessons.",
    icon: GraduationCap,
    color: "sage",
    page: "Classroom"
  },
  {
    title: "My Progress",
    description: "Celebrate every little step.",
    icon: ChartNoAxesCombined,
    color: "clay",
    page: "Progress"
  },
  {
    title: "Silent Help",
    description: "Ask for support privately.",
    icon: Hand,
    color: "amber",
    page: "Help"
  }
];

const navigation = [
  { title: "Home", icon: Home },
  { title: "Read", icon: BookOpen },
  { title: "Play", icon: Gamepad2 },
  { title: "Progress", icon: ChartNoAxesCombined }
];

function StudentDashboard() {
  const [page, setPage] = useState("Home");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("nb-theme") || "parchment"
  );

  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("nb-font")) || 18
  );

  const [spacing, setSpacing] = useState(
    () => Number(localStorage.getItem("nb-spacing")) || 0
  );

  const [lineHeight, setLineHeight] = useState(
    () => Number(localStorage.getItem("nb-line")) || 1.6
  );

  const [audio, setAudio] = useState(
    () => localStorage.getItem("nb-audio") === "true"
  );

  const [reducedMotion, setReducedMotion] = useState(
    () => localStorage.getItem("nb-motion") === "true"
  );

  useEffect(() => {
    localStorage.setItem("nb-theme", theme);
    localStorage.setItem("nb-font", fontSize);
    localStorage.setItem("nb-spacing", spacing);
    localStorage.setItem("nb-line", lineHeight);
    localStorage.setItem("nb-audio", audio);
    localStorage.setItem("nb-motion", reducedMotion);
  }, [theme, fontSize, spacing, lineHeight, audio, reducedMotion]);

  function speak(text) {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(text);
      speech.rate = 0.85;
      speech.lang = "en-IN";

      window.speechSynthesis.speak(speech);
    }
  }

  function openPage(nextPage) {
    setPage(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

    if (audio) {
      speak(nextPage);
    }
  }

  function resetSettings() {
    setTheme("parchment");
    setFontSize(18);
    setSpacing(0);
    setLineHeight(1.6);
    setAudio(false);
    setReducedMotion(false);
  }

  const currentModule = modules.find(
    (item) => item.page === page
  );

  return (
    <div
      className={`student-app ${
        reducedMotion ? "student-reduced-motion" : ""
      }`}
      style={{
        "--student-bg": themes[theme] || themes.parchment,
        fontSize: `${fontSize}px`,
        letterSpacing: `${spacing}px`,
        lineHeight
      }}
    >
      {/* DESKTOP SIDEBAR */}

      <aside className="student-sidebar">
        <Link to="/" className="student-logo">
          <span className="student-logo-icon">
            <Sprout size={25} />
          </span>

          neurobridge.
        </Link>

        <p className="sidebar-label">YOUR SPACE</p>

        <nav className="sidebar-navigation">
          <button
            className={page === "Home" ? "sidebar-active" : ""}
            onClick={() => openPage("Home")}
          >
            <Home size={21} />
            Home
          </button>

          {modules.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.page}
                className={
                  page === item.page ? "sidebar-active" : ""
                }
                onClick={() => openPage(item.page)}
              >
                <Icon size={21} />
                {item.title}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={() => setSettingsOpen(true)}>
            <Settings size={21} />
            My comfort settings
          </button>

          <Link to="/">
            <LogOut size={21} />
            Exit dashboard
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <div className="student-main">
        <header className="student-header">
          <Link to="/" className="student-mobile-logo">
            <Sprout size={25} />
            neurobridge.
          </Link>

          <div className="student-header-text">
            Your journey. Your pace.
          </div>

          <div className="student-header-actions">
            <button
              className="student-icon-button"
              aria-label="Comfort settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings size={23} />
            </button>

            <span
              className="student-avatar"
              aria-label="Explorer profile"
            >
              E
            </span>
          </div>
        </header>

        <main className="student-content">
          {page === "Home" ? (
            <>
              {/* WELCOME */}

              <section className="student-welcome">
                <div>
                  <p className="student-kicker">
                    YOUR LEARNING JOURNEY
                  </p>

                  <h1>Hello, Explorer!</h1>

                  <p>
                    Every little step is a big achievement.
                  </p>
                </div>

                <button
                  className="student-icon-button"
                  aria-label="Listen to welcome message"
                  onClick={() =>
                    speak(
                      "Hello Explorer! Every little step is a big achievement."
                    )
                  }
                >
                  <Volume2 size={23} />
                </button>
              </section>

              {/* ADVENTURE BANNER */}

              <section className="adventure-banner">
                <div className="adventure-content">
                  <span className="adventure-label">
                    <Compass size={17} />
                    YOUR NEXT ADVENTURE
                  </span>

                  <h2>
                    Small steps.
                    <br />
                    New worlds.
                  </h2>

                  <p>
                    Discover words, explore new places
                    and learn at your own pace.
                  </p>

                  <button
                    className="adventure-button"
                    onClick={() => openPage("Play")}
                  >
                    Begin adventure
                    <ArrowRight size={20} />
                  </button>
                </div>

                <div
                  className="adventure-art"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 400 300"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="245"
                      cy="82"
                      r="58"
                      fill="#E8C581"
                    />

                    <path
                      d="M0 210 Q80 90 190 210 Q290 110 400 210 V300 H0Z"
                      fill="#78958A"
                    />

                    <path
                      d="M0 240 Q120 145 240 240 Q320 165 400 230 V300 H0Z"
                      fill="#D9E3D2"
                    />

                    <path
                      d="M0 270 Q150 210 400 260 V300 H0Z"
                      fill="#547866"
                    />

                    <path
                      d="M185 300 Q130 245 230 220"
                      fill="none"
                      stroke="#E8C581"
                      strokeWidth="24"
                      strokeLinecap="round"
                    />

                    <g fill="#203F46">
                      <path d="M70 120 L30 205 H110Z" />
                      <path d="M70 155 L20 245 H120Z" />
                      <rect x="64" y="230" width="12" height="40" />

                      <path d="M335 105 L295 190 H375Z" />
                      <path d="M335 145 L285 235 H385Z" />
                      <rect x="329" y="225" width="12" height="45" />
                    </g>

                    <g>
                      <rect
                        x="188"
                        y="165"
                        width="70"
                        height="60"
                        rx="5"
                        fill="#F5EFE3"
                      />

                      <path
                        d="M175 170 L223 125 L270 170Z"
                        fill="#C69D68"
                      />

                      <rect
                        x="213"
                        y="190"
                        width="20"
                        height="35"
                        rx="3"
                        fill="#203F46"
                      />

                      <rect
                        x="195"
                        y="180"
                        width="12"
                        height="12"
                        rx="2"
                        fill="#E8C581"
                      />
                    </g>

                    <g fill="#F5EFE3" fontSize="22">
                      <text x="95" y="60">✦</text>
                      <text x="340" y="50">✧</text>
                      <text x="160" y="30">✦</text>
                    </g>
                  </svg>
                </div>
              </section>

              {/* PROGRESS SUMMARY */}

              <section className="student-stats">
                <article className="student-stat sage">
                  <BookMarked size={25} />
                  <strong>0</strong>
                  <span>Words mastered</span>
                </article>

                <article className="student-stat amber">
                  <Star size={25} />
                  <strong>0</strong>
                  <span>Missions completed</span>
                </article>

                <article className="student-stat mist">
                  <Trophy size={25} />
                  <strong>0</strong>
                  <span>Achievements</span>
                </article>
              </section>

              {/* LEARNING MODULES */}

              <section className="student-learning">
                <div className="student-section-heading">
                  <h2>Your learning space</h2>

                  <p>
                    Choose what you would like to do today.
                  </p>
                </div>

                <div className="student-module-grid">
                  {modules.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.page}
                        className={`student-module ${item.color}`}
                        onClick={() => openPage(item.page)}
                      >
                        <div className="module-top">
                          <Icon size={29} strokeWidth={1.7} />

                          <ArrowRight size={19} />
                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* POSITIVE MESSAGE */}

              <section className="student-encouragement">
                <Sprout size={32} />

                <div>
                  <h3>Growth looks different for everyone.</h3>

                  <p>
                    Take your time. Your progress belongs to you.
                  </p>
                </div>
              </section>
            </>
) : page === "Read" ? (
  <NeuroLens />
) : page === "Scan" ? (
  <NeuroScan
    onOpenReader={() => openPage("Read")}
  />
) : page === "Voice" ? (
  <NeuroVoice
    onOpenGames={() => openPage("Play")}
  />
) : page === "DNA" ? (
  <LearningDNA
    onOpenGames={() => openPage("Play")}
    onOpenReader={() => openPage("Read")}
  />
) : page === "Play" ? (
  <NeuroQuest
    onOpenVoice={() => openPage("Voice")}
  />
) : page === "Progress" ? (
  <NeuroTrack
    onNavigate={openPage}
  />
) : page === "Screen" ? (

  <NeuroScreen
    onOpenGames={() => openPage("Play")}
  />

) : page === "Help" ? (

  <SilentConnect />

) : page === "Classroom" ? (

  <StudentClassroom
    onOpenReader={() => openPage("Read")}
    onOpenHelp={() => openPage("Help")}
  />

) : (
  <section className="student-module-page">
              <button
                className="student-back"
                onClick={() => openPage("Home")}
              >
                <ArrowLeft size={20} />
                Back to home
              </button>

              <div className="module-placeholder">
                {currentModule && (
                  <currentModule.icon
                    size={58}
                    strokeWidth={1.5}
                  />
                )}

                <h1>{currentModule?.title || page}</h1>

                <p>{currentModule?.description}</p>

                <div className="module-coming">
                  This learning module is coming next.
                </div>
              </div>
            </section>
          )}
        </main>

        {/* MOBILE BOTTOM NAVIGATION */}

        <nav
          className="student-bottom-nav"
          aria-label="Student navigation"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                className={
                  page === item.title ? "bottom-active" : ""
                }
                aria-current={
                  page === item.title ? "page" : undefined
                }
                onClick={() => openPage(item.title)}
              >
                <Icon size={23} />

                <span>{item.title}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ACCESSIBILITY SETTINGS */}

      {settingsOpen && (
        <div className="comfort-overlay">
          <section
            className="comfort-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="comfort-title"
          >
            <div className="comfort-header">
              <div>
                <h2 id="comfort-title">My comfort setup</h2>

                <p>Make NeuroBridge feel right for you.</p>
              </div>

              <button
                className="student-icon-button"
                aria-label="Close settings"
                onClick={() => setSettingsOpen(false)}
              >
                <X size={23} />
              </button>
            </div>

            <h3>Background color</h3>

            <div className="comfort-themes">
              {Object.entries(themes).map(([name, color]) => (
                <button
                  key={name}
                  style={{ background: color }}
                  className={
                    theme === name ? "comfort-selected" : ""
                  }
                  aria-pressed={theme === name}
                  onClick={() => setTheme(name)}
                >
                  <strong>Aa</strong>

                  <span>{name}</span>

                  {theme === name && (
                    <CheckCircle2 size={17} />
                  )}
                </button>
              ))}
            </div>

            <label htmlFor="student-font">
              Text size: {fontSize}px
            </label>

            <input
              id="student-font"
              type="range"
              min="16"
              max="24"
              value={fontSize}
              onChange={(e) =>
                setFontSize(Number(e.target.value))
              }
            />

            <label htmlFor="student-spacing">
              Letter spacing: {spacing}px
            </label>

            <input
              id="student-spacing"
              type="range"
              min="0"
              max="3"
              step="0.5"
              value={spacing}
              onChange={(e) =>
                setSpacing(Number(e.target.value))
              }
            />

            <label htmlFor="student-line">
              Line spacing: {lineHeight}
            </label>

            <input
              id="student-line"
              type="range"
              min="1.4"
              max="2.2"
              step="0.1"
              value={lineHeight}
              onChange={(e) =>
                setLineHeight(Number(e.target.value))
              }
            />

            <div
              className="comfort-preview"
              style={{
                background: themes[theme],
                fontSize: `${fontSize}px`,
                letterSpacing: `${spacing}px`,
                lineHeight
              }}
            >
              Every mind learns differently.
              You can learn at your own pace.
            </div>

            <label className="comfort-toggle">
              <span>Audio navigation</span>

              <input
                type="checkbox"
                checked={audio}
                onChange={(e) =>
                  setAudio(e.target.checked)
                }
              />
            </label>

            <label className="comfort-toggle">
              <span>Reduce animations</span>

              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) =>
                  setReducedMotion(e.target.checked)
                }
              />
            </label>

            <button
              className="comfort-save"
              onClick={() => setSettingsOpen(false)}
            >
              Save preferences
              <CheckCircle2 size={20} />
            </button>

            <button
              className="comfort-reset"
              onClick={resetSettings}
            >
              Reset to default
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;