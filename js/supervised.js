/* ==========================================================================
 * INTERACTIVE ML LAB — SUPERVISED LEARNING WORKSPACE
 *
 * Integrates the independently implemented supervised estimators into one
 * browser interface. All examples use the local, explicitly synthetic
 * teaching datasets; no network requests or hidden data downloads occur.
 *
 * Dependencies:
 *   js/datasets.js
 *   js/algos-supervised-1.js
 *   js/algos-supervised-2.js
 *   js/algos-supervised-3.js
 * ========================================================================== */
(function (global) {
  "use strict";

  const ALGORITHMS = {
    knn: {
      label: "K-Nearest Neighbors",
      task: "classification",
      formula: "Majority vote among the k observations with the smallest distance",
      explanation: "KNN is instance-based: it stores the training observations and predicts from nearby labelled examples. Feature scaling matters because distance is measured directly in feature space."
    },
    naiveBayes: {
      label: "Gaussian Naive Bayes",
      task: "classification",
      formula: "P(C|x) ∝ P(C) ∏ⱼ P(xⱼ|C)",
      explanation: "Gaussian Naive Bayes combines class priors with per-feature Gaussian likelihoods. Its conditional-independence assumption is a simplifying model assumption, not a guarantee about the data."
    },
    logistic: {
      label: "Logistic Regression",
      task: "classification",
      formula: "P(y=1|x) = σ(wᵀx+b),  σ(z)=1/(1+e⁻ᶻ)",
      explanation: "Logistic Regression estimates a probability for the positive class and learns parameters by minimizing binary cross-entropy, optionally with L2 regularization."
    },
    svm: {
      label: "Linear Support Vector Machine",
      task: "classification",
      formula: "min ½||w||² + C Σ max(0, 1 − yᵢ(wᵀxᵢ+b))",
      explanation: "A linear SVM searches for a separating hyperplane with a large margin. Hinge loss penalizes observations inside the margin or on the wrong side."
    },
    tree: {
      label: "Decision Tree",
      task: "classification",
      formula: "Gain = I(parent) − (nL/n)I(left) − (nR/n)I(right)",
      explanation: "A decision tree recursively selects feature thresholds that reduce class impurity. Gini impurity is the default; entropy is also available in the estimator."
    },
    forest: {
      label: "Random Forest",
      task: "classification",
      formula: "ŷ = majority vote of T randomized decision trees",
      explanation: "A random forest averages many trees trained on bootstrap samples and random feature subsets. Aggregation generally reduces the variance of a single deep tree."
    },
    gradientBoosting: {
      label: "Gradient Boosting Regressor",
      task: "regression",
      formula: "Fₘ(x) = Fₘ₋₁(x) + η hₘ(x); fit each weak learner to the negative gradient (residual)",
      explanation: "Gradient Boosting builds an additive model in stages. Each shallow regression stump learns the remaining residual pattern; the learning rate controls each update. This browser implementation uses squared-error loss and decision stumps for transparency."
    },
    linear: {
      label: "Linear Regression",
      task: "regression",
      formula: "ŷ = wᵀx+b;  minimize (1/n)Σ(yᵢ−ŷᵢ)²",
      explanation: "Linear Regression fits a linear function by minimizing squared prediction errors. Coefficients describe the fitted relationship in the units of the input features."
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function option(value, label) {
    const node = el("option", "", label);
    node.value = value;
    return node;
  }

  function metric(value, digits) {
    return Number.isFinite(value) ? value.toFixed(digits === undefined ? 4 : digits) : "—";
  }

  function splitRows(X, y, seed) {
    // Deterministic Fisher–Yates shuffle: reproducible for classroom comparison.
    let state = (seed >>> 0) || 123456789;
    function random() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    const indices = X.map((_, index) => index);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const testSize = Math.max(1, Math.min(X.length - 1, Math.ceil(X.length * 0.25)));
    const testIndices = indices.slice(0, testSize);
    const trainIndices = indices.slice(testSize);
    return {
      XTrain: trainIndices.map(index => X[index]),
      yTrain: trainIndices.map(index => y[index]),
      XTest: testIndices.map(index => X[index]),
      yTest: testIndices.map(index => y[index])
    };
  }

  function makeModel(id, task, trainSize) {
    const one = global.MLSupervisedPart1;
    const two = global.MLSupervisedPart2;
    const three = global.MLSupervisedPart3;
    const four = global.MLSupervisedPart4;
    if (!one || !two || !three || !four) {
      throw new Error("Load all four supervised algorithm files before this workspace.");
    }
    if (id === "knn") return one.KNearestNeighbors({ k: Math.min(3, trainSize), task: "classification", metric: "euclidean" });
    if (id === "naiveBayes") return new one.GaussianNaiveBayes({ varianceSmoothing: 1e-8 });
    if (id === "logistic") return new two.LogisticRegression({ learningRate: 0.08, iterations: 1800, l2: 0.01, threshold: 0.5 });
    if (id === "svm") return new two.LinearSVM({ learningRate: 0.01, iterations: 2200, C: 1 });
    if (id === "tree") return new three.DecisionTreeClassifier({ maxDepth: 4, minSamplesLeaf: 1, criterion: "gini", randomState: 42 });
    if (id === "forest") return new three.RandomForestClassifier({ nEstimators: 35, maxDepth: 4, maxFeatures: "sqrt", randomState: 42 });
    if (id === "linear") return new one.LinearRegression({ learningRate: 0.01, iterations: 2500, l2: 0.001 });
    if (id === "gradientBoosting") return new four.GradientBoostingRegressor({ nEstimators: 35, learningRate: 0.08 });
    throw new Error("Choose a supported supervised algorithm.");
  }

  function renderSupervisedLab(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Supervised workspace mount element was not found.");
    if (!global.MLDatasets) throw new Error("Load js/datasets.js before the supervised workspace.");

    const root = el("div", "supervised-lab");
    const intro = el("p", "lab-explanation",
      "Choose an algorithm and a teaching dataset, then train and evaluate a reproducible hold-out experiment. The bundled examples are synthetic and are not observations from real customers or students.");
    root.appendChild(intro);

    const controls = el("div", "lab-controls");
    const algorithmLabel = el("label", "form-field");
    algorithmLabel.appendChild(el("span", "field-label", "Algorithm"));
    const algorithmSelect = el("select", "text-input");
    algorithmSelect.appendChild(option("knn", ALGORITHMS.knn.label));
    algorithmSelect.appendChild(option("naiveBayes", ALGORITHMS.naiveBayes.label));
    algorithmSelect.appendChild(option("logistic", ALGORITHMS.logistic.label));
    algorithmSelect.appendChild(option("svm", ALGORITHMS.svm.label));
    algorithmSelect.appendChild(option("tree", ALGORITHMS.tree.label));
    algorithmSelect.appendChild(option("forest", ALGORITHMS.forest.label));
    algorithmSelect.appendChild(option("linear", ALGORITHMS.linear.label));
    algorithmSelect.appendChild(option("gradientBoosting", ALGORITHMS.gradientBoosting.label));
    algorithmLabel.appendChild(algorithmSelect);

    const datasetLabel = el("label", "form-field");
    datasetLabel.appendChild(el("span", "field-label", "Dataset"));
    const datasetSelect = el("select", "text-input");
    datasetSelect.appendChild(option("binaryClassification", "Two-class geometric example (synthetic classification)"));
    datasetSelect.appendChild(option("iris", "Iris flower measurements (public real dataset, 3 classes)"));
    datasetSelect.appendChild(option("linearRegression", "Study hours and assessment score (regression)"));
    datasetLabel.appendChild(datasetSelect);

    const runButton = el("button", "button button-primary", "Train and evaluate");
    runButton.type = "button";
    controls.append(algorithmLabel, datasetLabel, runButton);
    root.appendChild(controls);

    const formulaCard = el("section", "lab-card");
    formulaCard.appendChild(el("h3", "", "Model objective"));
    const formula = el("p", "formula-display", "");
    const explanation = el("p", "lab-explanation", "");
    formulaCard.append(formula, explanation);
    root.appendChild(formulaCard);

    const output = el("section", "lab-card");
    output.setAttribute("aria-live", "polite");
    output.appendChild(el("h3", "", "Experiment results"));
    const result = el("div", "lab-result", "Select an algorithm and dataset, then train the model.");
    output.appendChild(result);
    root.appendChild(output);

    function updateDescription() {
      const info = ALGORITHMS[algorithmSelect.value];
      formula.textContent = info.formula;
      explanation.textContent = info.explanation;
      if (info.task === "regression" && datasetSelect.value !== "linearRegression") datasetSelect.value = "linearRegression";
      if (info.task === "classification" && datasetSelect.value === "linearRegression") datasetSelect.value = "binaryClassification";
    }

    function run() {
      result.replaceChildren();
      try {
        const algorithmId = algorithmSelect.value;
        const algorithm = ALGORITHMS[algorithmId];
        const dataset = global.MLDatasets.getDataset(datasetSelect.value);
        if (dataset.task !== algorithm.task) {
          throw new Error("This algorithm requires a " + algorithm.task + " dataset.");
        }
        if (!Array.isArray(dataset.rows) || dataset.rows.length < 4) {
          throw new Error("This dataset is a source reference only. Import its observations before training.");
        }
        const featureNames = dataset.features.map(feature => feature.name);
        const targetName = dataset.target.name;
        const X = dataset.rows.map(row => featureNames.map(name => Number(row[name])));
        const y = dataset.rows.map(row => row[targetName]);
        const data = splitRows(X, y, 2026);
        const model = makeModel(algorithmId, algorithm.task, data.XTrain.length);
        model.fit(data.XTrain, data.yTrain);
        const predictions = model.predict(data.XTest);
        const correct = predictions.filter((value, index) => value === data.yTest[index]).length;
        const panel = el("div", "results-grid");
        const addMetric = (label, value) => {
          const item = el("div", "metric-card");
          item.append(el("span", "metric-label", label), el("strong", "metric-value", value));
          panel.appendChild(item);
        };
        addMetric("Training rows", String(data.XTrain.length));
        addMetric("Test rows", String(data.XTest.length));
        if (algorithm.task === "classification") {
          addMetric("Test accuracy", metric(correct / predictions.length * 100, 1) + "%");
          addMetric("Correct predictions", correct + " / " + predictions.length);
        } else {
          const errors = predictions.map((value, index) => value - data.yTest[index]);
          const mae = errors.reduce((sum, value) => sum + Math.abs(value), 0) / errors.length;
          const mse = errors.reduce((sum, value) => sum + value * value, 0) / errors.length;
          addMetric("Test MAE", metric(mae, 3));
          addMetric("Test RMSE", metric(Math.sqrt(mse), 3));
        }
        result.appendChild(panel);

        const table = el("table", "data-table");
        const head = el("thead");
        const headerRow = el("tr");
        ["Observation", "Actual", "Predicted", "Outcome"].forEach(label => headerRow.appendChild(el("th", "", label)));
        head.appendChild(headerRow);
        table.appendChild(head);
        const body = el("tbody");
        predictions.forEach((prediction, index) => {
          const row = el("tr");
          row.appendChild(el("td", "", String(index + 1)));
          row.appendChild(el("td", "", String(data.yTest[index])));
          row.appendChild(el("td", "", metric(Number(prediction), 3) === "—" ? String(prediction) : metric(Number(prediction), 3)));
          row.appendChild(el("td", "", algorithm.task === "classification"
            ? (prediction === data.yTest[index] ? "Correct" : "Incorrect")
            : "Residual: " + metric(data.yTest[index] - prediction, 3)));
          body.appendChild(row);
        });
        table.appendChild(body);
        result.appendChild(table);

        const note = el("p", "lab-explanation",
          "Evaluation uses a fixed-seed random hold-out split (75% training, 25% test, rounded up for the test set). With these small teaching datasets, a single split is illustrative rather than a reliable estimate of generalization performance.");
        result.appendChild(note);

        if (algorithmId === "gradientBoosting") {
          const history = model.getParameters().history;
          result.appendChild(el("p", "lab-explanation", "Boosting stages: " + history.length + "; final training MSE: " + metric(history[history.length - 1].mse, 4) + ". Each stage fits a stump to the current residuals."));
        }
        if (algorithmId === "tree" || algorithmId === "forest") {
          const importance = model.featureImportances;
          const summary = importance.map((value, index) => featureNames[index] + ": " + metric(value, 3)).join(" · ");
          result.appendChild(el("p", "lab-explanation", "Normalized feature importance: " + summary));
        }
        if (algorithmId === "logistic" || algorithmId === "svm") {
          if (Array.isArray(model.history) && model.history.length) {
            result.appendChild(el("p", "lab-explanation",
              "Training history recorded " + model.history.length + " epochs; final recorded loss: " +
              metric(model.history[model.history.length - 1].loss, 5)));
          }
          if (algorithmId === "svm" && typeof model.getMarginWidth === "function") {
            result.appendChild(el("p", "lab-explanation", "Learned geometric margin width: " + metric(model.getMarginWidth(), 4)));
          }
        }
      } catch (error) {
        result.appendChild(el("p", "error-message", error && error.message ? error.message : String(error)));
      }
    }

    algorithmSelect.addEventListener("change", updateDescription);
    datasetSelect.addEventListener("change", function () {
      const selected = global.MLDatasets.getDataset(datasetSelect.value);
      algorithmSelect.value = selected.task === "regression" ? "linear" : (selected.id === "iris" ? "knn" : "logistic");
      Array.from(algorithmSelect.options).forEach(item => {
        const info = ALGORITHMS[item.value];
        item.disabled = info.task !== selected.task || (selected.id === "iris" && (item.value === "logistic" || item.value === "svm"));
      });
      updateDescription();
    });
    runButton.addEventListener("click", run);
    updateDescription();
    mount.replaceChildren(root);
    return { element: root, algorithms: Object.keys(ALGORITHMS).length };
  }

  global.renderSupervisedLab = renderSupervisedLab;
  global.MLSupervisedWorkspace = Object.freeze({ render: renderSupervisedLab, algorithms: ALGORITHMS });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderSupervisedLab, algorithms: ALGORITHMS };
  }
})(typeof window !== "undefined" ? window : globalThis);
