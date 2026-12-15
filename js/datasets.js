/* =========================================================
   Interactive ML Lab — dataset registry
   Real-data provenance is metadata only; no external data is
   silently downloaded or represented as locally available.
   Synthetic examples are explicitly labelled as synthetic.
   ========================================================= */
(function (global) {
  "use strict";

  const SYNTHETIC = "synthetic";
  const PUBLIC = "public-reference";

  const registry = {
    iris: {
      id: "iris",
      name: "Iris flower measurements",
      kind: PUBLIC,
      task: "classification",
      description: "The classic Iris dataset: 150 measured flowers, four numeric features, and three species labels. It is included here as a compact real-data end-to-end classification project.",
      features: [
        { name: "sepalLength", label: "Sepal length (cm)", type: "numeric", unit: "cm" },
        { name: "sepalWidth", label: "Sepal width (cm)", type: "numeric", unit: "cm" },
        { name: "petalLength", label: "Petal length (cm)", type: "numeric", unit: "cm" },
        { name: "petalWidth", label: "Petal width (cm)", type: "numeric", unit: "cm" }
      ],
      target: { name: "species", label: "Species", type: "categorical", values: ["setosa", "versicolor", "virginica"] },
      rows: [[5.1,3.5,1.4,0.2,0],[4.9,3,1.4,0.2,0],[4.7,3.2,1.3,0.2,0],[4.6,3.1,1.5,0.2,0],[5,3.6,1.4,0.2,0],[5.4,3.9,1.7,0.4,0],[4.6,3.4,1.4,0.3,0],[5,3.4,1.5,0.2,0],[4.4,2.9,1.4,0.2,0],[4.9,3.1,1.5,0.1,0],[5.4,3.7,1.5,0.2,0],[4.8,3.4,1.6,0.2,0],[4.8,3,1.4,0.1,0],[4.3,3,1.1,0.1,0],[5.8,4,1.2,0.2,0],[5.7,4.4,1.5,0.4,0],[5.4,3.9,1.3,0.4,0],[5.1,3.5,1.4,0.3,0],[5.7,3.8,1.7,0.3,0],[5.1,3.8,1.5,0.3,0],[5.4,3.4,1.7,0.2,0],[5.1,3.7,1.5,0.4,0],[4.6,3.6,1,0.2,0],[5.1,3.3,1.7,0.5,0],[4.8,3.4,1.9,0.2,0],[5,3,1.6,0.2,0],[5,3.4,1.6,0.4,0],[5.2,3.5,1.5,0.2,0],[5.2,3.4,1.4,0.2,0],[4.7,3.2,1.6,0.2,0],[4.8,3.1,1.6,0.2,0],[5.4,3.4,1.5,0.4,0],[5.2,4.1,1.5,0.1,0],[5.5,4.2,1.4,0.2,0],[4.9,3.1,1.5,0.2,0],[5,3.2,1.2,0.2,0],[5.5,3.5,1.3,0.2,0],[4.9,3.6,1.4,0.1,0],[4.4,3,1.3,0.2,0],[5.1,3.4,1.5,0.2,0],[5,3.5,1.3,0.3,0],[4.5,2.3,1.3,0.3,0],[4.4,3.2,1.3,0.2,0],[5,3.5,1.6,0.6,0],[5.1,3.8,1.9,0.4,0],[4.8,3,1.4,0.3,0],[5.1,3.8,1.6,0.2,0],[4.6,3.2,1.4,0.2,0],[5.3,3.7,1.5,0.2,0],[5,3.3,1.4,0.2,0],[7,3.2,4.7,1.4,1],[6.4,3.2,4.5,1.5,1],[6.9,3.1,4.9,1.5,1],[5.5,2.3,4,1.3,1],[6.5,2.8,4.6,1.5,1],[5.7,2.8,4.5,1.3,1],[6.3,3.3,4.7,1.6,1],[4.9,2.4,3.3,1,1],[6.6,2.9,4.6,1.3,1],[5.2,2.7,3.9,1.4,1],[5,2,3.5,1,1],[5.9,3,4.2,1.5,1],[6,2.2,4,1,1],[6.1,2.9,4.7,1.4,1],[5.6,2.9,3.6,1.3,1],[6.7,3.1,4.4,1.4,1],[5.6,3,4.5,1.5,1],[5.8,2.7,4.1,1,1],[6.2,2.2,4.5,1.5,1],[5.6,2.5,3.9,1.1,1],[5.9,3.2,4.8,1.8,1],[6.1,2.8,4,1.3,1],[6.3,2.5,4.9,1.5,1],[6.1,2.8,4.7,1.2,1],[6.4,2.9,4.3,1.3,1],[6.6,3,4.4,1.4,1],[6.8,2.8,4.8,1.4,1],[6.7,3,5,1.7,1],[6,2.9,4.5,1.5,1],[5.7,2.6,3.5,1,1],[5.5,2.4,3.8,1.1,1],[5.5,2.4,3.7,1,1],[5.8,2.7,3.9,1.2,1],[6,2.7,5.1,1.6,1],[5.4,3,4.5,1.5,1],[6,3.4,4.5,1.6,1],[6.7,3.1,4.7,1.5,1],[6.3,2.3,4.4,1.3,1],[5.6,3,4.1,1.3,1],[5.5,2.5,4,1.3,1],[5.5,2.6,4.4,1.2,1],[6.1,3,4.6,1.4,1],[5.8,2.6,4,1.2,1],[5,2.3,3.3,1,1],[5.6,2.7,4.2,1.3,1],[5.7,3,4.2,1.2,1],[5.7,2.9,4.2,1.3,1],[6.2,2.9,4.3,1.3,1],[5.1,2.5,3,1.1,1],[5.7,2.8,4.1,1.3,1],[6.3,3.3,6,2.5,2],[5.8,2.7,5.1,1.9,2],[7.1,3,5.9,2.1,2],[6.3,2.9,5.6,1.8,2],[6.5,3,5.8,2.2,2],[7.6,3,6.6,2.1,2],[4.9,2.5,4.5,1.7,2],[7.3,2.9,6.3,1.8,2],[6.7,2.5,5.8,1.8,2],[7.2,3.6,6.1,2.5,2],[6.5,3.2,5.1,2,2],[6.4,2.7,5.3,1.9,2],[6.8,3,5.5,2.1,2],[5.7,2.5,5,2,2],[5.8,2.8,5.1,2.4,2],[6.4,3.2,5.3,2.3,2],[6.5,3,5.5,1.8,2],[7.7,3.8,6.7,2.2,2],[7.7,2.6,6.9,2.3,2],[6,2.2,5,1.5,2],[6.9,3.2,5.7,2.3,2],[5.6,2.8,4.9,2,2],[7.7,2.8,6.7,2,2],[6.3,2.7,4.9,1.8,2],[6.7,3.3,5.7,2.1,2],[7.2,3.2,6,1.8,2],[6.2,2.8,4.8,1.8,2],[6.1,3,4.9,1.8,2],[6.4,2.8,5.6,2.1,2],[7.2,3,5.8,1.6,2],[7.4,2.8,6.1,1.9,2],[7.9,3.8,6.4,2,2],[6.4,2.8,5.6,2.2,2],[6.3,2.8,5.1,1.5,2],[6.1,2.6,5.6,1.4,2],[7.7,3,6.1,2.3,2],[6.3,3.4,5.6,2.4,2],[6.4,3.1,5.5,1.8,2],[6,3,4.8,1.8,2],[6.9,3.1,5.4,2.1,2],[6.7,3.1,5.6,2.4,2],[6.9,3.1,5.1,2.3,2],[5.8,2.7,5.1,1.9,2],[6.8,3.2,5.9,2.3,2],[6.7,3.3,5.7,2.5,2],[6.7,3,5.2,2.3,2],[6.3,2.5,5,1.9,2],[6.5,3,5.2,2,2],[6.2,3.4,5.4,2.3,2],[5.9,3,5.1,1.8,2]].map(row => ({
        sepalLength: row[0], sepalWidth: row[1], petalLength: row[2],
        petalWidth: row[3], species: ["setosa", "versicolor", "virginica"][row[4]]
      })),
      provenance: {
        source: "UCI Machine Learning Repository — Iris",
        url: "https://archive.ics.uci.edu/dataset/53/iris",
        licence: "See the original dataset source",
        note: "150 observations, four numeric measurements, three species classes. Verify the source's citation and reuse conditions."
      }
    },

    linearRegression: {
      id: "linearRegression",
      name: "Study hours and assessment score",
      kind: SYNTHETIC,
      task: "regression",
      description: "A small, invented teaching example for fitting and interpreting a straight-line model. These values are not collected from students.",
      features: [
        { name: "studyHours", label: "Study hours", type: "numeric", unit: "hours" }
      ],
      target: { name: "score", label: "Assessment score", type: "numeric", unit: "points" },
      rows: [
        { studyHours: 1, score: 42 },
        { studyHours: 2, score: 48 },
        { studyHours: 3, score: 53 },
        { studyHours: 4, score: 61 },
        { studyHours: 5, score: 65 },
        { studyHours: 6, score: 72 },
        { studyHours: 7, score: 76 },
        { studyHours: 8, score: 83 }
      ],
      provenance: {
        source: "Created for this laboratory",
        url: null,
        licence: "Original synthetic teaching data",
        note: "Do not interpret these values as empirical educational research."
      }
    },

    binaryClassification: {
      id: "binaryClassification",
      name: "Two-class geometric example",
      kind: SYNTHETIC,
      task: "classification",
      description: "A deterministic two-feature dataset designed to illustrate a linearly separable classification problem.",
      features: [
        { name: "x1", label: "Feature x₁", type: "numeric" },
        { name: "x2", label: "Feature x₂", type: "numeric" }
      ],
      target: { name: "label", label: "Class label", type: "categorical", values: [0, 1] },
      rows: [
        { x1: 1.0, x2: 1.2, label: 0 },
        { x1: 1.4, x2: 1.8, label: 0 },
        { x1: 2.0, x2: 1.1, label: 0 },
        { x1: 2.2, x2: 2.0, label: 0 },
        { x1: 2.8, x2: 1.7, label: 0 },
        { x1: 3.1, x2: 2.6, label: 0 },
        { x1: 4.8, x2: 5.1, label: 1 },
        { x1: 5.2, x2: 4.4, label: 1 },
        { x1: 5.8, x2: 5.5, label: 1 },
        { x1: 6.1, x2: 4.8, label: 1 },
        { x1: 6.7, x2: 6.2, label: 1 },
        { x1: 7.2, x2: 5.6, label: 1 }
      ],
      provenance: {
        source: "Created for this laboratory",
        url: null,
        licence: "Original synthetic teaching data",
        note: "Artificial coordinates; useful for demonstrations, not for real-world performance claims."
      }
    },

    customerSegments: {
      id: "customerSegments",
      name: "Illustrative customer segmentation",
      kind: SYNTHETIC,
      task: "clustering",
      description: "Invented spending and visit-frequency values for demonstrating distance-based clustering. No actual customers are represented.",
      features: [
        { name: "annualSpend", label: "Annual spend", type: "numeric", unit: "illustrative units" },
        { name: "visitsPerMonth", label: "Visits per month", type: "numeric", unit: "visits" }
      ],
      target: null,
      rows: [
        { annualSpend: 18, visitsPerMonth: 2 },
        { annualSpend: 22, visitsPerMonth: 3 },
        { annualSpend: 25, visitsPerMonth: 2 },
        { annualSpend: 28, visitsPerMonth: 4 },
        { annualSpend: 62, visitsPerMonth: 8 },
        { annualSpend: 68, visitsPerMonth: 9 },
        { annualSpend: 73, visitsPerMonth: 7 },
        { annualSpend: 78, visitsPerMonth: 10 },
        { annualSpend: 38, visitsPerMonth: 12 },
        { annualSpend: 42, visitsPerMonth: 11 },
        { annualSpend: 46, visitsPerMonth: 13 },
        { annualSpend: 49, visitsPerMonth: 12 }
      ],
      provenance: {
        source: "Created for this laboratory",
        url: null,
        licence: "Original synthetic teaching data",
        note: "All values and the segmentation scenario are fictional."
      }
    },

    iris: {
      id: "iris",
      name: "Iris flower measurements",
      kind: PUBLIC,
      task: "classification",
      description: "A well-known multivariate classification dataset with measurements of iris flowers. This entry documents the source; rows are not bundled or fetched automatically.",
      features: [
        { name: "sepalLength", label: "Sepal length", type: "numeric", unit: "cm" },
        { name: "sepalWidth", label: "Sepal width", type: "numeric", unit: "cm" },
        { name: "petalLength", label: "Petal length", type: "numeric", unit: "cm" },
        { name: "petalWidth", label: "Petal width", type: "numeric", unit: "cm" }
      ],
      target: { name: "species", label: "Species", type: "categorical" },
      rows: null,
      provenance: {
        source: "UCI Machine Learning Repository — Iris",
        url: "https://archive.ics.uci.edu/dataset/53/iris",
        licence: "See the dataset page for current terms and citation guidance.",
        note: "Import a local CSV file or paste observations before using this dataset in a lab."
      }
    },

    wine: {
      id: "wine",
      name: "Wine recognition",
      kind: PUBLIC,
      task: "classification",
      description: "Chemical analysis measurements used to classify wines from three cultivars. This is a source reference, not an included dataset.",
      features: [
        { name: "alcohol", label: "Alcohol", type: "numeric" },
        { name: "malicAcid", label: "Malic acid", type: "numeric" },
        { name: "ash", label: "Ash", type: "numeric" },
        { name: "alcalinityOfAsh", label: "Alcalinity of ash", type: "numeric" },
        { name: "magnesium", label: "Magnesium", type: "numeric" },
        { name: "totalPhenols", label: "Total phenols", type: "numeric" },
        { name: "flavanoids", label: "Flavanoids", type: "numeric" },
        { name: "nonflavanoidPhenols", label: "Nonflavanoid phenols", type: "numeric" },
        { name: "proanthocyanins", label: "Proanthocyanins", type: "numeric" },
        { name: "colorIntensity", label: "Color intensity", type: "numeric" },
        { name: "hue", label: "Hue", type: "numeric" },
        { name: "od280od315", label: "OD280/OD315", type: "numeric" },
        { name: "proline", label: "Proline", type: "numeric" }
      ],
      target: { name: "class", label: "Cultivar class", type: "categorical" },
      rows: null,
      provenance: {
        source: "UCI Machine Learning Repository — Wine",
        url: "https://archive.ics.uci.edu/dataset/109/wine",
        licence: "See the dataset page for current terms and citation guidance.",
        note: "Import a local CSV file or paste observations before using this dataset in a lab."
      }
    },

    breastCancerWisconsin: {
      id: "breastCancerWisconsin",
      name: "Breast Cancer Wisconsin (Diagnostic)",
      kind: PUBLIC,
      task: "classification",
      description: "A diagnostic classification dataset based on computed features of digitized fine needle aspirate images. It is provided here only as a public-source reference.",
      features: [
        { name: "radiusMean", label: "Mean radius", type: "numeric" },
        { name: "textureMean", label: "Mean texture", type: "numeric" },
        { name: "perimeterMean", label: "Mean perimeter", type: "numeric" },
        { name: "areaMean", label: "Mean area", type: "numeric" },
        { name: "smoothnessMean", label: "Mean smoothness", type: "numeric" }
      ],
      target: { name: "diagnosis", label: "Diagnosis label", type: "categorical" },
      rows: null,
      provenance: {
        source: "UCI Machine Learning Repository — Breast Cancer Wisconsin (Diagnostic)",
        url: "https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic",
        licence: "See the dataset page for current terms and citation guidance.",
        note: "Educational use only. This dataset is not a clinical diagnostic tool; do not use a model here to make healthcare decisions."
      }
    }
  };

  function clone(value) {
    if (typeof global.structuredClone === "function") return global.structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  }

  function listDatasets(options) {
    const settings = options || {};
    return Object.values(registry)
      .filter(function (dataset) {
        return !settings.kind || dataset.kind === settings.kind;
      })
      .filter(function (dataset) {
        return !settings.task || dataset.task === settings.task;
      })
      .map(function (dataset) {
        return {
          id: dataset.id,
          name: dataset.name,
          kind: dataset.kind,
          task: dataset.task,
          description: dataset.description,
          hasRows: Array.isArray(dataset.rows),
          provenance: clone(dataset.provenance)
        };
      });
  }

  function getDataset(id) {
    if (!Object.prototype.hasOwnProperty.call(registry, id)) {
      throw new Error("Unknown dataset id: " + String(id));
    }
    return clone(registry[id]);
  }

  function getTeachingRows(id) {
    const dataset = getDataset(id);
    if (!Array.isArray(dataset.rows)) {
      throw new Error("Dataset '" + id + "' is a source reference only. Import or paste its data before use.");
    }
    return dataset.rows;
  }

  function validateRows(rows, featureNames, targetName) {
    if (!Array.isArray(rows) || rows.length === 0) {
      return { valid: false, errors: ["Provide at least one data row."] };
    }
    if (!Array.isArray(featureNames) || featureNames.length === 0) {
      return { valid: false, errors: ["Select at least one feature column."] };
    }
    const columns = featureNames.concat(targetName ? [targetName] : []);
    const errors = [];
    rows.forEach(function (row, index) {
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        errors.push("Row " + (index + 1) + " is not an object.");
        return;
      }
      columns.forEach(function (column) {
        if (!Object.prototype.hasOwnProperty.call(row, column)) {
          errors.push("Row " + (index + 1) + " is missing column '" + column + "'.");
        } else if (row[column] === "" || row[column] === null || row[column] === undefined) {
          errors.push("Row " + (index + 1) + " has an empty value in '" + column + "'.");
        } else if (featureNames.includes(column) && !Number.isFinite(Number(row[column]))) {
          errors.push("Row " + (index + 1) + " has a non-numeric feature in '" + column + "'.");
        }
      });
    });
    return { valid: errors.length === 0, errors: errors };
  }

  const api = Object.freeze({
    kinds: Object.freeze({ SYNTHETIC: SYNTHETIC, PUBLIC_REFERENCE: PUBLIC }),
    listDatasets: listDatasets,
    getDataset: getDataset,
    getTeachingRows: getTeachingRows,
    validateRows: validateRows
  });

  global.MLDatasets = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
