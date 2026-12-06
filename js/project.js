/* ==========================================================================
 * INTERACTIVE ML LAB — END-TO-END PROJECT BUILDER
 *
 * Turns a real problem statement into a structured, editable ML project
 * blueprint. The generated plan is a template, not a claim that data or
 * model results already exist.
 * ========================================================================== */
(function (global) {
  "use strict";

  const STAGES = [
    {
      title: "1. Define the problem and stakeholder",
      tasks: [
        "Name the person or organization that experiences the problem.",
        "Describe the current process and why it is insufficient.",
        "Define the decision the model output is intended to support.",
        "Specify a measurable success criterion and a baseline."
      ]
    },
    {
      title: "2. Find and audit the data",
      tasks: [
        "Record the source, licence, collection method, and date range.",
        "Confirm consent, privacy, permitted use, and data minimization.",
        "Inspect rows, columns, missing values, duplicates, and outliers.",
        "Check label quality, class balance, and possible data leakage."
      ]
    },
    {
      title: "3. Prepare features and targets",
      tasks: [
        "Define the target variable and prediction time horizon.",
        "Select features that are available at decision time.",
        "Encode categorical values and scale features when appropriate.",
        "Document every transformation and fit it on training data only."
      ]
    },
    {
      title: "4. Split and establish a baseline",
      tasks: [
        "Choose a random or time-based split that matches the data-generating process.",
        "Keep the test set untouched until final evaluation.",
        "Build a simple baseline model.",
        "Record the split seed, sizes, and class/target distributions."
      ]
    },
    {
      title: "5. Train and tune candidate models",
      tasks: [
        "Choose algorithms that match the task and data assumptions.",
        "Tune parameters using training data and validation or cross-validation.",
        "Compare models using the same evaluation protocol.",
        "Record hyperparameters, random seeds, and training limitations."
      ]
    },
    {
      title: "6. Evaluate and interpret",
      tasks: [
        "Report metrics appropriate to the problem and error costs.",
        "Inspect residuals or confusion-matrix error types.",
        "Compare performance against the baseline.",
        "Check subgroup performance, calibration, and uncertainty where relevant."
      ]
    },
    {
      title: "7. Build the digital artifact",
      tasks: [
        "Design an interface for the actual stakeholder and workflow.",
        "Show inputs, outputs, explanations, and model limitations.",
        "Add validation, error handling, and accessible interaction.",
        "Keep human review for consequential decisions."
      ]
    },
    {
      title: "8. Document, monitor, and present",
      tasks: [
        "Write a model card and data-provenance statement.",
        "Describe limitations, risks, and intended non-uses.",
        "Define monitoring for drift, performance, and harms.",
        "Prepare a reproducible demonstration and explain the mathematics."
      ]
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function field(labelText, defaultValue, name, multiline) {
    const label = el("label", "form-field");
    label.appendChild(el("span", "field-label", labelText));
    const input = multiline ? el("textarea", "text-input") : el("input", "text-input");
    if (!multiline) input.type = "text";
    input.name = name;
    input.value = defaultValue || "";
    if (multiline) {
      input.rows = 3;
      input.placeholder = "Describe the project details…";
    }
    label.appendChild(input);
    return { label, input };
  }

  function renderProjectBuilder(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Project workspace mount element was not found.");

    const root = el("div", "project-builder");
    root.appendChild(el("p", "lab-explanation",
      "Use this planner to move from a real stakeholder problem to a validated machine-learning artifact. Replace the example text with evidence from your own project. A generated brief is a planning document, not a substitute for data collection or model validation."));

    const formCard = el("section", "lab-card");
    formCard.appendChild(el("h3", "", "Project definition"));
    const title = field("Project title", "A measurable machine-learning solution", "title");
    const stakeholder = field("Stakeholder or intended user", "", "stakeholder");
    const problem = field("Problem and current process", "", "problem", true);
    const data = field("Dataset, source, licence, and time range", "", "data", true);
    const targetVariable = field("Target or discovery objective", "", "target");
    const features = field("Candidate input features", "", "features", true);
    const algorithm = field("Candidate algorithm(s) and mathematical reason", "", "algorithm", true);
    const evaluation = field("Evaluation metrics and baseline", "", "evaluation", true);
    const value = field("Measurable value to the stakeholder", "", "value", true);
    const risks = field("Risks, limitations, and human oversight", "", "risks", true);
    const controls = el("div", "lab-controls");
    [title, stakeholder, problem, data, targetVariable, features, algorithm, evaluation, value, risks]
      .forEach(item => controls.appendChild(item.label));
    formCard.appendChild(controls);
    const generate = el("button", "button button-primary", "Generate project blueprint");
    generate.type = "button";
    const exportButton = el("button", "button button-secondary", "Download project brief (.md)");
    exportButton.type = "button";
    exportButton.disabled = true;
    const brief = el("pre", "code-panel");
    brief.setAttribute("aria-live", "polite");
    brief.textContent = "Your structured project brief will appear here.";
    const status = el("p", "lab-result", "");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    formCard.append(generate, exportButton, brief, status);
    root.appendChild(formCard);

    let generatedText = "";
    function generateBrief() {
      const entries = [
        ["Project title", title.input.value],
        ["Stakeholder", stakeholder.input.value],
        ["Problem", problem.input.value],
        ["Dataset and provenance", data.input.value],
        ["Target or discovery objective", targetVariable.input.value],
        ["Candidate features", features.input.value],
        ["Algorithms and mathematical rationale", algorithm.input.value],
        ["Evaluation and baseline", evaluation.input.value],
        ["Measurable stakeholder value", value.input.value],
        ["Risks and oversight", risks.input.value]
      ];
      const missing = entries.filter((entry, index) => index > 0 && !entry[1].trim()).map(entry => entry[0]);
      if (missing.length) {
        status.textContent = "Complete these planning fields before generating: " + missing.join(", ") + ".";
        return;
      }
      generatedText = [
        "# " + entries[0][1].trim(),
        "",
        ...entries.slice(1).flatMap(entry => ["## " + entry[0], entry[1].trim(), ""]),
        "## Development workflow",
        ...STAGES.flatMap(stage => ["### " + stage.title, ...stage.tasks.map(task => "- [ ] " + task), ""]),
        "## Evidence still required",
        "- [ ] Dataset licence, provenance, and data quality verified.",
        "- [ ] Baseline and validation protocol documented.",
        "- [ ] Final metrics computed on an untouched test set.",
        "- [ ] Model limitations and stakeholder risks reviewed.",
        "- [ ] Digital artifact tested with representative users."
      ].join("\n");
      brief.textContent = generatedText;
      exportButton.disabled = false;
      status.textContent = "Blueprint generated. Replace assumptions with verified project evidence before presenting it.";
    }

    generate.addEventListener("click", generateBrief);
    exportButton.addEventListener("click", () => {
      if (!generatedText) return;
      const blob = new Blob([generatedText], { type: "text/markdown;charset=utf-8" });
      const url = global.URL.createObjectURL(blob);
      const anchor = el("a");
      anchor.href = url;
      anchor.download = "machine-learning-project-brief.md";
      anchor.click();
      global.setTimeout(() => global.URL.revokeObjectURL(url), 1000);
      status.textContent = "Project brief download prepared.";
    });

    const checklistCard = el("section", "lab-card");
    checklistCard.append(el("h3", "", "Project execution checklist"),
      el("p", "lab-explanation", "Tick each task as evidence is completed. Progress is shown for this page session; it is not saved to a server."));
    const progress = el("div", "progress-track");
    const progressBar = el("div", "progress-bar");
    progress.appendChild(progressBar);
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", "0");
    const progressText = el("p", "lab-result", "0 of 32 tasks completed (0%).");
    checklistCard.append(progress, progressText);

    const allCheckboxes = [];
    STAGES.forEach((stage, stageIndex) => {
      const group = el("section", "project-stage");
      group.appendChild(el("h4", "", stage.title));
      stage.tasks.forEach((task, taskIndex) => {
        const label = el("label", "checklist-item");
        const checkbox = el("input");
        checkbox.type = "checkbox";
        checkbox.name = "stage-" + stageIndex + "-task-" + taskIndex;
        label.append(checkbox, el("span", "", task));
        group.appendChild(label);
        allCheckboxes.push(checkbox);
        checkbox.addEventListener("change", updateProgress);
      });
      checklistCard.appendChild(group);
    });

    function updateProgress() {
      const completed = allCheckboxes.filter(input => input.checked).length;
      const percentage = Math.round(completed / allCheckboxes.length * 100);
      progressBar.style.width = percentage + "%";
      progress.setAttribute("aria-valuenow", String(percentage));
      progressText.textContent = completed + " of " + allCheckboxes.length +
        " tasks completed (" + percentage + "%).";
    }

    root.appendChild(checklistCard);
    mount.replaceChildren(root);
    return { element: root, stages: STAGES.length, tasks: allCheckboxes.length };
  }

  global.renderProjectBuilder = renderProjectBuilder;
  global.MLProjectBuilder = Object.freeze({
    render: renderProjectBuilder,
    stages: STAGES
  });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderProjectBuilder, stages: STAGES };
  }
})(typeof window !== "undefined" ? window : globalThis);
