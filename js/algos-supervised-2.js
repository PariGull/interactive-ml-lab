/* ==========================================================================
 * SUPERVISED LEARNING — PART 2
 * Logistic Regression and a linear Support Vector Machine (SVM).
 *
 * Browser-ready, dependency-free implementations for the teaching lab.
 * Both estimators accept arrays of numeric feature rows and binary labels.
 * ========================================================================== */
(function (root) {
  "use strict";

  function validateTrainingData(X, y) {
    if (!Array.isArray(X) || !Array.isArray(y) || X.length !== y.length || X.length < 2) {
      throw new Error("X and y must be arrays with the same length (at least 2 rows).");
    }
    const width = Array.isArray(X[0]) ? X[0].length : 0;
    if (!width) throw new Error("Each training row must contain at least one feature.");
    X.forEach((row, i) => {
      if (!Array.isArray(row) || row.length !== width ||
          row.some(value => !Number.isFinite(Number(value)))) {
        throw new Error("X must be a rectangular matrix of finite numeric features (row " + i + ").");
      }
    });
    if (y.some(value => value === undefined || value === null)) {
      throw new Error("Labels cannot be null or undefined.");
    }
    const classes = Array.from(new Set(y));
    if (classes.length !== 2) throw new Error("Binary classification requires exactly two distinct classes.");
    return { width, classes };
  }

  function validatePredictionRow(row, width) {
    if (!Array.isArray(row) || row.length !== width ||
        row.some(value => !Number.isFinite(Number(value)))) {
      throw new Error("Prediction input must be a numeric feature row with " + width + " values.");
    }
  }

  function dot(a, b) {
    let sum = 0;
    for (let j = 0; j < a.length; j += 1) sum += a[j] * b[j];
    return sum;
  }

  function sigmoid(z) {
    // Branching avoids overflow for large positive or negative scores.
    if (z >= 0) {
      const e = Math.exp(-z);
      return 1 / (1 + e);
    }
    const e = Math.exp(z);
    return e / (1 + e);
  }

  function mean(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  /**
   * Logistic regression for two classes.
   *
   * Minimized objective:
   *   J(w,b) = -(1/n) Σ[y log(p) + (1-y) log(1-p)]
   *            + (lambda/2) ||w||²
   * where p = sigmoid(w·x + b). The intercept is not regularized.
   *
   * Options: learningRate (0.01), iterations (1000), l2 (0.0),
   *          tolerance (1e-8).
   */
  class LogisticRegression {
    constructor(options) {
      const config = options || {};
      this.learningRate = config.learningRate === undefined ? 0.01 : Number(config.learningRate);
      this.iterations = config.iterations === undefined ? 1000 : Math.floor(Number(config.iterations));
      this.l2 = config.l2 === undefined ? 0 : Number(config.l2);
      this.tolerance = config.tolerance === undefined ? 1e-8 : Number(config.tolerance);
      if (!(this.learningRate > 0) || !Number.isFinite(this.learningRate)) {
        throw new Error("learningRate must be a positive finite number.");
      }
      if (!(this.iterations >= 1) || !Number.isFinite(this.iterations)) {
        throw new Error("iterations must be a positive integer.");
      }
      if (!(this.l2 >= 0) || !Number.isFinite(this.l2)) {
        throw new Error("l2 must be a non-negative finite number.");
      }
      this.weights = null;
      this.intercept = 0;
      this.classes = null;
      this.nFeatures = 0;
      this.history = [];
      this.isFitted = false;
    }

    fit(X, y) {
      const info = validateTrainingData(X, y);
      this.nFeatures = info.width;
      this.classes = info.classes.slice();
      const encoded = y.map(label => label === this.classes[1] ? 1 : 0);
      const n = X.length;
      this.weights = new Array(this.nFeatures).fill(0);
      this.intercept = 0;
      this.history = [];

      for (let epoch = 0; epoch < this.iterations; epoch += 1) {
        const gradW = new Array(this.nFeatures).fill(0);
        let gradB = 0;
        let loss = 0;

        for (let i = 0; i < n; i += 1) {
          const row = X[i].map(Number);
          const probability = sigmoid(dot(this.weights, row) + this.intercept);
          const error = probability - encoded[i];
          gradB += error;
          for (let j = 0; j < this.nFeatures; j += 1) gradW[j] += error * row[j];

          const clipped = Math.min(1 - 1e-15, Math.max(1e-15, probability));
          loss -= encoded[i] * Math.log(clipped) + (1 - encoded[i]) * Math.log(1 - clipped);
        }

        gradB /= n;
        for (let j = 0; j < this.nFeatures; j += 1) {
          gradW[j] = gradW[j] / n + this.l2 * this.weights[j];
        }
        const objective = loss / n +
          (this.l2 / 2) * this.weights.reduce((sum, weight) => sum + weight * weight, 0);
        this.history.push({ epoch: epoch + 1, loss: objective });

        const gradientNorm = Math.sqrt(dot(gradW, gradW) + gradB * gradB);
        for (let j = 0; j < this.nFeatures; j += 1) {
          this.weights[j] -= this.learningRate * gradW[j];
        }
        this.intercept -= this.learningRate * gradB;
        if (gradientNorm < this.tolerance) break;
      }

      this.isFitted = true;
      return this;
    }

    decisionFunction(X) {
      this._assertFitted();
      const rows = Array.isArray(X[0]) ? X : [X];
      return rows.map(row => {
        validatePredictionRow(row, this.nFeatures);
        return dot(this.weights, row.map(Number)) + this.intercept;
      });
    }

    predictProba(X) {
      const scores = this.decisionFunction(X);
      return scores.map(score => {
        const positive = sigmoid(score);
        return [1 - positive, positive];
      });
    }

    predict(X, threshold) {
      const cutoff = threshold === undefined ? 0.5 : Number(threshold);
      if (!(cutoff > 0 && cutoff < 1)) throw new Error("threshold must be between 0 and 1.");
      return this.predictProba(X).map(probabilities =>
        probabilities[1] >= cutoff ? this.classes[1] : this.classes[0]
      );
    }

    score(X, y) {
      if (!Array.isArray(y) || y.length !== (Array.isArray(X[0]) ? X.length : 1)) {
        throw new Error("y must have one label for each prediction row.");
      }
      const predictions = this.predict(X);
      return predictions.filter((value, index) => value === y[index]).length / y.length;
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X, y) before requesting predictions.");
    }
  }

  /**
   * Linear soft-margin SVM trained by batch subgradient descent.
   *
   * Minimized objective:
   *   J(w,b) = (1/2)||w||² + C(1/n)Σ max(0, 1 - yᵢ(w·xᵢ+b))
   * where yᵢ ∈ {-1,+1}. The geometric margin width is 2/||w||.
   *
   * Options: learningRate (0.01), iterations (1000), C (1.0),
   *          tolerance (1e-8).
   */
  class LinearSVM {
    constructor(options) {
      const config = options || {};
      this.learningRate = config.learningRate === undefined ? 0.01 : Number(config.learningRate);
      this.iterations = config.iterations === undefined ? 1000 : Math.floor(Number(config.iterations));
      this.C = config.C === undefined ? 1 : Number(config.C);
      this.tolerance = config.tolerance === undefined ? 1e-8 : Number(config.tolerance);
      if (!(this.learningRate > 0) || !Number.isFinite(this.learningRate)) {
        throw new Error("learningRate must be a positive finite number.");
      }
      if (!(this.iterations >= 1) || !Number.isFinite(this.iterations)) {
        throw new Error("iterations must be a positive integer.");
      }
      if (!(this.C > 0) || !Number.isFinite(this.C)) {
        throw new Error("C must be a positive finite number.");
      }
      this.weights = null;
      this.intercept = 0;
      this.classes = null;
      this.nFeatures = 0;
      this.history = [];
      this.isFitted = false;
    }

    fit(X, y) {
      const info = validateTrainingData(X, y);
      this.nFeatures = info.width;
      this.classes = info.classes.slice();
      const encoded = y.map(label => label === this.classes[1] ? 1 : -1);
      const n = X.length;
      this.weights = new Array(this.nFeatures).fill(0);
      this.intercept = 0;
      this.history = [];

      for (let epoch = 0; epoch < this.iterations; epoch += 1) {
        const gradW = this.weights.slice(); // derivative of (1/2)||w||²
        let gradB = 0;
        let hingeTotal = 0;
        let activeCount = 0;

        for (let i = 0; i < n; i += 1) {
          const row = X[i].map(Number);
          const margin = encoded[i] * (dot(this.weights, row) + this.intercept);
          const hinge = Math.max(0, 1 - margin);
          hingeTotal += hinge;
          if (margin < 1) {
            activeCount += 1;
            for (let j = 0; j < this.nFeatures; j += 1) {
              gradW[j] -= (this.C / n) * encoded[i] * row[j];
            }
            gradB -= (this.C / n) * encoded[i];
          }
        }

        const objective = 0.5 * dot(this.weights, this.weights) +
          this.C * hingeTotal / n;
        this.history.push({
          epoch: epoch + 1,
          loss: objective,
          hingeLoss: hingeTotal / n,
          marginViolations: activeCount
        });

        const gradientNorm = Math.sqrt(dot(gradW, gradW) + gradB * gradB);
        for (let j = 0; j < this.nFeatures; j += 1) {
          this.weights[j] -= this.learningRate * gradW[j];
        }
        this.intercept -= this.learningRate * gradB;
        if (gradientNorm < this.tolerance) break;
      }

      this.isFitted = true;
      return this;
    }

    decisionFunction(X) {
      this._assertFitted();
      const rows = Array.isArray(X[0]) ? X : [X];
      return rows.map(row => {
        validatePredictionRow(row, this.nFeatures);
        return dot(this.weights, row.map(Number)) + this.intercept;
      });
    }

    predict(X) {
      return this.decisionFunction(X).map(score =>
        score >= 0 ? this.classes[1] : this.classes[0]
      );
    }

    marginScores(X) {
      return this.decisionFunction(X).map(score => Math.abs(score));
    }

    getMarginWidth() {
      this._assertFitted();
      const norm = Math.sqrt(dot(this.weights, this.weights));
      return norm === 0 ? Infinity : 2 / norm;
    }

    score(X, y) {
      const predictions = this.predict(X);
      if (!Array.isArray(y) || y.length !== predictions.length) {
        throw new Error("y must have one label for each prediction row.");
      }
      return predictions.filter((value, index) => value === y[index]).length / y.length;
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X, y) before requesting predictions.");
    }
  }

  root.MLSupervisedPart2 = Object.freeze({
    LogisticRegression,
    LinearSVM,
    sigmoid
  });
})(typeof window !== "undefined" ? window : globalThis);
