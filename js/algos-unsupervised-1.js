/* ==========================================================================
 * UNSUPERVISED LEARNING — PART 1
 * Principal Component Analysis (PCA) and K-Means clustering.
 *
 * Dependency-free numeric implementations for the browser teaching lab.
 * PCA uses a symmetric covariance matrix and Jacobi eigendecomposition.
 * K-Means uses seeded k-means++ initialization and Lloyd iterations.
 * ========================================================================== */
(function (root) {
  "use strict";

  function validateMatrix(X, name) {
    if (!Array.isArray(X) || X.length < 2 || !Array.isArray(X[0]) || X[0].length < 1) {
      throw new Error((name || "X") + " must be a matrix with at least two rows and one feature.");
    }
    const width = X[0].length;
    X.forEach((row, index) => {
      if (!Array.isArray(row) || row.length !== width ||
          row.some(value => typeof value !== "number" || !Number.isFinite(value))) {
        throw new Error("Matrix must be rectangular and contain only finite numbers (row " + index + ").");
      }
    });
    return { rows: X.length, columns: width };
  }

  function mean(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  function euclideanSquared(a, b) {
    let total = 0;
    for (let j = 0; j < a.length; j += 1) total += (a[j] - b[j]) ** 2;
    return total;
  }

  function seededRandom(seed) {
    let state = (Number(seed) >>> 0) || 0x9e3779b9;
    return function () {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function identity(size) {
    return Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) => i === j ? 1 : 0));
  }

  // Jacobi rotations diagonalize a real symmetric matrix: A = QΛQᵀ.
  function symmetricEigen(matrix, tolerance, maxSweeps) {
    const n = matrix.length;
    const A = matrix.map(row => row.slice());
    const Q = identity(n);
    const limit = maxSweeps || Math.max(30, 8 * n * n);
    const epsilon = tolerance || 1e-12;
    let converged = false;
    let sweeps = 0;

    for (; sweeps < limit; sweeps += 1) {
      let p = 0;
      let q = 1;
      let largest = 0;
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 1; j < n; j += 1) {
          if (Math.abs(A[i][j]) > largest) {
            largest = Math.abs(A[i][j]);
            p = i;
            q = j;
          }
        }
      }
      if (largest < epsilon || n === 1) {
        converged = true;
        break;
      }

      const app = A[p][p];
      const aqq = A[q][q];
      const apq = A[p][q];
      const tau = (aqq - app) / (2 * apq);
      const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
      const cosine = 1 / Math.sqrt(1 + t * t);
      const sine = t * cosine;

      A[p][p] = app - t * apq;
      A[q][q] = aqq + t * apq;
      A[p][q] = 0;
      A[q][p] = 0;

      for (let k = 0; k < n; k += 1) {
        if (k !== p && k !== q) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = A[p][k] = cosine * akp - sine * akq;
          A[k][q] = A[q][k] = sine * akp + cosine * akq;
        }
        const qkp = Q[k][p];
        const qkq = Q[k][q];
        Q[k][p] = cosine * qkp - sine * qkq;
        Q[k][q] = sine * qkp + cosine * qkq;
      }
    }

    const eigenpairs = Array.from({ length: n }, (_, index) => ({
      value: A[index][index],
      vector: Q.map(row => row[index])
    })).sort((a, b) => b.value - a.value);

    // Eigenvector signs are mathematically arbitrary. Fix the largest loading
    // to be non-negative so repeated runs display a consistent orientation.
    eigenpairs.forEach(pair => {
      let pivot = 0;
      for (let i = 1; i < pair.vector.length; i += 1) {
        if (Math.abs(pair.vector[i]) > Math.abs(pair.vector[pivot])) pivot = i;
      }
      if (pair.vector[pivot] < 0) pair.vector = pair.vector.map(value => -value);
    });
    return { eigenpairs, converged, sweeps };
  }

  /**
   * PCA projects centered observations onto the eigenvectors of the sample
   * covariance matrix. Optional standardization changes covariance PCA into
   * correlation-matrix PCA.
   *
   * Options: nComponents (2), standardize (false), tolerance (1e-12).
   */
  class PCA {
    constructor(options) {
      const config = options || {};
      this.nComponents = config.nComponents === undefined ? 2 : Math.floor(Number(config.nComponents));
      this.standardize = config.standardize === true;
      this.tolerance = config.tolerance === undefined ? 1e-12 : Number(config.tolerance);
      if (!(this.nComponents >= 1) || !Number.isFinite(this.nComponents)) {
        throw new Error("nComponents must be a positive integer.");
      }
      if (!(this.tolerance > 0) || !Number.isFinite(this.tolerance)) {
        throw new Error("tolerance must be positive and finite.");
      }
      this.means = null;
      this.scales = null;
      this.components = null;
      this.eigenvalues = null;
      this.explainedVarianceRatio = null;
      this.isFitted = false;
    }

    fit(X) {
      const shape = validateMatrix(X, "PCA input");
      if (this.nComponents > shape.columns) throw new Error("nComponents cannot exceed the number of features.");
      this.means = Array.from({ length: shape.columns }, (_, j) => mean(X.map(row => row[j])));
      this.scales = Array.from({ length: shape.columns }, (_, j) => {
        const variance = X.reduce((sum, row) => sum + (row[j] - this.means[j]) ** 2, 0) / (shape.rows - 1);
        const standardDeviation = Math.sqrt(variance);
        return this.standardize ? (standardDeviation > 1e-15 ? standardDeviation : 1) : 1;
      });
      const transformed = X.map(row => row.map((value, j) => (value - this.means[j]) / this.scales[j]));
      const covariance = Array.from({ length: shape.columns }, (_, j) =>
        Array.from({ length: shape.columns }, (_, k) =>
          transformed.reduce((sum, row) => sum + row[j] * row[k], 0) / (shape.rows - 1)));
      const decomposition = symmetricEigen(covariance, this.tolerance);
      this.eigenvalues = decomposition.eigenpairs.map(pair => Math.max(0, pair.value));
      this.components = decomposition.eigenpairs.slice(0, this.nComponents).map(pair => pair.vector.slice());
      const totalVariance = this.eigenvalues.reduce((sum, value) => sum + value, 0);
      this.explainedVarianceRatio = this.eigenvalues.slice(0, this.nComponents)
        .map(value => totalVariance > 0 ? value / totalVariance : 0);
      this.totalExplainedVariance = this.explainedVarianceRatio.reduce((sum, value) => sum + value, 0);
      this.converged = decomposition.converged;
      this.sweeps = decomposition.sweeps;
      this.nFeatures = shape.columns;
      this.isFitted = true;
      return this;
    }

    transform(X) {
      this._assertFitted();
      const shape = validateMatrix(X, "PCA transform input");
      if (shape.columns !== this.nFeatures) throw new Error("PCA input feature count does not match fitted data.");
      const scaled = X.map(row => row.map((value, j) => (value - this.means[j]) / this.scales[j]));
      return scaled.map(row => this.components.map(component =>
        component.reduce((sum, loading, j) => sum + loading * row[j], 0)));
    }

    fitTransform(X) {
      this.fit(X);
      return this.transform(X);
    }

    inverseTransform(scores) {
      this._assertFitted();
      if (!Array.isArray(scores) || scores.length === 0 ||
          scores.some(row => !Array.isArray(row) || row.length !== this.nComponents ||
            row.some(value => !Number.isFinite(value)))) {
        throw new Error("Scores must contain one finite value per principal component.");
      }
      return scores.map(row => this.means.map((average, feature) => {
        const reconstructed = this.components.reduce((sum, component, componentIndex) =>
          sum + row[componentIndex] * component[feature], 0);
        return average + reconstructed * this.scales[feature];
      }));
    }

    getParameters() {
      this._assertFitted();
      return {
        means: this.means.slice(),
        scales: this.scales.slice(),
        components: this.components.map(row => row.slice()),
        eigenvalues: this.eigenvalues.slice(),
        explainedVarianceRatio: this.explainedVarianceRatio.slice(),
        totalExplainedVariance: this.totalExplainedVariance,
        converged: this.converged,
        sweeps: this.sweeps
      };
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X) before using PCA transformations.");
    }
  }

  /**
   * K-Means minimizes within-cluster sum of squared Euclidean distances.
   * k-means++ spreads initial centers using squared-distance sampling.
   *
   * Options: nClusters (3), maxIterations (100), tolerance (1e-4),
   *          randomState (42), init ('k-means++').
   */
  class KMeans {
    constructor(options) {
      const config = options || {};
      this.nClusters = config.nClusters === undefined ? 3 : Math.floor(Number(config.nClusters));
      this.maxIterations = config.maxIterations === undefined ? 100 : Math.floor(Number(config.maxIterations));
      this.tolerance = config.tolerance === undefined ? 1e-4 : Number(config.tolerance);
      this.randomState = config.randomState === undefined ? 42 : config.randomState;
      this.init = config.init || "k-means++";
      if (!(this.nClusters >= 1) || !Number.isFinite(this.nClusters)) throw new Error("nClusters must be positive.");
      if (!(this.maxIterations >= 1) || !Number.isFinite(this.maxIterations)) throw new Error("maxIterations must be positive.");
      if (!(this.tolerance >= 0) || !Number.isFinite(this.tolerance)) throw new Error("tolerance must be non-negative.");
      if (this.init !== "k-means++" && this.init !== "random") throw new Error("init must be 'k-means++' or 'random'.");
      this.centroids = null;
      this.labels = null;
      this.inertia = null;
      this.history = [];
      this.isFitted = false;
    }

    _initialize(X, random) {
      const n = X.length;
      if (this.nClusters > n) throw new Error("nClusters cannot exceed the number of observations.");
      if (this.init === "random") {
        const indices = Array.from({ length: n }, (_, index) => index);
        for (let i = indices.length - 1; i > 0; i -= 1) {
          const j = Math.floor(random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        return indices.slice(0, this.nClusters).map(index => X[index].slice());
      }
      const centers = [X[Math.floor(random() * n)].slice()];
      while (centers.length < this.nClusters) {
        const distances = X.map(row => Math.min(...centers.map(center => euclideanSquared(row, center))));
        const total = distances.reduce((sum, value) => sum + value, 0);
        if (total <= 1e-15) {
          const remaining = X.find(row => !centers.some(center => euclideanSquared(row, center) <= 1e-15));
          centers.push((remaining || X[centers.length % n]).slice());
          continue;
        }
        let threshold = random() * total;
        let selected = distances.length - 1;
        for (let i = 0; i < distances.length; i += 1) {
          threshold -= distances[i];
          if (threshold <= 0) { selected = i; break; }
        }
        centers.push(X[selected].slice());
      }
      return centers;
    }

    _assign(X, centers) {
      return X.map(row => {
        let best = 0;
        let bestDistance = Infinity;
        centers.forEach((center, index) => {
          const distance = euclideanSquared(row, center);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        });
        return best;
      });
    }

    fit(X) {
      const shape = validateMatrix(X, "K-Means input");
      if (this.nClusters > shape.rows) throw new Error("nClusters cannot exceed the number of observations.");
      const random = seededRandom(this.randomState);
      this.centroids = this._initialize(X, random);
      this.history = [];
      let labels = new Array(shape.rows).fill(-1);
      let converged = false;
      let iteration = 0;

      for (; iteration < this.maxIterations; iteration += 1) {
        const nextLabels = this._assign(X, this.centroids);
        const nextCenters = Array.from({ length: this.nClusters }, (_, cluster) => {
          const members = X.filter((_, index) => nextLabels[index] === cluster);
          if (!members.length) {
            // Re-seed an empty cluster at the observation currently farthest
            // from its assigned center to avoid NaN centroids.
            let farthest = 0;
            let farthestDistance = -1;
            X.forEach((row, index) => {
              const distance = euclideanSquared(row, this.centroids[nextLabels[index]]);
              if (distance > farthestDistance) { farthestDistance = distance; farthest = index; }
            });
            return X[farthest].slice();
          }
          return Array.from({ length: shape.columns }, (_, feature) =>
            mean(members.map(row => row[feature])));
        });
        const shift = Math.sqrt(Math.max(...nextCenters.map((center, index) =>
          euclideanSquared(center, this.centroids[index]))));
        const changed = nextLabels.some((label, index) => label !== labels[index]);
        labels = nextLabels;
        this.centroids = nextCenters;
        const inertia = X.reduce((sum, row, index) =>
          sum + euclideanSquared(row, this.centroids[labels[index]]), 0);
        this.history.push({ iteration: iteration + 1, inertia, centroidShift: shift });
        if (!changed || shift <= this.tolerance) {
          converged = true;
          break;
        }
      }

      this.labels = labels.slice();
      this.inertia = X.reduce((sum, row, index) =>
        sum + euclideanSquared(row, this.centroids[this.labels[index]]), 0);
      this.iterations = iteration + 1;
      this.converged = converged;
      this.nFeatures = shape.columns;
      this.isFitted = true;
      return this;
    }

    predict(X) {
      this._assertFitted();
      const shape = validateMatrix(X, "K-Means prediction input");
      if (shape.columns !== this.nFeatures) throw new Error("Prediction feature count does not match fitted data.");
      return this._assign(X, this.centroids);
    }

    transform(X) {
      this._assertFitted();
      const shape = validateMatrix(X, "K-Means transform input");
      if (shape.columns !== this.nFeatures) throw new Error("Input feature count does not match fitted data.");
      return X.map(row => this.centroids.map(center => Math.sqrt(euclideanSquared(row, center))));
    }

    fitPredict(X) {
      this.fit(X);
      return this.labels.slice();
    }

    getParameters() {
      this._assertFitted();
      return {
        centroids: this.centroids.map(center => center.slice()),
        inertia: this.inertia,
        iterations: this.iterations,
        converged: this.converged,
        history: this.history.map(item => Object.assign({}, item))
      };
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X) before predicting clusters.");
    }
  }

  root.MLUnsupervisedPart1 = Object.freeze({
    PCA,
    KMeans,
    symmetricEigen,
    euclideanSquared
  });
  if (typeof module !== "undefined" && module.exports) module.exports = root.MLUnsupervisedPart1;
})(typeof window !== "undefined" ? window : globalThis);
