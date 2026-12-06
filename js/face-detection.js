/* ==========================================================================
 * INTERACTIVE ML LAB — LOCAL FACE-DETECTION DEMONSTRATION
 *
 * Uses MediaPipe Tasks Vision (loaded on demand from jsDelivr) rather than
 * the experimental browser-native FaceDetector API. Detection runs locally
 * in this browser. The selected image/video frames are not uploaded.
 *
 * First use requires an internet connection to load the JS runtime, WASM
 * files, and the public pretrained model. Camera permission is requested
 * only after the user presses Start camera.
 * ========================================================================== */
(function (global) {
  "use strict";

  const VISION_MODULE_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
  const WASM_ROOT =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
  const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";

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
      "Detect faces in a local image or live camera preview using MediaPipe's pretrained face detector. The model runs in this browser; image pixels and camera frames are not sent to a server. The first run downloads the detector runtime and model. Camera permission is requested only when you press Start camera.");
    root.appendChild(intro);

    const status = el("p", "lab-result",
      "Ready. Choose an image or start the camera. An internet connection is required the first time the detector loads.");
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

    let visionModulePromise = null;
    let imageDetector = null;
    let videoDetector = null;
    let stream = null;
    let animationFrame = null;
    let detecting = false;
    let activeObjectUrl = null;
    let mode = null;
    let lastVideoDetection = 0;
    let disposed = false;

    function setStatus(message, isError) {
      status.textContent = message;
      status.classList.toggle("is-error", Boolean(isError));
    }

    function clearCanvas() {
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function getBox(detection) {
      const box = detection && detection.boundingBox;
      if (!box) return null;
      return {
        x: box.originX,
        y: box.originY,
        width: box.width,
        height: box.height
      };
    }

    function drawDetections(source, width, height, detections) {
      if (!width || !height) throw new Error("The media source has no readable dimensions.");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, width, height);
      context.drawImage(source, 0, 0, width, height);
      context.lineWidth = Math.max(2, Math.round(width / 240));
      context.strokeStyle = "#35d39a";
      context.fillStyle = "#35d39a";
      context.font = "16px system-ui, sans-serif";

      let count = 0;
      (detections || []).forEach((detection, index) => {
        const box = getBox(detection);
        if (!box) return;
        count += 1;
        context.strokeRect(box.x, box.y, box.width, box.height);
        const score = detection.categories && detection.categories[0]
          ? Math.round(detection.categories[0].score * 100)
          : null;
        const label = score === null ? "Face " + (index + 1) : "Face " + (index + 1) + " · " + score + "%";
        context.fillText(label, box.x, Math.max(18, box.y - 6));
      });

      resultText.textContent = count
        ? count + " face(s) detected. Labels show the model's detection confidence."
        : "No faces were detected in this frame. This does not prove that no face is present.";
    }

    async function loadVisionModule() {
      if (!visionModulePromise) {
        visionModulePromise = import(VISION_MODULE_URL).catch(error => {
          visionModulePromise = null;
          throw new Error("Could not load the face-detection library. Check your internet connection or CDN access, then try again. " + (error.message || ""));
        });
      }
      return visionModulePromise;
    }

    async function getDetector(runningMode) {
      const existing = runningMode === "IMAGE" ? imageDetector : videoDetector;
      if (existing) return existing;

      setStatus("Loading the face-detection runtime and pretrained model…", false);
      const vision = await loadVisionModule();
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);
      const detector = await vision.FaceDetector.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: "CPU"
        },
        runningMode,
        minDetectionConfidence: 0.5
      });

      if (disposed) {
        detector.close();
        throw new Error("The face-detection workspace was closed.");
      }
      if (runningMode === "IMAGE") imageDetector = detector;
      else videoDetector = detector;
      return detector;
    }

    async function detectImage(source) {
      try {
        const activeDetector = await getDetector("IMAGE");
        if (disposed || mode !== "image") return;
        setStatus("Analysing the selected image locally…", false);
        const result = activeDetector.detect(source);
        const width = source.naturalWidth || source.width;
        const height = source.naturalHeight || source.height;
        drawDetections(source, width, height, result.detections);
        setStatus("Detection finished. The image remained in this browser.", false);
      } catch (error) {
        setStatus(error.message || "The detector could not process this image.", true);
      }
    }

    async function cameraLoop(timestamp) {
      if (!stream || mode !== "camera" || disposed) return;
      // Limit inference frequency to reduce CPU usage while keeping the preview smooth.
      if (!detecting && video.readyState >= 2 && timestamp - lastVideoDetection >= 120) {
        detecting = true;
        lastVideoDetection = timestamp;
        try {
          const activeDetector = await getDetector("VIDEO");
          if (!stream || mode !== "camera" || disposed) return;
          const result = activeDetector.detectForVideo(video, timestamp);
          drawDetections(video, video.videoWidth, video.videoHeight, result.detections);
        } catch (error) {
          setStatus(error.message || "Camera-frame detection failed.", true);
          stopCamera();
          return;
        } finally {
          detecting = false;
        }
      }
      if (stream && mode === "camera" && !disposed) {
        animationFrame = global.requestAnimationFrame(cameraLoop);
      }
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
      mode = "image";
      if (activeObjectUrl) global.URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = global.URL.createObjectURL(file);
      image.onload = () => {
        image.hidden = false;
        video.hidden = true;
        empty.hidden = true;
        detectImage(image);
      };
      image.onerror = () => setStatus("The selected image could not be opened.", true);
      image.src = activeObjectUrl;
    });

    startButton.addEventListener("click", async () => {
      if (!global.navigator.mediaDevices || !global.navigator.mediaDevices.getUserMedia) {
        setStatus("Camera access requires HTTPS or localhost and a browser that supports getUserMedia.", true);
        return;
      }
      stopCamera();
      try {
        // Load the detector before opening the camera so failures do not leave it running.
        const activeDetector = await getDetector("VIDEO");
        if (disposed) return;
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
        lastVideoDetection = 0;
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

    root.dispose = function () {
      disposed = true;
      stopCamera();
      if (activeObjectUrl) global.URL.revokeObjectURL(activeObjectUrl);
      if (imageDetector) imageDetector.close();
      if (videoDetector) videoDetector.close();
      imageDetector = null;
      videoDetector = null;
    };

    mount.replaceChildren(root);
    return { element: root, supported: true, dispose: root.dispose };
  }

  global.renderFaceDetectionLab = renderFaceDetectionLab;
  global.MLFaceDetection = Object.freeze({ render: renderFaceDetectionLab });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderFaceDetectionLab };
  }
})(typeof window !== "undefined" ? window : globalThis);
