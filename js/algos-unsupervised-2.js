/* ==========================================================================
 * UNSUPERVISED LEARNING — PART 2
 * Classical Multidimensional Scaling (MDS), Isomap, and LLE.
 *
 * These nonlinear / distance-based embeddings are implemented for small
 * teaching datasets. They use dense distance and eigenvalue matrices and
 * are therefore intended for classroom-sized inputs, not large-scale data.
 *
 * Dependency: js/algos-unsupervised-1.js (symmetricEigen).
 * ========================================================================== */
(function (root) {
  "use strict";

  const MAX_TEACHING_SAMPLES = 180;

  function validateMatrix(X, name) {
    if (!Array.isArray(X) || X.length < 3 || !Array.isArray(X[0]) || X[0].length < 1) {
      throw new Error((name || "X") + " must contain at least three observations and one feature.");
    }
    if (X.length > MAX_TEACHING_SAMPLES) {
      throw new Error("This dense educational implementation is limited to " + MAX_TEACHING_SAMPLES + " observations.");
    }
    const width = X[0].length;
    X.forEach((row, index) => {
      if (!Array.isArray(row) || row.length !== width ||
          row.some(value => typeof value !== "number" || !Number.isFinite(value))) {
        throw new Error("Input must be a rectangular matrix of finite numeric values (row " + index + ").");
      }
    });
    return { rows: X.length, columns: width };
  }

  function squaredDistance(a, b) {
    let sum = 0;
    for (let j = 0; j < a.length; j += 1) sum += (a[j] - b[j]) ** 2;
    return sum;
  }

  function pairwiseDistances(X) {
    const n = X.length;
    const D = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const distance = Math.sqrt(squaredDistance(X[i], X[j]));
        D[i][j] = distance;
        D[j][i] = distance;
      }
    }
    return D;
  }

  function requireEigenSolver() {
    if (!root.MLUnsupervisedPart1 || typeof root.MLUnsupervisedPart1.symmetricEigen !== "function") {
      throw new Error("Load js/algos-unsupervised-1.js before MDS, Isomap, or LLE.");
    }
    return root.MLUnsupervisedPart1.symmetricEigen;
  }

  function classicalEmbedding(distances, dimensions, tolerance) {
    const eigen = requireEigenSolver();
    const n = distances.length;
    if (dimensions < 1 || dimensions >= n) throw new Error("nComponents must be between 1 and nSamples - 1.");
    const squared = distances.map(row => row.map(value => value * value));
    const rowMeans = squared.map(row => row.reduce((sum, value) => sum + value, 0) / n);
    const grandMean = rowMeans.reduce((sum, value) => sum + value, 0) / n;
    const gram = squared.map((row, i) => row.map((value, j) =>
      -0.5 * (value - rowMeans[i] - rowMeans[j] + grandMean)));
    const decomposition = eigen(gram, tolerance || 1e-10, Math.max(30, 8 * n * n));
    const positive = decomposition.eigenpairs.filter(pair => pair.value > 1e-10);
    const selected = positive.slice(0, dimensions);
    const coordinates = Array.from({ length: n }, (_, i) =>
      selected.map(pair => pair.vector[i] * Math.sqrt(pair.value)));
    const eigenvalues = selected.map(pair => pair.value);
    const allPositiveVariance = positive.reduce((sum, pair) => sum + pair.value, 0);
    const explainedVarianceRatio = eigenvalues.map(value =>
      allPositiveVariance > 0 ? value / allPositiveVariance : 0);
    return {
      coordinates,
      eigenvalues,
      explainedVarianceRatio,
      converged: decomposition.converged,
      sweeps: decomposition.sweeps
    };
  }

  function calculateStress(original, embedded) {
    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < original.length; i += 1) {
      for (let j = i + 1; j < original.length; j += 1) {
        const originalDistance = original[i][j];
        const embeddedDistance = Math.sqrt(squaredDistance(embedded[i], embedded[j]));
        numerator += (originalDistance - embeddedDistance) ** 2;
        denominator += originalDistance ** 2;
      }
    }
    return denominator > 0 ? Math.sqrt(numerator / denominator) : 0;
  }

  /**
   * Classical (metric) MDS: double-center squared dissimilarities, then
   * eigendecompose B = -1/2 J D² J. Coordinates are V sqrt(Λ).
   */
  class MDS {
    constructor(options) {
      const config = options || {};
      this.nComponents = config.nComponents === undefined ? 2 : Math.floor(Number(config.nComponents));
      this.tolerance = config.tolerance === undefined ? 1e-10 : Number(config.tolerance);
      this.isFitted = false;
      if (!(this.nComponents >= 1) || !Number.isFinite(this.nComponents)) throw new Error("nComponents must be positive.");
      if (!(this.tolerance > 0) || !Number.isFinite(this.tolerance)) throw new Error("tolerance must be positive.");
    }

    fit(distances) {
      if (!Array.isArray(distances) || distances.length < 3 ||
          distances.some(row => !Array.isArray(row) || row.length !== distances.length ||
            row.some(value => !Number.isFinite(value) || value < 0))) {
        throw new Error("MDS expects a square matrix of finite non-negative distances.");
      }
      const n = distances.length;
      if (n > MAX_TEACHING_SAMPLES) throw new Error("MDS is limited to " + MAX_TEACHING_SAMPLES + " observations.");
      for (let i = 0; i < n; i += 1) {
        if (Math.abs(distances[i][i]) > 1e-8) throw new Error("Distance matrix diagonal must be zero.");
        for (let j = i + 1; j < n; j += 1) {
          if (Math.abs(distances[i][j] - distances[j][i]) > 1e-8) {
            throw new Error("Distance matrix must be symmetric.");
          }
        }
      }
      this.distances = distances.map(row => row.slice());
      const result = classicalEmbedding(this.distances, this.nComponents, this.tolerance);
      this.embedding = result.coordinates;
      this.eigenvalues = result.eigenvalues;
      this.explainedVarianceRatio = result.explainedVarianceRatio;
      this.converged = result.converged;
      this.stress = calculateStress(this.distances, this.embedding);
      this.isFitted = true;
      return this;
    }

    fitTransform(input) {
      if (!Array.isArray(input) || input.length === 0) throw new Error("Provide a distance matrix or feature matrix.");
      // fitTransform accepts observations; use fit(distanceMatrix) when the
      // caller already has a dissimilarity matrix. This avoids guessing from
      // shape alone, since a square feature matrix is also possible.
      const distances = pairwiseDistances(input);
      this.fit(distances);
      return this.embedding.map(row => row.slice());
    }

    getParameters() {
      this._assertFitted();
      return {
        eigenvalues: this.eigenvalues.slice(),
        explainedVarianceRatio: this.explainedVarianceRatio.slice(),
        stress: this.stress,
        converged: this.converged
      };
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit() or fitTransform() before requesting MDS parameters.");
    }
  }

  function nearestNeighbors(X, k) {
    return X.map((row, index) => X.map((other, otherIndex) => ({
      index: otherIndex,
      distance: squaredDistance(row, other)
    })).filter(item => item.index !== index)
      .sort((a, b) => a.distance - b.distance || a.index - b.index)
      .slice(0, k).map(item => item.index));
  }

  function floydWarshall(graph) {
    const n = graph.length;
    const distances = graph.map(row => row.slice());
    for (let k = 0; k < n; k += 1) {
      for (let i = 0; i < n; i += 1) {
        if (!Number.isFinite(distances[i][k])) continue;
        for (let j = 0; j < n; j += 1) {
          const through = distances[i][k] + distances[k][j];
          if (through < distances[i][j]) distances[i][j] = through;
        }
      }
    }
    return distances;
  }

  /**
   * Isomap builds a weighted k-nearest-neighbor graph, estimates geodesic
   * distances with all-pairs shortest paths, then applies classical MDS.
   */
  class Isomap {
    constructor(options) {
      const config = options || {};
      this.nNeighbors = config.nNeighbors === undefined ? 5 : Math.floor(Number(config.nNeighbors));
      this.nComponents = config.nComponents === undefined ? 2 : Math.floor(Number(config.nComponents));
      this.tolerance = config.tolerance === undefined ? 1e-10 : Number(config.tolerance);
      this.isFitted = false;
      if (!(this.nNeighbors >= 1) || !Number.isFinite(this.nNeighbors)) throw new Error("nNeighbors must be positive.");
      if (!(this.nComponents >= 1) || !Number.isFinite(this.nComponents)) throw new Error("nComponents must be positive.");
    }

    fit(X) {
      const shape = validateMatrix(X, "Isomap input");
      if (this.nNeighbors >= shape.rows) throw new Error("nNeighbors must be smaller than the number of observations.");
      const neighbors = nearestNeighbors(X, this.nNeighbors);
      const graph = Array.from({ length: shape.rows }, (_, i) =>
        Array.from({ length: shape.rows }, (_, j) => i === j ? 0 : Infinity));
      neighbors.forEach((list, i) => list.forEach(j => {
        const distance = Math.sqrt(squaredDistance(X[i], X[j]));
        graph[i][j] = Math.min(graph[i][j], distance);
        graph[j][i] = Math.min(graph[j][i], distance);
      }));
      const geodesic = floydWarshall(graph);
      if (geodesic.some(row => row.some(value => !Number.isFinite(value)))) {
        throw new Error("The k-nearest-neighbor graph is disconnected. Increase nNeighbors.");
      }
      const result = classicalEmbedding(geodesic, this.nComponents, this.tolerance);
      this.embedding = result.coordinates;
      this.geodesicDistances = geodesic;
      this.neighborIndices = neighbors;
      this.eigenvalues = result.eigenvalues;
      this.explainedVarianceRatio = result.explainedVarianceRatio;
      this.stress = calculateStress(geodesic, this.embedding);
      this.converged = result.converged;
      this.nFeatures = shape.columns;
      this.isFitted = true;
      return this;
    }

    fitTransform(X) {
      this.fit(X);
      return this.embedding.map(row => row.slice());
    }

    getParameters() {
      if (!this.isFitted) throw new Error("Fit Isomap before requesting parameters.");
      return {
        nNeighbors: this.nNeighbors,
        eigenvalues: this.eigenvalues.slice(),
        explainedVarianceRatio: this.explainedVarianceRatio.slice(),
        stress: this.stress,
        neighborIndices: this.neighborIndices.map(row => row.slice()),
        geodesicDistances: this.geodesicDistances.map(row => row.slice()),
        converged: this.converged
      };
    }
  }

  function solveLinearSystem(matrix, vector, ridge) {
    const n = vector.length;
    const A = matrix.map((row, i) => row.map((value, j) => value + (i === j ? ridge : 0)));
    const b = vector.slice();
    for (let column = 0; column < n; column += 1) {
      let pivot = column;
      for (let row = column + 1; row < n; row += 1) {
        if (Math.abs(A[row][column]) > Math.abs(A[pivot][column])) pivot = row;
      }
      if (Math.abs(A[pivot][column]) < 1e-14) throw new Error("Local reconstruction system is singular; increase regularization.");
      [A[column], A[pivot]] = [A[pivot], A[column]];
      [b[column], b[pivot]] = [b[pivot], b[column]];
      const divisor = A[column][column];
      for (let j = column; j < n; j += 1) A[column][j] /= divisor;
      b[column] /= divisor;
      for (let row = 0; row < n; row += 1) {
        if (row === column) continue;
        const factor = A[row][column];
        for (let j = column; j < n; j += 1) A[row][j] -= factor * A[column][j];
        b[row] -= factor * b[column];
      }
    }
    return b;
  }

  /**
   * Locally Linear Embedding (LLE) preserves local reconstruction weights.
   * For each point, solve Cw=1 and normalize w to sum to one. The embedding
   * uses the bottom non-constant eigenvectors of (I-W)ᵀ(I-W).
   */
  class LocallyLinearEmbedding {
    constructor(options) {
      const config = options || {};
      this.nNeighbors = config.nNeighbors === undefined ? 5 : Math.floor(Number(config.nNeighbors));
      this.nComponents = config.nComponents === undefined ? 2 : Math.floor(Number(config.nComponents));
      this.regularization = config.regularization === undefined ? 1e-3 : Number(config.regularization);
      this.tolerance = config.tolerance === undefined ? 1e-10 : Number(config.tolerance);
      this.isFitted = false;
      if (!(this.nNeighbors >= 1) || !Number.isFinite(this.nNeighbors)) throw new Error("nNeighbors must be positive.");
      if (!(this.nComponents >= 1) || !Number.isFinite(this.nComponents)) throw new Error("nComponents must be positive.");
      if (!(this.regularization > 0) || !Number.isFinite(this.regularization)) throw new Error("regularization must be positive.");
    }

    fit(X) {
      const shape = validateMatrix(X, "LLE input");
      if (this.nNeighbors >= shape.rows) throw new Error("nNeighbors must be smaller than the number of observations.");
      if (this.nComponents >= shape.rows - 1) throw new Error("nComponents must be smaller than nSamples - 1.");
      const neighbors = nearestNeighbors(X, this.nNeighbors);
      const W = Array.from({ length: shape.rows }, () => new Array(shape.rows).fill(0));

      neighbors.forEach((indices, i) => {
        const offsets = indices.map(index => X[index].map((value, feature) => value - X[i][feature]));
        const covariance = Array.from({ length: this.nNeighbors }, (_, a) =>
          Array.from({ length: this.nNeighbors }, (_, b) =>
            offsets[a].reduce((sum, value, feature) => sum + value * offsets[b][feature], 0)));
        const trace = covariance.reduce((sum, row, index) => sum + row[index], 0);
        const ridge = this.regularization * (trace > 0 ? trace : 1);
        const weights = solveLinearSystem(covariance, new Array(this.nNeighbors).fill(1), ridge);
        const total = weights.reduce((sum, value) => sum + value, 0);
        if (Math.abs(total) < 1e-14) throw new Error("LLE reconstruction weights sum to zero; adjust regularization.");
        weights.forEach((weight, index) => { W[i][indices[index]] = weight / total; });
      });

      // M = (I-W)^T(I-W), symmetric positive semidefinite.
      const residual = W.map((row, i) => row.map((value, j) => (i === j ? 1 : 0) - value));
      const M = Array.from({ length: shape.rows }, (_, i) =>
        Array.from({ length: shape.rows }, (_, j) =>
          residual.reduce((sum, row) => sum + row[i] * row[j], 0)));
      const eigen = requireEigenSolver();
      const decomposition = eigen(M, this.tolerance, Math.max(30, 8 * shape.rows * shape.rows));
      // The shared eigensolver sorts descending. LLE needs the smallest
      // eigenvectors after excluding the trivial constant eigenvector.
      const ascending = decomposition.eigenpairs.slice().sort((a, b) => a.value - b.value);
      const nonConstant = ascending.slice(1, this.nComponents + 1);
      if (nonConstant.length < this.nComponents) throw new Error("Not enough non-constant eigenvectors for the requested embedding.");
      this.embedding = Array.from({ length: shape.rows }, (_, i) =>
        nonConstant.map(pair => pair.vector[i]));
      this.eigenvalues = nonConstant.map(pair => Math.max(0, pair.value));
      const positiveTotal = ascending.slice(1)
        .reduce((sum, pair) => sum + Math.max(0, pair.value), 0);
      this.explainedVarianceRatio = this.eigenvalues.map(value =>
        positiveTotal > 0 ? value / positiveTotal : 0);
      this.weights = W;
      this.neighborIndices = neighbors;
      this.converged = decomposition.converged;
      this.nFeatures = shape.columns;
      this.isFitted = true;
      return this;
    }

    fitTransform(X) {
      this.fit(X);
      return this.embedding.map(row => row.slice());
    }

    getParameters() {
      if (!this.isFitted) throw new Error("Fit LLE before requesting parameters.");
      return {
        nNeighbors: this.nNeighbors,
        regularization: this.regularization,
        eigenvalues: this.eigenvalues.slice(),
        explainedVarianceRatio: this.explainedVarianceRatio.slice(),
        reconstructionWeights: this.weights.map(row => row.slice()),
        neighborIndices: this.neighborIndices.map(row => row.slice()),
        converged: this.converged
      };
    }
  }

  root.MLUnsupervisedPart2 = Object.freeze({
    MDS,
    Isomap,
    LocallyLinearEmbedding,
    pairwiseDistances,
    classicalEmbedding,
    floydWarshall
  });
  if (typeof module !== "undefined" && module.exports) module.exports = root.MLUnsupervisedPart2;
})(typeof window !== "undefined" ? window : globalThis);
