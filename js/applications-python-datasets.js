/* ==========================================================================
 * INTERACTIVE ML LAB — APPLICATIONS, PYTHON STARTERS, AND DATASETS
 *
 * Local catalogue of realistic problem formulations, public dataset
 * references, and runnable Python starter templates. No dataset is silently
 * downloaded. Bundled examples are explicitly marked synthetic.
 * ========================================================================== */
(function (global) {
  "use strict";

  const APPLICATIONS = [
    {
      title: "Customer segmentation",
      domain: "Retail and banking",
      problem: "A service team needs to understand groups of customers with different spending and engagement patterns.",
      data: "Purchase totals, visit frequency, product mix, recency, and customer tenure. Remove direct identifiers and document lawful data use.",
      methods: "K-Means for customer groups; PCA for two-dimensional exploration.",
      artifact: "Interactive segment explorer with cluster profiles and recommended service experiments.",
      measure: "Silhouette score, cluster stability, segment coverage, and change in campaign response or retention after a controlled evaluation.",
      caution: "Clusters are descriptive, not natural customer identities. Validate stability and avoid discriminatory targeting."
    },
    {
      title: "Credit-risk screening support",
      domain: "Financial services",
      problem: "Analysts need a consistent estimate of the probability that an applicant will miss a defined repayment obligation.",
      data: "Historical repayment outcomes, income bands, debt ratios, repayment history, and application variables subject to applicable law.",
      methods: "Logistic Regression; Decision Tree; Random Forest; calibration and threshold analysis.",
      artifact: "Risk-monitoring dashboard with calibrated probabilities, confusion matrix, threshold controls, and explanation summaries.",
      measure: "ROC-AUC, precision/recall, calibration error, approval-rate impact, and subgroup error analysis.",
      caution: "A model must not be the sole decision-maker. Audit protected-group impacts, data leakage, proxy variables, and regulatory requirements."
    },
    {
      title: "Predictive maintenance",
      domain: "Manufacturing and transport",
      problem: "Maintenance teams want early warning of equipment conditions associated with failure or unplanned downtime.",
      data: "Sensor readings, operating hours, temperature, vibration, service logs, and time-to-failure labels.",
      methods: "Logistic Regression, Random Forest, or Gradient Boosting for failure-risk estimation; Linear Regression for continuous maintenance targets.",
      artifact: "Equipment health dashboard with alert history, model confidence, and maintenance-priority queue.",
      measure: "Recall at an acceptable false-alarm rate, lead time, downtime avoided, and maintenance cost per operating hour.",
      caution: "Respect temporal ordering, use time-based validation, and monitor sensor drift and changing operating conditions."
    },
    {
      title: "Crop-yield estimation",
      domain: "Agriculture",
      problem: "Agronomists and growers want estimates of yield under observed field and seasonal conditions.",
      data: "Weather, soil characteristics, crop variety, planting dates, irrigation, fertilizer, and measured harvest yield.",
      methods: "Linear Regression; Random Forest Regression; PCA for correlated environmental features.",
      artifact: "Field-level yield estimation tool with uncertainty ranges and feature contribution summaries.",
      measure: "MAE/RMSE by crop and region, seasonal stability, and error relative to a simple historical-average baseline.",
      caution: "Avoid extrapolating beyond represented regions or seasons. Report uncertainty and do not present predictions as guarantees."
    },
    {
      title: "Medical-image research support",
      domain: "Healthcare research",
      problem: "Researchers may study whether image-derived features are associated with a labelled research outcome.",
      data: "De-identified, consented images with documented acquisition conditions and independently verified labels.",
      methods: "SVM, Logistic Regression, or Random Forest on documented image-derived numeric features; PCA for exploratory feature reduction.",
      artifact: "Research-only analysis dashboard with dataset provenance, model metrics, and subgroup performance.",
      measure: "Sensitivity, specificity, ROC-AUC, calibration, external validation, and confidence intervals.",
      caution: "Research demonstration only, not a diagnostic product. Requires clinical governance, privacy controls, representative data, and prospective validation."
    },
    {
      title: "Student-support analytics",
      domain: "Education",
      problem: "An institution wants to identify patterns associated with course difficulty and evaluate whether support resources are reaching students.",
      data: "Aggregated attendance, assessment progress, course engagement, and historical outcomes with strict access controls.",
      methods: "Logistic Regression and Decision Tree for supervised support-risk estimation; K-Means for exploratory cohort analysis.",
      artifact: "Course-level early-support dashboard showing aggregate trends and transparent model limitations.",
      measure: "Recall of students who later request support, intervention uptake, course completion, and subgroup error analysis.",
      caution: "Do not label students as fixed-risk identities. Predictions must trigger supportive review, never automatic punishment."
    }
  ];

  const DATASETS = [
    {
      id: "iris",
      title: "Iris flower measurements",
      kind: "Bundled public dataset",
      task: "Multiclass classification",
      details: "150 real flower observations, four numeric measurements, and three species labels. Bundled for the interactive end-to-end classification project; source and attribution are provided.",
      source: "UCI Machine Learning Repository",
      url: "https://archive.ics.uci.edu/dataset/53/iris",
      sklearn: "sklearn.datasets.load_iris"
    },
    {
      id: "wine",
      title: "Wine recognition",
      kind: "Public dataset reference",
      task: "Multiclass classification",
      details: "Chemical analysis features used to classify wines from three cultivars. Features have different scales.",
      source: "UCI Machine Learning Repository",
      url: "https://archive.ics.uci.edu/dataset/109/wine",
      sklearn: "sklearn.datasets.load_wine"
    },
    {
      id: "breastCancerWisconsin",
      title: "Breast Cancer Wisconsin (Diagnostic)",
      kind: "Public dataset reference",
      task: "Binary classification",
      details: "Numeric features computed from digitized fine-needle aspirate images. This is an educational dataset reference, not a clinical tool.",
      source: "UCI Machine Learning Repository",
      url: "https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic",
      sklearn: "sklearn.datasets.load_breast_cancer"
    },
    {
      id: "customerSegments",
      title: "Illustrative customer segmentation",
      kind: "Bundled synthetic teaching data",
      task: "Clustering",
      details: "Invented spending and monthly-visit values. No real customers are represented.",
      source: "Created for this laboratory",
      url: null,
      sklearn: "Import the CSV generated by this page"
    },
    {
      id: "binaryClassification",
      title: "Two-class geometric example",
      kind: "Bundled synthetic teaching data",
      task: "Binary classification",
      details: "A deterministic two-feature dataset designed to illustrate a simple class boundary.",
      source: "Created for this laboratory",
      url: null,
      sklearn: "Import the CSV generated by this page"
    },
    {
      id: "linearRegression",
      title: "Study hours and assessment score",
      kind: "Bundled synthetic teaching data",
      task: "Regression",
      details: "Invented study-hour and assessment-score values for demonstrating linear regression.",
      source: "Created for this laboratory",
      url: null,
      sklearn: "Import the CSV generated by this page"
    }
  ];

  const PYTHON_EXAMPLES = {
    iris: {
      title: "Python · Iris classification with Logistic Regression",
      note: "Uses the copy bundled with scikit-learn; no separate download is required.",
      code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix

data = load_iris()
X, y = data.data, data.target

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

model = make_pipeline(
    StandardScaler(),
    LogisticRegression(max_iter=1000, random_state=42)
)
model.fit(X_train, y_train)
predictions = model.predict(X_test)

print(confusion_matrix(y_test, predictions))
print(classification_report(y_test, predictions, target_names=data.target_names))`
    },
    wine: {
      title: "Python · PCA on Wine features",
      note: "Standardize first because the chemical measurements use different numerical scales.",
      code: `from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

data = load_wine()
X_scaled = StandardScaler().fit_transform(data.data)

pca = PCA(n_components=2, random_state=42)
X_2d = pca.fit_transform(X_scaled)

print("Explained variance ratio:", pca.explained_variance_ratio_)
print("Total variance retained:", pca.explained_variance_ratio_.sum())`
    },
    breastCancerWisconsin: {
      title: "Python · Random Forest research exercise",
      note: "Educational classification exercise only. It is not a clinical diagnostic system.",
      code: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score

data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.25,
    random_state=42, stratify=data.target
)

model = RandomForestClassifier(
    n_estimators=200, random_state=42, class_weight="balanced"
)
model.fit(X_train, y_train)
predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

print(classification_report(y_test, predictions))
print("ROC-AUC:", roc_auc_score(y_test, probabilities))`
    },
    customerSegments: {
      title: "Python · K-Means customer segmentation",
      note: "Use the synthetic customer_segments.csv file exported from this page.",
      code: `import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

data = pd.read_csv("customer_segments.csv")
features = ["annualSpend", "visitsPerMonth"]
X = data[features]

X_scaled = StandardScaler().fit_transform(X)
model = KMeans(n_clusters=3, n_init=20, random_state=42)
labels = model.fit_predict(X_scaled)

data["cluster"] = labels
print(data.groupby("cluster")[features].mean())
print("Silhouette score:", silhouette_score(X_scaled, labels))`
    },
    knn: {
      title: "Python · KNN classification",
      note: "Scaling is fitted inside a pipeline to avoid leakage from the test set.",
      code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

data = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.25, random_state=42, stratify=data.target
)
model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5))
model.fit(X_train, y_train)
print("Test accuracy:", accuracy_score(y_test, model.predict(X_test)))`
    },
    naiveBayes: {
      title: "Python · Gaussian Naive Bayes",
      note: "A probabilistic baseline for numeric features.",
      code: `from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import classification_report

data = load_wine()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.25, random_state=42, stratify=data.target
)
model = GaussianNB()
model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test)))`
    },
    linearRegression: {
      title: "Python · Linear Regression",
      note: "Evaluate regression with MAE and RMSE on held-out observations.",
      code: `from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np

data = load_diabetes()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2, random_state=42
)
model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print("MAE:", mean_absolute_error(y_test, pred))
print("RMSE:", np.sqrt(mean_squared_error(y_test, pred)))`
    },
    svm: {
      title: "Python · Support Vector Machine",
      note: "Use scaling and a stratified hold-out split for a fair classifier evaluation.",
      code: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import classification_report

data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.25, random_state=42, stratify=data.target
)
model = make_pipeline(StandardScaler(), SVC(C=1.0, kernel="rbf"))
model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test)))`
    },
    decisionTree: {
      title: "Python · Decision Tree classification",
      note: "Control depth to manage model complexity.",
      code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

data = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.25, random_state=42, stratify=data.target
)
model = DecisionTreeClassifier(max_depth=3, random_state=42)
model.fit(X_train, y_train)
print("Test accuracy:", accuracy_score(y_test, model.predict(X_test)))`
    },
    gradientBoosting: {
      title: "Python · Gradient Boosting regression",
      note: "The model adds shallow trees sequentially to reduce residual loss.",
      code: `from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np

data = fetch_california_housing()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2, random_state=42
)
model = GradientBoostingRegressor(
    n_estimators=100, learning_rate=0.05, max_depth=2, random_state=42
)
model.fit(X_train, y_train)
pred = model.predict(X_test)
print("MAE:", mean_absolute_error(y_test, pred))
print("RMSE:", np.sqrt(mean_squared_error(y_test, pred)))`
    }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function csvForDataset(dataset) {
    const columns = dataset.features.map(feature => feature.name);
    if (dataset.target) columns.push(dataset.target.name);
    const rows = [columns.join(",")];
    dataset.rows.forEach(row => rows.push(columns.map(column => {
      const value = row[column];
      return typeof value === "string" ? '"' + value.replace(/"/g, '""') + '"' : String(value);
    }).join(",")));
    return rows.join("\n");
  }

  function downloadDataset(id) {
    if (!global.MLDatasets) throw new Error("Dataset registry is not loaded.");
    const dataset = global.MLDatasets.getDataset(id);
    if (!Array.isArray(dataset.rows)) throw new Error("This public dataset is a source reference only; it is not bundled for download.");
    const blob = new Blob([csvForDataset(dataset)], { type: "text/csv;charset=utf-8" });
    const url = global.URL.createObjectURL(blob);
    const anchor = el("a");
    anchor.href = url;
    anchor.download = id + ".csv";
    anchor.click();
    global.setTimeout(() => global.URL.revokeObjectURL(url), 1000);
  }

  function renderApplications(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("Applications workspace mount element was not found.");
    if (!global.MLDatasets) throw new Error("Load js/datasets.js before the applications workspace.");

    const root = el("div", "applications-workspace");
    root.appendChild(el("p", "lab-explanation",
      "Machine learning creates value only when a defined problem, appropriate data, a validated model, and a responsible decision process work together. The outcomes below are evaluation targets, not guaranteed benefits."));

    const applicationsHeading = el("h3", "", "Applied problem catalogue");
    root.appendChild(applicationsHeading);
    const applicationGrid = el("div", "application-grid");
    APPLICATIONS.forEach(item => {
      const card = el("article", "lab-card application-card");
      card.append(el("p", "eyebrow", item.domain), el("h4", "", item.title));
      [
        ["Problem", item.problem],
        ["Data needed", item.data],
        ["Candidate methods", item.methods],
        ["Digital artifact", item.artifact],
        ["How to measure value", item.measure],
        ["Responsible-use check", item.caution]
      ].forEach(pair => {
        const section = el("div", "application-detail");
        section.append(el("strong", "", pair[0]), el("p", "", pair[1]));
        card.appendChild(section);
      });
      applicationGrid.appendChild(card);
    });
    root.appendChild(applicationGrid);

    root.appendChild(el("h3", "", "Dataset catalogue"));
    root.appendChild(el("p", "lab-explanation",
      "Public references link to their original source pages. The page does not silently fetch public observations. The bundled examples are synthetic and can be exported as CSV for local experiments."));
    const datasetGrid = el("div", "dataset-grid");
    DATASETS.forEach(item => {
      const card = el("article", "lab-card dataset-card");
      card.append(el("h4", "", item.title), el("p", "eyebrow", item.kind),
        el("p", "lab-explanation", item.task), el("p", "", item.details),
        el("p", "dataset-source", "Source: " + item.source),
        el("p", "lab-explanation", "Python loader: " + item.sklearn));
      if (item.url) {
        const link = el("a", "text-link", "Open original dataset source");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
      } else {
        const download = el("button", "button button-secondary", "Download synthetic CSV");
        download.type = "button";
        download.addEventListener("click", () => {
          try { downloadDataset(item.id); }
          catch (error) { card.appendChild(el("p", "error-message", error.message)); }
        });
        card.appendChild(download);
      }
      datasetGrid.appendChild(card);
    });
    root.appendChild(datasetGrid);

    root.appendChild(el("h3", "", "Python starter examples"));
    const codeSelect = el("select", "text-input");
    Object.keys(PYTHON_EXAMPLES).forEach(key => codeSelect.appendChild(new Option(PYTHON_EXAMPLES[key].title, key)));
    const codePanel = el("section", "lab-card python-example");
    const codeTitle = el("h4", "", "");
    const codeNote = el("p", "lab-explanation", "");
    const code = el("pre", "code-panel");
    const codeText = el("code", "", "");
    code.appendChild(codeText);
    const copyButton = el("button", "button button-secondary", "Copy Python code");
    copyButton.type = "button";
    const copyStatus = el("p", "lab-result", "");
    copyStatus.setAttribute("aria-live", "polite");
    codePanel.append(codeTitle, codeNote, code, copyButton, copyStatus);

    function updateExample() {
      const example = PYTHON_EXAMPLES[codeSelect.value];
      codeTitle.textContent = example.title;
      codeNote.textContent = example.note;
      codeText.textContent = example.code;
      copyStatus.textContent = "";
    }
    codeSelect.addEventListener("change", updateExample);
    copyButton.addEventListener("click", async () => {
      const text = codeText.textContent;
      try {
        if (global.navigator.clipboard && global.navigator.clipboard.writeText) {
          await global.navigator.clipboard.writeText(text);
          copyStatus.textContent = "Python example copied to clipboard.";
        } else {
          copyStatus.textContent = "Clipboard access is unavailable. Select the code block and copy it manually.";
        }
      } catch (error) {
        copyStatus.textContent = "Clipboard permission was unavailable. Select the code block and copy it manually.";
      }
    });
    root.append(codeSelect, codePanel);
    updateExample();

    mount.replaceChildren(root);
    return { element: root, applicationCount: APPLICATIONS.length, datasetCount: DATASETS.length };
  }

  global.renderApplications = renderApplications;
  global.MLApplications = Object.freeze({
    render: renderApplications,
    applications: APPLICATIONS,
    datasets: DATASETS,
    pythonExamples: PYTHON_EXAMPLES,
    downloadDataset
  });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { renderApplications, applications: APPLICATIONS, datasets: DATASETS, pythonExamples: PYTHON_EXAMPLES };
  }
})(typeof window !== "undefined" ? window : globalThis);
