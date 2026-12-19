import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Gamepad2,
  GraduationCap,
  ArrowRight,
  Accessibility,
  Compass,
  Sprout,
  Sparkles,
  X,
  Menu,
  Network
} from "lucide-react";

import "../App.css";

function Landing() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [theme, setTheme] = useState("parchment");
  const [fontSize, setFontSize] = useState(18);

  const themes = {
    parchment: "#f5efe3",
    sage: "#e1ead9",
    mist: "#dfeaf3",
    peach: "#f4e1d4"
  };

  const features = [
    {
      icon: BookOpen,
      title: "Read your way",
      description:
        "Explore textbooks with personalized reading support.",
      color: "sage"
    },
    {
      icon: Gamepad2,
      title: "Learn through play",
      description:
        "Discover words through interactive learning adventures.",
      color: "amber"
    },
    {
      icon: Network,
      title: "Discover your strengths",
      description:
        "Build a learning journey that adapts to your progress.",
      color: "mist"
    }
  ];

  const roles = [
    {
      icon: Compass,
      title: "Student",
      description: "Read, explore, play and grow.",
      color: "sage"
    },
    {
      icon: GraduationCap,
      title: "Teacher",
      description: "Create an inclusive classroom.",
      color: "mist"
    }
  ];

  return (
    <div
      className="app"
      style={{
        "--background": themes[theme],
        fontSize: `${fontSize}px`
      }}
    >
      <header className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">
            <Sprout size={25} />
          </span>
          neurobridge<span>.</span>
        </a>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>

          <a href="#features" onClick={() => setMenuOpen(false)}>
            Explore
          </a>

          <a href="#roles" onClick={() => setMenuOpen(false)}>
            Get started
          </a>
        </nav>

        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Accessibility settings"
            aria-expanded={accessOpen}
            onClick={() => setAccessOpen(!accessOpen)}
          >
            <Accessibility size={24} />
          </button>

          <button
            className="icon-button mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {accessOpen && (
        <section
          className="access-panel"
          aria-label="Accessibility settings"
        >
          <div className="panel-heading">
            <h3>Make it yours</h3>

            <button
              className="icon-button"
              aria-label="Close accessibility settings"
              onClick={() => setAccessOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          <p>Choose a comfortable background.</p>

          <div className="theme-options">
            {Object.entries(themes).map(([name, color]) => (
              <button
                key={name}
                className={`theme-button ${
                  theme === name ? "selected" : ""
                }`}
                style={{ background: color }}
                aria-pressed={theme === name}
                onClick={() => setTheme(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <label htmlFor="font-size">
            Text size: {fontSize}px
          </label>

          <input
            id="font-size"
            type="range"
            min="16"
            max="24"
            value={fontSize}
            onChange={(e) =>
              setFontSize(Number(e.target.value))
            }
          />
        </section>
      )}

      <main>
        <section className="hero" id="about">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={17} />
              Learning without barriers
            </div>

            <h1>
              Different minds.
              <br />
              <span>Equal possibilities.</span>
            </h1>

            <p>
              A world where every student can read,
              explore and learn at their own pace.
              Built for different ways of thinking.
            </p>

            <a className="primary-button" href="#roles">
              Begin your journey
              <ArrowRight size={21} />
            </a>

            <p className="hero-note">
              Your journey. Your pace. Your possibilities.
            </p>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-sun"></div>

            <div className="art-star star-one">✦</div>
            <div className="art-star star-two">✧</div>
            <div className="art-star star-three">✦</div>

            <div className="hill hill-back"></div>
            <div className="hill hill-middle"></div>
            <div className="hill hill-front"></div>

            <div className="art-book">
              <BookOpen size={85} strokeWidth={1.2} />
            </div>

            <div className="art-caption">
              <Sprout size={19} />
              Every mind grows differently.
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-label">
              YOUR LEARNING WORLD
            </span>

            <h2>Learning, reimagined.</h2>

            <p>
              More than reading assistance.
              A new way to discover your abilities.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className={`feature-card ${feature.color}`}
                  key={feature.title}
                >
                  <Icon size={32} strokeWidth={1.6} />

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="roles-section" id="roles">
          <div className="section-heading">
            <span className="section-label">
              FIND YOUR SPACE
            </span>

            <h2>Who are you?</h2>

            <p>
              Choose how you would like to explore NeuroBridge.
            </p>
          </div>

          <div className="role-grid">
            {roles.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.title}
                  className={`role-card ${item.color}`}
                  onClick={() =>
                    navigate(`/${item.title.toLowerCase()}`)
                  }
                >
                  <Icon size={36} strokeWidth={1.6} />

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <ArrowRight size={22} />
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="footer">
        <h3>neurobridge.</h3>

        <p>Different minds. Equal possibilities.</p>

        <p className="footer-small">
          Designed for a more inclusive world.
        </p>
      </footer>
    </div>
  );
}

export default Landing;