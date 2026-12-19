import { useState } from "react";
import { Link } from "react-router-dom";

import BarrierLens from "../components/teacher/BarrierLens";
import AssessmentStudio from "../components/teacher/AssessmentStudio";
import LearningMaterials from "../components/teacher/LearningMaterials";
import MyClassroom from "../components/teacher/MyClassroom";
import InterventionPlanner from "../components/teacher/InterventionPlanner";
import HelpRequests from "../components/teacher/HelpRequests";
import TeacherAnalytics from "../components/teacher/TeacherAnalytics";

import {
  LayoutDashboard,
  Users,
  ScanText,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Hand,
  ChartNoAxesCombined,
  GraduationCap,
  Network,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  Bell,
  Settings,
  Sparkles,
  ShieldCheck,
  Heart,
  ChevronRight
} from "lucide-react";

import "../styles/TeacherDashboard.css";

const modules = [
  {
    id: "Classroom",
    title: "My Classroom",
    description: "Manage classrooms and student profiles.",
    icon: Users,
    color: "sage"
  },
  {
    id: "DNA",
    title: "Student Learning DNA",
    description: "Understand individual learning patterns.",
    icon: Network,
    color: "mist"
  },
  {
    id: "BarrierLens",
    title: "BarrierLens",
    description: "Identify accessibility barriers in learning materials.",
    icon: ScanText,
    color: "amber"
  },
  {
    id: "Materials",
    title: "Learning Materials",
    description: "Prepare and organize accessible lessons.",
    icon: BookOpen,
    color: "sage"
  },
  {
    id: "Interventions",
    title: "Intervention Planner",
    description: "Plan personalized learning support.",
    icon: CalendarCheck,
    color: "clay"
  },
  {
    id: "Assessments",
    title: "Assessment Studio",
    description: "Prepare fair and accessible assessments.",
    icon: ClipboardList,
    color: "mist"
  },
  {
    id: "Help",
    title: "Silent Help Requests",
    description: "Respond to private student requests.",
    icon: Hand,
    color: "amber"
  },
  {
    id: "Analytics",
    title: "Student Analytics",
    description: "Monitor progress and intervention outcomes.",
    icon: ChartNoAxesCombined,
    color: "sage"
  }
];

function TeacherDashboard() {

  const [page, setPage] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);

  const currentModule = modules.find(
    item => item.id === page
  );

  const CurrentIcon = currentModule?.icon || Settings;

  function openPage(nextPage) {

    setPage(nextPage);
    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  return (

    <div className="teacher-app">

      {menuOpen && (
        <div
          className="teacher-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`teacher-sidebar ${
          menuOpen ? "teacher-sidebar-open" : ""
        }`}
      >

        <div className="teacher-brand">

          <div className="teacher-logo">
            <Network size={27} />
          </div>

          <div>
            <h2>NeuroBridge</h2>
            <span>TEACHER STUDIO</span>
          </div>

          <button
            className="teacher-close-menu"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={23} />
          </button>

        </div>

        {/* TEACHER PROFILE */}

        <div className="teacher-profile">

          <div className="teacher-avatar">
            <GraduationCap size={27} />
          </div>

          <div>
            <strong>Teacher</strong>
            <p>Learning facilitator</p>
          </div>

        </div>

        <p className="teacher-nav-label">
          WORKSPACE
        </p>

        {/* SIDEBAR NAVIGATION */}

        <nav aria-label="Teacher navigation">

          <button
            className={`teacher-nav-item ${
              page === "Home" ? "teacher-active" : ""
            }`}
            aria-current={
              page === "Home" ? "page" : undefined
            }
            onClick={() => openPage("Home")}
          >
            <LayoutDashboard size={20} />
            Overview
          </button>

          {modules.map(item => {

            const Icon = item.icon;

            return (

              <button
                key={item.id}
                className={`teacher-nav-item ${
                  page === item.id
                    ? "teacher-active"
                    : ""
                }`}
                aria-current={
                  page === item.id
                    ? "page"
                    : undefined
                }
                onClick={() => openPage(item.id)}
              >
                <Icon size={20} />
                {item.title}
              </button>

            );
          })}

        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="teacher-sidebar-footer">

          <button
            className={`teacher-nav-item ${
              page === "Settings"
                ? "teacher-active"
                : ""
            }`}
            onClick={() => openPage("Settings")}
          >
            <Settings size={20} />
            Settings
          </button>

          <Link
            to="/"
            className="teacher-exit"
          >
            <ArrowLeft size={19} />
            Switch role
          </Link>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <div className="teacher-main">

        {/* TOPBAR */}

        <header className="teacher-topbar">

          <div className="teacher-topbar-left">

            <button
              className="teacher-menu-button"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={25} />
            </button>

            <div>

              <p>Teacher workspace</p>

              <h2>
                {page === "Home"
                  ? "Overview"
                  : currentModule?.title || page}
              </h2>

            </div>

          </div>

          <div className="teacher-topbar-actions">

            <button
              className="teacher-icon-button"
              aria-label="View help requests"
              onClick={() => openPage("Help")}
            >
              <Bell size={23} />
            </button>

            <div className="teacher-small-avatar">
              T
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="teacher-content">

          {page === "Home" ? (

            <>

              {/* WELCOME */}

              <section className="teacher-welcome">

                <div>

                  <span className="teacher-kicker">
                    INCLUSIVE EDUCATION
                  </span>

                  <h1>Every learner matters.</h1>

                  <p>
                    Understand learning differences.
                    Create accessible classrooms.
                    Help every student move forward
                    with confidence.
                  </p>

                  <button
                    className="teacher-hero-button"
                    onClick={() =>
                      openPage("Classroom")
                    }
                  >
                    Explore my classroom
                    <ArrowRight size={20} />
                  </button>

                </div>

                <div
                  className="teacher-hero-art"
                  aria-hidden="true"
                >

                  <div className="teacher-art-circle">
                    <Network size={80} />
                  </div>

                  <div className="teacher-art-orbit orbit-one">
                    <BookOpen size={28} />
                  </div>

                  <div className="teacher-art-orbit orbit-two">
                    <Heart size={27} />
                  </div>

                  <div className="teacher-art-orbit orbit-three">
                    <Sparkles size={25} />
                  </div>

                </div>

              </section>

              {/* CLASSROOM SUMMARY */}

              <section className="teacher-section">

                <div className="teacher-section-heading">

                  <div>

                    <h2>Classroom overview</h2>

                    <p>
                      Your learning support workspace.
                    </p>

                  </div>

                  <span className="teacher-preview-label">
                    Setup required
                  </span>

                </div>

                <div className="teacher-stats">

                  {[
                    {
                      title: "Students enrolled",
                      icon: Users,
                      page: "Classroom",
                      color: "sage"
                    },
                    {
                      title: "Active interventions",
                      icon: CalendarCheck,
                      page: "Interventions",
                      color: "mist"
                    },
                    {
                      title: "Help requests",
                      icon: Hand,
                      page: "Help",
                      color: "amber"
                    },
                    {
                      title: "Learning materials",
                      icon: BookOpen,
                      page: "Materials",
                      color: "clay"
                    }
                  ].map(item => {

                    const Icon = item.icon;

                    return (

                      <button
                        key={item.title}
                        className="teacher-stat-card"
                        onClick={() =>
                          openPage(item.page)
                        }
                      >

                        <div
                          className={`teacher-stat-icon ${item.color}`}
                        >
                          <Icon size={24} />
                        </div>

                        <strong>—</strong>

                        <span>{item.title}</span>

                        <small>Not connected yet</small>

                      </button>

                    );
                  })}

                </div>

              </section>

              {/* BARRIERLENS FEATURE */}

              <section className="teacher-feature">

                <div className="teacher-feature-icon">
                  <ScanText size={37} />
                </div>

                <div className="teacher-feature-text">

                  <span>
                    ACCESSIBILITY WORKSPACE
                  </span>

                  <h2>
                    Make learning materials
                    more accessible.
                  </h2>

                  <p>
                    Explore reading barriers in textbooks,
                    worksheets and classroom instructions
                    without changing the learning objective.
                  </p>

                </div>

                <button
                  className="teacher-primary"
                  onClick={() =>
                    openPage("BarrierLens")
                  }
                >
                  Open BarrierLens
                  <ArrowRight size={19} />
                </button>

              </section>

              {/* TEACHING TOOLKIT */}

              <section className="teacher-section">

                <div className="teacher-section-heading">

                  <div>

                    <h2>Teaching toolkit</h2>

                    <p>
                      Everything you need to support
                      diverse learners.
                    </p>

                  </div>

                </div>

                <div className="teacher-module-grid">

                  {modules.map(item => {

                    const Icon = item.icon;

                    return (

                      <button
                        key={item.id}
                        className="teacher-module-card"
                        onClick={() =>
                          openPage(item.id)
                        }
                      >

                        <div
                          className={`teacher-module-icon ${item.color}`}
                        >
                          <Icon size={27} />
                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>

                        <div className="teacher-module-link">

                          Explore module

                          <ChevronRight size={18} />

                        </div>

                      </button>

                    );
                  })}

                </div>

              </section>

              {/* RESPONSIBLE SUPPORT */}

              <section className="teacher-privacy">

                <ShieldCheck size={34} />

                <div>

                  <h3>Support without labels</h3>

                  <p>
                    NeuroBridge is designed to support
                    educational decisions, not diagnose
                    dyslexia. Student information should
                    only be shared with authorized people.
                  </p>

                </div>

              </section>

            </>

          ) : page === "BarrierLens" ? (

            <BarrierLens />

          ) : page === "Classroom" ? (

            <MyClassroom />

          ) : page === "Materials" ? (

            <LearningMaterials
              onOpenBarrierLens={() =>
                openPage("BarrierLens")
              }
            />

          ) : page === "Interventions" ? (

            <InterventionPlanner
              onOpenClassroom={() =>
                openPage("Classroom")
              }
            />

          ) : page === "Assessments" ? (

            <AssessmentStudio />

          ) : page === "Help" ? (

            <HelpRequests />

          ) : page === "Analytics" ? (

            <TeacherAnalytics
              key="analytics"
              initialTab="Overview"
              onNavigate={openPage}
            />

          ) : page === "DNA" ? (

            <TeacherAnalytics
              key="student-dna"
              initialTab="Students"
              onNavigate={openPage}
            />

          ) : (

            /* FALLBACK / SETTINGS PAGE */

            <section className="teacher-module-page">

              <button
                className="teacher-secondary"
                onClick={() => openPage("Home")}
              >
                <ArrowLeft size={19} />

                Back to overview
              </button>

              <div className="teacher-module-placeholder">

                <div className="teacher-placeholder-icon">

                  <CurrentIcon size={48} />

                </div>

                <h1>
                  {currentModule?.title || page}
                </h1>

                <p>
                  {currentModule?.description ||
                    "Manage your teacher workspace."}
                </p>

                <div className="teacher-coming-soon">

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
        className="teacher-bottom-nav"
        aria-label="Quick navigation"
      >

        {[
          {
            id: "Home",
            label: "Home",
            icon: LayoutDashboard
          },
          {
            id: "Classroom",
            label: "Class",
            icon: Users
          },
          {
            id: "BarrierLens",
            label: "BarrierLens",
            icon: ScanText
          },
          {
            id: "Analytics",
            label: "Progress",
            icon: ChartNoAxesCombined
          }
        ].map(item => {

          const Icon = item.icon;

          return (

            <button
              key={item.id}
              className={
                page === item.id
                  ? "teacher-mobile-active"
                  : ""
              }
              aria-current={
                page === item.id
                  ? "page"
                  : undefined
              }
              onClick={() => openPage(item.id)}
            >

              <Icon size={23} />

              <span>{item.label}</span>

            </button>

          );
        })}

      </nav>

    </div>

  );
}

export default TeacherDashboard;