/* ==========================================================================
 * GRADIENT BOOSTING REGRESSOR — transparent teaching implementation.
 * Uses squared-error gradients and shallow regression stumps as weak learners.
 * ========================================================================== */
(function (root) {
  "use strict";

  function validate(X, y) {
    if (!Array.isArray(X) || !Array.isArray(y) || X.length !== y.length || X.length < 3) {
      throw new Error("Gradient Boosting needs at least three feature rows and matching targets.");
    }
    const width = X[0].length;
    if (!width) throw new Error("At least one feature is required.");
    X.forEach((row, i) => {
      if (!Array.isArray(row) || row.length !== width || row.some(v => !Number.isFinite(Number(v)))) {
        throw new Error("Features must be a rectangular numeric matrix (row " + (i + 1) + ").");
      }
    });
    if (y.some(v => !Number.isFinite(Number(v)))) throw new Error("Regression targets must be finite numbers.");
    return width;
  }

  function mean(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  function fitStump(X, residuals) {
    let best = { loss: Infinity, feature: 0, threshold: 0, left: mean(residuals), right: mean(residuals) };
    const baseline = mean(residuals);
    const baselineLoss = residuals.reduce((sum, value) => sum + (value - baseline) ** 2, 0);
    for (let feature = 0; feature < X[0].length; feature += 1) {
      const values = Array.from(new Set(X.map(row => Number(row[feature])))).sort((a, b) => a - b);
      for (let i = 0; i < values.length - 1; i += 1) {
        const threshold = (values[i] + values[i + 1]) / 2;
        const left = [], right = [];
        X.forEach((row, index) => (row[feature] <= threshold ? left : right).push(residuals[index]));
        if (!left.length || !right.length) continue;
        const leftMean = mean(left), rightMean = mean(right);
        const loss = left.reduce((s, v) => s + (v - leftMean) ** 2, 0) +
          right.reduce((s, v) => s + (v - rightMean) ** 2, 0);
        if (loss < best.loss) best = { loss, feature, threshold, left: leftMean, right: rightMean };
      }
    }
    if (!Number.isFinite(best.loss) || best.loss >= baselineLoss - 1e-12) {
      return { feature: 0, threshold: Infinity, left: baseline, right: baseline, loss: baselineLoss };
    }
    return best;
  }

  class GradientBoostingRegressor {
    constructor(options) {
      const config = options || {};
      this.nEstimators = Math.max(1, Math.floor(Number(config.nEstimators ?? 30)));
      this.learningRate = Number(config.learningRate ?? 0.1);
      this.isFitted = false;
      if (!(this.learningRate > 0 && this.learningRate <= 1)) throw new Error("learningRate must be in (0, 1].");
    }

    fit(X, y) {
      this.nFeatures = validate(X, y);
      this.initialPrediction = mean(y.map(Number));
      this.stumps = [];
      this.history = [];
      let predictions = y.map(() => this.initialPrediction);
      for (let iteration = 0; iteration < this.nEstimators; iteration += 1) {
        const residuals = y.map((value, i) => Number(value) - predictions[i]);
        const stump = fitStump(X, residuals);
        this.stumps.push(stump);
        predictions = predictions.map((value, i) =>
          value + this.learningRate * (Number(X[i][stump.feature]) <= stump.threshold ? stump.left : stump.right));
        const mse = predictions.reduce((sum, value, i) => sum + (Number(y[i]) - value) ** 2, 0) / y.length;
        this.history.push({ iteration: iteration + 1, mse });
      }
      this.isFitted = true;
      return this;
    }

    predict(X) {
      if (!this.isFitted) throw new Error("Fit Gradient Boosting before prediction.");
      if (!Array.isArray(X) || X.some(row => !Array.isArray(row) || row.length !== this.nFeatures)) {
        throw new Error("Prediction features do not match the fitted feature count.");
      }
      return X.map(row => this.stumps.reduce((prediction, stump) =>
        prediction + this.learningRate * (Number(row[stump.feature]) <= stump.threshold ? stump.left : stump.right),
      this.initialPrediction));
    }

    getParameters() {
      if (!this.isFitted) throw new Error("Fit Gradient Boosting before requesting parameters.");
      return { nEstimators: this.nEstimators, learningRate: this.learningRate,
        initialPrediction: this.initialPrediction, stumps: this.stumps.map(item => ({ ...item })),
        history: this.history.map(item => ({ ...item })) };
    }
  }

  root.MLSupervisedPart4 = Object.freeze({ GradientBoostingRegressor });
  if (typeof module !== "undefined" && module.exports) module.exports = root.MLSupervisedPart4;
})(typeof window !== "undefined" ? window : globalThis);
