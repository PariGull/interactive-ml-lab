# Interactive ML Lab — MATH 461

**Theme:** From Mathematical Knowledge to Interactive Digital Artifacts  
**Course:** MATH 461 — Fundamentals of Machine Learning  
**Implementation:** HTML, CSS, browser JavaScript, and an on-demand MediaPipe Tasks Vision dependency for face detection, with optional Python/scikit-learn starter examples.

A browser-based machine-learning learning environment. It connects mathematical foundations to working algorithm implementations, guided experiments, evaluation, real-world problem formulation, and digital artifact design.

> Educational project notice: the bundled numerical datasets are synthetic teaching examples. Public dataset entries are source references; the website does not silently download public observations. Model outputs are demonstrations, not evidence of deployment readiness.

## Features

- Mathematical foundations: vectors, distances, feature scaling, matrices, probability, and data previews.
- Supervised algorithms: KNN, Gaussian Naive Bayes, Linear Regression, Logistic Regression, linear SVM, Decision Tree, Random Forest, and Gradient Boosting Regressor.
- Unsupervised algorithms: PCA and K-Means. MDS, Isomap, and LLE are intentionally outside this project's selected scope.
- In-browser face detection using MediaPipe Tasks Vision and a pretrained BlazeFace model.
- Guided practical exercises for distance, gradient descent, impurity, sigmoid probability, and K-Means assignment.
- Applied problem catalogue, public dataset references, and Python/scikit-learn starter examples.
- Competition studio with five rotatable 3D visualizations, ten controlled algorithm animations, ten adjustable what-if scenarios, three model-comparison experiments, and five functional digital artifacts.\n- Digital artifact gallery, model-card generator, and confusion-matrix metric calculator.
- Multiple-choice knowledge assessment and deterministic in-browser algorithm validation suite.
- End-to-end project planner with Markdown export and a 32-task checklist.

## Run locally

The site has no build step, package installation, API key, or backend. Core learning modules use local JavaScript; the face-detection lab loads MediaPipe Tasks Vision, its WASM runtime, and a pretrained model on demand from public CDNs.

From the repository root, run one of the following:

**Python**
```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

**VS Code**
- Open the repository folder in VS Code.
- Use a local static server extension such as Live Server.
- Open `index.html` through the local server.

A local server is recommended instead of opening the HTML file directly. Camera access generally requires a secure context such as HTTPS or localhost.

## Project structure

```text
interactive-ml-lab/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── core.js
    ├── datasets.js
    ├── algos-supervised-1.js
    ├── algos-supervised-2.js
    ├── algos-supervised-3.js
    ├── algos-unsupervised-1.js
    ├── algos-unsupervised-2.js
    ├── home-foundations-datalab.js
    ├── supervised.js
    ├── unsupervised.js
    ├── face-detection.js
    ├── labs.js
    ├── validation.js
    ├── applications-python-datasets.js
    ├── artifacts.js
    ├── assessment.js
    ├── project.js
    ├── about.js
    └── wiring.js
```

### Script dependency order

All scripts are loaded from `index.html` with `defer`, in this order:

1. Shared utilities and dataset registry.
2. Supervised and unsupervised algorithm implementations.
3. Foundations, supervised, and unsupervised workspaces.
4. Guided labs, applications, artifact tools, and face detection.
5. Assessment, project planner, course information, validation runner.
6. Final application wiring.

If a new module is added, preserve dependency order in the script tags.

## Algorithm notes

### Supervised learning

| Algorithm | Main idea | Core mathematical object |
|---|---|---|
| KNN | Predict from nearby labelled observations | Euclidean / Manhattan distance |
| Gaussian Naive Bayes | Combine priors and feature likelihoods | Bayes' theorem and Gaussian density |
| Linear Regression | Fit a linear response | Least-squares objective |
| Logistic Regression | Estimate binary class probabilities | Sigmoid and binary cross-entropy |
| Linear SVM | Find a large-margin separating hyperplane | Hinge loss and regularization |
| Decision Tree | Split data to reduce node impurity | Gini impurity / entropy / information gain |
| Random Forest | Aggregate randomized trees | Bootstrap aggregation and majority voting |\n| Gradient Boosting | Add weak learners to correct residual errors | Stagewise additive model and gradient descent in function space |

### Unsupervised learning

| Algorithm | Main idea | Core mathematical object |
|---|---|---|
| PCA | Linear projection maximizing retained variance | Covariance matrix eigenvectors |
| K-Means | Partition observations around centroids | Within-cluster sum of squares |
| Classical MDS | Embed pairwise dissimilarities | Double-centered Gram matrix |
| Isomap | Preserve manifold geodesic distances | Neighborhood graph shortest paths |
| LLE | Preserve local reconstruction relationships | Reconstruction weights and eigenvectors |

The eigendecomposition and clustering implementations are designed for small teaching datasets, not large-scale production workloads. Gradient Boosting uses shallow regression stumps to keep each stage transparent.

## Datasets and provenance

### Bundled synthetic datasets

The registry contains three small, invented examples:

- Study hours and assessment score (regression).
- Two-class geometric example (classification).
- Illustrative customer segmentation (clustering).

They are clearly labelled synthetic and can be exported as CSV from the applications section. They do not represent actual students or customers.

### Public dataset references

The registry links to original sources for:

- [Iris](https://archive.ics.uci.edu/dataset/53/iris)
- [Wine recognition](https://archive.ics.uci.edu/dataset/109/wine)
- [Breast Cancer Wisconsin (Diagnostic)](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic)

These are references, not bundled observations. Python starter examples use scikit-learn's local dataset loaders for Iris, Wine, and Breast Cancer Wisconsin. Check each source's current licence, citation guidance, and usage conditions before reusing data.

## In-browser validation

Open the **Assessment** section and run **Algorithm validation checks**. The test suite contains deterministic smoke tests for:

- Dataset registry and core distance utilities.
- All seven supervised estimators.
- PCA and K-Means.
- Renderer/module availability.

The validation runner reports PASS/FAIL in the browser. A test suite being present in the repository does not mean it has already been executed in every browser. Record actual results after running it.

## Face detection compatibility

The face-detection demonstration uses the browser-native `FaceDetector` API when available. This API is experimental and not supported by every browser or browser version. The interface checks capability before attempting detection and does not fabricate bounding boxes when unsupported.

Camera permission is requested only after the user selects **Start camera**. Camera tracks are stopped using the **Stop camera** control. Images and camera frames are processed in the browser; this project does not upload them to a server.

## Python examples

The Applications section includes starter code for:

- Iris classification with a standardized Logistic Regression pipeline.
- PCA on standardized Wine features.
- Random Forest research exercise on Breast Cancer Wisconsin.
- K-Means customer segmentation using the exported synthetic CSV.

These examples require Python and scikit-learn in the user's local environment. The website itself does not execute Python. The face-detection workspace is the only feature that loads an external JavaScript computer-vision library at runtime.

## Publish with GitHub Pages

1. Open the repository **Settings**.
2. Select **Pages** in the left navigation.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`.
5. Save and wait for the Pages deployment workflow to finish.

Expected project URL:

`https://parigull.github.io/interactive-ml-lab/`

The repository must have GitHub Pages enabled for this URL to become available.

## Responsible-use principles

- Do not treat correlation, clusters, or model scores as causal explanations.
- Avoid target leakage; fit preprocessing only on training data.
- Keep the final test set separate from model selection and tuning.
- Choose metrics according to the consequences of false positives and false negatives.
- Examine subgroup performance, uncertainty, calibration, and data drift when relevant.
- Document data provenance, permissions, limitations, and intended non-uses.
- Keep human oversight for consequential decisions.
- Do not use the Breast Cancer Wisconsin teaching example for medical diagnosis.

## Academic project information

Student and course details are maintained in one editable `STUDENT` constant in `js/about.js`.

This website is intended to make mathematical reasoning visible through transparent experiments and interactive artifacts. All reported model results should be reproduced and verified before being used in an academic presentation.
