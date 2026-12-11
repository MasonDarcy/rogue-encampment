// Guitar Hub entry point (hub/index.html): marks the page as the hub, so
// bridge.js sends every call to hub/backend.js instead of the native app,
// then starts the normal app UI.
globalThis.GNE_HUB = true;

// The receiver faceplate is laid out for a window at least ~1130 px wide (the
// bottom row of keys and knobs does not wrap). In a narrower frame, such as a
// Campfire activity next to its sidebars, scale the whole page down to fit
// instead of cutting off the right-hand side. Zoom scales vh units as well, so
// the full-height layout gets the frame's height in unzoomed pixels instead.
const DESIGN_WIDTH = 1130, DESIGN_HEIGHT = 640;
const fitStyle = document.head.appendChild(document.createElement("style"));
function fit() {
  const z = Math.min(1, innerWidth / DESIGN_WIDTH, innerHeight / DESIGN_HEIGHT);
  const zoomed = z < 0.995;
  document.documentElement.style.zoom = zoomed ? z.toFixed(3) : "";
  fitStyle.textContent = zoomed ? `.device, .shell { height: ${(innerHeight / +z.toFixed(3)).toFixed(1)}px; }` : "";
}
fit();
addEventListener("resize", fit);

await import("../js/app.js");
