import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import Landing from "./pages/Landing";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";

import "./App.css";

function Login({ role }) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const isTeacher = role === "teacher";

  function handleLogin(e) {
    e.preventDefault();

    if (!name.trim() || !code.trim()) {
      setError("Please enter all details.");
      return;
    }

    if (isTeacher && code !== "NB2026") {
      setError("Invalid teacher access code.");
      return;
    }

    sessionStorage.setItem("nb-role", role);
    sessionStorage.setItem("nb-name", name.trim());

    navigate(`/${role}`, { replace: true });
  }

  return (
    <div className="nb-login-page">

      <div className="nb-login-card">

        <div className="nb-login-logo">
          neurobridge.
        </div>

        <span className="nb-login-label">
          {isTeacher ? "TEACHER PORTAL" : "STUDENT PORTAL"}
        </span>

        <h1>
          {isTeacher
            ? "Welcome, Educator!"
            : "Welcome, Explorer!"}
        </h1>

        <p>
          {isTeacher
            ? "Empower every kind of learner."
            : "Your journey. Your pace."}
        </p>

        <form onSubmit={handleLogin}>

          <label htmlFor="login-name">
            Your name
          </label>

          <input
            id="login-name"
            placeholder="Enter your name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <label htmlFor="login-code">
            {isTeacher
              ? "Teacher access code"
              : "Roll number"}
          </label>

          <input
            id="login-code"
            type={isTeacher ? "password" : "text"}
            placeholder={
              isTeacher
                ? "Enter access code"
                : "Enter roll number"
            }
            value={code}
            onChange={e => setCode(e.target.value)}
            required
          />

          {error && (
            <p className="nb-login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit">
            {isTeacher
              ? "Enter Teacher Portal"
              : "Begin Learning"}
          </button>

        </form>

        <button
          className="nb-login-back"
          onClick={() => navigate("/")}
        >
          ← Back to home
        </button>

      </div>
    </div>
  );
}

function ProtectedRoute({ role, children }) {
  const currentRole = sessionStorage.getItem("nb-role");

  if (currentRole && currentRole !== role) {
    return (
      <Navigate
        to={`/${currentRole}`}
        replace
      />
    );
  }

  if (currentRole !== role) {
    return (
      <Navigate
        to={`/login/${role}`}
        replace
      />
    );
  }

  return children;
}

function HomePage() {
  sessionStorage.removeItem("nb-role");
  sessionStorage.removeItem("nb-name");

  return <Landing />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/login/student"
          element={<Login role="student" />}
        />

        <Route
          path="/login/teacher"
          element={<Login role="teacher" />}
        />

        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher"
          element={
            <ProtectedRoute role="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;