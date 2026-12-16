# Learn. Predict. Create.

**Interactive Machine Learning Lab · MATH 461**

A browser-based learning environment focused on ten selected machine-learning algorithms. It connects mathematical foundations with interactive demonstrations, guided experiments, evaluation, datasets, and an end-to-end project.

## Selected algorithms

### Supervised learning
1. K-Nearest Neighbors (KNN)
2. Gaussian Naive Bayes
3. Linear Regression
4. Logistic Regression
5. Support Vector Machine (linear SVM)
6. Decision Tree
7. Random Forest
8. Gradient Boosting

### Unsupervised learning
9. Principal Component Analysis (PCA)
10. K-Means clustering

## What the website includes

- Mathematical foundations: vectors, matrices, dot products, distances, probability, feature scaling, loss functions, and optimization.
- Interactive supervised and unsupervised workspaces with model fitting and evaluation.
- Guided practical labs for mathematical and machine-learning concepts.
- Application and dataset catalogue with documented data provenance.
- Digital artifacts, including model cards and a confusion-matrix metric calculator.
- Knowledge assessment and a browser-based algorithm validation suite.
- End-to-end Iris classification project using a Random Forest, with train/test evaluation, confusion matrix, feature importance, and interactive predictions.
- Python/scikit-learn starter examples for local experimentation.

Advanced-topic and competition-studio sections have been removed so the website stays focused on the selected ten algorithms.

## Datasets

Three bundled teaching datasets are synthetic: study-hours regression, two-class classification, and customer segmentation. Public dataset references include Iris, Wine Recognition, and Breast Cancer Wisconsin. The public references are not all bundled as raw observations; see the Applications section and source links for details.

## Technology

- HTML5, CSS3, and vanilla JavaScript
- Python/scikit-learn starter examples
- Browser-local calculations; no backend or API key is required for core functionality

## Run locally

From the repository root:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000 or use the VS Code Live Server extension.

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
    ├── applications-python-datasets.js
    ├── artifacts.js
    ├── assessment.js
    ├── project.js
    ├── about.js
    ├── validation.js
    └── wiring.js
```

## Validation

Open **Assessment → Algorithm validation checks** and run the suite. It reports deterministic browser smoke-test results after execution; the presence of tests in the repository does not imply they have already passed in every browser.

## Deployment

The repository is a static website and can be deployed through GitHub Pages or Vercel without a build step.

GitHub: https://github.com/PariGull/interactive-ml-lab

GitHub Pages URL (after enabling Pages for `main` / root):
https://parigull.github.io/interactive-ml-lab/

## Responsible use

- Fit preprocessing only on training data to avoid leakage.
- Use validation data for model selection and reserve the test set for final evaluation.
- Choose metrics according to the consequences of prediction errors.
- Distinguish synthetic demonstrations from empirical evidence.
- Document data sources, assumptions, limitations, and intended users.
- Do not use the Breast Cancer Wisconsin teaching example for medical diagnosis.
- Disclose AI-assisted development according to course requirements and ensure you can explain and defend the code and mathematics.

Educational use only. Demonstrations are not production-ready decision systems.
