/* =========================================================
   Interactive ML Lab — supervised algorithms, part 1
   Algorithms: K-Nearest Neighbors, Gaussian Naive Bayes,
   and Linear Regression (batch gradient descent).
   ========================================================= */
(function (global) {
  "use strict";

  const EPSILON = 1e-12;

  function requireMatrix(X, label) {
    if (!Array.isArray(X) || X.length === 0 || !Array.isArray(X[0]) || X[0].length === 0) {
      throw new Error((label || "Features") + " must be a non-empty two-dimensional array.");
    }
    const width = X[0].length;
    X.forEach(function (row, index) {
      if (!Array.isArray(row) || row.length !== width) {
        throw new Error("Feature matrix must be rectangular; invalid row " + index + ".");
      }
      row.forEach(function (value, column) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          throw new Error("Feature at row " + index + ", column " + column + " must be finite.");
        }
      });
    });
    return { rows: X.length, columns: width };
  }

  function requireTargets(y, count, label) {
    if (!Array.isArray(y) || y.length !== count) {
      throw new Error((label || "Targets") + " must have one value for every feature row.");
    }
    if (y.some(function (value) { return value === undefined || value === null || value === ""; })) {
      throw new Error((label || "Targets") + " cannot contain missing values.");
    }
  }

  function distance(a, b, metric) {
    if (metric === "manhattan") {
      return a.reduce(function (sum, value, index) {
        return sum + Math.abs(value - b[index]);
      }, 0);
    }
    if (metric !== "euclidean") {
      throw new Error("Distance metric must be 'euclidean' or 'manhattan'.");
    }
    return Math.sqrt(a.reduce(function (sum, value, index) {
      return sum + Math.pow(value - b[index], 2);
    }, 0));
  }

  function KNearestNeighbors(options) {
    const settings = options || {};
    const k = settings.k === undefined ? 3 : Number(settings.k);
    const task = settings.task || "classification";
    const metric = settings.metric || "euclidean";
    let XTrain = null;
    let yTrain = null;
    let featureCount = 0;

    if (!Number.isInteger(k) || k < 1) throw new Error("KNN k must be a positive integer.");
    if (task !== "classification" && task !== "regression") {
      throw new Error("KNN task must be 'classification' or 'regression'.");
    }
    if (metric !== "euclidean" && metric !== "manhattan") {
      throw new Error("Unsupported KNN distance metric.");
    }

    function fit(X, y) {
      const shape = requireMatrix(X, "KNN training features");
      requireTargets(y, shape.rows, "KNN training targets");
      if (k > shape.rows) throw new Error("K cannot exceed the number of training observations.");
      if (task === "regression" && y.some(function (value) {
        return typeof value !== "number" || !Number.isFinite(value);
      })) {
        throw new Error("KNN regression targets must be finite numbers.");
      }
      XTrain = X.map(function (row) { return row.slice(); });
      yTrain = y.slice();
      featureCount = shape.columns;
      return api;
    }

    function neighbors(row) {
      if (!XTrain) throw new Error("Fit the KNN model before prediction.");
      if (!Array.isArray(row) || row.length !== featureCount ||
          row.some(function (value) { return typeof value !== "number" || !Number.isFinite(value); })) {
        throw new Error("Prediction row must contain " + featureCount + " finite numeric features.");
      }
      return XTrain.map(function (trainingRow, index) {
        return { index: index, distance: distance(row, trainingRow, metric), target: yTrain[index] };
      }).sort(function (a, b) {
        return a.distance - b.distance || a.index - b.index;
      }).slice(0, k);
    }

    function predictOne(row) {
      const nearest = neighbors(row);
      if (task === "regression") {
        return nearest.reduce(function (sum, item) { return sum + item.target; }, 0) / nearest.length;
      }
      const votes = new Map();
      nearest.forEach(function (item) {
        const key = item.target;
        votes.set(key, (votes.get(key) || 0) + 1);
      });
      let winner;
      let highest = -1;
      votes.forEach(function (count, label) {
        if (count > highest) {
          highest = count;
          winner = label;
        }
      });
      return winner;
    }

    function predict(X) {
      if (!Array.isArray(X) || X.length === 0) throw new Error("Provide at least one row to predict.");
      return X.map(predictOne);
    }

    function explain(row) {
      return neighbors(row).map(function (item) {
        return { trainingIndex: item.index, distance: item.distance, target: item.target };
      });
    }

    const api = Object.freeze({
      fit: fit,
      predict: predict,
      predictOne: predictOne,
      explain: explain,
      getParameters: function () {
        if (!XTrain) throw new Error("KNN model has not been fitted.");
        return { k: k, task: task, metric: metric, trainingSize: XTrain.length, featureCount: featureCount };
      }
    });
    return api;
  }

  function GaussianNaiveBayes(options) {
    const settings = options || {};
    const varianceSmoothing = settings.varianceSmoothing === undefined ? 1e-9 : Number(settings.varianceSmoothing);
    let classes = [];
    let summaries = new Map();
    let classLogPriors = new Map();
    let featureCount = 0;

    if (!Number.isFinite(varianceSmoothing) || varianceSmoothing <= 0) {
      throw new Error("varianceSmoothing must be a positive finite number.");
    }

    function fit(X, y) {
      const shape = requireMatrix(X, "Naive Bayes training features");
      requireTargets(y, shape.rows, "Naive Bayes training targets");
      featureCount = shape.columns;
      classes = Array.from(new Set(y));
      summaries = new Map();
      classLogPriors = new Map();

      classes.forEach(function (label) {
        const rows = X.filter(function (_, index) { return y[index] === label; });
        const means = [];
        const variances = [];
        for (let column = 0; column < featureCount; column += 1) {
          const values = rows.map(function (row) { return row[column]; });
          const average = values.reduce(function (sum, value) { return sum + value; }, 0) / values.length;
          const populationVariance = values.reduce(function (sum, value) {
            return sum + Math.pow(value - average, 2);
          }, 0) / values.length;
          means.push(average);
          variances.push(Math.max(populationVariance, varianceSmoothing));
        }
        summaries.set(label, { means: means, variances: variances, count: rows.length });
        classLogPriors.set(label, Math.log(rows.length / X.length));
      });
      return api;
    }

    function logGaussian(value, mean, variance) {
      return -0.5 * Math.log(2 * Math.PI * variance) -
        Math.pow(value - mean, 2) / (2 * variance);
    }

    function predictLogProbabilities(row) {
      if (classes.length === 0) throw new Error("Fit the Gaussian Naive Bayes model before prediction.");
      if (!Array.isArray(row) || row.length !== featureCount ||
          row.some(function (value) { return typeof value !== "number" || !Number.isFinite(value); })) {
        throw new Error("Prediction row must contain " + featureCount + " finite numeric features.");
      }
      const scores = {};
      classes.forEach(function (label) {
        const summary = summaries.get(label);
        let score = classLogPriors.get(label);
        for (let column = 0; column < featureCount; column += 1) {
          score += logGaussian(row[column], summary.means[column], summary.variances[column]);
        }
        scores[String(label)] = score;
      });
      return scores;
    }

    function predictOne(row) {
      const scores = predictLogProbabilities(row);
      let bestLabel = classes[0];
      let bestScore = -Infinity;
      classes.forEach(function (label) {
        const score = scores[String(label)];
        if (score > bestScore) {
          bestScore = score;
          bestLabel = label;
        }
      });
      return bestLabel;
    }

    function predict(X) {
      if (!Array.isArray(X) || X.length === 0) throw new Error("Provide at least one row to predict.");
      return X.map(predictOne);
    }

    function predictProbabilities(row) {
      const logScores = predictLogProbabilities(row);
      const values = classes.map(function (label) { return logScores[String(label)]; });
      const maximum = Math.max.apply(null, values);
      const exponentials = values.map(function (value) { return Math.exp(value - maximum); });
      const total = exponentials.reduce(function (sum, value) { return sum + value; }, 0);
      const result = {};
      classes.forEach(function (label, index) {
        result[String(label)] = exponentials[index] / total;
      });
      return result;
    }

    const api = Object.freeze({
      fit: fit,
      predict: predict,
      predictOne: predictOne,
      predictLogProbabilities: predictLogProbabilities,
      predictProbabilities: predictProbabilities,
      getParameters: function () {
        if (classes.length === 0) throw new Error("Naive Bayes model has not been fitted.");
        const result = {};
        classes.forEach(function (label) {
          const summary = summaries.get(label);
          result[String(label)] = {
            prior: Math.exp(classLogPriors.get(label)),
            means: summary.means.slice(),
            variances: summary.variances.slice(),
            count: summary.count
          };
        });
        return { classes: classes.slice(), featureCount: featureCount, byClass: result };
      }
    });
    return api;
  }

  function LinearRegression(options) {
    const settings = options || {};
    const learningRate = settings.learningRate === undefined ? 0.05 : Number(settings.learningRate);
    const iterations = settings.iterations === undefined ? 1500 : Number(settings.iterations);
    const fitIntercept = settings.fitIntercept !== false;
    const l2 = settings.l2 === undefined ? 0 : Number(settings.l2);
    let coefficients = null;
    let intercept = 0;
    let featureCount = 0;
    let history = [];

    if (!Number.isFinite(learningRate) || learningRate <= 0) {
      throw new Error("learningRate must be a positive finite number.");
    }
    if (!Number.isInteger(iterations) || iterations < 1) {
      throw new Error("iterations must be a positive integer.");
    }
    if (!Number.isFinite(l2) || l2 < 0) {
      throw new Error("L2 regularization strength must be non-negative.");
    }

    function fit(X, y) {
      const shape = requireMatrix(X, "Linear Regression training features");
      requireTargets(y, shape.rows, "Linear Regression training targets");
      if (y.some(function (value) { return typeof value !== "number" || !Number.isFinite(value); })) {
        throw new Error("Linear Regression targets must be finite numbers.");
      }
      featureCount = shape.columns;
      coefficients = Array(featureCount).fill(0);
      intercept = 0;
      history = [];
      const n = shape.rows;

      for (let iteration = 0; iteration < iterations; iteration += 1) {
        const gradients = Array(featureCount).fill(0);
        let interceptGradient = 0;
        let cost = 0;

        for (let row = 0; row < n; row += 1) {
          let prediction = intercept;
          for (let column = 0; column < featureCount; column += 1) {
            prediction += coefficients[column] * X[row][column];
          }
          const error = prediction - y[row];
          cost += error * error;
          if (fitIntercept) interceptGradient += error;
          for (let column = 0; column < featureCount; column += 1) {
            gradients[column] += error * X[row][column];
          }
        }

        const scale = 2 / n;
        for (let column = 0; column < featureCount; column += 1) {
          gradients[column] = scale * gradients[column] + 2 * l2 * coefficients[column];
        }
        interceptGradient = fitIntercept ? scale * interceptGradient : 0;

        coefficients = coefficients.map(function (value, column) {
          return value - learningRate * gradients[column];
        });
        if (fitIntercept) intercept -= learningRate * interceptGradient;

        if (iteration === 0 || (iteration + 1) % Math.max(1, Math.floor(iterations / 50)) === 0 ||
            iteration === iterations - 1) {
          const penalty = l2 * coefficients.reduce(function (sum, value) {
            return sum + value * value;
          }, 0);
          history.push({ iteration: iteration + 1, mse: cost / n, objective: cost / n + penalty });
        }
      }
      return api;
    }

    function predictOne(row) {
      if (!coefficients) throw new Error("Fit the Linear Regression model before prediction.");
      if (!Array.isArray(row) || row.length !== featureCount ||
          row.some(function (value) { return typeof value !== "number" || !Number.isFinite(value); })) {
        throw new Error("Prediction row must contain " + featureCount + " finite numeric features.");
      }
      return intercept + coefficients.reduce(function (sum, coefficient, index) {
        return sum + coefficient * row[index];
      }, 0);
    }

    function predict(X) {
      if (!Array.isArray(X) || X.length === 0) throw new Error("Provide at least one row to predict.");
      return X.map(predictOne);
    }

    const api = Object.freeze({
      fit: fit,
      predict: predict,
      predictOne: predictOne,
      getParameters: function () {
        if (!coefficients) throw new Error("Linear Regression model has not been fitted.");
        return {
          coefficients: coefficients.slice(),
          intercept: intercept,
          featureCount: featureCount,
          fitIntercept: fitIntercept,
          learningRate: learningRate,
          iterations: iterations,
          l2: l2,
          history: history.map(function (item) { return Object.assign({}, item); })
        };
      }
    });
    return api;
  }

  const api = Object.freeze({
    KNearestNeighbors: KNearestNeighbors,
    GaussianNaiveBayes: GaussianNaiveBayes,
    LinearRegression: LinearRegression
  });

  global.MLSupervisedPart1 = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
