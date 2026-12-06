/* ==========================================================================
 * INTERACTIVE ML LAB — APPLICATION WIRING
 *
 * Loads each renderer into its semantic section after all ordered script
 * dependencies have loaded. A section failure is isolated and reported in
 * that section so the rest of the learning resource remains usable.
 * ========================================================================== */
(function (global) {
  "use strict";

  function showError(mount, label, error) {
    if (!mount) return;
    const message = document.createElement("p");
    message.className = "error-message";
    message.setAttribute("role", "alert");
    message.textContent = label + " could not be initialized: " +
      (error && error.message ? error.message : String(error));
    mount.replaceChildren(message);
  }

  function initializeSection(id, label, renderer) {
    const mount = document.getElementById(id);
    if (!mount) return;
    try {
      renderer(mount);
    } catch (error) {
      showError(mount, label, error);
    }
  }

  function initializeNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });
  }

  function initialize() {
    if (global.__interactiveMLLabInitialized) return;
    global.__interactiveMLLabInitialized = true;
    initializeNavigation();

    initializeSection("foundations-workspace", "Mathematical foundations",
      global.renderFoundationsDataLab);
    initializeSection("supervised-workspace", "Supervised learning",
      global.renderSupervisedLab);
    initializeSection("unsupervised-workspace", "Unsupervised learning",
      global.renderUnsupervisedLab);
    initializeSection("labs-workspace", "Guided practical labs",
      global.renderLabs);
    initializeSection("applications-workspace", "Applications and datasets",
      global.renderApplications);
    initializeSection("artifacts-workspace", "Digital artifacts", mount => {
      global.renderArtifacts(mount);
      const heading = document.createElement("h3");
      heading.textContent = "Local face-detection demonstration";
      const description = document.createElement("p");
      description.className = "lab-explanation";
      description.textContent = "Try browser-native face localization on a local image or camera stream. Camera access is user-initiated and browser support varies.";
      const faceMount = document.createElement("div");
      faceMount.id = "face-detection-mount";
      faceMount.className = "face-detection-mount";
      mount.append(heading, description, faceMount);
      global.renderFaceDetectionLab(faceMount);
    });
    initializeSection("assessment-workspace", "Knowledge assessment", mount => {
      global.renderAssessment(mount);
      const heading = document.createElement("h3");
      heading.textContent = "Algorithm validation checks";
      const description = document.createElement("p");
      description.className = "lab-explanation";
      description.textContent = "Run deterministic smoke tests against the mathematical utilities and model implementations. Browser execution is required to see the actual test results.";
      const validationMount = document.createElement("div");
      validationMount.id = "validation-workspace";
      validationMount.className = "validation-mount";
      mount.append(heading, description, validationMount);
      global.renderValidation(validationMount);
    });
    initializeSection("project-workspace", "Project planner",
      global.renderProjectBuilder);
    initializeSection("about-workspace", "Course information",
      global.renderAbout);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

  global.initializeInteractiveMLLab = initialize;
})(typeof window !== "undefined" ? window : globalThis);
