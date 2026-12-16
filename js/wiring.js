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

  function initializeTheme() {
    const root = document.documentElement;
    const toggle = document.querySelector(".theme-toggle");
    const label = toggle && toggle.querySelector(".theme-toggle-label");
    const icon = toggle && toggle.querySelector(".theme-toggle-icon");
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    let savedTheme = "dark";
    try {
      const stored = global.localStorage.getItem("interactive-ml-lab-theme");
      if (stored === "light" || stored === "dark") savedTheme = stored;
    } catch (_) {
      // Storage may be unavailable; the in-page toggle still works.
    }

    function applyTheme(theme, persist) {
      const isLight = theme === "light";
      root.setAttribute("data-theme", isLight ? "light" : "dark");
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(isLight));
        toggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
      }
      if (label) label.textContent = isLight ? "Dark mode" : "Light mode";
      if (icon) icon.textContent = isLight ? "☾" : "☀";
      if (metaTheme) metaTheme.setAttribute("content", isLight ? "#f3f6fb" : "#0b1220");
      if (persist) {
        try { global.localStorage.setItem("interactive-ml-lab-theme", isLight ? "light" : "dark"); }
        catch (_) { /* Keep the selected theme for this page view. */ }
      }
    }

    applyTheme(savedTheme, false);
    if (toggle) {
      toggle.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next, true);
      });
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
    initializeTheme();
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
    initializeSection("artifacts-workspace", "Digital artifacts", global.renderArtifacts);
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
