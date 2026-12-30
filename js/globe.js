import * as THREE from "https://esm.sh/three@0.170.0";
import { STOPS } from "./data.js";

const container = document.getElementById("globe-stage");

// Scene, camera, renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.z = 3.2;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Keep canvas when window resizes
function resize() {
  const { clientWidth: w, clientHeight: h } = container;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
resize();
window.addEventListener("resize", resize);

// Globe group
const globe = new THREE.Group();
scene.add(globe);

const R = 1;
globe.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(R, 36, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    })
  )
);

// Convert lat/lon degrees to 3D sphere coordinates
function latLonToVec3(lat, lon, radius = R) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Add stop markers
const points = STOPS.map((s) => latLonToVec3(s.lat, s.lon, R * 1.01));
const markerGeo = new THREE.SphereGeometry(0.032, 16, 16);
const markerMat = new THREE.MeshBasicMaterial({ color: 0xd9f94f });

points.forEach((p) => {
  const dot = new THREE.Mesh(markerGeo, markerMat);
  dot.position.copy(p);
  globe.add(dot);
});

// Curved flight arcs: LOS -> YQR -> YOW
function buildArc(start, end) {
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const lift = 1 + start.distanceTo(end) * 0.25;
  mid.normalize().multiplyScalar(R * lift);
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

const arc1 = buildArc(points[0], points[1]); // LOS -> YQR
const arc2 = buildArc(points[1], points[2]); // YQR -> YOW

[arc1, arc2].forEach((curve) => {
  const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xd9f94f, transparent: true, opacity: 0.85 });
  globe.add(new THREE.Line(lineGeo, lineMat));
});

// Animated plane dot gliding along both arcs
const plane = new THREE.Mesh(
  new THREE.SphereGeometry(0.024, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
);
globe.add(plane);

// Drag to spin
let dragging = false;
let prevX = 0;
let prevY = 0;
container.addEventListener("pointerdown", (e) => { dragging = true; prevX = e.clientX; prevY = e.clientY; });
window.addEventListener("pointerup", () => { dragging = false; });
window.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  globe.rotation.y += (e.clientX - prevX) * 0.008;
  globe.rotation.x = Math.max(-1.1, Math.min(1.1, globe.rotation.x + (e.clientY - prevY) * 0.008));
  prevX = e.clientX;
  prevY = e.clientY;
});

// Orient toward the Atlantic / North America
globe.rotation.y = 1.6;
globe.rotation.x = 0.45;

// Animation
let t = 0;
function animate() {
  requestAnimationFrame(animate);
  if (!dragging) globe.rotation.y += 0.002;
  t = (t + 0.003) % 2;
  const pos = t < 1 ? arc1.getPoint(t) : arc2.getPoint(t - 1);
  plane.position.copy(pos);
  renderer.render(scene, camera);
}
animate();
