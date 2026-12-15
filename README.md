# Interactive ML Lab — MATH 461

**Theme:** From Mathematical Knowledge to Interactive Digital Artifacts  
**Course:** MATH 461 — Fundamentals of Machine Learning  
**Student:** Pari Gull · BSM-23-15 · BS Mathematics, Semester VII (Morning)  
**Institution:** Bahauddin Zakariya University, Multan  
**Instructor:** Prof. Dr. Imran Javaid

A static, browser-based learning platform built for the MATH 461 website competition. It teaches the mathematics behind ten selected algorithms through interactive experiments, local computations, visualizations, model comparisons, and small decision-support artifacts.

## Selected algorithm scope

This project intentionally focuses on these ten algorithms:

1. K-Nearest Neighbors (KNN)
2. Naive Bayes (Gaussian Naive Bayes implementation)
3. Linear Regression
4. Logistic Regression
5. Support Vector Machine (linear SVM implementation)
6. Decision Tree
7. Random Forest
8. Gradient Boosting (squared-error regression with shallow decision stumps)
9. Principal Component Analysis (PCA)
10. K-Means clustering

MDS, Isomap, LLE, face detection, Gaussian Mixture Models, and Kernel Density Estimation are not part of this project's selected algorithm scope.

## Competition features

- Mathematical foundations: vectors, matrices, dot products, distances, probability, feature scaling, loss functions, and optimization.
- Interactive supervised and unsupervised workspaces with algorithm selection, parameterized model fitting, and hold-out evaluation.
- Five rotatable and zoomable 3D learning views.
- Ten algorithm animations with Play, Pause, Step, and Reset controls.
- Ten adjustable what-if experiments covering the selected algorithms.
- Three computed comparison experiments: classification, regression, and clustering.
- Five functional browser-based digital artifacts: study-score estimator, Naive Bayes probability checker, customer segment finder, Logistic Regression threshold explorer, and crop-yield teaching estimator.
- Public dataset references for Iris, Wine Recognition, and Breast Cancer Wisconsin (Diagnostic).
- Ten Python/scikit-learn starter examples.
- Thirty assessment questions with explanations.
- End-to-end project planner, data provenance notes, model evaluation tools, and a browser-based validation suite.

The 3D point clouds and algorithm animations are labelled as educational illustrations. The model-comparison workbench and digital artifacts perform local calculations. Bundled datasets are synthetic unless explicitly identified as public dataset references.

## Run locally

No build step, package installation, backend, paid API, or API key is required for the core website.

From the repository root, run:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000, or use the VS Code Live Server extension.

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
    ├── algos-supervised-4.js
    ├── algos-unsupervised-1.js
    ├── home-foundations-datalab.js
    ├── supervised.js
    ├── unsupervised.js
    ├── labs.js
    ├── competition-studio.js
    ├── applications-python-datasets.js
    ├── artifacts.js
    ├── assessment.js
    ├── project.js
    ├── about.js
    ├── validation.js
    └── wiring.js
```

Scripts are loaded in dependency order from index.html: shared utilities and datasets first, then model implementations, then workspaces and supporting interfaces, and finally the application wiring.

## Mathematical implementation notes

| Algorithm | Main mathematical idea |
|---|---|
| KNN | Distance metrics and neighbourhood voting |
| Gaussian Naive Bayes | Bayes' theorem, priors, and Gaussian likelihoods |
| Linear Regression | Least-squares loss and gradient descent |
| Logistic Regression | Sigmoid probability and binary cross-entropy |
| Linear SVM | Maximum margin, hinge loss, and regularization |
| Decision Tree | Gini impurity, entropy, and information gain |
| Random Forest | Bootstrap aggregation and randomized feature selection |
| Gradient Boosting | Stagewise additive modelling and residual fitting |
| PCA | Covariance matrix, eigenvalues, eigenvectors, and explained variance |
| K-Means | Nearest-centroid assignment and within-cluster sum of squares |

The Gradient Boosting browser implementation is a transparent teaching regressor that adds shallow regression stumps using squared-error residuals. It is intended for small demonstrations, not large-scale production workloads.

## Dataset provenance

Three public dataset references are included:

- [Iris](https://archive.ics.uci.edu/dataset/53/iris)
- [Wine Recognition](https://archive.ics.uci.edu/dataset/109/wine)
- [Breast Cancer Wisconsin (Diagnostic)](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic)

These entries link to their original sources. The website does not silently download or bundle their observations. Python examples use scikit-learn dataset loaders where available. Check source licences and citation requirements before reuse.

Three bundled teaching datasets (study-hours regression, two-class classification, and customer segmentation) are synthetic and are explicitly labelled as such. They do not represent real students or customers.

## Validation

Open **Assessment → Algorithm validation checks** and run the suite. It performs deterministic smoke tests for core utilities, the selected algorithm implementations, and required workspace renderers. The test suite reports actual browser results only after it is run; do not claim a pass without executing it.

## GitHub Pages

Repository: https://github.com/PariGull/interactive-ml-lab

Expected public website URL (after GitHub Pages is enabled for `main` / root):

https://parigull.github.io/interactive-ml-lab/

To enable Pages, open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.

## Responsible use and academic ownership

- Keep preprocessing inside the training pipeline to avoid leakage.
- Use validation data for model selection and reserve the test set for final evaluation.
- Report appropriate metrics; accuracy alone is not enough for every classification problem.
- Distinguish synthetic demonstrations from empirical evidence.
- Document data sources, permissions, assumptions, limitations, and intended users.
- Do not use the Breast Cancer Wisconsin teaching example for diagnosis.
- AI-assisted development must be disclosed according to course requirements. The student must understand, verify, customize, and be able to defend the code and mathematics.

This is an educational learning environment. Its outputs are not production-ready decisions or guarantees of real-world performance.
