import { useState, useRef, useEffect } from "react";
import { createWorker } from "tesseract.js";

import {
  Camera,
  Upload,
  ScanLine,
  BookOpen,
  ImagePlus,
  Trash2,
  ArrowRight,
  Copy,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  SwitchCamera,
  X
} from "lucide-react";

import "../styles/NeuroScan.css";

function NeuroScan({ onOpenReader }) {
  const [image, setImage] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rotation, setRotation] = useState(0);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState("environment");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const uploadRef = useRef(null);

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  /* LIVE CAMERA */

  useEffect(() => {
    if (!cameraOpen) return;

    let cancelled = false;
    let currentStream = null;

    async function startCamera() {
      setCameraReady(false);
      setError("");

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("INSECURE_CONTEXT");
        }

        currentStream =
          await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1920 },
              height: { ideal: 1080 }
            },
            audio: false
          });

        if (cancelled) {
          currentStream.getTracks().forEach(
            (track) => track.stop()
          );
          return;
        }

        streamRef.current = currentStream;

        if (videoRef.current) {
          videoRef.current.srcObject = currentStream;
          await videoRef.current.play();

          if (!cancelled) {
            setCameraReady(true);
          }
        }
      } catch (err) {
        if (cancelled) return;

        console.error(err);

        currentStream?.getTracks().forEach(
          (track) => track.stop()
        );

        if (err.message === "INSECURE_CONTEXT") {
          setError(
            "Live camera requires HTTPS or localhost. You can still upload an image."
          );
        } else if (err.name === "NotAllowedError") {
          setError(
            "Camera permission was denied. Allow camera access in your browser settings."
          );
        } else if (err.name === "NotFoundError") {
          setError("No camera was found on this device.");
        } else if (err.name === "NotReadableError") {
          setError(
            "Your camera may be in use by another application."
          );
        } else {
          setError(
            "Unable to open the camera. Please try again."
          );
        }

        setCameraOpen(false);
      }
    }

    startCamera();

    return () => {
      cancelled = true;

      currentStream?.getTracks().forEach(
        (track) => track.stop()
      );

      streamRef.current = null;
    };
  }, [cameraOpen, facingMode]);

  function openCamera() {
    setError("");
    setMessage("");
    setCameraReady(false);
    setCameraOpen(true);
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach(
      (track) => track.stop()
    );

    streamRef.current = null;

    setCameraOpen(false);
    setCameraReady(false);
  }

  function switchCamera() {
    setCameraReady(false);

    setFacingMode((previous) =>
      previous === "environment"
        ? "user"
        : "environment"
    );
  }

  /* CAPTURE PHOTO */

  function capturePhoto() {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !cameraReady) {
      setError("Camera is not ready yet.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Unable to capture the photo.");
          return;
        }

        setImage(URL.createObjectURL(blob));
        setText("");
        setRotation(0);
        setProgress(0);
        setError("");
        setMessage("Photo captured successfully.");

        closeCamera();
      },
      "image/jpeg",
      0.95
    );
  }

  /* IMAGE UPLOAD */

  function handleImage(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("Please select an image below 15 MB.");
      return;
    }

    closeCamera();

    setImage(URL.createObjectURL(file));
    setText("");
    setRotation(0);
    setProgress(0);
    setError("");
    setMessage("");
  }

  /* IMAGE PREPARATION */

  async function prepareImage() {
    const img = new Image();

    img.src = image;

    await img.decode();

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const scale = Math.min(
      1,
      2400 / Math.max(img.width, img.height)
    );

    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const rotated = rotation % 180 !== 0;

    canvas.width = rotated ? height : width;
    canvas.height = rotated ? width : height;

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.translate(
      canvas.width / 2,
      canvas.height / 2
    );

    ctx.rotate((rotation * Math.PI) / 180);

    ctx.drawImage(
      img,
      -width / 2,
      -height / 2,
      width,
      height
    );

    return canvas;
  }

  /* OCR TEXT EXTRACTION */

  async function extractText() {
    if (!image || loading) return;

    setLoading(true);
    setError("");
    setMessage("");
    setText("");
    setProgress(0);
    setStatus("Preparing your image...");

    let worker;

    try {
      const preparedImage = await prepareImage();

      worker = await createWorker("eng", 1, {
        logger: (info) => {
          if (info.status === "recognizing text") {
            setProgress(
              Math.round(info.progress * 100)
            );

            setStatus("Reading your textbook...");
          } else {
            setStatus("Preparing text recognition...");
          }
        }
      });

      const result = await worker.recognize(
        preparedImage
      );

      const extracted = result.data.text.trim();

      if (!extracted) {
        setError(
          "No readable text found. Try taking a clearer photo."
        );

        return;
      }

      setText(extracted);
      setProgress(100);

      setMessage(
        "Text extracted! Review it before reading."
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to scan this image. Please try again."
      );
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch (err) {
          console.error(err);
        }
      }

      setLoading(false);
    }
  }

  function clearScan() {
    closeCamera();

    setImage("");
    setText("");
    setProgress(0);
    setStatus("");
    setError("");
    setMessage("");
    setRotation(0);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);

      setMessage("Text copied successfully.");
    } catch {
      setError(
        "Please select and copy the text manually."
      );
    }
  }

  function openReader() {
    if (!text.trim()) return;

    try {
      sessionStorage.setItem(
        "nb-scanned-text",
        text
      );

      onOpenReader();
    } catch {
      setError(
        "Unable to transfer text. Please copy it manually."
      );
    }
  }

  return (
    <div className="neuroscan">

      {/* HEADER */}

      <header className="scan-header">
        <div className="scan-kicker">
          <ScanLine size={18} />
          YOUR TEXTBOOK SCANNER
        </div>

        <h1>NeuroScan</h1>

        <p>
          Turn printed pages into a comfortable
          reading experience.
        </p>
      </header>

      <section className="scan-upload-panel">
        <h2>Scan your textbook</h2>

        <p>
          Capture a page using your camera or
          upload an existing photo.
        </p>

        <input
          ref={uploadRef}
          type="file"
          accept="image/*"
          onChange={handleImage}
          hidden
        />

        {/* LIVE CAMERA INTERFACE */}

        {cameraOpen ? (
          <div className="scan-camera">

            <div className="camera-topbar">
              <span>
                <span className="camera-live-dot" />
                {cameraReady ? "Camera ready" : "Starting camera"}
              </span>

              <button
                className="camera-icon-button"
                aria-label="Close camera"
                onClick={closeCamera}
              >
                <X size={23} />
              </button>
            </div>

            <div className="camera-viewfinder">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                aria-label="Live textbook camera preview"
              />

              <div
                className="camera-guide"
                aria-hidden="true"
              >
                <span className="guide-corner top-left" />
                <span className="guide-corner top-right" />
                <span className="guide-corner bottom-left" />
                <span className="guide-corner bottom-right" />
              </div>

              <div className="camera-instruction">
                Position your textbook inside the frame
              </div>
            </div>

            <div className="camera-controls">

              <button
                className="camera-control-button"
                onClick={() => uploadRef.current?.click()}
              >
                <ImagePlus size={25} />
                <span>Gallery</span>
              </button>

              <button
                className="camera-shutter"
                aria-label="Capture photo"
                disabled={!cameraReady}
                onClick={capturePhoto}
              >
                <span />
              </button>

              <button
                className="camera-control-button"
                onClick={switchCamera}
                disabled={!cameraReady}
              >
                <SwitchCamera size={25} />
                <span>Switch</span>
              </button>

            </div>
          </div>
        ) : !image ? (

          /* EMPTY STATE */

          <div className="scan-empty">
            <div className="scan-empty-icon">
              <ImagePlus
                size={52}
                strokeWidth={1.4}
              />
            </div>

            <h3>Your page goes here</h3>

            <p>
              Make sure the text is clear and
              the page has good lighting.
            </p>
          </div>
        ) : (

          /* CAPTURED IMAGE */

          <div className="scan-preview">
            <img
              src={image}
              alt="Textbook page selected for scanning"
              style={{
                transform: `rotate(${rotation}deg)`
              }}
            />
          </div>
        )}

        {/* CAMERA AND UPLOAD BUTTONS */}

        {!cameraOpen && (
          <div className="scan-upload-actions">
            <button
              className="scan-primary"
              disabled={loading}
              onClick={openCamera}
            >
              <Camera size={21} />

              {image ? "Retake photo" : "Open camera"}
            </button>

            <button
              className="scan-secondary"
              disabled={loading}
              onClick={() => uploadRef.current?.click()}
            >
              <Upload size={21} />
              Upload image
            </button>
          </div>
        )}

        {/* IMAGE ACTIONS */}

        {image && !cameraOpen && (
          <>
            <div className="scan-image-actions">

              <button
                className="scan-secondary"
                disabled={loading}
                onClick={() => {
                  setRotation(
                    (old) => (old + 90) % 360
                  );

                  setText("");
                  setMessage("");
                  setProgress(0);
                }}
              >
                <RotateCw size={19} />
                Rotate
              </button>

              <button
                className="scan-secondary"
                disabled={loading}
                onClick={clearScan}
              >
                <Trash2 size={19} />
                Remove
              </button>

            </div>

            <button
              className="scan-extract"
              disabled={loading}
              onClick={extractText}
            >
              <ScanLine size={23} />

              {loading
                ? "Scanning your page..."
                : "Extract text"}
            </button>
          </>
        )}

        {/* OCR PROGRESS */}

        {loading && (
          <div
            className="scan-progress"
            role="status"
          >
            <div className="scan-progress-label">
              <span>{status}</span>
              <strong>{progress}%</strong>
            </div>

            <progress
              value={progress}
              max="100"
              aria-label="Text extraction progress"
            />
          </div>
        )}

      </section>

      {/* ERROR AND SUCCESS MESSAGES */}

      {error && (
        <div className="scan-error" role="alert">
          <AlertCircle size={22} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="scan-success" role="status">
          <CheckCircle2 size={22} />
          <span>{message}</span>
        </div>
      )}

      {/* EXTRACTED TEXT */}

      {text && !cameraOpen && (
        <section className="scan-result">
          <div className="scan-result-heading">
            <BookOpen size={28} />

            <div>
              <h2>Your extracted text</h2>

              <p>
                Correct any mistakes before
                opening the reader.
              </p>
            </div>
          </div>

          <textarea
            value={text}
            aria-label="Extracted textbook text"
            onChange={(event) =>
              setText(event.target.value)
            }
            rows={10}
          />

          <div className="scan-result-actions">

            <button
              className="scan-secondary"
              onClick={copyText}
            >
              <Copy size={20} />
              Copy text
            </button>

            <button
              className="scan-primary"
              onClick={openReader}
              disabled={!text.trim()}
            >
              Open in NeuroLens
              <ArrowRight size={21} />
            </button>

          </div>
        </section>
      )}

      {/* SCANNING TIPS */}

      <section className="scan-tips">
        <h3>Tips for a better scan</h3>

        <div>
          <CheckCircle2 size={20} />
          Keep the textbook page flat.
        </div>

        <div>
          <CheckCircle2 size={20} />
          Use good lighting without shadows.
        </div>

        <div>
          <CheckCircle2 size={20} />
          Hold your camera steady.
        </div>

        <div>
          <CheckCircle2 size={20} />
          Review the extracted words for mistakes.
        </div>
      </section>

    </div>
  );
}

export default NeuroScan;