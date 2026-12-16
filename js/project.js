/* ==========================================================================
 * END-TO-END RANDOM FOREST PROJECT
 * Iris species classification using a reproducible train/test workflow.
 * All metrics are calculated in the browser from the bundled UCI Iris data.
 * ========================================================================== */
(function (global) {
  "use strict";

  const $ = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const fmt = (value, digits = 1) => Number(value).toFixed(digits);
  const CLASS_NAMES = ["setosa", "versicolor", "virginica"];
  const FEATURES = [
    ["sepalLength", "Sepal length (cm)", 4.3, 7.9, 0.1, 5.8],
    ["sepalWidth", "Sepal width (cm)", 2.0, 4.4, 0.1, 3.0],
    ["petalLength", "Petal length (cm)", 1.0, 6.9, 0.1, 3.8],
    ["petalWidth", "Petal width (cm)", 0.1, 2.5, 0.1, 1.2]
  ];

  function seededShuffle(items, seed) {
    const result = items.slice();
    let state = seed >>> 0;
    const random = () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function stratifiedSplit(rows, testFraction = 0.25) {
    const train = [], test = [];
    CLASS_NAMES.forEach((name, classIndex) => {
      const group = seededShuffle(rows.filter(row => row.species === name), 461 + classIndex);
      const nTest = Math.max(1, Math.round(group.length * testFraction));
      test.push(...group.slice(0, nTest));
      train.push(...group.slice(nTest));
    });
    return {
      train: seededShuffle(train, 2026),
      test: seededShuffle(test, 2027)
    };
  }

  function calculateMetrics(actual, predicted) {
    const matrix = CLASS_NAMES.map(() => CLASS_NAMES.map(() => 0));
    actual.forEach((label, i) => matrix[CLASS_NAMES.indexOf(label)][CLASS_NAMES.indexOf(predicted[i])]++);
    const accuracy = actual.filter((label, i) => label === predicted[i]).length / actual.length;
    const perClass = CLASS_NAMES.map((label, i) => {
      const tp = matrix[i][i];
      const fp = matrix.reduce((sum, row, r) => sum + (r === i ? 0 : row[i]), 0);
      const fn = matrix[i].reduce((sum, value, c) => sum + (c === i ? 0 : value), 0);
      const precision = tp + fp ? tp / (tp + fp) : 0;
      const recall = tp + fn ? tp / (tp + fn) : 0;
      return { label, precision, recall, f1: precision + recall ? 2 * precision * recall / (precision + recall) : 0 };
    });
    return {
      accuracy,
      precision: perClass.reduce((s, x) => s + x.precision, 0) / 3,
      recall: perClass.reduce((s, x) => s + x.recall, 0) / 3,
      f1: perClass.reduce((s, x) => s + x.f1, 0) / 3,
      matrix,
      perClass
    };
  }

  function renderRandomForestProject(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Project workspace mount element was not found.");
    if (!global.MLDatasets || !global.MLSupervisedPart3) {
      throw new Error("The Iris dataset or Random Forest classifier did not load.");
    }

    const dataset = global.MLDatasets.getDataset("iris");
    const rows = dataset.rows;
    const split = stratifiedSplit(rows);
    const root = $("div", "rf-project");
    root.appendChild($("p", "lab-explanation",
      "A complete classification workflow: define the problem, inspect the dataset, prepare numeric features, make a stratified hold-out split, train a Random Forest, evaluate unseen observations, interpret feature importance, and make a new prediction."));

    const overview = $("section", "lab-card");
    overview.append($("p", "eyebrow", "END-TO-END CLASSIFICATION PROJECT"),
      $("h3", "", "Iris species prediction with Random Forest"),
      $("p", "lab-explanation", "Problem: identify an Iris flower species from four measured flower dimensions. Intended users: learners exploring classification and model evaluation. This is an educational demonstration, not a botanical field-validation system."));
    const stats = $("div", "results-grid");
    [
      ["Observations", rows.length],
      ["Input features", FEATURES.length],
      ["Species classes", CLASS_NAMES.length],
      ["Training rows", split.train.length],
      ["Held-out test rows", split.test.length]
    ].forEach(([label, value]) => {
      const item = $("div", "metric-card");
      item.append($("span", "field-label", label), $("strong", "metric-value", String(value)));
      stats.appendChild(item);
    });
    overview.appendChild(stats);
    root.appendChild(overview);

    const dataCard = $("section", "lab-card");
    dataCard.append($("h3", "", "1. Dataset and preprocessing"),
      $("p", "lab-explanation", dataset.description),
      $("p", "small-note", "Source: UCI Machine Learning Repository — Iris. 150 rows, four numeric measurements, three species labels. The bundled teaching copy is used locally; no data are sent to a server."));
    const table = $("table", "data-table");
    const thead = $("thead"), headRow = $("tr");
    ["Sepal length","Sepal width","Petal length","Petal width","Species"].forEach(label => headRow.appendChild($("th", "", label)));
    thead.appendChild(headRow);
    const tbody = $("tbody");
    rows.slice(0, 8).forEach(row => {
      const tr = $("tr");
      [row.sepalLength,row.sepalWidth,row.petalLength,row.petalWidth,row.species].forEach(value => tr.appendChild($("td", "", String(value))));
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    dataCard.append(table, $("p", "small-note", "Preview: first 8 of 150 observations. All four features are numeric and complete in the bundled dataset; no imputation or scaling is required for this tree-based model."));
    root.appendChild(dataCard);

    const modelCard = $("section", "lab-card");
    modelCard.append($("h3", "", "2. Train and tune the Random Forest"),
      $("p", "lab-explanation", "Each tree is fitted to a bootstrap sample. At each split, a random subset of features is considered. The forest combines tree votes; the final class is the one with the largest averaged class probability."));
    const controls = $("div", "lab-controls");
    const nTrees = makeRange("Number of trees", 5, 100, 5, 35);
    const depth = makeRange("Maximum tree depth", 1, 12, 1, 5);
    const maxFeatures = makeSelect("Features considered at each split", [
      ["sqrt","Square root of feature count"],
      ["all","All features"]
    ], "sqrt");
    controls.append(nTrees.wrap, depth.wrap, maxFeatures.wrap);
    modelCard.appendChild(controls);
    const trainButton = $("button", "button button-primary", "Train / retrain model");
    trainButton.type = "button";
    modelCard.appendChild(trainButton);
    const status = $("p", "lab-result", "Model is ready to train.");
    status.setAttribute("role", "status");
    modelCard.appendChild(status);
    root.appendChild(modelCard);

    const evaluation = $("section", "lab-card");
    evaluation.append($("h3", "", "3. Held-out model evaluation"),
      $("p", "lab-explanation", "The test observations are held out from fitting. Metrics below are recalculated whenever the forest settings change."));
    const metricGrid = $("div", "results-grid");
    const metricEls = {};
    [["Accuracy","accuracy"],["Macro precision","precision"],["Macro recall","recall"],["Macro F1","f1"]].forEach(([label,key]) => {
      const card = $("div", "metric-card");
      card.append($("span", "field-label", label));
      metricEls[key] = $("strong", "metric-value", "—");
      card.appendChild(metricEls[key]);
      metricGrid.appendChild(card);
    });
    evaluation.appendChild(metricGrid);
    const matrixTitle = $("h4", "", "Confusion matrix");
    const matrix = $("div", "plot-container");
    const matrixTable = $("table", "data-table");
    matrix.appendChild(matrixTable);
    const interpretation = $("p", "lab-result", "");
    evaluation.append(matrixTitle, matrix, interpretation);
    root.appendChild(evaluation);

    const importanceCard = $("section", "lab-card");
    importanceCard.append($("h3", "", "4. Feature importance"),
      $("p", "lab-explanation", "Importance is the normalized reduction in split impurity attributed to each feature across the forest. It describes model reliance in this fitted forest; it does not establish causation."));
    const importanceList = $("div", "rf-importance");
    importanceCard.appendChild(importanceList);
    root.appendChild(importanceCard);

    const predictor = $("section", "lab-card");
    predictor.append($("h3", "", "5. Try a new flower"),
      $("p", "lab-explanation", "Adjust the four measurements to create a new flower profile. The trained forest will calculate class probabilities and return its predicted species."));
    const predictionControls = $("div", "lab-controls");
    const predictionFields = FEATURES.map(([key,label,min,max,step,value]) => {
      const field = makeRange(label, min, max, step, value);
      predictionControls.appendChild(field.wrap);
      return { key, field };
    });
    const predictButton = $("button", "button button-primary", "Predict species");
    predictButton.type = "button";
    const prediction = $("div", "output-panel", "Train the model, then request a prediction.");
    predictor.append(predictionControls, predictButton, prediction);
    root.appendChild(predictor);

    const limitations = $("section", "lab-card");
    limitations.append($("h3", "", "6. Interpretation and limitations"),
      $("ul", "learning-outcomes"));
    const list = limitations.querySelector("ul");
    [
      "The split is stratified and reproducible; the test set is not used to fit the forest.",
      "Tree ensembles can model nonlinear boundaries and feature interactions without feature scaling.",
      "A small, clean, classic dataset is useful for teaching but does not represent every flower population or measurement setting.",
      "The test metrics estimate performance on this hold-out sample; they are not a guarantee of future accuracy.",
      "Feature importance can be biased toward features with many possible split points and should be interpreted cautiously."
    ].forEach(text => list.appendChild($("li", "", text)));
    root.appendChild(limitations);

    let model = null;
    let currentMetrics = null;

    function makeRange(labelText, min, max, step, value) {
      const wrap = $("label", "form-field");
      wrap.appendChild($("span", "field-label", labelText));
      const input = $("input", "text-input");
      input.type = "range"; input.min = min; input.max = max; input.step = step; input.value = value;
      const output = $("strong", "metric-value", String(value));
      input.addEventListener("input", () => { output.textContent = input.value; });
      wrap.append(input, output);
      return { wrap, input, output };
    }
    function makeSelect(labelText, options, value) {
      const wrap = $("label", "form-field");
      wrap.appendChild($("span", "field-label", labelText));
      const select = $("select", "text-input");
      options.forEach(([v,label]) => { const option = $("option", "", label); option.value = v; select.appendChild(option); });
      select.value = value; wrap.appendChild(select);
      return { wrap, input: select };
    }
    function renderEvaluation(metrics) {
      Object.keys(metricEls).forEach(key => { metricEls[key].textContent = fmt(metrics[key] * 100, 1) + "%"; });
      matrixTable.replaceChildren();
      const header = $("tr");
      ["Actual / predicted", ...CLASS_NAMES].forEach(value => header.appendChild($("th", "", value)));
      const thead = $("thead"); thead.appendChild(header);
      const body = $("tbody");
      metrics.matrix.forEach((row, i) => {
        const tr = $("tr"); tr.appendChild($("th", "", CLASS_NAMES[i]));
        row.forEach(value => tr.appendChild($("td", "", String(value))));
        body.appendChild(tr);
      });
      matrixTable.append(thead, body);
      interpretation.textContent = "The model correctly classified " +
        Math.round(metrics.accuracy * split.test.length) + " of " + split.test.length +
        " held-out flowers. Macro metrics give each species equal weight.";
    }
    function renderImportance(values) {
      importanceList.replaceChildren();
      FEATURES.forEach((feature, i) => {
        const row = $("div", "rf-importance-row");
        const label = $("span", "", feature[1]);
        const track = $("div", "rf-importance-track");
        const bar = $("div", "rf-importance-bar");
        const value = values[i] || 0;
        bar.style.width = (value * 100) + "%";
        track.appendChild(bar);
        row.append(label, track, $("strong", "", fmt(value * 100, 1) + "%"));
        importanceList.appendChild(row);
      });
    }
    function train() {
      try {
        const XTrain = split.train.map(row => FEATURES.map(f => row[f[0]]));
        const yTrain = split.train.map(row => row.species);
        const XTest = split.test.map(row => FEATURES.map(f => row[f[0]]));
        const yTest = split.test.map(row => row.species);
        model = new global.MLSupervisedPart3.RandomForestClassifier({
          nEstimators: Number(nTrees.input.value),
          maxDepth: Number(depth.input.value),
          maxFeatures: maxFeatures.input.value,
          criterion: "gini",
          randomState: 461
        });
        model.fit(XTrain, yTrain);
        const predicted = model.predict(XTest);
        currentMetrics = calculateMetrics(yTest, predicted);
        renderEvaluation(currentMetrics);
        renderImportance(model.featureImportances);
        status.textContent = "Training complete: " + model.trees.length + " trees fitted on " + split.train.length + " training rows.";
        prediction.textContent = "Model trained. Adjust the flower measurements and select Predict species.";
      } catch (error) {
        status.textContent = "Training error: " + error.message;
      }
    }
    trainButton.addEventListener("click", train);
    predictButton.addEventListener("click", () => {
      if (!model) { prediction.textContent = "Train the model first."; return; }
      const values = predictionFields.map(item => Number(item.field.input.value));
      const probabilities = model.predictProba([values])[0];
      const predicted = model.predict([values])[0];
      prediction.replaceChildren(
        $("h4", "", "Predicted species: " + predicted),
        $("p", "lab-explanation", "Forest probability estimates (averaged across trees):")
      );
      CLASS_NAMES.forEach((name, i) => {
        const line = $("p", "small-note", name + ": " + fmt(probabilities[i] * 100, 1) + "%");
        prediction.appendChild(line);
      });
    });

    const source = $("a", "text-link", "Open the UCI Iris dataset source");
    source.href = dataset.provenance.url;
    source.target = "_blank"; source.rel = "noopener noreferrer";
    dataCard.appendChild(source);

    mount.replaceChildren(root);
    train();
    return { element: root, rows: rows.length, trainRows: split.train.length, testRows: split.test.length };
  }

  global.renderProjectBuilder = renderRandomForestProject;
  global.MLProjectBuilder = Object.freeze({ render: renderRandomForestProject, project: "Iris Random Forest classification" });
  if (typeof module !== "undefined" && module.exports) module.exports = { renderProjectBuilder: renderRandomForestProject };
})(typeof window !== "undefined" ? window : globalThis);
