// Rotary knob for the faceplate: a machined aluminium knob over a printed scale.
// Turn it by dragging up/down (Shift = fine), the mouse wheel, or the keyboard (arrows, Page keys,
// Home/End); double-click returns it to its default. Detented knobs click between labelled positions.
// While turning, onDisplay(text) lets the dial window show the value, as on a real receiver.

const SWEEP = 135;   // degrees each side of 12 o'clock

/**
 * opts: { id, label, min, max, step, value, def, format(v) -> string, detents?: [{ value, short, long }],
 *         marks?: [[value, text]], onChange(v), onDisplay(text|null), disabled?, title? }
 */
export function createKnob(opts) {
  const o = { step: 1, def: opts.min, format: (v) => String(v), ...opts };
  const det = o.detents;
  const lo = det ? 0 : o.min, hi = det ? det.length - 1 : o.max;
  let v = det ? Math.max(0, det.findIndex((d) => d.value === o.value)) : o.value;

  const el = document.createElement("div");
  el.className = "knob-unit";
  el.innerHTML = `
    <div class="knob-scale">${scaleSvg(o, lo, hi)}</div>
    <div class="knob" role="slider" tabindex="0" aria-label="${o.label}" title="${o.title ?? o.label}">
      <div class="knob-skirt"></div><div class="knob-body"><span class="knob-mark"></span></div><div class="knob-shine"></div>
    </div>
    <span class="engraved knob-label">${o.label}</span>`;
  const knob = el.querySelector(".knob"), body = el.querySelector(".knob-body"), skirt = el.querySelector(".knob-skirt");

  const text = () => (det ? det[v].long : o.format(v));
  const angle = () => -SWEEP + ((v - lo) / (hi - lo || 1)) * 2 * SWEEP;
  const draw = () => {
    body.style.transform = skirt.style.transform = `rotate(${angle()}deg)`;
    knob.setAttribute("aria-valuemin", lo); knob.setAttribute("aria-valuemax", hi);
    knob.setAttribute("aria-valuenow", v); knob.setAttribute("aria-valuetext", text());
  };
  let hideTimer = 0;
  const set = (nv, user = true) => {
    const step = det ? 1 : o.step;
    nv = Math.min(hi, Math.max(lo, Math.round(nv / step) * step));
    nv = Number(nv.toFixed(4));
    if (nv === v) return;
    v = nv;
    draw();
    if (user) {
      o.onChange?.(det ? det[v].value : v);
      o.onDisplay?.(`${o.label}  ${text()}`);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => o.onDisplay?.(null), 1200);
    }
  };
  draw();

  // drag: 180 px = full range (Shift: 5x finer); detents move one step per 22 px
  let drag = null;
  knob.addEventListener("pointerdown", (e) => {
    if (el.classList.contains("disabled")) return;
    knob.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, v, acc: 0 };
    el.classList.add("turning");
  });
  knob.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dy = drag.y - e.clientY;
    if (det) set(drag.v + Math.trunc(dy / 22));
    else set(drag.v + (dy / 180) * (hi - lo) / (e.shiftKey ? 5 : 1));
  });
  const end = () => { drag = null; el.classList.remove("turning"); };
  knob.addEventListener("pointerup", end);
  knob.addEventListener("pointercancel", end);
  knob.addEventListener("wheel", (e) => {
    if (el.classList.contains("disabled")) return;
    e.preventDefault();
    set(v + (e.deltaY < 0 ? 1 : -1) * (det ? 1 : o.step * (e.shiftKey ? 1 : 2)));
  }, { passive: false });
  knob.addEventListener("keydown", (e) => {
    if (el.classList.contains("disabled")) return;
    const s = det ? 1 : o.step, big = det ? 1 : (hi - lo) / 10;
    const k = { ArrowUp: s, ArrowRight: s, ArrowDown: -s, ArrowLeft: -s, PageUp: big, PageDown: -big }[e.key];
    if (k) { e.preventDefault(); set(v + k); }
    if (e.key === "Home") { e.preventDefault(); set(lo); }
    if (e.key === "End") { e.preventDefault(); set(hi); }
  });
  knob.addEventListener("dblclick", () => set(det ? Math.max(0, det.findIndex((d) => d.value === o.def)) : o.def));

  return {
    el,
    /** Set from outside (no onChange). */
    setValue(nv) { set(det ? Math.max(0, det.findIndex((d) => d.value === nv)) : nv, false); },
    setDisabled(d, why) { el.classList.toggle("disabled", d); knob.title = d && why ? why : o.title ?? o.label; },
  };
}

function scaleSvg(o, lo, hi) {
  // printed on the faceplate around the knob: dots for detents, ticks and min/max labels otherwise
  const cx = 50, cy = 50, r = 40;
  const pt = (a, rad) => [cx + rad * Math.sin((a * Math.PI) / 180), cy - rad * Math.cos((a * Math.PI) / 180)];
  const ang = (x) => -SWEEP + ((x - lo) / (hi - lo || 1)) * 2 * SWEEP;
  let g = "";
  if (o.detents) {
    o.detents.forEach((d, i) => {
      const [x, y] = pt(ang(i), r); g += `<circle class="ks-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6"/>`;
      if (d.short) { const [tx, ty] = pt(ang(i), r + 8); g += `<text class="ks-lbl" x="${tx.toFixed(1)}" y="${(ty + 2.5).toFixed(1)}">${d.short}</text>`; }
    });
  } else {
    for (let i = 0; i <= 10; i++) {
      const a = -SWEEP + i * 27, [x1, y1] = pt(a, r - 3), [x2, y2] = pt(a, r + (i % 5 ? 0 : 3));
      g += `<line class="ks-tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }
    for (const [val, t] of o.marks ?? []) {
      const [tx, ty] = pt(ang(val), r + 10); g += `<text class="ks-lbl" x="${tx.toFixed(1)}" y="${(ty + 2.5).toFixed(1)}">${t}</text>`;
    }
  }
  return `<svg viewBox="-6 -6 112 112" aria-hidden="true">${g}</svg>`;
}
