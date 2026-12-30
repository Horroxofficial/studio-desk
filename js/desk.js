import { STOPS, FITS } from "./data.js";

// View switcher
const buttons = document.querySelectorAll(".switcher button");
const views = document.querySelectorAll(".view");

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.view;

    buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
    views.forEach((v) => v.classList.toggle("is-active", v.id === `view-${target}`));
  });
});

// Live city clocks using each timezone
const clocksEl = document.getElementById("city-clocks");

function renderClocks() {
  const now = new Date();
  clocksEl.innerHTML = STOPS.map((stop) => {
    const time = new Intl.DateTimeFormat("en-CA", {
      timeZone: stop.zone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);
    return `<span>${stop.code} ${time}</span>`;
  }).join("");
}

renderClocks();
setInterval(renderClocks, 1000);

// Draggable prints 
const stage = document.getElementById("print-stage");
let topZ = 1;

FITS.forEach((fit) => {
  const card = document.createElement("figure");
  card.className = "print";
  card.style.left = `${fit.x}%`;
  card.style.top = `${fit.y}%`;
  card.style.transform = `rotate(${fit.rot}deg)`;

  card.innerHTML = `
    <img src="${fit.src}" alt="${fit.group}" draggable="false" />
    <figcaption>${fit.group}</figcaption>
  `;

  makeDraggable(card);
  stage.appendChild(card);
});

function makeDraggable(el) {
  let startX, startY, origLeft, origTop;

  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = ++topZ;
    startX = e.clientX;
    startY = e.clientY;
    origLeft = el.offsetLeft;
    origTop = el.offsetTop;
  });

  el.addEventListener("pointermove", (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    el.style.left = `${origLeft + (e.clientX - startX)}px`;
    el.style.top = `${origTop + (e.clientY - startY)}px`;
  });
}
