/* ==========================================================================
 * INTERACTIVE ML LAB — GUIDED PRACTICAL EXERCISES
 *
 * Small, transparent calculations designed to connect mathematical ideas
 * with machine-learning behaviour. Every result is computed in the browser.
 * ========================================================================== */
(function (global) {
  "use strict";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function field(labelText, value, name, type) {
    const label = el("label", "form-field");
    label.appendChild(el("span", "field-label", labelText));
    const input = el("input", "text-input");
    input.type = type || "number";
    input.value = value;
    input.name = name;
    if (input.type === "number") input.step = "any";
    label.appendChild(input);
    return { label, input };
  }

  function outputBox() {
    const output = el("output", "lab-result", "Change the values and calculate to see the result.");
    output.setAttribute("aria-live", "polite");
    return output;
  }

  function button(label) {
    const node = el("button", "button button-primary", label);
    node.type = "button";
    return node;
  }

  function number(input, label) {
    const value = Number(input.value);
    if (!Number.isFinite(value)) throw new Error(label + " must be a finite number.");
    return value;
  }

  function fmt(value, digits) {
    return Number.isFinite(value) ? value.toFixed(digits === undefined ? 4 : digits) : "—";
  }

  function card(title, description) {
    const section = el("section", "lab-card");
    section.append(el("h3", "", title), el("p", "lab-explanation", description));
    return section;
  }

  function renderLabs(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Labs workspace mount element was not found.");

    const root = el("div", "guided-labs");
    root.appendChild(el("p", "lab-explanation",
      "Each exercise is a small, reproducible experiment. Change one input at a time, calculate, and explain why the output changes. These are mathematical demonstrations, not pre-recorded answers."));

    // Lab 1 — vector distances
    const distanceCard = card("Lab 1 · Distance and feature scaling",
      "Compare Euclidean and Manhattan distance between two points. Distances can be dominated by features measured on larger numerical scales.");
    const dx1 = field("Point A · x₁", "1", "a1");
    const dy1 = field("Point A · x₂", "2", "a2");
    const dx2 = field("Point B · x₁", "4", "b1");
    const dy2 = field("Point B · x₂", "6", "b2");
    const distanceControls = el("div", "lab-controls");
    [dx1, dy1, dx2, dy2].forEach(item => distanceControls.appendChild(item.label));
    const distanceButton = button("Calculate distances");
    const distanceOutput = outputBox();
    distanceCard.append(distanceControls, distanceButton, distanceOutput);
    distanceButton.addEventListener("click", () => {
      try {
        const x1 = number(dx1.input, "A x₁"), y1 = number(dy1.input, "A x₂");
        const x2 = number(dx2.input, "B x₁"), y2 = number(dy2.input, "B x₂");
        const d1 = Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
        const d2 = Math.abs(x1 - x2) + Math.abs(y1 - y2);
        distanceOutput.textContent = "Euclidean distance = √(Δx₁² + Δx₂²) = " + fmt(d1) +
          ". Manhattan distance = |Δx₁| + |Δx₂| = " + fmt(d2) + ".";
        distanceOutput.classList.remove("is-error");
      } catch (error) {
        distanceOutput.textContent = error.message;
        distanceOutput.classList.add("is-error");
      }
    });
    root.appendChild(distanceCard);

    // Lab 2 — gradient descent
    const gradientCard = card("Lab 2 · Gradient descent",
      "Minimize f(w) = (w − 3)². The derivative is 2(w − 3), and each update moves opposite the gradient.");
    const start = field("Initial parameter w", "0", "w0");
    const rate = field("Learning rate η", "0.1", "eta");
    const steps = field("Number of updates", "8", "steps");
    const gradientControls = el("div", "lab-controls");
    [start, rate, steps].forEach(item => gradientControls.appendChild(item.label));
    const gradientButton = button("Run gradient descent");
    const gradientOutput = outputBox();
    gradientCard.append(gradientControls, gradientButton, gradientOutput);
    gradientButton.addEventListener("click", () => {
      try {
        let w = number(start.input, "Initial w");
        const eta = number(rate.input, "Learning rate");
        const count = number(steps.input, "Number of updates");
        if (!(eta > 0 && eta < 1)) throw new Error("For this demonstration, learning rate must be greater than 0 and less than 1.");
        if (!Number.isInteger(count) || count < 1 || count > 30) throw new Error("Choose an integer from 1 to 30 updates.");
        const rows = [];
        rows.push("Step 0: w = " + fmt(w) + ", f(w) = " + fmt((w - 3) ** 2));
        for (let i = 1; i <= count; i += 1) {
          const gradient = 2 * (w - 3);
          w -= eta * gradient;
          rows.push("Step " + i + ": gradient = " + fmt(gradient) + ", w = " + fmt(w) +
            ", f(w) = " + fmt((w - 3) ** 2));
        }
        gradientOutput.textContent = rows.join("\n") + "\nThe optimum is w = 3, where the gradient and objective are zero.";
        gradientOutput.classList.remove("is-error");
      } catch (error) {
        gradientOutput.textContent = error.message;
        gradientOutput.classList.add("is-error");
      }
    });
    root.appendChild(gradientCard);

    // Lab 3 — entropy and Gini
    const impurityCard = card("Lab 3 · Entropy and Gini impurity",
      "Enter class counts for a node. Entropy measures uncertainty in bits; Gini measures the probability of an incorrect label under random class assignment.");
    const classA = field("Class A observations", "6", "classA");
    const classB = field("Class B observations", "4", "classB");
    const impurityControls = el("div", "lab-controls");
    [classA, classB].forEach(item => impurityControls.appendChild(item.label));
    const impurityButton = button("Calculate impurity");
    const impurityOutput = outputBox();
    impurityCard.append(impurityControls, impurityButton, impurityOutput);
    impurityButton.addEventListener("click", () => {
      try {
        const a = number(classA.input, "Class A count");
        const b = number(classB.input, "Class B count");
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a + b === 0) {
          throw new Error("Counts must be non-negative integers and their sum must be positive.");
        }
        const p = a / (a + b), q = b / (a + b);
        const entropy = (p ? -p * Math.log2(p) : 0) + (q ? -q * Math.log2(q) : 0);
        const gini = 1 - p * p - q * q;
        impurityOutput.textContent = "Class proportions: " + fmt(p) + " and " + fmt(q) +
          ". Entropy = " + fmt(entropy) + " bits. Gini impurity = " + fmt(gini) +
          ". A pure node has both impurity measures equal to zero.";
        impurityOutput.classList.remove("is-error");
      } catch (error) {
        impurityOutput.textContent = error.message;
        impurityOutput.classList.add("is-error");
      }
    });
    root.appendChild(impurityCard);

    // Lab 4 — sigmoid probability
    const sigmoidCard = card("Lab 4 · Logistic probability",
      "Change the linear score z = w₁x₁ + w₂x₂ + b. The sigmoid maps any real score to a value strictly between zero and one.");
    const score = field("Linear score z", "1.2", "z");
    const threshold = field("Classification threshold", "0.5", "threshold");
    const sigmoidControls = el("div", "lab-controls");
    [score, threshold].forEach(item => sigmoidControls.appendChild(item.label));
    const sigmoidButton = button("Convert score to probability");
    const sigmoidOutput = outputBox();
    sigmoidCard.append(sigmoidControls, sigmoidButton, sigmoidOutput);
    sigmoidButton.addEventListener("click", () => {
      try {
        const z = number(score.input, "Linear score");
        const cutoff = number(threshold.input, "Threshold");
        if (!(cutoff > 0 && cutoff < 1)) throw new Error("Threshold must be strictly between 0 and 1.");
        const probability = z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
        sigmoidOutput.textContent = "σ(" + fmt(z) + ") = " + fmt(probability) +
          ". At threshold " + fmt(cutoff) + ", predicted class = " + (probability >= cutoff ? "1" : "0") + ".";
        sigmoidOutput.classList.remove("is-error");
      } catch (error) {
        sigmoidOutput.textContent = error.message;
        sigmoidOutput.classList.add("is-error");
      }
    });
    root.appendChild(sigmoidCard);

    // Lab 5 — k-means assignment
    const clusterCard = card("Lab 5 · K-Means assignment step",
      "A single K-Means assignment step assigns a point to its nearest centroid. The next algorithm step recomputes each centroid as the mean of its assigned points.");
    const px = field("Point x", "4", "px");
    const py = field("Point y", "3", "py");
    const c1x = field("Centroid A · x", "1", "c1x");
    const c1y = field("Centroid A · y", "2", "c1y");
    const c2x = field("Centroid B · x", "6", "c2x");
    const c2y = field("Centroid B · y", "5", "c2y");
    const clusterControls = el("div", "lab-controls");
    [px, py, c1x, c1y, c2x, c2y].forEach(item => clusterControls.appendChild(item.label));
    const clusterButton = button("Assign point to a cluster");
    const clusterOutput = outputBox();
    clusterCard.append(clusterControls, clusterButton, clusterOutput);
    clusterButton.addEventListener("click", () => {
      try {
        const point = [number(px.input, "Point x"), number(py.input, "Point y")];
        const a = [number(c1x.input, "Centroid A x"), number(c1y.input, "Centroid A y")];
        const b = [number(c2x.input, "Centroid B x"), number(c2y.input, "Centroid B y")];
        const da = Math.sqrt((point[0] - a[0]) ** 2 + (point[1] - a[1]) ** 2);
        const db = Math.sqrt((point[0] - b[0]) ** 2 + (point[1] - b[1]) ** 2);
        clusterOutput.textContent = "Distance to centroid A = " + fmt(da) +
          "; distance to centroid B = " + fmt(db) + ". Assign to cluster " +
          (da <= db ? "A" : "B") + " (the nearest centroid).";
        clusterOutput.classList.remove("is-error");
      } catch (error) {
        clusterOutput.textContent = error.message;
        clusterOutput.classList.add("is-error");
      }
    });
    root.appendChild(clusterCard);

    mount.replaceChildren(root);
    return { element: root, exerciseCount: 5 };
  }

  global.renderLabs = renderLabs;
  global.MLGuidedLabs = Object.freeze({ render: renderLabs });
  if (typeof module !== "undefined" && module.exports) module.exports = { renderLabs };
})(typeof window !== "undefined" ? window : globalThis);
