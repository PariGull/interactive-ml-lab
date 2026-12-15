/* =========================================================
   Interactive ML Lab — mathematical foundations data lab
   Requires: js/core.js
   ========================================================= */
(function (global) {
  "use strict";

  const CORE = global.MLCore;
  const number = function (value) { return Number(value); };
  const format = function (value) {
    return Number.isFinite(value) ? Number(value.toFixed(4)).toString() : "—";
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function field(labelText, name, value, type) {
    const wrapper = element("label", "form-field");
    wrapper.appendChild(element("span", "field-label", labelText));
    const input = element("input", "text-input");
    input.type = type || "text";
    input.name = name;
    input.value = value;
    input.autocomplete = "off";
    wrapper.appendChild(input);
    return wrapper;
  }

  function actionButton(text, action) {
    const button = element("button", "button button-primary", text);
    button.type = "button";
    button.dataset.action = action;
    return button;
  }

  function resultBox() {
    const box = element("output", "lab-result");
    box.setAttribute("aria-live", "polite");
    box.textContent = "Change the inputs and calculate to see the result.";
    return box;
  }

  function card(title, explanation) {
    const section = element("section", "lab-card");
    section.appendChild(element("h3", "", title));
    section.appendChild(element("p", "lab-explanation", explanation));
    return section;
  }

  function parseVector(value, label) {
    const result = value.split(",").map(function (part) { return Number(part.trim()); });
    if (!result.length || result.some(function (item) { return !Number.isFinite(item); })) {
      throw new Error(label + " must be comma-separated finite numbers.");
    }
    return result;
  }

  function buildVectorLab() {
    const section = card(
      "1. Vectors and dot product",
      "A feature vector represents one observation. The dot product combines corresponding components and is used in linear models: w · x = Σ wᵢxᵢ."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Vector x (comma-separated)", "vector-x", "2, 3, 1"));
    form.appendChild(field("Vector w (comma-separated)", "vector-w", "4, 1, 5"));
    form.appendChild(actionButton("Calculate dot product", "dot"));
    const output = resultBox();
    form.appendChild(output);
    section.appendChild(form);
    section._output = output;
    return section;
  }

  function buildDistanceLab() {
    const section = card(
      "2. Distance and similarity",
      "Euclidean distance measures straight-line separation. Manhattan distance sums absolute coordinate differences. Both are sensitive to feature scale."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Point A", "point-a", "1, 2"));
    form.appendChild(field("Point B", "point-b", "4, 6"));
    form.appendChild(actionButton("Calculate distances", "distance"));
    const output = resultBox();
    form.appendChild(output);
    section.appendChild(form);
    section._output = output;
    return section;
  }

  function buildScalingLab() {
    const section = card(
      "3. Feature scaling",
      "Standardization transforms each feature using z = (x − μ) / σ. Fit the scaler on training data only, then apply the same parameters to validation and test data."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Feature values", "scale-values", "10, 12, 14, 16, 18"));
    form.appendChild(actionButton("Standardize values", "scale"));
    const output = resultBox();
    form.appendChild(output);
    section.appendChild(form);
    section._output = output;
    return section;
  }

  function buildMatrixLab() {
    const section = card(
      "4. Matrices and linear transformations",
      "A matrix stores a rectangular array of values. Matrix-vector multiplication maps an input vector to an output vector and appears throughout machine learning."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Matrix rows (separate rows with semicolons)", "matrix-a", "1, 2; 3, 4"));
    form.appendChild(field("Input vector", "matrix-x", "5, 6"));
    form.appendChild(actionButton("Multiply matrix by vector", "matrix"));
    const output = resultBox();
    form.appendChild(output);
    section.appendChild(form);
    section._output = output;
    return section;
  }

  function buildProbabilityLab() {
    const section = card(
      "5. Probability and uncertainty",
      "A probability distribution assigns non-negative probabilities that sum to one. This small calculator normalizes positive weights into a discrete probability distribution."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Non-negative weights", "prob-weights", "2, 3, 5"));
    form.appendChild(actionButton("Normalize to probabilities", "probability"));
    const output = resultBox();
    form.appendChild(output);
    section.appendChild(form);
    section._output = output;
    return section;
  }

  function buildDataPreview() {
    const section = card(
      "6. Inspect a teaching dataset",
      "This built-in dataset is synthetic and exists only to make the relationship between a feature and a target easy to inspect. Public sources are listed in the dataset catalogue; respect source terms, access policies, and attribution when collecting data. This site does not perform automated web scraping."
    );
    const select = element("select", "text-input");
    select.name = "dataset";
    [
      ["linearRegression", "Study hours and score (synthetic)"],
      ["binaryClassification", "Two-class example (synthetic)"],
      ["customerSegments", "Customer segments (synthetic)"]
    ].forEach(function (entry) {
      const option = element("option", "", entry[1]);
      option.value = entry[0];
      select.appendChild(option);
    });
    const output = element("div", "dataset-preview");
    const button = actionButton("Load preview", "dataset");
    section.appendChild(element("label", "form-field", "Choose a teaching dataset"));
    section.lastChild.appendChild(select);
    section.appendChild(button);
    section.appendChild(output);
    section._datasetSelect = select;
    section._datasetOutput = output;
    return section;
  }

  function renderDatasetPreview(section) {
    const data = global.MLDatasets;
    if (!data) {
      section._datasetOutput.textContent = "Dataset registry not loaded. Load js/datasets.js before this module.";
      return;
    }
    const dataset = data.getDataset(section._datasetSelect.value);
    const rows = data.getTeachingRows(dataset.id);
    const table = element("table", "data-table");
    const columns = dataset.features.map(function (feature) { return feature.name; });
    if (dataset.target) columns.push(dataset.target.name);
    const head = element("thead");
    const headRow = element("tr");
    columns.forEach(function (column) { headRow.appendChild(element("th", "", column)); });
    head.appendChild(headRow);
    table.appendChild(head);
    const body = element("tbody");
    rows.forEach(function (row) {
      const tr = element("tr");
      columns.forEach(function (column) { tr.appendChild(element("td", "", String(row[column]))); });
      body.appendChild(tr);
    });
    table.appendChild(body);
    section._datasetOutput.replaceChildren(
      element("p", "dataset-note", dataset.description),
      table
    );
  }

  function read(section, name) {
    const input = section.querySelector('[name="' + name + '"]');
    if (!input) throw new Error("Could not find input: " + name);
    return input.value;
  }

  function calculate(section, action) {
    if (!CORE) throw new Error("MLCore is missing. Load js/core.js before this module.");
    let message = "";
    if (action === "dot") {
      const x = parseVector(read(section, "vector-x"), "Vector x");
      const w = parseVector(read(section, "vector-w"), "Vector w");
      message = "w · x = " + format(CORE.dot(w, x)) +
        "\nThis is the weighted sum before any intercept or activation function.";
    } else if (action === "distance") {
      const a = parseVector(read(section, "point-a"), "Point A");
      const b = parseVector(read(section, "point-b"), "Point B");
      message = "Euclidean distance = " + format(CORE.euclideanDistance(a, b)) +
        "\nManhattan distance = " + format(CORE.manhattanDistance(a, b));
    } else if (action === "scale") {
      const values = parseVector(read(section, "scale-values"), "Feature values");
      const scaler = CORE.standardScaler();
      const transformed = scaler.fitTransform(values.map(function (value) { return [value]; }));
      const params = scaler.getParameters();
      message = "Mean (μ) = " + format(params.means[0]) +
        "\nStandard deviation (σ) = " + format(params.scales[0]) +
        "\nStandardized values = [" + transformed.map(function (row) { return format(row[0]); }).join(", ") + "]";
    } else if (action === "matrix") {
      const rows = read(section, "matrix-a").split(";").map(function (row) {
        return parseVector(row, "Matrix row");
      });
      const x = parseVector(read(section, "matrix-x"), "Input vector");
      const result = CORE.matrixVectorMultiply(rows, x);
      message = "A × x = [" + result.map(format).join(", ") + "]";
    } else if (action === "clean") {
      const raw=read(section,"clean-values").split(",").map(value=>value.trim());
      const observed=raw.filter(value=>value!=="").map(Number);
      if(!observed.length||observed.some(value=>!Number.isFinite(value)))throw new Error("Enter numeric values and leave missing positions blank.");
      const sorted=observed.slice().sort((a,b)=>a-b);
      const mean=observed.reduce((sum,value)=>sum+value,0)/observed.length;
      const median=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
      const fill=section._strategy.value==="median"?median:mean;
      const cleaned=raw.map(value=>value===""?fill:Number(value));
      message="Imputation value = "+format(fill)+" ("+section._strategy.value+")\\nCleaned values = ["+cleaned.map(format).join(", ")+"]\\nMissing values filled = "+(raw.length-observed.length);
    } else if (action === "feature") {
      const a=parseVector(read(section,"feature-a"),"Feature A"),b=parseVector(read(section,"feature-b"),"Feature B");
      if(a.length!==b.length)throw new Error("Feature A and Feature B must contain the same number of values.");
      const op=section._operation.value;
      if(op==="ratio"&&b.some(value=>value===0))throw new Error("Feature B cannot contain zero for a ratio.");
      const result=a.map((value,index)=>op==="product"?value*b[index]:op==="ratio"?value/b[index]:value-b[index]);
      message="Derived feature = ["+result.map(format).join(", ")+"]\\nOperation = "+op;
    } else if (action === "probability") {
      const weights = parseVector(read(section, "prob-weights"), "Weights");
      if (weights.some(function (value) { return value < 0; })) {
        throw new Error("Weights must be non-negative.");
      }
      const total = weights.reduce(function (sum, value) { return sum + value; }, 0);
      if (total <= 0) throw new Error("At least one weight must be positive.");
      const probabilities = weights.map(function (value) { return value / total; });
      message = "Probabilities = [" + probabilities.map(format).join(", ") + "]" +
        "\nSum = " + format(probabilities.reduce(function (sum, value) { return sum + value; }, 0));
    }
    section._output.textContent = message;
    section._output.classList.remove("is-error");
  }

  function buildCleaningLab() {
    const section = card(
      "7. Data wrangling and missing-value treatment",
      "Real datasets may contain missing entries. Choose a transparent imputation rule; in a real project, fit imputation values on training data only."
    );
    const form = element("div", "lab-controls");
    form.appendChild(field("Values (leave a position blank for missing)", "clean-values", "10, 12, , 15, 18"));
    const select = element("select", "text-input");
    [["mean","Impute with mean"],["median","Impute with median"]].forEach(item=>{
      const opt=element("option","",item[1]);opt.value=item[0];select.appendChild(opt);
    });
    const label=element("label","form-field");
    label.appendChild(element("span","field-label","Imputation strategy"));label.appendChild(select);
    form.appendChild(label);
    form.appendChild(actionButton("Clean data", "clean"));
    const output=resultBox();form.appendChild(output);section.appendChild(form);
    section._output=output;section._strategy=select;
    return section;
  }

  function buildFeatureLab() {
    const section = card(
      "8. Feature engineering",
      "Create a new variable from existing features. A derived ratio or interaction can make a useful pattern easier for a model to learn."
    );
    const form=element("div","lab-controls");
    form.appendChild(field("Feature A values","feature-a","2, 4, 6"));
    form.appendChild(field("Feature B values","feature-b","1, 2, 3"));
    const select=element("select","text-input");
    [["product","A × B"],["ratio","A ÷ B"],["difference","A − B"]].forEach(item=>{
      const opt=element("option","",item[1]);opt.value=item[0];select.appendChild(opt);
    });
    const label=element("label","form-field");label.appendChild(element("span","field-label","Derived feature"));label.appendChild(select);
    form.appendChild(label);form.appendChild(actionButton("Create feature","feature"));
    const output=resultBox();form.appendChild(output);section.appendChild(form);
    section._output=output;section._operation=select;
    return section;
  }

  function renderFoundationsDataLab(target) {
    const root = typeof target === "string" ? document.querySelector(target) : target;
    if (!root) throw new Error("Foundations workspace element was not found.");
    root.replaceChildren();

    const intro = element("div", "workspace-intro");
    intro.appendChild(element("h3", "", "Mathematical foundations, explored interactively"));
    intro.appendChild(element("p", "", "Edit the values in each experiment. The calculations run locally in your browser. The data workflow covers source selection, data quality, preprocessing, feature engineering, and leakage-aware model preparation."));
    root.appendChild(intro);

    const grid = element("div", "lab-grid");
    const labs = [
      buildVectorLab(),
      buildDistanceLab(),
      buildScalingLab(),
      buildMatrixLab(),
      buildProbabilityLab(),
      buildDataPreview(),
      buildCleaningLab(),
      buildFeatureLab()
    ];
    labs.forEach(function (lab) { grid.appendChild(lab); });
    root.appendChild(grid);

    root.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-action]");
      if (!button || !root.contains(button)) return;
      const section = button.closest(".lab-card");
      const action = button.dataset.action;
      try {
        if (action === "dataset") {
          renderDatasetPreview(section);
          return;
        }
        calculate(section, action);
      } catch (error) {
        const output = section._output;
        if (output) {
          output.textContent = error.message;
          output.classList.add("is-error");
        } else {
          section._datasetOutput.textContent = error.message;
        }
      }
    });

    return { element: root, labs: labs.length };
  }

  global.renderFoundationsDataLab = renderFoundationsDataLab;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderFoundationsDataLab: renderFoundationsDataLab };
  }
})(typeof window !== "undefined" ? window : globalThis);
