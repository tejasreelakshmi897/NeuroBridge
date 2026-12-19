import {
  useState,
  useEffect,
  useRef
} from "react";

import ReactMarkdown from "react-markdown";

import {
  Sparkles,
  BookOpen,
  ListOrdered,
  Languages,
  Lightbulb,
  Globe,
  Volume2,
  Square,
  Copy,
  Check,
  LoaderCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck
} from "lucide-react";

import {
  adaptContent
} from "../services/aiService";

import "../styles/NeuroAdapt.css";

const modes = [
  {
    id: "simplify",
    title: "Make it simpler",
    description: "Shorter, clearer sentences.",
    icon: BookOpen,
    color: "sage"
  },
  {
    id: "steps",
    title: "Break it down",
    description: "Learn one step at a time.",
    icon: ListOrdered,
    color: "mist"
  },
  {
    id: "vocabulary",
    title: "Explain words",
    description: "Understand difficult vocabulary.",
    icon: Languages,
    color: "amber"
  },
  {
    id: "concepts",
    title: "Key concepts",
    description: "Discover what matters most.",
    icon: Lightbulb,
    color: "clay"
  },
  {
    id: "examples",
    title: "Real-life examples",
    description: "Connect ideas to everyday life.",
    icon: Globe,
    color: "sage"
  }
];

function NeuroAdapt({ text = "" }) {

  const [expanded, setExpanded] =
    useState(false);

  const [mode, setMode] =
    useState("simplify");

  const [content, setContent] =
    useState(text);

  const [result, setResult] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [copied, setCopied] =
    useState(false);

  const [speaking, setSpeaking] =
    useState(false);

  const [consent, setConsent] =
    useState(false);

  const requestId = useRef(0);

  const resultRef = useRef(null);

  const selectedMode = modes.find(
    item => item.id === mode
  );

  useEffect(() => {

    requestId.current += 1;

    setContent(text);
    setResult(null);
    setError("");
    setLoading(false);
    setConsent(false);

  }, [text]);

  useEffect(() => {

    return () => {

      requestId.current += 1;

      window.speechSynthesis?.cancel();

    };

  }, []);

  function stopReading() {

    window.speechSynthesis?.cancel();

    setSpeaking(false);
  }

  function changeContent(value) {

    requestId.current += 1;

    stopReading();

    setContent(value);
    setResult(null);
    setError("");
    setLoading(false);
    setConsent(false);
  }

  function changeMode(value) {

    requestId.current += 1;

    stopReading();

    setMode(value);
    setResult(null);
    setError("");
    setLoading(false);
  }

  async function generateAdaptation() {

    if (!content.trim()) {

      setError(
        "Add some learning content first."
      );

      return;
    }

    if (content.length > 15000) {

      setError(
        "Please select a shorter section of text."
      );

      return;
    }

    if (!consent) {

      setError(
        "Please confirm before sending text to AI."
      );

      return;
    }

    if (loading) return;

    stopReading();

    const currentRequest =
      ++requestId.current;

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {

      const data = await adaptContent(
        content.trim(),
        mode
      );

      if (
        currentRequest !== requestId.current
      ) return;

      setResult(data);

    } catch (err) {

      if (
        currentRequest !== requestId.current
      ) return;

      setError(
        err.message ||
        "AI is unavailable. Please try again."
      );

    } finally {

      if (
        currentRequest === requestId.current
      ) {

        setLoading(false);
      }
    }
  }

  function readAdaptation() {

    if (!result) return;

    if (!("speechSynthesis" in window)) {

      setError(
        "Audio is unavailable in this browser."
      );

      return;
    }

    if (speaking) {

      stopReading();

      return;
    }

    window.speechSynthesis.cancel();

    const readableText =
      resultRef.current?.innerText ||
      result.adaptedContent;

    const utterance =
      new SpeechSynthesisUtterance(
        readableText
      );

    utterance.lang = "en-IN";
    utterance.rate = 0.8;

    utterance.onstart = () =>
      setSpeaking(true);

    utterance.onend = () =>
      setSpeaking(false);

    utterance.onerror = () =>
      setSpeaking(false);

    window.speechSynthesis.speak(
      utterance
    );
  }

  async function copyAdaptation() {

    if (!result) return;

    try {

      await navigator.clipboard.writeText(
        resultRef.current?.innerText ||
        result.adaptedContent
      );

      setCopied(true);

    } catch {

      setError(
        "Unable to copy automatically. You can select and copy the text manually."
      );
    }
  }

  return (

    <section className="neuroadapt">

      {/* HEADER */}

      <button
        type="button"
        className="na-header"
        aria-expanded={expanded}
        onClick={() => {

          if (expanded) stopReading();

          setExpanded(!expanded);

        }}
      >

        <div className="na-header-icon">
          <Sparkles size={28} />
        </div>

        <div className="na-header-text">

          <span>YOUR AI LEARNING COMPANION</span>

          <h2>NeuroAdapt AI</h2>

          <p>
            Understand the same lesson
            in a way that works for you.
          </p>

        </div>

        {expanded
          ? <ChevronUp size={25} />
          : <ChevronDown size={25} />
        }

      </button>

      {expanded && (

        <div className="na-body">

          {/* INTRODUCTION */}

          <div className="na-intro">

            <h3>
              How would you like to learn?
            </h3>

            <p>
              Choose a way to explore
              your learning material.
            </p>

          </div>

          {/* ADAPTATION MODES */}

          <div className="na-mode-grid">

            {modes.map(item => {

              const Icon = item.icon;

              return (

                <button
                  type="button"
                  key={item.id}

                  className={
                    `na-mode ${item.color} ${
                      mode === item.id
                        ? "selected"
                        : ""
                    }`
                  }

                  aria-pressed={
                    mode === item.id
                  }

                  disabled={loading}

                  onClick={() =>
                    changeMode(item.id)
                  }
                >

                  <div className="na-mode-icon">
                    <Icon size={25} />
                  </div>

                  <div>

                    <strong>
                      {item.title}
                    </strong>

                    <p>
                      {item.description}
                    </p>

                  </div>

                  {mode === item.id && (

                    <Check
                      className="na-selected-check"
                      size={20}
                    />

                  )}

                </button>

              );
            })}

          </div>

          {/* SOURCE CONTENT */}

          <div className="na-source">

            <label htmlFor="na-content">

              Learning content

            </label>

            <p>
              Use your current reading material
              or paste a smaller section.
            </p>

            <textarea

              id="na-content"

              value={content}

              disabled={loading}

              onChange={event =>
                changeContent(
                  event.target.value
                )
              }

              placeholder="Enter textbook content..."

              rows={6}

            />

            <div className="na-source-footer">

              <span>

                {content.length} / 15000 characters

              </span>

              <button
                type="button"
                className="na-text-button"
                disabled={loading}
                onClick={() =>
                  changeContent(text)
                }
              >

                Use reader text

              </button>

            </div>

          </div>

          {/* PRIVACY CONSENT */}

          <div className="na-consent">

            <ShieldCheck size={24} />

            <div>

              <strong>
                Before using AI
              </strong>

              <p>
                This text will be sent to Google
                Gemini for adaptation. Do not
                include names, personal information
                or private student records.
              </p>

              <label>

                <input

                  type="checkbox"

                  checked={consent}

                  disabled={loading}

                  onChange={event =>
                    setConsent(
                      event.target.checked
                    )
                  }

                />

                I have permission to send
                this learning content.

              </label>

            </div>

          </div>

          {/* GENERATE BUTTON */}

          <button

            type="button"

            className="na-generate"

            disabled={
              loading ||
              !content.trim() ||
              !consent ||
              content.length > 15000
            }

            onClick={generateAdaptation}

          >

            {loading ? (

              <>

                <LoaderCircle
                  size={22}
                  className="na-spinner"
                />

                Adapting your lesson...

              </>

            ) : (

              <>

                <Sparkles size={22} />

                {selectedMode.title}

              </>

            )}

          </button>

          <div
            className="na-status"
            role="status"
            aria-live="polite"
          >

            {loading && (

              <p>
                Preparing your accessible
                learning material.
              </p>

            )}

            {result && (

              <p>
                Your adapted content is ready.
              </p>

            )}

          </div>

          {/* ERROR */}

          {error && (

            <div
              className="na-error"
              role="alert"
            >

              <AlertCircle size={23} />

              <p>{error}</p>

            </div>

          )}

          {/* AI RESULT */}

          {result && (

            <section className="na-result">

              <div className="na-result-heading">

                <div>

                  <span>YOUR ADAPTED LESSON</span>

                  <h3>
                    {selectedMode.title}
                  </h3>

                </div>

                <Sparkles size={28} />

              </div>

              {/* COMPARISON */}

              <div className="na-comparison">

                <article className="na-original">

                  <div className="na-card-heading">

                    <BookOpen size={21} />

                    <h4>Original content</h4>

                  </div>

                  <div className="na-original-text">

                    {result.originalContent}

                  </div>

                </article>

                <article className="na-adapted">

                  <div className="na-card-heading">

                    <Sparkles size={21} />

                    <h4>AI-adapted content</h4>

                  </div>

                  <div
                    className="na-markdown"
                    ref={resultRef}
                  >

                    <ReactMarkdown
                      disallowedElements={[
                        "img",
                        "a"
                      ]}
                      unwrapDisallowed
                    >

                      {result.adaptedContent}

                    </ReactMarkdown>

                  </div>

                </article>

              </div>

              {/* RESULT ACTIONS */}

              <div className="na-actions">

                <button
                  type="button"
                  onClick={readAdaptation}
                >

                  {speaking ? (

                    <>

                      <Square size={19} />

                      Stop listening

                    </>

                  ) : (

                    <>

                      <Volume2 size={21} />

                      Listen to lesson

                    </>

                  )}

                </button>

                <button
                  type="button"
                  onClick={copyAdaptation}
                >

                  {copied
                    ? <Check size={20} />
                    : <Copy size={20} />
                  }

                  {copied
                    ? "Copied"
                    : "Copy content"
                  }

                </button>

              </div>

              {/* AI SAFETY NOTE */}

              <div className="na-review">

                <Lightbulb size={23} />

                <p>

                  AI helps make content easier
                  to understand, but it can make
                  mistakes. Keep the original
                  material available and ask
                  your teacher if something
                  seems unclear.

                </p>

              </div>

            </section>

          )}

        </div>

      )}

    </section>

  );
}

export default NeuroAdapt;