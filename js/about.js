/* About section: show the creator's name only; no academic identifiers or extra personal details. */
(function (global) {
  "use strict";
  const CREATOR_NAME = "Pari Gull";
  function renderAbout(target) {
    const mount = typeof target === "string" ? document.querySelector(target) : target;
    if (!mount) throw new Error("About workspace mount element was not found.");
    const card = document.createElement("section");
    card.className = "lab-card profile-card";
    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "CREATED BY";
    const name = document.createElement("h3");
    name.textContent = CREATOR_NAME;
    card.append(label, name);
    mount.replaceChildren(card);
    return { element: card, creator: CREATOR_NAME };
  }
  global.renderAbout = renderAbout;
  global.MLAbout = Object.freeze({ render: renderAbout, creator: CREATOR_NAME });
  if (typeof module !== "undefined" && module.exports) module.exports = { renderAbout, creator: CREATOR_NAME };
})(typeof window !== "undefined" ? window : globalThis);
