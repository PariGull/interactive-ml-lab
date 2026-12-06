/* ==========================================================================
 * INTERACTIVE ML LAB — IN-BROWSER VALIDATION SUITE
 *
 * Deterministic smoke tests for the local algorithm modules. This is a
 * lightweight educational test runner, not a substitute for a full test
 * framework or browser compatibility testing.
 * ========================================================================== */
(function (global) {
  "use strict";

  function assert(condition, message) {
    if (!condition) throw new Error(message || "Assertion failed.");
  }

  function approximately(actual, expected, tolerance, label) {
    if (!Number.isFinite(actual) || Math.abs(actual - expected) > (tolerance || 1e-6)) {
      throw new Error((label || "Value") + " expected " + expected + ", received " + actual + ".");
    }
  }

  function finiteMatrix(matrix, rows, columns, label) {
    assert(Array.isArray(matrix) && matrix.length === rows, (label || "Matrix") + " has an unexpected row count.");
    matrix.forEach(row => {
      assert(Array.isArray(row) && row.length === columns, (label || "Matrix") + " has an unexpected column count.");
      row.forEach(value => assert(Number.isFinite(value), (label || "Matrix") + " contains a non-finite value."));
    });
  }

  function runValidationSuite() {
    const tests = [];
    function test(name, callback) {
      try {
        callback();
        tests.push({ name, status: "PASS", detail: "All assertions passed." });
      } catch (error) {
        tests.push({ name, status: "FAIL", detail: error && error.message ? error.message : String(error) });
      }
    }

    test("Dataset registry exposes explicitly synthetic teaching data", () => {
      assert(global.MLDatasets, "MLDatasets module is not loaded.");
      const data = global.MLDatasets.getDataset("binaryClassification");
      assert(data.kind === "synthetic", "Binary classification example must be labelled synthetic.");
      assert(Array.isArray(data.rows) && data.rows.length >= 4, "Expected bundled teaching observations.");
    });

    test("Core mathematical utilities are available", () => {
      assert(global.MLCore, "MLCore module is not loaded.");
      assert(typeof global.MLCore.euclideanDistance === "function", "Euclidean distance utility is missing.");
      approximately(global.MLCore.euclideanDistance([0, 0], [3, 4]), 5, 1e-10, "Euclidean distance");
    });

    test("K-Nearest Neighbors classifies nearby observations", () => {
      const model = global.MLSupervisedPart1.KNearestNeighbors({ k: 1 });
      model.fit([[0], [1], [9], [10]], ["A", "A", "B", "B"]);
      const prediction = model.predict([[0.2], [9.8]]);
      assert(prediction[0] === "A" && prediction[1] === "B", "KNN returned an unexpected class.");
    });

    test("Gaussian Naive Bayes returns normalized class probabilities", () => {
      const model = global.MLSupervisedPart1.GaussianNaiveBayes({ varianceSmoothing: 1e-6 });
      model.fit([[0], [0.2], [0.4], [5], [5.2], [5.4]], [0, 0, 0, 1, 1, 1]);
      const probabilities = model.predictProbabilities([0.1]);
      const total = Object.values(probabilities).reduce((sum, value) => sum + value, 0);
      approximately(total, 1, 1e-8, "Naive Bayes probability sum");
      assert(model.predictOne([0.1]) === 0, "Naive Bayes did not identify the low-valued class.");
    });

    test("Linear Regression fits a simple linear relationship", () => {
      const model = global.MLSupervisedPart1.LinearRegression({ learningRate: 0.03, iterations: 3000 });
      model.fit([[0], [1], [2], [3], [4]], [1, 3, 5, 7, 9]);
      approximately(model.predictOne([5]), 11, 0.08, "Linear Regression prediction");
    });

    test("Logistic Regression predicts both binary classes", () => {
      const model = new global.MLSupervisedPart2.LogisticRegression({ learningRate: 0.08, iterations: 1800, l2: 0.001 });
      model.fit([[0, 0], [0.2, 0.1], [0.5, 0.3], [4, 4], [4.5, 4.2], [5, 5]], [0, 0, 0, 1, 1, 1]);
      const predictions = model.predict([[0.1, 0.1], [4.8, 4.7]]);
      assert(predictions[0] === 0 && predictions[1] === 1, "Logistic Regression returned unexpected classes.");
      const p = model.predictProba([[1, 1]])[0];
      approximately(p[0] + p[1], 1, 1e-10, "Logistic probability sum");
    });

    test("Linear SVM separates a simple binary dataset", () => {
      const model = new global.MLSupervisedPart2.LinearSVM({ learningRate: 0.01, iterations: 2500, C: 1 });
      model.fit([[0, 0], [0.2, 0.1], [0.5, 0.3], [4, 4], [4.5, 4.2], [5, 5]], ["left", "left", "left", "right", "right", "right"]);
      const predictions = model.predict([[0.1, 0.1], [4.8, 4.7]]);
      assert(predictions[0] === "left" && predictions[1] === "right", "SVM returned unexpected classes.");
      assert(model.getMarginWidth() > 0, "SVM margin width must be positive.");
    });

    test("Decision Tree classifies a threshold pattern", () => {
      const model = new global.MLSupervisedPart3.DecisionTreeClassifier({ maxDepth: 3 });
      model.fit([[0], [1], [2], [8], [9], [10]], ["low", "low", "low", "high", "high", "high"]);
      const prediction = model.predict([[1.5], [8.5]]);
      assert(prediction[0] === "low" && prediction[1] === "high", "Decision Tree returned unexpected classes.");
    });

    test("Random Forest returns normalized probabilities", () => {
      const model = new global.MLSupervisedPart3.RandomForestClassifier({
        nEstimators: 15, maxDepth: 4, randomState: 7, maxFeatures: "sqrt"
      });
      model.fit([[0], [1], [2], [8], [9], [10]], [0, 0, 0, 1, 1, 1]);
      const probabilities = model.predictProba([[1], [9]]);
      probabilities.forEach(row => approximately(row.reduce((sum, value) => sum + value, 0), 1, 1e-8, "Forest probability sum"));
      assert(model.predict([[1]])[0] === 0 && model.predict([[9]])[0] === 1, "Random Forest returned unexpected classes.");
    });

    test("PCA returns a finite two-dimensional projection", () => {
      const X = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]];
      const model = new global.MLUnsupervisedPart1.PCA({ nComponents: 2, standardize: true });
      const embedding = model.fitTransform(X);
      finiteMatrix(embedding, X.length, 2, "PCA embedding");
      const params = model.getParameters();
      assert(params.totalExplainedVariance > 0.99, "Two-component PCA should retain nearly all variance in two dimensions.");
    });

    test("K-Means produces valid labels and finite inertia", () => {
      const X = [[0, 0], [0.2, 0.1], [0.1, 0.3], [8, 8], [8.2, 8.1], [7.9, 8.2]];
      const model = new global.MLUnsupervisedPart1.KMeans({ nClusters: 2, randomState: 11 });
      const labels = model.fitPredict(X);
      assert(labels.length === X.length && labels.every(label => label === 0 || label === 1), "K-Means labels are invalid.");
      assert(Number.isFinite(model.inertia) && model.inertia >= 0, "K-Means inertia must be finite and non-negative.");
    });

    test("Classical MDS returns a finite embedding", () => {
      const X = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]];
      const model = new global.MLUnsupervisedPart2.MDS({ nComponents: 2 });
      finiteMatrix(model.fitTransform(X), X.length, 2, "MDS embedding");
      assert(Number.isFinite(model.getParameters().stress), "MDS stress must be finite.");
    });

    test("Isomap builds a connected neighborhood embedding", () => {
      const X = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 1], [5, 1]];
      const model = new global.MLUnsupervisedPart2.Isomap({ nNeighbors: 2, nComponents: 2 });
      finiteMatrix(model.fitTransform(X), X.length, 2, "Isomap embedding");
    });

    test("LLE returns a finite low-dimensional embedding", () => {
      const X = [[0, 0], [1, 0], [2, 0.2], [3, 0.4], [4, 0.8], [5, 1.1]];
      const model = new global.MLUnsupervisedPart2.LocallyLinearEmbedding({
        nNeighbors: 3, nComponents: 1, regularization: 1e-3
      });
      finiteMatrix(model.fitTransform(X), X.length, 1, "LLE embedding");
    });

    test("All primary interactive renderers are exported", () => {
      ["renderFoundationsDataLab", "renderSupervisedLab", "renderUnsupervisedLab", "renderLabs", "renderFaceDetectionLab"]
        .forEach(name => assert(typeof global[name] === "function", name + " renderer is not loaded."));
    });

    const passed = tests.filter(item => item.status === "PASS").length;
    return {
      passed,
      failed: tests.length - passed,
      total: tests.length,
      tests
    };
  }

  function renderValidation(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Validation workspace mount element was not found.");
    const root = document.createElement("div");
    root.className = "validation-workspace";
    const intro = document.createElement("p");
    intro.className = "lab-explanation";
    intro.textContent = "Run deterministic smoke tests against the algorithm modules. A passing test checks the stated invariant on a small teaching example; it does not prove generalization or replace independent review.";
    const runButton = document.createElement("button");
    runButton.type = "button";
    runButton.className = "button button-primary";
    runButton.textContent = "Run validation suite";
    const summary = document.createElement("p");
    summary.className = "lab-result";
    summary.setAttribute("role", "status");
    summary.setAttribute("aria-live", "polite");
    summary.textContent = "Validation has not been run.";
    const table = document.createElement("table");
    table.className = "data-table";
    const head = document.createElement("thead");
    const header = document.createElement("tr");
    ["Test", "Status", "Details"].forEach(label => {
      const cell = document.createElement("th");
      cell.textContent = label;
      header.appendChild(cell);
    });
    head.appendChild(header);
    table.appendChild(head);
    const body = document.createElement("tbody");
    table.appendChild(body);
    runButton.addEventListener("click", () => {
      const report = runValidationSuite();
      summary.textContent = report.passed + " / " + report.total + " tests passed; " + report.failed + " failed.";
      body.replaceChildren();
      report.tests.forEach(item => {
        const row = document.createElement("tr");
        [item.name, item.status, item.detail].forEach(value => {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.appendChild(cell);
        });
        row.className = item.status === "PASS" ? "test-pass" : "test-fail";
        body.appendChild(row);
      });
    });
    root.append(intro, runButton, summary, table);
    mount.replaceChildren(root);
    return { element: root, run: runValidationSuite };
  }

  global.runMLValidationSuite = runValidationSuite;
  global.renderValidation = renderValidation;
  global.MLValidation = Object.freeze({ run: runValidationSuite, render: renderValidation });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { runValidationSuite, renderValidation };
  }
})(typeof window !== "undefined" ? window : globalThis);
