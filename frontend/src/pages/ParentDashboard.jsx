import ChildProgress from "../components/parent/ChildProgress";
import { useState } from "react";
import { Link } from "react-router-dom";
import HomeActivities from "../components/parent/HomeActivities";
import {
  Heart,
  Home,
  BookOpen,
  Users,
  ClipboardList,
  MessageCircle,
  ChartNoAxesCombined,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  Sun,
  Settings,
  ChevronRight,
  Sprout
} from "lucide-react";

import "../styles/ParentDashboard.css";

const modules = [
  {
    id: "Progress",
    title: "Child's Learning Journey",
    description:
      "Understand your child's strengths and learning progress.",
    icon: ChartNoAxesCombined,
    color: "sage"
  },
  {
    id: "Activities",
    title: "Home Activities",
    description:
      "Make learning enjoyable with simple everyday activities.",
    icon: Home,
    color: "amber"
  },
  {
    id: "Interventions",
    title: "Intervention Plan",
    description:
      "Explore learning goals and recommended support.",
    icon: ClipboardList,
    color: "mist"
  },
  {
    id: "Connect",
    title: "Teacher Connect",
    description:
      "Stay connected with your child's teachers.",
    icon: MessageCircle,
    color: "clay"
  },
  {
    id: "Passport",
    title: "Learning Passport",
    description:
      "Understand individual learning preferences and support needs.",
    icon: BookOpen,
    color: "sage"
  },
  {
    id: "Guide",
    title: "Parent Guide",
    description:
      "Discover practical ways to support learning at home.",
    icon: Heart,
    color: "mist"
  }
];

const navigation = [
  {
    id: "Home",
    title: "Overview",
    icon: Home
  },
  ...modules
];

const mobileNavigation = [
  {
    id: "Home",
    title: "Home",
    icon: Home
  },
  {
    id: "Progress",
    title: "Progress",
    icon: ChartNoAxesCombined
  },
  {
    id: "Activities",
    title: "Activities",
    icon: Sparkles
  },
  {
    id: "Connect",
    title: "Connect",
    icon: MessageCircle
  }
];

function ParentDashboard() {

  const [page, setPage] = useState("Home");

  const [menuOpen, setMenuOpen] =
    useState(false);

  const currentModule = modules.find(
    item => item.id === page
  );

  const CurrentIcon =
    currentModule?.icon || Settings;

  function openPage(nextPage) {

    setPage(nextPage);
    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  return (

    <div className="parent-app">

      {menuOpen && (

        <button
          className="parent-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />

      )}

      {/* SIDEBAR */}

      <aside
        className={
          `parent-sidebar ${
            menuOpen ? "parent-sidebar-open" : ""
          }`
        }
      >

        <div className="parent-brand">

          <div className="parent-logo">

            <Heart size={28} />

          </div>

          <div>

            <h2>NeuroBridge</h2>

            <span>PARENT SPACE</span>

          </div>

          <button
            className="parent-close-menu"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >

            <X size={24} />

          </button>

        </div>

        <div className="parent-profile">

          <div className="parent-avatar">

            <Users size={26} />

          </div>

          <div>

            <strong>Parent</strong>

            <p>Learning companion</p>

          </div>

        </div>

        <p className="parent-nav-label">

          YOUR WORKSPACE

        </p>

        <nav
          className="parent-navigation"
          aria-label="Parent navigation"
        >

          {navigation.map(item => {

            const Icon = item.icon;

            return (

              <button
                key={item.id}
                aria-current={
                  page === item.id
                    ? "page"
                    : undefined
                }
                className={
                  `parent-nav-item ${
                    page === item.id
                      ? "parent-active"
                      : ""
                  }`
                }
                onClick={() => openPage(item.id)}
              >

                <Icon size={21} />

                <span>{item.title}</span>

              </button>

            );
          })}

        </nav>

        <div className="parent-sidebar-footer">

          <button
            className="parent-nav-item"
            onClick={() => openPage("Settings")}
          >

            <Settings size={21} />

            Settings

          </button>

          <Link
            to="/"
            className="parent-exit"
          >

            <ArrowLeft size={20} />

            Switch role

          </Link>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="parent-main">

        <header className="parent-topbar">

          <div className="parent-topbar-left">

            <button
              className="parent-menu-button"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >

              <Menu size={26} />

            </button>

            <div>

              <p>Parent workspace</p>

              <h2>

                {page === "Home"
                  ? "Overview"
                  : currentModule?.title || page}

              </h2>

            </div>

          </div>

          <div className="parent-topbar-actions">

            <button
              className="parent-icon-button"
              aria-label="Parent guide"
              onClick={() => openPage("Guide")}
            >

              <Heart size={23} />

            </button>

            <div className="parent-small-avatar">

              P

            </div>

          </div>

        </header>

        <main className="parent-content">

          {page === "Home" ? (

            <>

              {/* WELCOME BANNER */}

              <section className="parent-welcome">

                <div className="parent-welcome-text">

                  <span className="parent-kicker">

                    GROWING TOGETHER

                  </span>

                  <h1>

                    Every child blooms differently.

                  </h1>

                  <p>

                    Understand your child's learning
                    journey, celebrate small victories
                    and support their confidence,
                    one step at a time.

                  </p>

                  <button
                    className="parent-hero-button"
                    onClick={() => openPage("Progress")}
                  >

                    Explore learning journey

                    <ArrowRight size={20} />

                  </button>

                </div>

                <div
                  className="parent-hero-art"
                  aria-hidden="true"
                >

                  <div className="parent-art-sun">

                    <Sun size={55} />

                  </div>

                  <div className="parent-art-plant">

                    <Sprout size={100} />

                  </div>

                  <div className="parent-art-hill hill-one" />

                  <div className="parent-art-hill hill-two" />

                  <div className="parent-art-star">

                    <Sparkles size={32} />

                  </div>

                </div>

              </section>

              {/* CHILD CONNECTION */}

              <section className="parent-connection">

                <div className="parent-connection-icon">

                  <Users size={32} />

                </div>

                <div className="parent-connection-text">

                  <span className="parent-status">

                    CONNECTION REQUIRED

                  </span>

                  <h2>Connect your child's profile</h2>

                  <p>

                    Your child's learning information
                    will appear here once an authorized
                    parent account is linked.

                  </p>

                </div>

                <button
                  className="parent-primary"
                  onClick={() => openPage("Settings")}
                >

                  Connection details

                  <ArrowRight size={18} />

                </button>

              </section>

              {/* LEARNING OVERVIEW */}

              <section className="parent-section">

                <div className="parent-section-heading">

                  <div>

                    <h2>Learning at a glance</h2>

                    <p>

                      A simple overview of your
                      child's learning journey.

                    </p>

                  </div>

                </div>

                <div className="parent-stats">

                  <article className="parent-stat">

                    <div className="parent-stat-icon sage">

                      <BookOpen size={25} />

                    </div>

                    <strong>—</strong>

                    <h3>Words practiced</h3>

                    <p>Awaiting connection</p>

                  </article>

                  <article className="parent-stat">

                    <div className="parent-stat-icon amber">

                      <Sparkles size={25} />

                    </div>

                    <strong>—</strong>

                    <h3>Learning adventures</h3>

                    <p>Awaiting connection</p>

                  </article>

                  <article className="parent-stat">

                    <div className="parent-stat-icon mist">

                      <ClipboardList size={25} />

                    </div>

                    <strong>—</strong>

                    <h3>Active learning goals</h3>

                    <p>Awaiting connection</p>

                  </article>

                </div>

              </section>

              {/* HOME SUPPORT BANNER */}

              <section className="parent-feature">

                <div className="parent-feature-icon">

                  <Heart size={42} />

                </div>

                <div className="parent-feature-text">

                  <span>SMALL MOMENTS MATTER</span>

                  <h2>

                    Learning doesn't stop at school.

                  </h2>

                  <p>

                    Spend a few relaxed minutes reading
                    together, exploring words or
                    celebrating something new your
                    child has learned.

                  </p>

                </div>

                <button
                  className="parent-primary"
                  onClick={() => openPage("Activities")}
                >

                  Explore activities

                  <ArrowRight size={19} />

                </button>

              </section>

              {/* MODULES */}

              <section className="parent-section">

                <div className="parent-section-heading">

                  <div>

                    <h2>Your support toolkit</h2>

                    <p>

                      Everything you need to become
                      a supportive learning companion.

                    </p>

                  </div>

                </div>

                <div className="parent-module-grid">

                  {modules.map(item => {

                    const Icon = item.icon;

                    return (

                      <button
                        key={item.id}
                        className="parent-module-card"
                        onClick={() => openPage(item.id)}
                      >

                        <div
                          className={
                            `parent-module-icon ${item.color}`
                          }
                        >

                          <Icon size={30} />

                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>

                        <div className="parent-module-link">

                          Explore

                          <ChevronRight size={20} />

                        </div>

                      </button>

                    );
                  })}

                </div>

              </section>

              {/* ENCOURAGEMENT */}

              <section className="parent-encouragement">

                <Sprout size={36} />

                <div>

                  <h2>Progress, not perfection.</h2>

                  <p>

                    Every child's learning journey
                    is unique. Celebrate improvement,
                    encourage curiosity and give
                    learning the time it deserves.

                  </p>

                </div>

              </section>

              <section className="parent-privacy">

                <ShieldCheck size={28} />

                <div>

                  <h3>Your child's privacy matters</h3>

                  <p>

                    Learning records should only be
                    available to authorized parents,
                    teachers and students. Account
                    security will be connected during
                    backend development.

                  </p>

                </div>

              </section>

            </>

         ) : page === "Progress" ? (

  <ChildProgress onNavigate={openPage} />

) : page === "Activities" ? (

  <HomeActivities />

) : page === "Settings" ? (

            <section className="parent-module-page">

              <button
                className="parent-secondary"
                onClick={() => openPage("Home")}
              >

                <ArrowLeft size={19} />

                Back to overview

              </button>

              <div className="parent-module-placeholder">

                <div className="parent-placeholder-icon">

                  <ShieldCheck size={48} />

                </div>

                <h1>Family connection</h1>

                <p>

                  Secure parent accounts and verified
                  student linking will be available
                  after backend integration.

                </p>

                <div className="parent-coming-soon">

                  No child account is connected.

                </div>

              </div>

            </section>

          ) : (

            <section className="parent-module-page">

              <button
                className="parent-secondary"
                onClick={() => openPage("Home")}
              >

                <ArrowLeft size={19} />

                Back to overview

              </button>

              <div className="parent-module-placeholder">

                <div className="parent-placeholder-icon">

                  <CurrentIcon size={48} />

                </div>

                <h1>

                  {currentModule?.title || page}

                </h1>

                <p>

                  {currentModule?.description}

                </p>

                <div className="parent-coming-soon">

                  <Sparkles size={20} />

                  This module will be connected
                  in the upcoming development steps.

                </div>

              </div>

            </section>

          )}

        </main>

      </div>

      {/* MOBILE NAVIGATION */}

      <nav
        className="parent-bottom-nav"
        aria-label="Mobile parent navigation"
      >

        {mobileNavigation.map(item => {

          const Icon = item.icon;

          return (

            <button
              key={item.id}
              aria-current={
                page === item.id
                  ? "page"
                  : undefined
              }
              className={
                page === item.id
                  ? "parent-mobile-active"
                  : ""
              }
              onClick={() => openPage(item.id)}
            >

              <Icon size={23} />

              <span>{item.title}</span>

            </button>

          );
        })}

      </nav>

    </div>

  );
}

export default ParentDashboard;
