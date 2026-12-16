# Machine Learning, Made Interactive

**Explore · Experiment · Understand**

A browser-based machine-learning playground with interactive algorithms, mathematical explanations, animated demonstrations, simulations, model evaluation, and practical digital tools.

## Competition course coverage

The mandatory course topics follow the competition brief: the eight foundations, seven supervised methods, three unsupervised methods (including manifold learning), and the integrated face-detection pipeline. Gradient Boosting is included as an additional ensemble method.

1. K-Nearest Neighbors (KNN)
2. Naive Bayes (Gaussian Naive Bayes implementation)
3. Linear Regression
4. Logistic Regression
5. Support Vector Machine (linear SVM implementation)
6. Decision Tree
7. Random Forest
8. Gradient Boosting (squared-error regression using shallow decision stumps)
9. Principal Component Analysis (PCA)
10. K-Means clustering

## Competition features

- Mathematical foundations: vectors, matrices, dot products, distances, probability, feature scaling, loss functions, and optimization.
- Interactive supervised and unsupervised workspaces with model fitting and hold-out evaluation.
- Ten interactive 2D visualizations and five rotatable and zoomable 3D learning views.
- Ten algorithm animations with Play, Pause, Step, and Reset controls.
- Ten adjustable what-if experiments.
- Three computed model-comparison experiments: classification, regression, and clustering.
- Five functional browser tools: study-score estimator, Naive Bayes probability checker, customer segment finder, Logistic Regression threshold explorer, and crop-yield teaching estimator.
- Three public dataset references, ten Python/scikit-learn examples, and at least thirty assessment questions.
- A complete end-to-end Iris species classification project using a Random Forest: stratified train/test split, adjustable forest size and depth, held-out metrics, confusion matrix, feature importance, and live prediction from user-entered flower measurements.
- Manifold learning lab with computed classical MDS and Isomap embeddings of a Swiss-roll dataset; LLE is explained conceptually.
- Image upload and browser-native face-detection demonstration where the FaceDetector API is supported. Unsupported browsers are clearly identified; no detection result is fabricated.

The 3D point clouds and algorithm animations are educational illustrations. The model-comparison workbench and digital artifacts perform local calculations. Bundled datasets are synthetic unless explicitly identified as public dataset references.

## Run locally

No build step, package installation, backend, paid API, or API key is required for core functionality.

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

The Gradient Boosting browser implementation is a transparent teaching regressor. It adds shallow regression stumps using squared-error residuals and is intended for small demonstrations, not large-scale production workloads.

## Dataset provenance

Three documented public datasets are included:

- [Iris](https://archive.ics.uci.edu/dataset/53/iris)
- [Wine Recognition](https://archive.ics.uci.edu/dataset/109/wine)
- [Breast Cancer Wisconsin (Diagnostic)](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic)

Iris is bundled locally for the end-to-end project and links to its original source. Wine Recognition and Breast Cancer Wisconsin are documented source references; Python examples use scikit-learn loaders. Check source licences and citation requirements before reuse.

Three bundled teaching datasets (study-hours regression, two-class classification, and customer segmentation) are synthetic and are explicitly labelled as such. They do not represent real students or customers.

## Validation

Open **Assessment → Algorithm validation checks** and run the suite. It performs deterministic smoke tests for core utilities, selected algorithm implementations, and required workspace renderers. The test suite reports browser results only after it is run; do not claim a pass without executing it.

## Deployment

Vercel project: `machine-learning-made-interactive` (static site; no build step required).

## GitHub Pages

Repository: https://github.com/PariGull/interactive-ml-lab

Expected public website URL, after GitHub Pages is enabled for `main` / root:

https://parigull.github.io/interactive-ml-lab/

To enable Pages, open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.

## Responsible use and academic ownership

- Fit preprocessing only on training data to avoid leakage.
- Use validation data for model selection and reserve the test set for final evaluation.
- Report appropriate metrics; accuracy alone is not enough for every classification problem.
- Distinguish synthetic demonstrations from empirical evidence.
- Document data sources, permissions, assumptions, limitations, and intended users.
- Do not use the Breast Cancer Wisconsin teaching example for diagnosis.
- Disclose AI-assisted development according to course requirements. The student must understand, verify, customize, and be able to defend the code and mathematics.

This is an educational learning environment. Its outputs are not production-ready decisions or guarantees of real-world performance.
