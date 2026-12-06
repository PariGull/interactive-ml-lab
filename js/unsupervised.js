/* ==========================================================================
 * INTERACTIVE ML LAB — UNSUPERVISED LEARNING WORKSPACE
 *
 * Integrates PCA, K-Means, classical MDS, Isomap, and LLE using the local
 * synthetic customer-segmentation teaching dataset.
 * Dependencies: datasets.js, algos-unsupervised-1.js, algos-unsupervised-2.js
 * ========================================================================== */
(function (global) {
  "use strict";

  const METHODS = {
    pca: {
      label: "Principal Component Analysis (PCA)",
      formula: "X_centered → covariance matrix → eigenvectors with largest eigenvalues",
      explanation: "PCA is a linear projection that retains directions of greatest variance. Standardization is useful when features use different scales."
    },
    kmeans: {
      label: "K-Means clustering",
      formula: "min Σₖ Σₓ∈Cₖ ||x − μₖ||²",
      explanation: "K-Means partitions observations into k clusters by alternating nearest-centroid assignment and centroid recomputation."
    },
    mds: {
      label: "Classical Multidimensional Scaling (MDS)",
      formula: "B = −½ J D² J; coordinates = V√Λ",
      explanation: "Classical MDS converts pairwise distances into a centered Gram matrix and projects observations into a low-dimensional Euclidean space."
    },
    isomap: {
      label: "Isomap",
      formula: "Local neighbor graph → shortest-path geodesic distances → MDS",
      explanation: "Isomap approximates distances along a nonlinear data manifold using shortest paths through a neighborhood graph."
    },
    lle: {
      label: "Locally Linear Embedding (LLE)",
      formula: "min Σᵢ ||xᵢ − Σⱼ wᵢⱼxⱼ||²; then preserve W in low dimensions",
      explanation: "LLE reconstructs each observation from nearby points, then finds an embedding that preserves those local reconstruction weights."
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgElement(tag, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attributes || {}).forEach(key => node.setAttribute(key, String(attributes[key])));
    return node;
  }

  function fmt(value, digits) {
    return Number.isFinite(value) ? value.toFixed(digits === undefined ? 4 : digits) : "—";
  }

  function standardizeMatrix(X) {
    const width = X[0].length;
    const means = Array.from({ length: width }, (_, j) =>
      X.reduce((sum, row) => sum + row[j], 0) / X.length);
    const scales = Array.from({ length: width }, (_, j) => {
      const variance = X.reduce((sum, row) => sum + (row[j] - means[j]) ** 2, 0) / X.length;
      const sd = Math.sqrt(variance);
      return sd > 1e-12 ? sd : 1;
    });
    return X.map(row => row.map((value, j) => (value - means[j]) / scales[j]));
  }

  function buildModel(method, k) {
    const first = global.MLUnsupervisedPart1;
    const second = global.MLUnsupervisedPart2;
    if (!first || !second) throw new Error("Load both unsupervised algorithm files before this workspace.");
    if (method === "pca") return new first.PCA({ nComponents: 2, standardize: true });
    if (method === "kmeans") return new first.KMeans({ nClusters: k, maxIterations: 100, randomState: 42, init: "k-means++" });
    if (method === "mds") return new second.MDS({ nComponents: 2 });
    if (method === "isomap") return new second.Isomap({ nNeighbors: Math.max(4, k), nComponents: 2 });
    if (method === "lle") return new second.LocallyLinearEmbedding({ nNeighbors: Math.max(4, k), nComponents: 2, regularization: 1e-3 });
    throw new Error("Select a supported unsupervised algorithm.");
  }

  function renderScatterPlot(host, points, labels, title) {
    const width = 680;
    const height = 390;
    const margin = { top: 26, right: 28, bottom: 48, left: 54 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    let xMin = Math.min(...xs), xMax = Math.max(...xs);
    let yMin = Math.min(...ys), yMax = Math.max(...ys);
    if (Math.abs(xMax - xMin) < 1e-12) { xMin -= 1; xMax += 1; }
    if (Math.abs(yMax - yMin) < 1e-12) { yMin -= 1; yMax += 1; }
    const xPad = (xMax - xMin) * 0.08;
    const yPad = (yMax - yMin) * 0.08;
    xMin -= xPad; xMax += xPad; yMin -= yPad; yMax += yPad;
    const sx = value => margin.left + (value - xMin) / (xMax - xMin) * plotWidth;
    const sy = value => margin.top + plotHeight - (value - yMin) / (yMax - yMin) * plotHeight;

    const svg = svgElement("svg", {
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": title + " scatter plot with " + points.length + " observations",
      class: "embedding-plot"
    });
    svg.appendChild(svgElement("line", { x1: margin.left, y1: margin.top + plotHeight, x2: width - margin.right, y2: margin.top + plotHeight, class: "plot-axis" }));
    svg.appendChild(svgElement("line", { x1: margin.left, y1: margin.top, x2: margin.left, y2: margin.top + plotHeight, class: "plot-axis" }));
    svg.appendChild(svgElement("text", { x: width / 2, y: height - 8, "text-anchor": "middle", class: "plot-label" })).textContent = "Component 1";
    const yLabel = svgElement("text", { x: 16, y: height / 2, transform: "rotate(-90 16 " + height / 2 + ")", "text-anchor": "middle", class: "plot-label" });
    yLabel.textContent = "Component 2";
    svg.appendChild(yLabel);

    points.forEach((point, index) => {
      const cluster = labels ? labels[index] : 0;
      const circle = svgElement("circle", {
        cx: sx(point[0]), cy: sy(point[1]), r: 7,
        class: "embedding-point cluster-" + (cluster % 8),
        tabindex: 0,
        role: "img",
        "aria-label": "Observation " + (index + 1) + ", component 1 " + fmt(point[0], 3) +
          ", component 2 " + fmt(point[1], 3) + (labels ? ", cluster " + (cluster + 1) : "")
      });
      const titleNode = svgElement("title");
      titleNode.textContent = "Observation " + (index + 1) + ": (" + fmt(point[0], 3) + ", " + fmt(point[1], 3) + ")" +
        (labels ? " — cluster " + (cluster + 1) : "");
      circle.appendChild(titleNode);
      svg.appendChild(circle);
    });
    host.replaceChildren(svg);
  }

  function renderUnsupervisedLab(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Unsupervised workspace mount element was not found.");
    if (!global.MLDatasets) throw new Error("Load js/datasets.js before the unsupervised workspace.");

    const root = el("div", "unsupervised-lab");
    root.appendChild(el("p", "lab-explanation",
      "Explore how different methods represent or group observations. The included customer-segmentation dataset is synthetic: its spending and visit-frequency values are invented for learning and do not describe real customers."));

    const controls = el("div", "lab-controls");
    const methodLabel = el("label", "form-field");
    methodLabel.appendChild(el("span", "field-label", "Method"));
    const methodSelect = el("select", "text-input");
    Object.keys(METHODS).forEach(key => methodSelect.appendChild(new Option(METHODS[key].label, key)));
    methodLabel.appendChild(methodSelect);

    const clusterLabel = el("label", "form-field");
    clusterLabel.appendChild(el("span", "field-label", "Cluster count / neighborhood size"));
    const clusterSelect = el("select", "text-input");
    [2, 3, 4, 5].forEach(value => clusterSelect.appendChild(new Option(String(value), String(value))));
    clusterSelect.value = "3";
    clusterLabel.appendChild(clusterSelect);

    const runButton = el("button", "button button-primary", "Run experiment");
    runButton.type = "button";
    controls.append(methodLabel, clusterLabel, runButton);
    root.appendChild(controls);

    const objective = el("section", "lab-card");
    objective.appendChild(el("h3", "", "Mathematical idea"));
    const formula = el("p", "formula-display", "");
    const explanation = el("p", "lab-explanation", "");
    objective.append(formula, explanation);
    root.appendChild(objective);

    const plotCard = el("section", "lab-card");
    plotCard.appendChild(el("h3", "", "Two-dimensional representation"));
    const plot = el("div", "plot-container");
    plot.appendChild(el("p", "workspace-placeholder", "Run an experiment to display the embedding."));
    plotCard.appendChild(plot);
    root.appendChild(plotCard);

    const results = el("section", "lab-card");
    results.appendChild(el("h3", "", "Model diagnostics"));
    const diagnostics = el("div", "lab-result", "No experiment has been run yet.");
    diagnostics.setAttribute("aria-live", "polite");
    results.appendChild(diagnostics);
    root.appendChild(results);

    function updateDescription() {
      const info = METHODS[methodSelect.value];
      formula.textContent = info.formula;
      explanation.textContent = info.explanation;
      clusterLabel.hidden = methodSelect.value === "pca" || methodSelect.value === "mds";
      clusterLabel.querySelector(".field-label").textContent =
        methodSelect.value === "kmeans" ? "Number of clusters (k)" : "Neighborhood size (k)";
    }

    function run() {
      diagnostics.replaceChildren();
      try {
        const dataset = global.MLDatasets.getDataset("customerSegments");
        const featureNames = dataset.features.map(feature => feature.name);
        const X = dataset.rows.map(row => featureNames.map(name => Number(row[name])));
        const method = methodSelect.value;
        const k = Number(clusterSelect.value);
        const model = buildModel(method, k);
        const XScaled = standardizeMatrix(X);
        let embedding;
        let labels = null;
        if (method === "kmeans") {
          // Cluster assignments use standardized features so annual spend does
          // not dominate monthly visits merely because its units are larger.
          labels = model.fitPredict(XScaled);
          // Display the same assignments on the original feature axes.
          embedding = X.map(row => row.slice());
        } else if (method === "pca") {
          // The PCA estimator standardizes internally when configured above.
          embedding = model.fitTransform(X);
        } else {
          // MDS, Isomap, and LLE use Euclidean neighborhoods/distances.
          embedding = model.fitTransform(XScaled);
        }
        renderScatterPlot(plot, embedding, labels, METHODS[method].label);

        const grid = el("div", "results-grid");
        diagnostics.appendChild(grid);
        // Keep metrics grouped in a grid for consistent layout.
        const metricItems = [];
        const addMetric = (label, value) => {
          const item = el("div", "metric-card");
          item.append(el("span", "metric-label", label), el("strong", "metric-value", value));
          metricItems.push(item);
        };

        addMetric("Observations", String(X.length));
        addMetric("Input features", String(featureNames.length));
        if (method === "pca") {
          const params = model.getParameters();
          addMetric("PC1 variance", fmt(params.explainedVarianceRatio[0] * 100, 2) + "%");
          addMetric("PC2 variance", fmt(params.explainedVarianceRatio[1] * 100, 2) + "%");
          addMetric("Variance retained", fmt(params.totalExplainedVariance * 100, 2) + "%");
        } else if (method === "kmeans") {
          const params = model.getParameters();
          addMetric("Within-cluster SSE", fmt(params.inertia, 3));
          addMetric("Iterations", String(params.iterations));
          addMetric("Converged", params.converged ? "Yes" : "Reached iteration limit");
          const counts = Array.from({ length: k }, (_, cluster) =>
            labels.filter(value => value === cluster).length);
          addMetric("Cluster sizes", counts.join(" / "));
        } else if (method === "mds") {
          const params = model.getParameters();
          addMetric("Normalized stress", fmt(params.stress, 4));
          addMetric("Positive dimensions", String(params.eigenvalues.length));
          addMetric("Eigen solver", params.converged ? "Converged" : "Iteration limit");
        } else if (method === "isomap") {
          const params = model.getParameters();
          addMetric("Neighborhood size", String(params.nNeighbors));
          addMetric("Geodesic stress", fmt(params.stress, 4));
          addMetric("Eigen solver", params.converged ? "Converged" : "Iteration limit");
        } else if (method === "lle") {
          const params = model.getParameters();
          addMetric("Neighborhood size", String(params.nNeighbors));
          addMetric("Reconstruction regularization", fmt(params.regularization, 5));
          addMetric("Eigen solver", params.converged ? "Converged" : "Iteration limit");
        }
        grid.replaceChildren(...metricItems);

        const table = el("table", "data-table");
        const head = el("thead");
        const hr = el("tr");
        ["Observation", "Component 1", "Component 2"].concat(labels ? ["Cluster"] : []).forEach(name => hr.appendChild(el("th", "", name)));
        head.appendChild(hr);
        table.appendChild(head);
        const body = el("tbody");
        embedding.forEach((point, index) => {
          const row = el("tr");
          row.appendChild(el("td", "", String(index + 1)));
          row.appendChild(el("td", "", fmt(point[0], 4)));
          row.appendChild(el("td", "", fmt(point[1], 4)));
          if (labels) row.appendChild(el("td", "", String(labels[index] + 1)));
          body.appendChild(row);
        });
        table.appendChild(body);
        diagnostics.appendChild(table);
        diagnostics.appendChild(el("p", "lab-explanation",
          "The plot is a two-dimensional representation. PCA standardizes internally; K-Means, MDS, Isomap, and LLE use z-score standardized input because the dataset features have different scales. For K-Means, the displayed points remain on the original feature axes while colors show assignments learned from standardized features."));
      } catch (error) {
        diagnostics.appendChild(el("p", "error-message", error && error.message ? error.message : String(error)));
      }
    }

    methodSelect.addEventListener("change", updateDescription);
    runButton.addEventListener("click", run);
    updateDescription();
    mount.replaceChildren(root);
    return { element: root, methods: Object.keys(METHODS).length };
  }

  global.renderUnsupervisedLab = renderUnsupervisedLab;
  global.MLUnsupervisedWorkspace = Object.freeze({ render: renderUnsupervisedLab, methods: METHODS });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderUnsupervisedLab, methods: METHODS };
  }
})(typeof window !== "undefined" ? window : globalThis);
