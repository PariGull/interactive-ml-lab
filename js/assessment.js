/* ==========================================================================
 * INTERACTIVE ML LAB — KNOWLEDGE ASSESSMENT
 *
 * A self-check quiz covering mathematical foundations, supervised learning,
 * unsupervised learning, validation, and responsible model use.
 * ========================================================================== */
(function (global) {
  "use strict";

  const QUESTIONS = [
    {
      topic: "Mathematical foundations",
      question: "What does the dot product of two vectors measure?",
      options: [
        "The element-wise maximum of the vectors",
        "A scalar combining corresponding components; it also relates to alignment",
        "The number of rows in a matrix",
        "The probability that the vectors are independent"
      ],
      answer: 1,
      explanation: "The dot product is the sum of pairwise component products. It connects vector magnitude and angle through a·b = ||a|| ||b|| cos θ."
    },
    {
      topic: "Mathematical foundations",
      question: "Why is feature scaling often important for K-Nearest Neighbors?",
      options: [
        "KNN requires every feature to be an integer",
        "Scaling removes all outliers",
        "Distance calculations can be dominated by features with larger numerical scales",
        "Scaling guarantees perfect classification"
      ],
      answer: 2,
      explanation: "KNN uses a distance metric. A feature measured in thousands can dominate another measured between zero and one unless the scales are considered."
    },
    {
      topic: "Regression",
      question: "In ordinary least-squares linear regression, what quantity is minimized?",
      options: [
        "The sum of squared residuals",
        "The number of input features",
        "The maximum feature value",
        "The number of training observations"
      ],
      answer: 0,
      explanation: "Ordinary least squares minimizes Σᵢ(yᵢ − ŷᵢ)², often expressed as mean squared error."
    },
    {
      topic: "Classification",
      question: "What is the main role of the sigmoid function in binary Logistic Regression?",
      options: [
        "To compute Euclidean distance",
        "To convert a real-valued score into a value between zero and one",
        "To select the number of clusters",
        "To calculate a covariance matrix"
      ],
      answer: 1,
      explanation: "The sigmoid σ(z)=1/(1+e⁻ᶻ) maps a linear score to a probability-like value used for binary classification."
    },
    {
      topic: "Classification",
      question: "Which loss function is characteristic of a standard soft-margin SVM?",
      options: [
        "Hinge loss",
        "Absolute percentage loss",
        "K-Means inertia",
        "Reconstruction cross-covariance"
      ],
      answer: 0,
      explanation: "Hinge loss max(0, 1 − y f(x)) penalizes observations that violate the unit margin or are misclassified."
    },
    {
      topic: "Classification",
      question: "What assumption is central to Naive Bayes?",
      options: [
        "All classes have identical sizes",
        "Features are conditionally independent given the class",
        "Every feature must be normally distributed in the full dataset",
        "The decision boundary must be linear"
      ],
      answer: 1,
      explanation: "Naive Bayes factorizes the class-conditional likelihood into feature-wise terms under a conditional-independence assumption."
    },
    {
      topic: "Trees and ensembles",
      question: "What does Gini impurity measure at a decision-tree node?",
      options: [
        "The average distance to the nearest centroid",
        "The uncertainty or class mixture in the node",
        "The number of principal components",
        "The margin width of an SVM"
      ],
      answer: 1,
      explanation: "Gini impurity is 1 − Σₖ pₖ². It is zero when the node contains only one class."
    },
    {
      topic: "Trees and ensembles",
      question: "How does a Random Forest create diversity among its trees?",
      options: [
        "By training every tree on exactly the same rows and features",
        "By using bootstrap samples and randomized feature subsets",
        "By removing all decision thresholds",
        "By averaging class labels before training"
      ],
      answer: 1,
      explanation: "Bootstrap sampling and feature subsampling create varied trees whose aggregate vote can reduce variance."
    },
    {
      topic: "Unsupervised learning",
      question: "What does K-Means minimize?",
      options: [
        "Within-cluster sum of squared distances to centroids",
        "Binary cross-entropy",
        "The number of eigenvectors",
        "The total number of missing values"
      ],
      answer: 0,
      explanation: "K-Means minimizes the within-cluster sum of squares by alternating assignment and centroid-update steps."
    },
    {
      topic: "Unsupervised learning",
      question: "What does a principal component represent?",
      options: [
        "A class label assigned by a tree",
        "A direction in feature space capturing variance, orthogonal to other principal directions",
        "A randomly selected training observation",
        "A threshold chosen by Logistic Regression"
      ],
      answer: 1,
      explanation: "PCA finds orthogonal directions from the covariance structure, ordered by the variance they explain."
    },
    {
      topic: "Unsupervised learning",
      question: "What is the role of weak learners in Gradient Boosting?",
      options: [
        "They replace the original target values",
        "They are added sequentially to reduce the current model loss",
        "They calculate Euclidean distance only",
        "They remove the need for validation"
      ],
      answer: 1,
      explanation: "Gradient Boosting adds learners stage by stage; each new learner approximates the negative gradient of the loss, often the residual for squared-error regression."
    },
    {
      topic: "Model evaluation",
      question: "Why must the test set remain separate from model fitting and tuning?",
      options: [
        "To make the training set smaller for its own sake",
        "To obtain a less biased estimate of performance on unseen observations",
        "Because test data cannot contain numeric values",
        "To guarantee that the model has no errors"
      ],
      answer: 1,
      explanation: "Repeatedly using test outcomes to make modelling decisions leaks information and makes the reported test performance optimistic."
    },
    {
      topic: "Model evaluation",
      question: "For an imbalanced classification task, which metric can be more informative than accuracy alone?",
      options: [
        "Recall or precision, interpreted with the task's error costs",
        "The number of columns in the input matrix",
        "The training runtime only",
        "The maximum feature value"
      ],
      answer: 0,
      explanation: "Precision and recall expose different error types and are often more informative when one class is rare. The correct metric depends on the decision context."
    },
    {
      topic: "Responsible machine learning",
      question: "What should be done before deploying a model in a consequential real-world workflow?",
      options: [
        "Assume synthetic teaching results will transfer to real users",
        "Remove all documentation to simplify the interface",
        "Validate on representative data, examine subgroup errors, document limits, and define human oversight",
        "Optimize only the training accuracy"
      ],
      answer: 2,
      explanation: "Responsible use requires evidence on relevant populations, transparency about limitations, monitoring, and appropriate human review."
    },
    {
      topic: "KNN",
      question: "What happens when k is increased in KNN?",
      options: ["The model uses fewer neighbours", "The decision boundary generally becomes smoother", "All distances become zero", "The model stops using labels"],
      answer: 1,
      explanation: "A larger neighbourhood averages over more observations. This can reduce variance but may increase bias."
    },
    {
      topic: "Naive Bayes",
      question: "Why is the word naive used in Naive Bayes?",
      options: ["It assumes conditional independence of features given the class", "It assumes all classes are equally likely", "It never uses probability", "It requires no training data"],
      answer: 0,
      explanation: "The conditional-independence assumption simplifies the likelihood into a product of feature-wise likelihoods."
    },
    {
      topic: "Linear Regression",
      question: "What does a residual represent?",
      options: ["Predicted value plus actual value", "Actual value minus predicted value", "The slope of the fitted line", "The sample size"],
      answer: 1,
      explanation: "For observation i, the residual is eᵢ = yᵢ − ŷᵢ. Least squares minimizes the sum of squared residuals."
    },
    {
      topic: "Linear Regression",
      question: "What does the coefficient of determination R² describe?",
      options: ["The number of model parameters", "The fraction of target variance explained relative to a mean baseline", "The average absolute error", "The training time"],
      answer: 1,
      explanation: "R² compares residual sum of squares with total sum of squares; it can be negative on held-out data."
    },
    {
      topic: "Logistic Regression",
      question: "What is the range of the logistic sigmoid?",
      options: ["All real numbers", "−1 to 1", "0 to 1", "0 to infinity"],
      answer: 2,
      explanation: "The sigmoid maps a real-valued linear score to a probability-like value strictly between zero and one."
    },
    {
      topic: "Logistic Regression",
      question: "What happens when the classification threshold is raised?",
      options: ["More observations are predicted positive", "Fewer observations are predicted positive", "The fitted coefficients change automatically", "The training labels are removed"],
      answer: 1,
      explanation: "A higher threshold makes a positive prediction harder, often increasing precision while reducing recall."
    },
    {
      topic: "SVM",
      question: "Which observations determine the position of a maximum-margin SVM boundary?",
      options: ["Only the farthest observations", "The support vectors near the margin", "Only observations with zero features", "The test observations"],
      answer: 1,
      explanation: "Support vectors are the observations that constrain the separating margin and boundary."
    },
    {
      topic: "SVM",
      question: "In a soft-margin SVM, what does C control?",
      options: ["The trade-off between margin width and training violations", "The number of features", "The number of clusters", "The probability threshold"],
      answer: 0,
      explanation: "A larger C penalizes margin violations more strongly; a smaller C permits more violations for a wider margin."
    },
    {
      topic: "Decision Tree",
      question: "What is the purpose of a split in a classification tree?",
      options: ["Increase node impurity", "Create child groups with greater class purity", "Normalize every feature", "Calculate principal components"],
      answer: 1,
      explanation: "A split is selected to reduce weighted impurity, such as Gini impurity or entropy."
    },
    {
      topic: "Decision Tree",
      question: "Which control can reduce overfitting in a decision tree?",
      options: ["Unlimited depth", "Maximum depth", "Removing the target", "Using the test set for training"],
      answer: 1,
      explanation: "Limiting depth restricts tree complexity and can improve generalization."
    },
    {
      topic: "Random Forest",
      question: "How does a Random Forest differ from one decision tree?",
      options: ["It combines predictions from many randomized trees", "It uses no training labels", "It is always linear", "It has no hyperparameters"],
      answer: 0,
      explanation: "Bootstrap samples and feature randomness create diversity; aggregation reduces variance compared with a single tree."
    },
    {
      topic: "Gradient Boosting",
      question: "What is the role of each new weak learner in Gradient Boosting?",
      options: ["Replace the entire dataset", "Fit the remaining errors or negative gradients", "Randomly delete earlier learners", "Calculate class priors only"],
      answer: 1,
      explanation: "Each stage adds a learner that moves the current model toward lower loss, often by fitting residuals for squared-error regression."
    },
    {
      topic: "Gradient Boosting",
      question: "What is the effect of a smaller learning rate?",
      options: ["Each stage contributes less to the ensemble", "All trees become deeper", "The target variable changes", "The model no longer needs validation"],
      answer: 0,
      explanation: "Shrinkage reduces each update. More boosting stages may be needed to reach a similar training fit."
    },
    {
      topic: "PCA",
      question: "What does the first principal component represent?",
      options: ["The direction of maximum variance", "The smallest original feature", "The class with most observations", "The nearest cluster centre"],
      answer: 0,
      explanation: "The first principal component is the leading eigenvector of the covariance matrix and captures the largest variance direction."
    },
    {
      topic: "PCA",
      question: "Why can standardization matter before PCA?",
      options: ["It makes every row identical", "Features with large units can dominate the covariance structure", "It guarantees two components", "It removes the need for interpretation"],
      answer: 1,
      explanation: "When units differ, standardization prevents large-scale features from dominating solely because of their measurement scale."
    },
    {
      topic: "K-Means",
      question: "How is a centroid updated in K-Means?",
      options: ["It becomes the mean of points assigned to that cluster", "It becomes the farthest point", "It is chosen from the test set", "It is calculated using Bayes' theorem"],
      answer: 0,
      explanation: "After assignment, each centroid is recomputed as the coordinate-wise mean of its assigned observations."
    },
    {
      topic: "Model validation",
      question: "Why should preprocessing be fitted only on training data?",
      options: ["To prevent information leakage from validation or test data", "To increase the test-set size", "To force all predictions to be correct", "To remove the need for a baseline"],
      answer: 0,
      explanation: "Fitting transformations on all data leaks information about held-out observations into model development."
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderAssessment(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Assessment workspace mount element was not found.");

    const root = el("div", "assessment-workspace");
    root.appendChild(el("p", "lab-explanation",
      "Check your understanding across the mathematics, algorithms, evaluation methods, and responsible-use principles covered in this laboratory. Each answer includes an explanation."));

    const summary = el("p", "lab-result", "Answer all questions, then submit to see your score.");
    summary.setAttribute("role", "status");
    summary.setAttribute("aria-live", "polite");
    root.appendChild(summary);

    const form = el("form", "assessment-form");
    const questionNodes = [];

    QUESTIONS.forEach((question, index) => {
      const fieldset = el("fieldset", "quiz-question");
      const legend = el("legend", "");
      legend.textContent = (index + 1) + ". " + question.question;
      fieldset.appendChild(el("p", "eyebrow", question.topic));
      fieldset.appendChild(legend);
      const name = "ml-assessment-" + index;
      const optionInputs = [];
      question.options.forEach((optionText, optionIndex) => {
        const label = el("label", "quiz-option");
        const input = el("input");
        input.type = "radio";
        input.name = name;
        input.value = String(optionIndex);
        // Leave optional so the submit handler can explain unanswered items.
        label.append(input, el("span", "", optionText));
        fieldset.appendChild(label);
        optionInputs.push(input);
      });
      const feedback = el("p", "quiz-feedback", "");
      feedback.hidden = true;
      fieldset.appendChild(feedback);
      form.appendChild(fieldset);
      questionNodes.push({ fieldset, optionInputs, feedback });
    });

    const controls = el("div", "lab-controls");
    const submit = el("button", "button button-primary", "Submit answers");
    submit.type = "submit";
    const reset = el("button", "button button-secondary", "Reset assessment");
    reset.type = "button";
    controls.append(submit, reset);
    form.appendChild(controls);
    root.appendChild(form);

    form.addEventListener("submit", event => {
      event.preventDefault();
      let answered = 0;
      let correct = 0;
      QUESTIONS.forEach((question, index) => {
        const selected = questionNodes[index].optionInputs.find(input => input.checked);
        const feedback = questionNodes[index].feedback;
        feedback.hidden = false;
        if (!selected) {
          feedback.textContent = "Not answered. " + question.explanation;
          feedback.className = "quiz-feedback is-error";
          return;
        }
        answered += 1;
        const isCorrect = Number(selected.value) === question.answer;
        if (isCorrect) correct += 1;
        feedback.textContent = (isCorrect ? "Correct. " : "Not quite. Correct answer: " +
          question.options[question.answer] + ". ") + question.explanation;
        feedback.className = "quiz-feedback " + (isCorrect ? "is-correct" : "is-error");
      });
      const percentage = Math.round(correct / QUESTIONS.length * 100);
      summary.textContent = "Score: " + correct + " / " + QUESTIONS.length + " (" + percentage +
        "%). Answered: " + answered + " / " + QUESTIONS.length + ". Review the explanations below each question.";
      submit.disabled = true;
      questionNodes.forEach(item => item.optionInputs.forEach(input => { input.disabled = true; }));
    });

    reset.addEventListener("click", () => {
      form.reset();
      submit.disabled = false;
      questionNodes.forEach(item => {
        item.optionInputs.forEach(input => { input.disabled = false; });
        item.feedback.hidden = true;
        item.feedback.textContent = "";
        item.feedback.className = "quiz-feedback";
      });
      summary.textContent = "Assessment reset. Answer all questions, then submit to see your score.";
    });

    mount.replaceChildren(root);
    return { element: root, questionCount: QUESTIONS.length };
  }

  global.renderAssessment = renderAssessment;
  global.MLAssessment = Object.freeze({
    render: renderAssessment,
    questions: QUESTIONS
  });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderAssessment, questions: QUESTIONS };
  }
})(typeof window !== "undefined" ? window : globalThis);
