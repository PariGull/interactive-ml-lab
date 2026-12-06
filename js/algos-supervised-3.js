/* ==========================================================================
 * SUPERVISED LEARNING — PART 3
 * CART-style Decision Tree and bootstrap-aggregated Random Forest.
 *
 * Numeric-feature classification for the interactive teaching laboratory.
 * Splits use Gini impurity by default; entropy is also supported.
 * ========================================================================== */
(function (root) {
  "use strict";

  function inspectData(X, y) {
    if (!Array.isArray(X) || !Array.isArray(y) || X.length !== y.length || X.length < 2) {
      throw new Error("X and y must be arrays of equal length with at least two rows.");
    }
    const featureCount = Array.isArray(X[0]) ? X[0].length : 0;
    if (!featureCount) throw new Error("X must contain at least one feature per row.");
    X.forEach((row, index) => {
      if (!Array.isArray(row) || row.length !== featureCount ||
          row.some(value => !Number.isFinite(Number(value)))) {
        throw new Error("X must be a rectangular matrix of finite numeric values (row " + index + ").");
      }
    });
    if (y.some(label => label === null || label === undefined)) {
      throw new Error("Class labels cannot be null or undefined.");
    }
    const classes = Array.from(new Set(y));
    if (classes.length < 2) throw new Error("Classification requires at least two distinct classes.");
    return { featureCount, classes };
  }

  function countLabels(indices, labels) {
    const counts = new Map();
    indices.forEach(index => {
      const label = labels[index];
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return counts;
  }

  function impurityFromCounts(counts, total, criterion) {
    if (!total) return 0;
    let impurity = 0;
    counts.forEach(count => {
      const p = count / total;
      if (criterion === "entropy") {
        if (p > 0) impurity -= p * Math.log2(p);
      } else {
        impurity += p * p;
      }
    });
    return criterion === "entropy" ? impurity : 1 - impurity;
  }

  function giniImpurity(labels) {
    if (!Array.isArray(labels) || labels.length === 0) return 0;
    return impurityFromCounts(countLabels(labels.map((_, i) => i), labels), labels.length, "gini");
  }

  function entropy(labels) {
    if (!Array.isArray(labels) || labels.length === 0) return 0;
    return impurityFromCounts(countLabels(labels.map((_, i) => i), labels), labels.length, "entropy");
  }

  function majorityLabel(indices, labels, classOrder) {
    const counts = countLabels(indices, labels);
    let winner = classOrder[0];
    let best = -1;
    classOrder.forEach(label => {
      const count = counts.get(label) || 0;
      if (count > best) {
        best = count;
        winner = label;
      }
    });
    return winner;
  }

  function seededRandom(seed) {
    let state = (Number(seed) >>> 0) || 0x6d2b79f5;
    return function () {
      state += 0x6D2B79F5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(values, random) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function normalizeMaxFeatures(value, featureCount) {
    if (value === undefined || value === null || value === "all") return featureCount;
    if (value === "sqrt") return Math.max(1, Math.floor(Math.sqrt(featureCount)));
    if (value === "log2") return Math.max(1, Math.floor(Math.log2(featureCount)));
    if (typeof value === "number" && value > 0) {
      return Math.min(featureCount, Math.max(1, Math.floor(value)));
    }
    throw new Error("maxFeatures must be 'all', 'sqrt', 'log2', or a positive number.");
  }

  /**
   * Decision Tree classifier using greedy binary CART splits.
   *
   * For a candidate split:
   *   Gain = I(parent) - (nL/n)I(left) - (nR/n)I(right)
   * where I is Gini impurity or entropy.
   *
   * Options: maxDepth (8), minSamplesSplit (2), minSamplesLeaf (1),
   *          criterion ('gini' or 'entropy'), maxFeatures ('all'|'sqrt'|'log2'|number),
   *          randomState (42).
   */
  class DecisionTreeClassifier {
    constructor(options) {
      const config = options || {};
      this.maxDepth = config.maxDepth === undefined ? 8 : Math.floor(Number(config.maxDepth));
      this.minSamplesSplit = config.minSamplesSplit === undefined ? 2 : Math.floor(Number(config.minSamplesSplit));
      this.minSamplesLeaf = config.minSamplesLeaf === undefined ? 1 : Math.floor(Number(config.minSamplesLeaf));
      this.criterion = config.criterion || "gini";
      this.maxFeatures = config.maxFeatures === undefined ? "all" : config.maxFeatures;
      this.randomState = config.randomState === undefined ? 42 : config.randomState;
      if (!(this.maxDepth >= 0) || !Number.isFinite(this.maxDepth)) throw new Error("maxDepth must be non-negative.");
      if (!(this.minSamplesSplit >= 2) || !Number.isFinite(this.minSamplesSplit)) throw new Error("minSamplesSplit must be at least 2.");
      if (!(this.minSamplesLeaf >= 1) || !Number.isFinite(this.minSamplesLeaf)) throw new Error("minSamplesLeaf must be at least 1.");
      if (!["gini", "entropy"].includes(this.criterion)) throw new Error("criterion must be 'gini' or 'entropy'.");
      this.root = null;
      this.classes = [];
      this.nFeatures = 0;
      this.featureImportances = [];
      this.isFitted = false;
    }

    fit(X, y) {
      const info = inspectData(X, y);
      this.nFeatures = info.featureCount;
      this.classes = info.classes.slice();
      this.featureImportances = new Array(this.nFeatures).fill(0);
      const rows = X.map(row => row.map(Number));
      const indices = rows.map((_, index) => index);
      const random = seededRandom(this.randomState);
      this.root = this._build(rows, y, indices, 0, random);
      const totalGain = this.featureImportances.reduce((sum, value) => sum + value, 0);
      if (totalGain > 0) {
        this.featureImportances = this.featureImportances.map(value => value / totalGain);
      }
      this.isFitted = true;
      return this;
    }

    _impurity(indices, y) {
      return impurityFromCounts(countLabels(indices, y), indices.length, this.criterion);
    }

    _build(X, y, indices, depth, random) {
      const prediction = majorityLabel(indices, y, this.classes);
      const node = { prediction, samples: indices.length, depth, counts: this.classes.map(label => {
        const count = indices.reduce((sum, index) => sum + (y[index] === label ? 1 : 0), 0);
        return count;
      }) };

      const pure = node.counts.some(count => count === indices.length);
      if (pure || depth >= this.maxDepth || indices.length < this.minSamplesSplit) {
        node.leaf = true;
        return node;
      }

      const parentImpurity = this._impurity(indices, y);
      const featureIndices = shuffled(
        Array.from({ length: this.nFeatures }, (_, index) => index), random
      ).slice(0, normalizeMaxFeatures(this.maxFeatures, this.nFeatures)).sort((a, b) => a - b);

      let best = null;
      featureIndices.forEach(feature => {
        const values = Array.from(new Set(indices.map(index => X[index][feature]))).sort((a, b) => a - b);
        for (let k = 0; k < values.length - 1; k += 1) {
          const threshold = values[k] + (values[k + 1] - values[k]) / 2;
          const left = [];
          const right = [];
          indices.forEach(index => {
            (X[index][feature] <= threshold ? left : right).push(index);
          });
          if (left.length < this.minSamplesLeaf || right.length < this.minSamplesLeaf) continue;
          const weightedChild = (left.length / indices.length) * this._impurity(left, y) +
            (right.length / indices.length) * this._impurity(right, y);
          const gain = parentImpurity - weightedChild;
          if (gain > 1e-12 && (!best || gain > best.gain + 1e-12)) {
            best = { feature, threshold, left, right, gain };
          }
        }
      });

      if (!best) {
        node.leaf = true;
        return node;
      }

      this.featureImportances[best.feature] += best.gain * indices.length;
      node.leaf = false;
      node.feature = best.feature;
      node.threshold = best.threshold;
      node.gain = best.gain;
      node.left = this._build(X, y, best.left, depth + 1, random);
      node.right = this._build(X, y, best.right, depth + 1, random);
      return node;
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X, y) before requesting predictions.");
    }

    _leaf(row) {
      let node = this.root;
      while (!node.leaf) node = row[node.feature] <= node.threshold ? node.left : node.right;
      return node;
    }

    predict(X) {
      this._assertFitted();
      const rows = Array.isArray(X[0]) ? X : [X];
      return rows.map(row => {
        if (!Array.isArray(row) || row.length !== this.nFeatures ||
            row.some(value => !Number.isFinite(Number(value)))) {
          throw new Error("Each prediction row must contain " + this.nFeatures + " finite numeric features.");
        }
        return this._leaf(row.map(Number)).prediction;
      });
    }

    predictProba(X) {
      this._assertFitted();
      const rows = Array.isArray(X[0]) ? X : [X];
      return rows.map(row => {
        if (!Array.isArray(row) || row.length !== this.nFeatures ||
            row.some(value => !Number.isFinite(Number(value)))) {
          throw new Error("Each prediction row must contain " + this.nFeatures + " finite numeric features.");
        }
        const leaf = this._leaf(row.map(Number));
        return leaf.counts.map(count => count / leaf.samples);
      });
    }

    score(X, y) {
      const predictions = this.predict(X);
      if (!Array.isArray(y) || y.length !== predictions.length) throw new Error("y length must match predictions.");
      return predictions.filter((value, index) => value === y[index]).length / y.length;
    }
  }

  /**
   * Random Forest classifier: bootstrap aggregation of randomized trees.
   *
   * Each tree receives a sample of n observations drawn with replacement.
   * At each split, a random subset of features is considered. Predictions
   * use majority voting; predictProba averages the trees' leaf probabilities.
   *
   * Options: nEstimators (25), maxDepth (8), minSamplesSplit (2),
   *          minSamplesLeaf (1), criterion ('gini'), maxFeatures ('sqrt'),
   *          randomState (42).
   */
  class RandomForestClassifier {
    constructor(options) {
      const config = options || {};
      this.nEstimators = config.nEstimators === undefined ? 25 : Math.floor(Number(config.nEstimators));
      this.treeOptions = {
        maxDepth: config.maxDepth === undefined ? 8 : config.maxDepth,
        minSamplesSplit: config.minSamplesSplit === undefined ? 2 : config.minSamplesSplit,
        minSamplesLeaf: config.minSamplesLeaf === undefined ? 1 : config.minSamplesLeaf,
        criterion: config.criterion || "gini",
        maxFeatures: config.maxFeatures === undefined ? "sqrt" : config.maxFeatures
      };
      this.randomState = config.randomState === undefined ? 42 : config.randomState;
      if (!(this.nEstimators >= 1) || !Number.isFinite(this.nEstimators)) {
        throw new Error("nEstimators must be a positive integer.");
      }
      this.trees = [];
      this.classes = [];
      this.nFeatures = 0;
      this.featureImportances = [];
      this.isFitted = false;
    }

    fit(X, y) {
      const info = inspectData(X, y);
      this.classes = info.classes.slice();
      this.nFeatures = info.featureCount;
      const n = X.length;
      const random = seededRandom(this.randomState);
      this.trees = [];
      this.featureImportances = new Array(this.nFeatures).fill(0);

      for (let treeIndex = 0; treeIndex < this.nEstimators; treeIndex += 1) {
        const sampleX = [];
        const sampleY = [];
        for (let draw = 0; draw < n; draw += 1) {
          const selected = Math.floor(random() * n);
          sampleX.push(X[selected]);
          sampleY.push(y[selected]);
        }
        // A bootstrap draw can miss a rare class. Ensure each tree can
        // estimate probabilities for every forest class by replacing one
        // draw with a sampled observation from each missing class.
        const missingClasses = this.classes.filter(label => !sampleY.includes(label));
        const availableSlots = Array.from({ length: n }, (_, index) => index);
        missingClasses.forEach(label => {
          const candidates = y.map((value, index) => value === label ? index : -1)
            .filter(index => index >= 0);
          const replacement = candidates[Math.floor(random() * candidates.length)];
          // Use a distinct replacement slot for each missing class. Reusing a
          // slot could overwrite a class inserted earlier in this loop.
          const slotPosition = Math.floor(random() * availableSlots.length);
          const slot = availableSlots.splice(slotPosition, 1)[0];
          sampleX[slot] = X[replacement];
          sampleY[slot] = y[replacement];
        });
        const tree = new DecisionTreeClassifier(Object.assign({}, this.treeOptions, {
          randomState: Math.floor(random() * 0xFFFFFFFF)
        }));
        tree.fit(sampleX, sampleY);
        this.trees.push(tree);
        tree.featureImportances.forEach((importance, feature) => {
          this.featureImportances[feature] += importance / this.nEstimators;
        });
      }

      this.isFitted = true;
      return this;
    }

    _assertFitted() {
      if (!this.isFitted) throw new Error("Call fit(X, y) before requesting predictions.");
    }

    predictProba(X) {
      this._assertFitted();
      const rows = Array.isArray(X[0]) ? X : [X];
      return rows.map(row => {
        const totals = new Array(this.classes.length).fill(0);
        this.trees.forEach(tree => {
          const probabilities = tree.predictProba([row])[0];
          tree.classes.forEach((label, treeClassIndex) => {
            const forestClassIndex = this.classes.indexOf(label);
            if (forestClassIndex >= 0) totals[forestClassIndex] += probabilities[treeClassIndex];
          });
        });
        return totals.map(value => value / this.trees.length);
      });
    }

    predict(X) {
      return this.predictProba(X).map(probabilities => {
        let winner = 0;
        for (let index = 1; index < probabilities.length; index += 1) {
          if (probabilities[index] > probabilities[winner]) winner = index;
        }
        return this.classes[winner];
      });
    }

    score(X, y) {
      const predictions = this.predict(X);
      if (!Array.isArray(y) || y.length !== predictions.length) throw new Error("y length must match predictions.");
      return predictions.filter((value, index) => value === y[index]).length / y.length;
    }
  }

  root.MLSupervisedPart3 = Object.freeze({
    DecisionTreeClassifier,
    RandomForestClassifier,
    giniImpurity,
    entropy
  });
})(typeof window !== "undefined" ? window : globalThis);
