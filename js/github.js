import { CONTACT, EXPERIENCE, STOPS } from "./data.js";

const buildsView = document.getElementById("view-builds");
const infoView = document.getElementById("view-info");

// Live GitHub repos
async function loadRepos() {
  const url = `https://api.github.com/users/${CONTACT.githubUser}/repos?sort=updated&per_page=10`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("GitHub API unavailable");
    const repos = await res.json();
    // Filter out any repo containing "hemit" (case-insensitive)
    return repos.filter((r) => !/hermit/i.test(r.name));
  } catch {
    return [];
  }
}

async function renderBuilds() {
  const repos = await loadRepos();

  buildsView.innerHTML = `
    <div class="panel panel-dark">
      <div class="panel-head">
        <h2>BUILDS & EXPERIENCE</h2>
        <a class="pill-link" href="https://github.com/${CONTACT.githubUser}" target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>

      <h3 class="section-label">RECENT REPOS</h3>
      <div class="repo-list">
        ${repos.length
          ? repos.map((r) => `
              <a class="repo-row" href="${r.html_url}" target="_blank" rel="noreferrer">
                <span>${r.name}</span>
                <span class="muted">${r.language || "Code"} ↗</span>
              </a>
            `).join("")
          : `<p class="muted">Could not load GitHub repos right now.</p>`}
      </div>

      <h3 class="section-label">EXPERIENCE</h3>
      <div class="exp-list">
        ${EXPERIENCE.map((item) => `
          <details class="exp-row">
            <summary>
              <span>${item.org}</span>
              <span class="muted">${item.dates}</span>
            </summary>
            <div class="exp-body">
              <p class="muted">${item.location}</p>
              ${item.roles.map((role) => `
                <div class="exp-role">
                  <strong>${role.title}</strong> · <span class="muted">${role.dates}</span>
                  <ul>${role.points.map((pt) => `<li>${pt}</li>`).join("")}</ul>
                </div>
              `).join("")}
            </div>
          </details>
        `).join("")}
      </div>
    </div>
  `;
}

renderBuilds();

// Info
infoView.innerHTML = `
  <div class="panel panel-dark">
    <h2>ERIMINUOLUWA OROLUGBAGBE</h2>
    <p class="sub">Goes by Eri · Honours Computer Science (CO-OP), uOttawa</p>
    <p class="sub">${STOPS.map((s) => `${s.code} (${s.tag})`).join(" → ")}</p>

    <div class="repo-list">
      <a class="repo-row" href="mailto:${CONTACT.collabEmail}"><span>Brand Collabs</span><span class="muted">${CONTACT.collabEmail}</span></a>
      <a class="repo-row" href="mailto:${CONTACT.techEmail}"><span>Tech / Co-op</span><span class="muted">${CONTACT.techEmail}</span></a>
      <a class="repo-row" href="${CONTACT.linkedin}" target="_blank" rel="noreferrer"><span>LinkedIn</span><span class="muted">↗</span></a>
      <a class="repo-row" href="${CONTACT.instagram}" target="_blank" rel="noreferrer"><span>Instagram</span><span class="muted">↗</span></a>
      <a class="repo-row" href="${CONTACT.pinterest}" target="_blank" rel="noreferrer"><span>Pinterest</span><span class="muted">↗</span></a>
    </div>
  </div>
`;
