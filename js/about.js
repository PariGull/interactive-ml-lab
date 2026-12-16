/* About section: creator attribution and prominent profile links. */
(function (global) {
  "use strict";
  const CREATOR = Object.freeze({
    name: "Pari Gull",
    linkedin: "https://www.linkedin.com/in/pari-gull-1b84642b8",
    github: "https://github.com/Parigull"
  });
  function renderAbout(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("About workspace mount element was not found.");
    const card = document.createElement("section");
    card.className = "lab-card profile-card";
    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "CREATED BY";
    const name = document.createElement("h3");
    name.className = "profile-name";
    name.textContent = CREATOR.name;
    const description = document.createElement("p");
    description.className = "profile-description";
    description.textContent = "Machine Learning learner and developer exploring how mathematical ideas become useful, interactive tools.";
    const links = document.createElement("div");
    links.className = "profile-links";
    [
      { label: "LinkedIn Profile", href: CREATOR.linkedin, icon: "in" },
      { label: "GitHub Profile", href: CREATOR.github, icon: "⌘" }
    ].forEach(function (item) {
      const link = document.createElement("a");
      link.className = "button button-secondary profile-link";
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const icon = document.createElement("span");
      icon.className = "profile-link-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.icon;
      const labelText = document.createElement("span");
      labelText.textContent = item.label;
      link.append(icon, labelText);
      links.appendChild(link);
    });
    card.append(label, name, description, links);
    mount.replaceChildren(card);
    return { element: card, creator: CREATOR.name };
  }
  global.renderAbout = renderAbout;
  global.MLAbout = Object.freeze({ render: renderAbout, creator: CREATOR.name });
  if (typeof module !== "undefined" && module.exports) module.exports = { renderAbout, creator: CREATOR.name };
})(typeof window !== "undefined" ? window : globalThis);
