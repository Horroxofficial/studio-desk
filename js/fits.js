import { FITS, CONTACT } from "./data.js";

const fitsView = document.getElementById("view-fits");

// Loop through each fit group, then loop through its frames array
fitsView.innerHTML = `
  <div class="panel panel-paper">
    <div class="panel-head">
      <div>
        <h2>FITS ARCHIVE</h2>
        <p class="sub">Brand collaborations: ${CONTACT.collabEmail}</p>
      </div>
      <a class="pill-link" href="${CONTACT.instagram}" target="_blank" rel="noreferrer">Instagram ↗</a>
    </div>

    ${FITS.map((fit) => `
      <section class="fit-group">
        <h3>${fit.group} <span>(${fit.frames.length})</span></h3>
        <p class="sub">${fit.caption}</p>
        <div class="fit-grid">
          ${fit.frames.map((src) => `
            <img src="${src}" alt="${fit.group}" loading="lazy" />
          `).join("")}
        </div>
      </section>
    `).join("")}
  </div>
`;
