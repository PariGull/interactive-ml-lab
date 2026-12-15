/* ==========================================================================
 * INTERACTIVE ML LAB — COURSE, AUTHOR, AND PROJECT INFORMATION
 *
 * Edit the single STUDENT object below when course details change. Student
 * identity details are intentionally not duplicated in other JS modules.
 * ========================================================================== */
(function (global) {
  "use strict";

  const STUDENT = Object.freeze({
    name: "Pari Gull",
    rollNumber: "BSM-23-15",
    degree: "BS Mathematics",
    academicPeriod: "2023–2027",
    semester: "VII",
    session: "Morning",
    university: "Bahauddin Zakariya University, Multan",
    courseCode: "MATH 461",
    courseTitle: "Fundamentals of Machine Learning",
    instructor: "Prof. Dr. Imran Javaid",
    github: "https://github.com/Parigull",
    linkedin: "https://linkedin.com/in/pari-gull-1b84642b8"
  });

  const LEARNING_OUTCOMES = [
    "Translate mathematical ideas from vectors, matrices, probability, statistics, and optimization into machine-learning procedures.",
    "Implement and compare supervised algorithms, including regression, classification, trees, and ensembles.",
    "Explore unsupervised methods including K-Means clustering and Principal Component Analysis (PCA).",
    "Evaluate models using appropriate metrics, validation strategies, baselines, and error analysis.",
    "Build interactive digital artifacts that communicate model inputs, outputs, assumptions, and limitations.",
    "Discuss data provenance, privacy, fairness, interpretability, and human oversight in applied machine learning."
  ];

  const PROJECT_PRINCIPLES = [
    {
      title: "Mathematical transparency",
      text: "Show the objective function, key equations, assumptions, and the effect of changing parameters."
    },
    {
      title: "Reproducibility",
      text: "Use deterministic examples where possible, record random seeds, and make data splits and evaluation procedures visible."
    },
    {
      title: "Responsible data use",
      text: "Distinguish synthetic examples from real observations and identify dataset sources, licences, and limitations."
    },
    {
      title: "Human-centered artifacts",
      text: "Design outputs for a defined stakeholder and measure whether the artifact supports a meaningful task."
    },
    {
      title: "Honest evaluation",
      text: "Report baselines, test metrics, uncertainty, and failure modes; do not present a classroom prototype as a validated deployment."
    }
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderAbout(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("About workspace mount element was not found.");

    const root = el("div", "about-workspace");
    root.appendChild(el("p", "lab-explanation",
      "This interactive laboratory connects the mathematical foundations of machine learning to executable algorithms, experiments, and digital artifacts. It is designed as a course learning resource: inspect the equations, change the inputs, compare outputs, and question the assumptions."));

    const profile = el("section", "lab-card profile-card");
    profile.append(el("p", "eyebrow", "STUDENT PROJECT"),
      el("h3", "", STUDENT.name),
      el("p", "lab-explanation", STUDENT.degree + " · " + STUDENT.academicPeriod + " · Semester " + STUDENT.semester + " · " + STUDENT.session));
    const details = [
      ["Roll number", STUDENT.rollNumber],
      ["University", STUDENT.university],
      ["Course", STUDENT.courseCode + " — " + STUDENT.courseTitle],
      ["Instructor", STUDENT.instructor]
    ];
    const list = el("dl", "profile-details");
    details.forEach(([label, value]) => {
      list.append(el("dt", "", label), el("dd", "", value));
    });
    profile.appendChild(list);

    const links = el("div", "profile-links");
    const github = el("a", "text-link", "GitHub profile");
    github.href = STUDENT.github;
    github.target = "_blank";
    github.rel = "noopener noreferrer";
    const linkedin = el("a", "text-link", "LinkedIn profile");
    linkedin.href = STUDENT.linkedin;
    linkedin.target = "_blank";
    linkedin.rel = "noopener noreferrer";
    links.append(github, linkedin);
    profile.appendChild(links);
    root.appendChild(profile);

    root.appendChild(el("h3", "", "Course learning outcomes"));
    const outcomes = el("ol", "learning-outcomes");
    LEARNING_OUTCOMES.forEach(outcome => outcomes.appendChild(el("li", "", outcome)));
    root.appendChild(outcomes);

    root.appendChild(el("h3", "", "Project design principles"));
    const principles = el("div", "principles-grid");
    PROJECT_PRINCIPLES.forEach(item => {
      const card = el("article", "lab-card");
      card.append(el("h4", "", item.title), el("p", "lab-explanation", item.text));
      principles.appendChild(card);
    });
    root.appendChild(principles);

    const note = el("p", "lab-explanation",
      "Academic note: this website is a learning and demonstration environment. Results depend on the data, preprocessing, assumptions, parameter settings, and validation protocol. A successful demonstration is not proof that a model is suitable for a high-stakes real-world decision.");
    root.appendChild(note);

    mount.replaceChildren(root);
    return { element: root, student: STUDENT, outcomeCount: LEARNING_OUTCOMES.length };
  }

  global.renderAbout = renderAbout;
  global.MLAbout = Object.freeze({
    render: renderAbout,
    student: STUDENT,
    learningOutcomes: LEARNING_OUTCOMES,
    principles: PROJECT_PRINCIPLES
  });
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      renderAbout,
      student: STUDENT,
      learningOutcomes: LEARNING_OUTCOMES,
      principles: PROJECT_PRINCIPLES
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
