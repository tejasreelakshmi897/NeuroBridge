import { useState, useEffect } from "react";

import {
  Hand,
  Heart,
  BookOpen,
  MessageCircle,
  Clock,
  Lightbulb,
  Coffee,
  Send,
  CheckCircle2,
  ShieldCheck
} from "lucide-react";

import {
  getClassrooms
} from "../utils/classroomEngine";

import {
  helpTypes,
  createHelpRequest,
  getStudentRequests
} from "../utils/helpEngine";

import "../styles/SilentConnect.css";

const icons = {
  instructions: Lightbulb,
  reading: BookOpen,
  time: Clock,
  explanation: MessageCircle,
  break: Coffee,
  other: Hand
};

function SilentConnect() {

  const [classrooms] = useState(getClassrooms);

  const [classroomId, setClassroomId] =
    useState("");

  const [studentId, setStudentId] =
    useState("");

  const [selectedType, setSelectedType] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [requests, setRequests] =
    useState([]);

  const classroom = classrooms.find(
    item => item.id === classroomId
  );

  useEffect(() => {

    function refresh() {
      setRequests(
        studentId
          ? getStudentRequests(studentId)
          : []
      );
    }

    refresh();

    window.addEventListener(
      "nb-help-updated",
      refresh
    );

    window.addEventListener(
      "storage",
      refresh
    );

    return () => {

      window.removeEventListener(
        "nb-help-updated",
        refresh
      );

      window.removeEventListener(
        "storage",
        refresh
      );
    };

  }, [studentId]);

  function sendRequest(event) {

    event.preventDefault();

    try {

      const student = classroom?.students?.find(
        item => item.id === studentId
      );

      if (!student) {
        throw new Error(
          "Please select your demo student profile."
        );
      }

      createHelpRequest({
        classroomId,
        classroomName: classroom.name,
        studentId,
        studentName: student.name,
        type: selectedType,
        message
      });

      setSelectedType("");
      setMessage("");

      setNotice(
        "Your request has been saved for your teacher."
      );

    } catch (error) {

      setNotice(error.message);

    }
  }

  function formatDate(date) {

    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit"
      }
    );
  }

  return (

    <div className="silent-page">

      <section className="silent-hero">

        <div>

          <span className="silent-kicker">
            A LITTLE HELP GOES A LONG WAY
          </span>

          <h1>SilentConnect</h1>

          <p>
            You don't have to figure everything
            out on your own.
          </p>

          <p>
            Choose the support you need.
          </p>

        </div>

        <div className="silent-hero-icon">
          <Heart size={52} />
        </div>

      </section>

      <section className="silent-card">

        <h2>Choose your demo profile</h2>

        <p>
          Select a classroom and student profile
          to try SilentConnect.
        </p>

        <div className="silent-form-grid">

          <label>

            Classroom

            <select
              value={classroomId}
              onChange={event => {

                setClassroomId(event.target.value);
                setStudentId("");
                setSelectedType("");
                setMessage("");
                setNotice("");

              }}
            >

              <option value="">
                Choose classroom
              </option>

              {classrooms.map(item => (

                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>

              ))}

            </select>

          </label>

          <label>

            Student

            <select
              disabled={!classroom}
              value={studentId}
              onChange={event => {

                setStudentId(event.target.value);
                setSelectedType("");
                setMessage("");
                setNotice("");

              }}
            >

              <option value="">
                Choose student
              </option>

              {classroom?.students?.map(item => (

                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>

              ))}

            </select>

          </label>

        </div>

        {classrooms.length === 0 && (

          <p>
            Create a fictional classroom and student
            in the Teacher Dashboard first.
          </p>

        )}

      </section>

      <form onSubmit={sendRequest}>

        <h2>What would help you today?</h2>

        <div className="silent-options">

          {helpTypes.map(item => {

            const Icon = icons[item.id];

            return (

              <button
                type="button"
                key={item.id}
                disabled={!studentId}
                aria-pressed={
                  selectedType === item.id
                }
                className={
                  `silent-option ${
                    selectedType === item.id
                      ? "silent-selected"
                      : ""
                  }`
                }
                onClick={() => {

                  setSelectedType(item.id);
                  setNotice("");

                }}
              >

                <div className="silent-option-icon">
                  <Icon size={28} />
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                {selectedType === item.id && (

                  <CheckCircle2
                    className="silent-check"
                    size={22}
                  />

                )}

              </button>

            );
          })}

        </div>

        <section className="silent-card">

          <label>

            Anything else you want to say? (Optional)

            <textarea
              rows={4}
              maxLength={500}
              disabled={!studentId}
              value={message}
              placeholder="You can leave this empty..."
              onChange={event =>
                setMessage(event.target.value)
              }
            />

          </label>

          <button
            className="silent-primary"
            disabled={!studentId || !selectedType}
          >

            <Send size={20} />

            Send help request

          </button>

          {notice && (

            <div
              className="silent-notice"
              role="status"
            >
              {notice}
            </div>

          )}

        </section>

      </form>

      <section className="silent-card">

        <h2>My help requests</h2>

        <p>
          Check your requests and teacher responses.
        </p>

        {requests.length === 0 && (

          <div className="silent-empty">

            <MessageCircle size={38} />

            <p>No requests yet.</p>

          </div>

        )}

        {requests.map(item => (

          <article
            className="silent-request"
            key={item.id}
          >

            <div className="silent-heading">

              <h3>{item.title}</h3>

              <span className={
                `silent-status ${
                  item.status.toLowerCase()
                }`
              }>

                {item.status}

              </span>

            </div>

            <small>
              {formatDate(item.createdAt)}
            </small>

            {item.message && (

              <p>{item.message}</p>

            )}

            {(item.responses || []).map(
              (response, index) => (

                <div
                  className="silent-response"
                  key={index}
                >

                  <strong>
                    Your teacher
                  </strong>

                  <p>{response.message}</p>

                  <small>
                    {formatDate(response.date)}
                  </small>

                </div>

              )
            )}

          </article>

        ))}

      </section>

      <section className="silent-note">

        <Heart size={28} />

        <div>

          <h3>Asking for help is okay.</h3>

          <p>
            Everyone learns differently.
            Take your time and keep going.
          </p>

        </div>

      </section>

      <section className="silent-note">

        <ShieldCheck size={28} />

        <div>

          <h3>Demo privacy notice</h3>

          <p>
            Requests are stored in this browser.
            Use fictional profiles until secure
            student and teacher accounts are connected.
          </p>

        </div>

      </section>

    </div>

  );
}

export default SilentConnect;