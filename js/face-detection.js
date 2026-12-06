/* ==========================================================================
 * INTERACTIVE ML LAB — LOCAL FACE-DETECTION DEMONSTRATION
 *
 * Uses the browser's experimental FaceDetector API when implemented by the
 * current browser. No image or camera frame is uploaded to a server.
 * Detection is user-triggered; camera access is never requested on load.
 *
 * Important: FaceDetector is not supported in every browser/version. This
 * module reports unsupported capability rather than fabricating detections.
 * ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderFaceDetectionLab(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Face-detection workspace mount element was not found.");

    const root = el("div", "face-detection-lab");
    const intro = el("p", "lab-explanation",
      "Choose a local image or start your camera to test the browser's native face detector. Processing remains on this device. Camera permission is requested only when you press Start camera.");
    root.appendChild(intro);

    const capability = typeof global.FaceDetector === "function";
    const status = el("p", "lab-result", capability
      ? "Native FaceDetector is available in this browser. Select an image or start the camera."
      : "Native FaceDetector is not available in this browser. This demonstration will not invent face boxes or upload your image to a third-party service.");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    root.appendChild(status);

    const controls = el("div", "lab-controls");
    const fileLabel = el("label", "form-field");
    fileLabel.appendChild(el("span", "field-label", "Select an image from this device"));
    const fileInput = el("input", "text-input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileLabel.appendChild(fileInput);

    const startButton = el("button", "button button-primary", "Start camera");
    startButton.type = "button";
    const stopButton = el("button", "button button-secondary", "Stop camera");
    stopButton.type = "button";
    stopButton.disabled = true;
    controls.append(fileLabel, startButton, stopButton);
    root.appendChild(controls);

    const mediaPanel = el("div", "face-media-panel");
    const video = el("video", "face-video");
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("aria-label", "Live camera preview");
    video.hidden = true;
    const image = el("img", "face-image");
    image.alt = "Selected local image for face detection";
    image.hidden = true;
    const canvas = el("canvas", "face-overlay");
    canvas.setAttribute("aria-label", "Image with detected face bounding boxes");
    const empty = el("p", "workspace-placeholder", "The image or camera preview will appear here.");
    mediaPanel.append(video, image, canvas, empty);
    root.appendChild(mediaPanel);

    const results = el("section", "lab-card");
    results.appendChild(el("h3", "", "Detection results"));
    const resultText = el("p", "lab-explanation", "No detection has been run yet.");
    results.appendChild(resultText);
    root.appendChild(results);

    let detector = null;
    let stream = null;
    let animationFrame = null;
    let detecting = false;
    let activeObjectUrl = null;
    let mode = null;

    function setStatus(message, isError) {
      status.textContent = message;
      status.classList.toggle("is-error", Boolean(isError));
    }

    function clearCanvas() {
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function drawBoxes(source, width, height, faces) {
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, width, height);
      context.drawImage(source, 0, 0, width, height);
      context.lineWidth = Math.max(2, Math.round(width / 240));
      context.strokeStyle = "#35d39a";
      context.fillStyle = "#35d39a";
      context.font = "16px system-ui, sans-serif";
      faces.forEach((face, index) => {
        const box = face.boundingBox;
        if (!box) return;
        context.strokeRect(box.x, box.y, box.width, box.height);
        context.fillText("Face " + (index + 1), box.x, Math.max(18, box.y - 6));
      });
      resultText.textContent = faces.length
        ? faces.length + " face candidate(s) reported by the browser detector."
        : "No faces were reported in this frame. This does not prove that no face is present.";
    }

    function getDetector() {
      if (!capability) {
        throw new Error("FaceDetector is unsupported here. Try a browser/version that implements the native FaceDetector API.");
      }
      if (!detector) detector = new global.FaceDetector({ fastMode: true, maxDetectedFaces: 20 });
      return detector;
    }

    async function detectImage(source) {
      const activeDetector = getDetector();
      setStatus("Analysing the selected image locally…", false);
      try {
        const faces = await activeDetector.detect(source);
        const width = source.naturalWidth || source.videoWidth || source.width;
        const height = source.naturalHeight || source.videoHeight || source.height;
        if (!width || !height) throw new Error("The selected image has no readable dimensions.");
        drawBoxes(source, width, height, faces);
        setStatus("Detection finished. The image remained in this browser.", false);
      } catch (error) {
        setStatus(error.message || "The browser detector could not process this image.", true);
      }
    }

    async function cameraLoop() {
      if (!stream || mode !== "camera") return;
      if (!detecting && video.readyState >= 2) {
        detecting = true;
        try {
          const faces = await getDetector().detect(video);
          drawBoxes(video, video.videoWidth, video.videoHeight, faces);
        } catch (error) {
          setStatus(error.message || "Camera-frame detection failed.", true);
          stopCamera();
          return;
        } finally {
          detecting = false;
        }
      }
      if (stream && mode === "camera") animationFrame = global.requestAnimationFrame(cameraLoop);
    }

    function stopCamera() {
      if (animationFrame !== null) global.cancelAnimationFrame(animationFrame);
      animationFrame = null;
      if (stream) stream.getTracks().forEach(track => track.stop());
      stream = null;
      mode = null;
      video.pause();
      video.srcObject = null;
      video.hidden = true;
      stopButton.disabled = true;
      startButton.disabled = false;
      if (canvas.width && canvas.height) clearCanvas();
    }

    fileInput.addEventListener("change", async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type || !file.type.startsWith("image/")) {
        setStatus("Please select a valid image file.", true);
        return;
      }
      stopCamera();
      if (activeObjectUrl) global.URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = global.URL.createObjectURL(file);
      image.onload = () => {
        image.hidden = false;
        video.hidden = true;
        empty.hidden = true;
        mode = "image";
        detectImage(image);
      };
      image.onerror = () => setStatus("The selected image could not be opened.", true);
      image.src = activeObjectUrl;
      if (!capability) {
        empty.hidden = true;
        image.hidden = false;
        setStatus("Image loaded locally, but this browser does not provide FaceDetector. No face result can be computed here.", true);
      }
    });

    startButton.addEventListener("click", async () => {
      if (!capability) {
        setStatus("Camera detection is unavailable because this browser does not implement FaceDetector.", true);
        return;
      }
      if (!global.navigator.mediaDevices || !global.navigator.mediaDevices.getUserMedia) {
        setStatus("Camera access requires a supported browser and a secure context (HTTPS or localhost).", true);
        return;
      }
      try {
        getDetector();
        stream = await global.navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false
        });
        mode = "camera";
        video.srcObject = stream;
        video.hidden = false;
        image.hidden = true;
        empty.hidden = true;
        await video.play();
        startButton.disabled = true;
        stopButton.disabled = false;
        setStatus("Camera is active. Frames are analysed locally; press Stop camera to end access.", false);
        animationFrame = global.requestAnimationFrame(cameraLoop);
      } catch (error) {
        stopCamera();
        setStatus(error.message || "Camera permission was denied or the camera could not be opened.", true);
      }
    });

    stopButton.addEventListener("click", () => {
      stopCamera();
      setStatus("Camera stopped. The camera tracks have been released.", false);
      resultText.textContent = "Camera session ended.";
    });

    // Release camera and temporary object URLs when the workspace is removed.
    root.dispose = function () {
      stopCamera();
      if (activeObjectUrl) global.URL.revokeObjectURL(activeObjectUrl);
    };

    mount.replaceChildren(root);
    return { element: root, supported: capability, dispose: root.dispose };
  }

  global.renderFaceDetectionLab = renderFaceDetectionLab;
  global.MLFaceDetection = Object.freeze({ render: renderFaceDetectionLab });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderFaceDetectionLab };
  }
})(typeof window !== "undefined" ? window : globalThis);
