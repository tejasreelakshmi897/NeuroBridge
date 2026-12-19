import { useState, useEffect } from "react";

import {
  Hand,
  Clock,
  CheckCircle2,
  MessageCircle,
  Send,
  Users,
  ShieldCheck
} from "lucide-react";

import {
  getHelpRequests,
  updateHelpStatus,
  respondToHelp
} from "../../utils/helpEngine";

import "../../styles/SilentConnect.css";

function HelpRequests() {

  const [requests, setRequests] =
    useState(getHelpRequests);

  const [filter, setFilter] =
    useState("All");

  const [responses, setResponses] =
    useState({});

  const [notice, setNotice] =
    useState("");

  useEffect(() => {

    function refresh() {
      setRequests(getHelpRequests());
    }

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

  }, []);

  const filtered = requests.filter(
    item =>
      filter === "All" ||
      item.status === filter
  );

  function changeStatus(id, status) {

    try {

      updateHelpStatus(id, status);

      setRequests(getHelpRequests());

      setNotice(
        `Request marked as ${status.toLowerCase()}.`
      );

    } catch (error) {

      setNotice(error.message);

    }
  }

  function sendResponse(event, id) {

    event.preventDefault();

    try {

      respondToHelp(
        id,
        responses[id] || ""
      );

      setResponses(previous => ({
        ...previous,
        [id]: ""
      }));

      setRequests(getHelpRequests());

      setNotice("Teacher response saved.");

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
            LISTEN BEYOND THE CLASSROOM
          </span>

          <h1>Silent Help Requests</h1>

          <p>
            Give every student a comfortable
            way to ask for learning support.
          </p>

        </div>

        <div className="silent-hero-icon">
          <Hand size={52} />
        </div>

      </section>

      <div className="silent-stats">

        {[
          {
            title: "Pending",
            icon: Clock
          },
          {
            title: "Acknowledged",
            icon: MessageCircle
          },
          {
            title: "Resolved",
            icon: CheckCircle2
          }
        ].map(item => {

          const Icon = item.icon;

          return (

            <article
              className="silent-stat"
              key={item.title}
            >

              <div className="silent-option-icon">

                <Icon size={25} />

              </div>

              <strong>

                {requests.filter(
                  request =>
                    request.status === item.title
                ).length}

              </strong>

              <p>{item.title}</p>

            </article>

          );
        })}

      </div>

      <h2>Student support requests</h2>

      <div className="silent-actions">

        {[
          "All",
          "Pending",
          "Acknowledged",
          "Resolved"
        ].map(item => (

          <button
            key={item}
            aria-pressed={filter === item}
            className={
              filter === item
                ? "silent-primary"
                : "silent-secondary"
            }
            onClick={() => setFilter(item)}
          >

            {item}

          </button>

        ))}

      </div>

      {notice && (

        <div
          className="silent-notice"
          role="status"
        >
          {notice}
        </div>

      )}

      {filtered.length === 0 && (

        <section className="silent-card silent-empty">

          <Hand size={48} />

          <h2>No requests to display</h2>

          <p>
            Student help requests will appear here.
          </p>

        </section>

      )}

      {filtered.map(item => (

        <section
          className="silent-card"
          key={item.id}
        >

          <div className="silent-heading">

            <div className="silent-profile">

              <div className="silent-avatar">

                {item.studentName?.[0]?.toUpperCase()
                  || "S"}

              </div>

              <div>

                <h3>{item.studentName}</h3>

                <small>

                  {item.classroomName}

                </small>

              </div>

            </div>

            <span className={
              `silent-status ${
                item.status.toLowerCase()
              }`
            }>

              {item.status}

            </span>

          </div>

          <div className="silent-request-content">

            <h2>{item.title}</h2>

            <small>
              {formatDate(item.createdAt)}
            </small>

            <p>
              {item.message ||
                "No additional message provided."}
            </p>

          </div>

          {(item.responses || []).map(
            (response, index) => (

              <div
                className="silent-response"
                key={index}
              >

                <strong>Teacher response</strong>

                <p>{response.message}</p>

                <small>
                  {formatDate(response.date)}
                </small>

              </div>

            )
          )}

          {item.status !== "Resolved" && (

            <form
              className="silent-reply"
              onSubmit={event =>
                sendResponse(event, item.id)
              }
            >

              <label>

                Send a supportive response

                <textarea
                  rows={3}
                  required
                  maxLength={500}
                  placeholder="Take your time. I will help you shortly..."
                  value={responses[item.id] || ""}
                  onChange={event => {

                    const value = event.target.value;

                    setResponses(previous => ({
                      ...previous,
                      [item.id]: value
                    }));

                  }}
                />

              </label>

              <button
                className="silent-primary"
              >

                <Send size={18} />

                Send response

              </button>

            </form>

          )}

          <div className="silent-actions">

            {item.status === "Pending" && (

              <button
                className="silent-secondary"
                onClick={() =>
                  changeStatus(
                    item.id,
                    "Acknowledged"
                  )
                }
              >

                <CheckCircle2 size={18} />

                Acknowledge

              </button>

            )}

            {item.status !== "Resolved" ? (

              <button
                className="silent-secondary"
                onClick={() =>
                  changeStatus(
                    item.id,
                    "Resolved"
                  )
                }
              >

                Mark resolved

              </button>

            ) : (

              <button
                className="silent-secondary"
                onClick={() =>
                  changeStatus(
                    item.id,
                    "Acknowledged"
                  )
                }
              >

                Reopen request

              </button>

            )}

          </div>

        </section>

      ))}

      <section className="silent-note">

        <Users size={28} />

        <div>

          <h3>Respond with understanding</h3>

          <p>
            Avoid publicly identifying students
            who request support. Offer assistance
            without judgment or unnecessary pressure.
          </p>

        </div>

      </section>

      <section className="silent-note">

        <ShieldCheck size={28} />

        <div>

          <h3>Local demonstration</h3>

          <p>
            These requests are shared within the
            same browser and website origin.
            Secure access and cross-device messaging
            require backend integration.
          </p>

        </div>

      </section>

    </div>

  );
}

export default HelpRequests;