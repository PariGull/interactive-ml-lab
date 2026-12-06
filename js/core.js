/* =========================================================
   Interactive ML Lab — shared mathematical and data utilities
   Deterministic helpers used by the algorithm modules.
   ========================================================= */
(function (global) {
  "use strict";

  const EPSILON = 1e-12;

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function validateVector(vector, name) {
    assert(Array.isArray(vector) && vector.length > 0,
      (name || "Vector") + " must be a non-empty array.");
    vector.forEach(function (value, index) {
      assert(isFiniteNumber(value),
        (name || "Vector") + " contains a non-finite number at index " + index + ".");
    });
  }

  function validateMatrix(matrix, name) {
    assert(Array.isArray(matrix) && matrix.length > 0,
      (name || "Matrix") + " must contain at least one row.");
    assert(Array.isArray(matrix[0]) && matrix[0].length > 0,
      (name || "Matrix") + " must contain at least one column.");
    const width = matrix[0].length;
    matrix.forEach(function (row, index) {
      assert(Array.isArray(row) && row.length === width,
        (name || "Matrix") + " must be rectangular; row " + index + " has a different length.");
      row.forEach(function (value, column) {
        assert(isFiniteNumber(value),
          (name || "Matrix") + " contains a non-finite value at [" + index + ", " + column + "].");
      });
    });
    return { rows: matrix.length, columns: width };
  }

  function assertSameLength(a, b, label) {
    assert(Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.length > 0,
      (label || "Inputs") + " must be non-empty arrays of equal length.");
  }

  function mean(values) {
    validateVector(values, "Values");
    return values.reduce(function (sum, value) { return sum + value; }, 0) / values.length;
  }

  function variance(values, sample) {
    validateVector(values, "Values");
    const center = mean(values);
    const denominator = values.length - (sample ? 1 : 0);
    assert(denominator > 0, "At least two observations are required for sample variance.");
    return values.reduce(function (sum, value) {
      return sum + Math.pow(value - center, 2);
    }, 0) / denominator;
  }

  function standardDeviation(values, sample) {
    return Math.sqrt(variance(values, sample));
  }

  function dot(a, b) {
    assertSameLength(a, b, "Dot-product inputs");
    validateVector(a, "First vector");
    validateVector(b, "Second vector");
    return a.reduce(function (sum, value, index) {
      return sum + value * b[index];
    }, 0);
  }

  function addVectors(a, b) {
    assertSameLength(a, b, "Vector inputs");
    validateVector(a, "First vector");
    validateVector(b, "Second vector");
    return a.map(function (value, index) { return value + b[index]; });
  }

  function subtractVectors(a, b) {
    assertSameLength(a, b, "Vector inputs");
    validateVector(a, "First vector");
    validateVector(b, "Second vector");
    return a.map(function (value, index) { return value - b[index]; });
  }

  function scaleVector(vector, scalar) {
    validateVector(vector);
    assert(isFiniteNumber(scalar), "Scale factor must be finite.");
    return vector.map(function (value) { return value * scalar; });
  }

  function euclideanDistance(a, b) {
    assertSameLength(a, b, "Distance inputs");
    validateVector(a, "First vector");
    validateVector(b, "Second vector");
    return Math.sqrt(a.reduce(function (sum, value, index) {
      return sum + Math.pow(value - b[index], 2);
    }, 0));
  }

  function manhattanDistance(a, b) {
    assertSameLength(a, b, "Distance inputs");
    validateVector(a, "First vector");
    validateVector(b, "Second vector");
    return a.reduce(function (sum, value, index) {
      return sum + Math.abs(value - b[index]);
    }, 0);
  }

  function transpose(matrix) {
    const shape = validateMatrix(matrix);
    return Array.from({ length: shape.columns }, function (_, column) {
      return matrix.map(function (row) { return row[column]; });
    });
  }

  function matrixMultiply(a, b) {
    const shapeA = validateMatrix(a, "First matrix");
    const shapeB = validateMatrix(b, "Second matrix");
    assert(shapeA.columns === shapeB.rows,
      "Matrix multiplication requires columns of A to equal rows of B.");
    const bt = transpose(b);
    return a.map(function (row) {
      return bt.map(function (column) { return dot(row, column); });
    });
  }

  function matrixVectorMultiply(matrix, vector) {
    const shape = validateMatrix(matrix);
    validateVector(vector);
    assert(shape.columns === vector.length,
      "Matrix columns must equal vector length.");
    return matrix.map(function (row) { return dot(row, vector); });
  }

  function createRandom(seed) {
    let state = (Number(seed) >>> 0) || 1;
    let spareNormal = null;

    function random() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    function normal() {
      if (spareNormal !== null) {
        const value = spareNormal;
        spareNormal = null;
        return value;
      }
      let u = 0;
      let v = 0;
      while (u <= EPSILON) u = random();
      v = random();
      const radius = Math.sqrt(-2 * Math.log(u));
      const angle = 2 * Math.PI * v;
      spareNormal = radius * Math.sin(angle);
      return radius * Math.cos(angle);
    }

    function shuffle(items) {
      const result = items.slice();
      for (let i = result.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        const temp = result[i];
        result[i] = result[j];
        result[j] = temp;
      }
      return result;
    }

    return Object.freeze({ random: random, normal: normal, shuffle: shuffle });
  }

  function trainTestSplit(X, y, options) {
    const settings = options || {};
    const shape = validateMatrix(X, "Feature matrix");
    assert(Array.isArray(y) && y.length === shape.rows,
      "Target array length must match the number of feature rows.");
    const testSize = settings.testSize === undefined ? 0.2 : settings.testSize;
    assert(isFiniteNumber(testSize) && testSize > 0 && testSize < 1,
      "testSize must be a number strictly between 0 and 1.");
    const indices = Array.from({ length: X.length }, function (_, index) { return index; });
    const order = settings.shuffle === false ? indices : createRandom(settings.seed === undefined ? 42 : settings.seed).shuffle(indices);
    const testCount = Math.max(1, Math.ceil(X.length * testSize));
    assert(testCount < X.length, "Dataset must contain enough rows for both training and testing.");
    const testIndices = order.slice(0, testCount);
    const trainIndices = order.slice(testCount);
    function select(source, selected) {
      return selected.map(function (index) { return source[index]; });
    }
    return {
      XTrain: select(X, trainIndices),
      XTest: select(X, testIndices),
      yTrain: select(y, trainIndices),
      yTest: select(y, testIndices),
      trainIndices: trainIndices,
      testIndices: testIndices
    };
  }

  function standardScaler() {
    let means = null;
    let scales = null;

    function fit(X) {
      const shape = validateMatrix(X, "Training features");
      means = Array.from({ length: shape.columns }, function (_, column) {
        return mean(X.map(function (row) { return row[column]; }));
      });
      scales = Array.from({ length: shape.columns }, function (_, column) {
        const sd = standardDeviation(X.map(function (row) { return row[column]; }));
        return sd < EPSILON ? 1 : sd;
      });
      return api;
    }

    function transform(X) {
      assert(means && scales, "Call fit() before transform().");
      const shape = validateMatrix(X, "Features to transform");
      assert(shape.columns === means.length, "Feature count does not match fitted scaler.");
      return X.map(function (row) {
        return row.map(function (value, column) {
          return (value - means[column]) / scales[column];
        });
      });
    }

    function fitTransform(X) {
      fit(X);
      return transform(X);
    }

    function getParameters() {
      assert(means && scales, "Scaler has not been fitted.");
      return { means: means.slice(), scales: scales.slice() };
    }

    const api = Object.freeze({
      fit: fit,
      transform: transform,
      fitTransform: fitTransform,
      getParameters: getParameters
    });
    return api;
  }

  function meanAbsoluteError(actual, predicted) {
    assertSameLength(actual, predicted, "Actual and predicted values");
    validateVector(actual, "Actual values");
    validateVector(predicted, "Predicted values");
    return actual.reduce(function (sum, value, index) {
      return sum + Math.abs(value - predicted[index]);
    }, 0) / actual.length;
  }

  function meanSquaredError(actual, predicted) {
    assertSameLength(actual, predicted, "Actual and predicted values");
    validateVector(actual, "Actual values");
    validateVector(predicted, "Predicted values");
    return actual.reduce(function (sum, value, index) {
      return sum + Math.pow(value - predicted[index], 2);
    }, 0) / actual.length;
  }

  function rootMeanSquaredError(actual, predicted) {
    return Math.sqrt(meanSquaredError(actual, predicted));
  }

  function r2Score(actual, predicted) {
    assertSameLength(actual, predicted, "Actual and predicted values");
    validateVector(actual, "Actual values");
    validateVector(predicted, "Predicted values");
    const center = mean(actual);
    const total = actual.reduce(function (sum, value) {
      return sum + Math.pow(value - center, 2);
    }, 0);
    const residual = actual.reduce(function (sum, value, index) {
      return sum + Math.pow(value - predicted[index], 2);
    }, 0);
    if (total < EPSILON) return residual < EPSILON ? 1 : 0;
    return 1 - residual / total;
  }

  function confusionMatrix(actual, predicted, labels) {
    assertSameLength(actual, predicted, "Actual and predicted labels");
    const classes = labels ? labels.slice() : Array.from(new Set(actual.concat(predicted))).sort();
    assert(classes.length > 0, "At least one class label is required.");
    const index = new Map(classes.map(function (label, i) { return [label, i]; }));
    const matrix = classes.map(function () { return classes.map(function () { return 0; }); });
    actual.forEach(function (label, i) {
      assert(index.has(label) && index.has(predicted[i]),
        "Actual or predicted label is not included in the supplied labels.");
      matrix[index.get(label)][index.get(predicted[i])] += 1;
    });
    return { labels: classes, matrix: matrix };
  }

  function accuracyScore(actual, predicted) {
    assertSameLength(actual, predicted, "Actual and predicted labels");
    let correct = 0;
    actual.forEach(function (label, index) {
      if (label === predicted[index]) correct += 1;
    });
    return correct / actual.length;
  }

  function classificationReport(actual, predicted, labels) {
    const result = confusionMatrix(actual, predicted, labels);
    const matrix = result.matrix;
    const total = actual.length;
    const classes = result.labels;
    const perClass = classes.map(function (label, i) {
      const tp = matrix[i][i];
      const fp = matrix.reduce(function (sum, row, rowIndex) {
        return sum + (rowIndex === i ? 0 : row[i]);
      }, 0);
      const fn = matrix[i].reduce(function (sum, value, columnIndex) {
        return sum + (columnIndex === i ? 0 : value);
      }, 0);
      const support = matrix[i].reduce(function (sum, value) { return sum + value; }, 0);
      const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
      const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
      const f1 = precision + recall === 0 ? 0 : 2 * precision * recall / (precision + recall);
      return { label: label, precision: precision, recall: recall, f1: f1, support: support };
    });
    return {
      accuracy: accuracyScore(actual, predicted),
      perClass: perClass,
      macroF1: mean(perClass.map(function (item) { return item.f1; })),
      total: total,
      confusionMatrix: matrix,
      labels: classes
    };
  }

  const api = Object.freeze({
    EPSILON: EPSILON,
    validateVector: validateVector,
    validateMatrix: validateMatrix,
    mean: mean,
    variance: variance,
    standardDeviation: standardDeviation,
    dot: dot,
    addVectors: addVectors,
    subtractVectors: subtractVectors,
    scaleVector: scaleVector,
    euclideanDistance: euclideanDistance,
    manhattanDistance: manhattanDistance,
    transpose: transpose,
    matrixMultiply: matrixMultiply,
    matrixVectorMultiply: matrixVectorMultiply,
    createRandom: createRandom,
    trainTestSplit: trainTestSplit,
    standardScaler: standardScaler,
    meanAbsoluteError: meanAbsoluteError,
    meanSquaredError: meanSquaredError,
    rootMeanSquaredError: rootMeanSquaredError,
    r2Score: r2Score,
    confusionMatrix: confusionMatrix,
    accuracyScore: accuracyScore,
    classificationReport: classificationReport
  });

  global.MLCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
