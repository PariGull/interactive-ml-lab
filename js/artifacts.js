/* ==========================================================================
 * INTERACTIVE ML LAB — DIGITAL ARTIFACT GALLERY
 *
 * Demonstrates how mathematical models can become useful digital products.
 * Includes a model-card builder and confusion-matrix metric calculator.
 * ========================================================================== */
(function (global) {
  "use strict";

  const ARTIFACTS = [
    {
      title: "Customer segment explorer",
      stakeholder: "Retail analytics manager",
      problem: "Customer records are difficult to summarize into actionable patterns.",
      algorithm: "K-Means + PCA",
      output: "Interactive segment map, cluster profiles, and segment-size summary.",
      value: "Evaluate campaign response, retention, and segment stability against a baseline.",
      status: "Prototype available",
      link: "#unsupervised"
    },
    {
      title: "Credit-risk decision-support dashboard",
      stakeholder: "Credit-risk analyst",
      problem: "Applicants need consistent risk estimates and transparent review evidence.",
      algorithm: "Logistic Regression, Decision Tree, Random Forest",
      output: "Probability estimates, threshold controls, confusion matrix, and model card.",
      value: "Measure calibration, recall, subgroup error rates, and review time.",
      status: "Design specification",
      link: "#supervised"
    },
    {
      title: "Predictive-maintenance alert board",
      stakeholder: "Maintenance engineer",
      problem: "Unexpected equipment stoppages disrupt operations.",
      algorithm: "Classification, regression, anomaly detection",
      output: "Equipment health indicators, ranked alerts, and alert history.",
      value: "Measure warning lead time, downtime, and false alarms.",
      status: "Design specification",
      link: "#applications"
    },
    {
      title: "Crop-yield estimation tool",
      stakeholder: "Agronomist or farm manager",
      problem: "Yield planning must account for weather, soil, and seasonal conditions.",
      algorithm: "Linear Regression, Random Forest Regression",
      output: "Field-level yield estimates and error ranges.",
      value: "Measure MAE/RMSE by crop and season against a historical baseline.",
      status: "Design specification",
      link: "#applications"
    },
    {
      title: "Student-support trend monitor",
      stakeholder: "Academic support coordinator",
      problem: "Course teams need early visibility into aggregate learning difficulties.",
      algorithm: "Logistic Regression, clustering",
      output: "Course-level trends and voluntary support follow-up indicators.",
      value: "Measure support uptake, course completion, and subgroup error rates.",
      status: "Design specification",
      link: "#applications"
    },
    {
      title: "Image face-detection interface",
      stakeholder: "Computer-vision learner or researcher",
      problem: "A user needs to inspect face-localization results on an image or camera stream.",
      algorithm: "Browser-native FaceDetector API",
      output: "Local image preview with detected bounding boxes.",
      value: "Measure detection coverage and localization quality against annotated examples.",
      status: "Prototype available where supported",
      link: "#artifacts"
    },
    {
      title: "Model evaluation report",
      stakeholder: "Data scientist or model reviewer",
      problem: "Model performance is often reduced to a single score without context.",
      algorithm: "Confusion matrix, MAE/RMSE, ROC-AUC, calibration",
      output: "Structured metrics, test-set details, assumptions, and limitations.",
      value: "Track baseline improvement, error types, and validation reproducibility.",
      status: "Interactive builder below",
      link: "#artifacts"
    },
    {
      title: "Recommendation prototype",
      stakeholder: "Digital product manager",
      problem: "Users need relevant items from a large catalogue.",
      algorithm: "Nearest neighbors, content similarity, collaborative filtering",
      output: "Ranked recommendations with explanation and feedback capture.",
      value: "Measure precision@k, recall@k, diversity, and controlled user engagement.",
      status: "Design specification",
      link: "#applications"
    },
    {
      title: "Fraud-review prioritization queue",
      stakeholder: "Fraud operations analyst",
      problem: "A review team cannot investigate every transaction at the same priority.",
      algorithm: "Classification and anomaly detection",
      output: "Ranked cases, evidence indicators, and human-review workflow.",
      value: "Measure precision at review capacity, recall, and false-positive burden.",
      status: "Design specification",
      link: "#applications"
    },
    {
      title: "Dimensionality-reduction visualizer",
      stakeholder: "Researcher or ML student",
      problem: "High-dimensional feature relationships are difficult to inspect.",
      algorithm: "PCA, MDS, Isomap, LLE",
      output: "Two-dimensional embedding with method diagnostics.",
      value: "Measure explained variance, stress, neighborhood preservation, and stability.",
      status: "Prototype available",
      link: "#unsupervised"
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function numericField(labelText, defaultValue, name) {
    const label = el("label", "form-field");
    label.appendChild(el("span", "field-label", labelText));
    const input = el("input", "text-input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.value = String(defaultValue);
    input.name = name;
    label.appendChild(input);
    return { label, input };
  }

  function textField(labelText, defaultValue, name) {
    const label = el("label", "form-field");
    label.appendChild(el("span", "field-label", labelText));
    const input = el("input", "text-input");
    input.type = "text";
    input.value = defaultValue;
    input.name = name;
    label.appendChild(input);
    return { label, input };
  }

  function renderArtifacts(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Artifacts workspace mount element was not found.");

    const root = el("div", "digital-artifacts");
    root.appendChild(el("p", "lab-explanation",
      "An algorithm becomes a digital artifact when it is embedded in a workflow for a real stakeholder, produces an interpretable output, and is evaluated against a measurable problem. The examples below are design opportunities, not claims that these systems have been deployed."));

    root.appendChild(el("h3", "", "Digital artifact gallery"));
    const grid = el("div", "artifact-grid");
    ARTIFACTS.forEach((item, index) => {
      const card = el("article", "lab-card artifact-card");
      card.append(el("p", "eyebrow", "ARTIFACT " + String(index + 1).padStart(2, "0")),
        el("h4", "", item.title),
        el("p", "artifact-status", item.status));
      [
        ["Potential user", item.stakeholder],
        ["Problem", item.problem],
        ["Algorithm", item.algorithm],
        ["Digital output", item.output],
        ["Measurable value", item.value]
      ].forEach(pair => {
        const detail = el("div", "application-detail");
        detail.append(el("strong", "", pair[0]), el("p", "", pair[1]));
        card.appendChild(detail);
      });
      const link = el("a", "text-link", "Explore related section");
      link.href = item.link;
      card.appendChild(link);
      grid.appendChild(card);
    });
    root.appendChild(grid);

    // Model card generator
    const modelCard = el("section", "lab-card artifact-builder");
    modelCard.append(el("h3", "", "Interactive artifact 1 · Model-card generator"),
      el("p", "lab-explanation",
        "Create a concise model documentation draft. Replace the example values with details from your own experiment; do not treat blank or illustrative fields as evidence."));
    const project = textField("Model or project name", "Binary classification teaching model", "project");
    const intended = textField("Intended use", "Educational demonstration on synthetic data", "intended");
    const data = textField("Training data and provenance", "Synthetic two-feature teaching dataset", "data");
    const model = textField("Algorithm and key settings", "Logistic Regression; fixed random split", "model");
    const metric = textField("Evaluation result and test protocol", "Enter your measured test metrics and split details", "metric");
    const limits = textField("Known limitations and risks", "Small sample; not validated for real decisions", "limits");
    const modelControls = el("div", "lab-controls");
    [project, intended, data, model, metric, limits].forEach(item => modelControls.appendChild(item.label));
    const generate = el("button", "button button-primary", "Generate model card");
    generate.type = "button";
    const copyModel = el("button", "button button-secondary", "Copy model card");
    copyModel.type = "button";
    const modelOutput = el("pre", "code-panel");
    modelOutput.setAttribute("aria-live", "polite");
    modelOutput.textContent = "Your model card will appear here.";
    const modelStatus = el("p", "lab-result", "");
    modelStatus.setAttribute("aria-live", "polite");
    let generatedCard = "";

    generate.addEventListener("click", () => {
      const values = [project, intended, data, model, metric, limits].map(item => item.input.value.trim());
      if (values.some(value => !value)) {
        modelStatus.textContent = "Complete all fields before generating the model card.";
        return;
      }
      generatedCard = [
        "# Model Card: " + values[0],
        "",
        "## Intended use",
        values[1],
        "",
        "## Data and provenance",
        values[2],
        "",
        "## Model",
        values[3],
        "",
        "## Evaluation",
        values[4],
        "",
        "## Limitations and risks",
        values[5],
        "",
        "## Review checklist",
        "- [ ] Test set was kept separate from model fitting.",
        "- [ ] Baselines and relevant metrics were reported.",
        "- [ ] Data provenance, consent, and licensing were checked.",
        "- [ ] Subgroup performance and potential harms were reviewed.",
        "- [ ] Deployment monitoring and human oversight were defined."
      ].join("\n");
      modelOutput.textContent = generatedCard;
      modelStatus.textContent = "Model card draft generated. Verify every claim against the experiment before sharing.";
    });

    copyModel.addEventListener("click", async () => {
      if (!generatedCard) {
        modelStatus.textContent = "Generate the model card before copying it.";
        return;
      }
      try {
        if (!global.navigator.clipboard || !global.navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
        await global.navigator.clipboard.writeText(generatedCard);
        modelStatus.textContent = "Model card copied to clipboard.";
      } catch (error) {
        modelStatus.textContent = "Clipboard unavailable. Select the generated text and copy it manually.";
      }
    });
    modelCard.append(modelControls, generate, copyModel, modelOutput, modelStatus);
    root.appendChild(modelCard);

    // Confusion-matrix metric calculator
    const metricCard = el("section", "lab-card artifact-builder");
    metricCard.append(el("h3", "", "Interactive artifact 2 · Confusion-matrix calculator"),
      el("p", "lab-explanation",
        "Enter the counts from a binary classifier's test set. The calculator derives accuracy, precision, recall/sensitivity, specificity, and F1. These metrics depend on the selected positive class."));
    const tp = numericField("True positives (TP)", 42, "tp");
    const fp = numericField("False positives (FP)", 8, "fp");
    const fn = numericField("False negatives (FN)", 10, "fn");
    const tn = numericField("True negatives (TN)", 40, "tn");
    const metricControls = el("div", "lab-controls");
    [tp, fp, fn, tn].forEach(item => metricControls.appendChild(item.label));
    const calculate = el("button", "button button-primary", "Calculate classification metrics");
    calculate.type = "button";
    const metricOutput = el("div", "results-grid");
    metricOutput.setAttribute("aria-live", "polite");
    const metricNote = el("p", "lab-explanation", "");
    calculate.addEventListener("click", () => {
      try {
        const values = [tp, fp, fn, tn].map(item => Number(item.input.value));
        if (values.some(value => !Number.isInteger(value) || value < 0)) {
          throw new Error("All confusion-matrix counts must be non-negative integers.");
        }
        const [TP, FP, FN, TN] = values;
        const total = TP + FP + FN + TN;
        if (!total) throw new Error("At least one observation is required.");
        const safeDivide = (numerator, denominator) => denominator ? numerator / denominator : null;
        const precision = safeDivide(TP, TP + FP);
        const recall = safeDivide(TP, TP + FN);
        const specificity = safeDivide(TN, TN + FP);
        const accuracy = (TP + TN) / total;
        const f1 = precision === null || recall === null || precision + recall === 0
          ? null : 2 * precision * recall / (precision + recall);
        const valuesToShow = [
          ["Accuracy", accuracy],
          ["Precision", precision],
          ["Recall / sensitivity", recall],
          ["Specificity", specificity],
          ["F1 score", f1]
        ];
        metricOutput.replaceChildren();
        valuesToShow.forEach(([label, value]) => {
          const item = el("div", "metric-card");
          item.append(el("span", "metric-label", label),
            el("strong", "metric-value", value === null ? "Undefined" : (value * 100).toFixed(2) + "%"));
          metricOutput.appendChild(item);
        });
        metricNote.textContent = "Total observations: " + total +
          ". Undefined values occur when the relevant denominator is zero. Accuracy alone can be misleading when classes are imbalanced.";
      } catch (error) {
        metricOutput.replaceChildren(el("p", "error-message", error.message));
        metricNote.textContent = "";
      }
    });
    metricCard.append(metricControls, calculate, metricOutput, metricNote);
    root.appendChild(metricCard);

    mount.replaceChildren(root);
    return { element: root, artifactCount: ARTIFACTS.length };
  }

  global.renderArtifacts = renderArtifacts;
  global.MLDigitalArtifacts = Object.freeze({
    render: renderArtifacts,
    catalogue: ARTIFACTS
  });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderArtifacts, catalogue: ARTIFACTS };
  }
})(typeof window !== "undefined" ? window : globalThis);
