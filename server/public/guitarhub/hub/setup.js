// Guitar Hub "Audio setup": the browser's stand-in for the native app's
// Diagnostics window. Choose the input (audio interface or microphone) and its
// channel, watch the level, set the software gain and monitoring.

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let open = null;

const STYLE = `
.gh-setup { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; background: rgba(6, 2, 20, 0.72); }
.gh-setup .card { width: min(560px, 94vw); max-height: 92vh; overflow: auto; display: flex; flex-direction: column; gap: 14px; }
.gh-setup h2 { margin: 0; }
.gh-setup p { margin: 0; }
.gh-setup .row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.gh-setup select { min-width: 0; flex: 1; }
.gh-setup .meter { position: relative; height: 14px; border-radius: 4px; background: rgba(0, 0, 0, 0.45); border: 1px solid rgba(127, 248, 255, 0.25); overflow: hidden; }
.gh-setup .meter > i { position: absolute; inset: 0 auto 0 0; width: 0; background: linear-gradient(90deg, #2ee6a6, #ffe14d 75%, #ff4f6d); }
.gh-setup .meter > b { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff; left: 0; }
.gh-setup .small { font-size: 12px; opacity: 0.8; }
.gh-setup .err { color: #ff8aa0; }
`;

/** setup: the backend's audio-setup interface (devices, connect, disconnect, status, controls, setGain, setMonitor, start). */
export async function openAudioSetup(setup) {
  if (open) return;
  if (!document.getElementById("gh-setup-style")) {
    const st = document.createElement("style");
    st.id = "gh-setup-style";
    st.textContent = STYLE;
    document.head.append(st);
  }
  const root = document.createElement("div");
  root.className = "gh-setup";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Audio setup");
  root.innerHTML = `
    <div class="card">
      <h2>Audio setup</h2>
      <p>Plug your guitar into your audio interface (or use a microphone), choose it here, then press Connect.
         Your browser asks once for permission to use it. The sound stays on your PC.</p>
      <div class="field"><label for="gh-dev">Input device</label>
        <div class="row"><select id="gh-dev"></select><button class="btn" id="gh-refresh" title="Look for devices again">Refresh</button></div></div>
      <div class="field"><label for="gh-ch">Input channel</label>
        <select id="gh-ch"><option value="0">1 (left)</option><option value="1">2 (right)</option></select>
        <span class="hint small">On a two-input interface, the socket your guitar is in. With the INST switch on for that input.</span></div>
      <div class="row"><button class="btn primary" id="gh-connect">Connect</button><button class="btn" id="gh-disconnect">Disconnect</button>
        <span id="gh-state" class="small"></span></div>
      <div class="field"><label>Input level <span id="gh-level" class="small"></span></label>
        <div class="meter"><i id="gh-bar"></i><b id="gh-held"></b></div>
        <span class="hint small">Pick hard: the peaks should reach about -18 to -6 dB. Use the interface's GAIN knob first, then the software gain below.</span></div>
      <div class="field"><label for="gh-gain">Software gain: <span id="gh-gainv"></span> dB</label>
        <input type="range" id="gh-gain" min="-12" max="24" step="1"/></div>
      <div class="field"><label><input type="checkbox" id="gh-mon"/> Hear your guitar through the speakers (monitoring)</label>
        <input type="range" id="gh-mondb" min="-48" max="0" step="1"/>
        <span class="hint small">Use headphones: the browser adds some delay, and speakers near a microphone can feed back.</span></div>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="gh-close">Done</button></div>
    </div>`;
  document.body.append(root);
  const $ = (s) => root.querySelector(s);
  open = root;

  async function fillDevices() {
    let devs = [];
    try { devs = await setup.devices(); } catch { /* no media devices */ }
    const cur = setup.status().deviceId;
    $("#gh-dev").innerHTML = (devs.length ? devs : [{ deviceId: "", label: "" }]).map((d, i) =>
      `<option value="${esc(d.deviceId)}" ${d.deviceId === cur ? "selected" : ""}>${esc(d.label || (d.deviceId === "default" || !d.deviceId ? "Default input" : `Input ${i + 1}`))}</option>`).join("");
  }
  function refresh() {
    const s = setup.status(), c = setup.controls();
    $("#gh-state").innerHTML = s.connected ? `Connected: ${esc(s.device)} &middot; ${Math.round(s.sampleRate / 100) / 10} kHz`
      : s.error ? `<span class="err">${esc(s.error)}</span>` : s.state === "Connected" ? "Connected - click anywhere to start the sound" : esc(s.state);
    $("#gh-disconnect").disabled = !s.connected && s.state !== "Connected";
    $("#gh-ch").value = String(s.channel ?? 0);
    $("#gh-ch").disabled = (s.channels ?? 0) < 2 && s.connected;
    if (document.activeElement !== $("#gh-gain")) $("#gh-gain").value = c.gainDb;
    $("#gh-gainv").textContent = (c.gainDb > 0 ? "+" : "") + c.gainDb;
    $("#gh-mon").checked = c.monitorOn;
    $("#gh-mon").disabled = !c.monitorAvailable;
    if (document.activeElement !== $("#gh-mondb")) $("#gh-mondb").value = c.monitorDb;
  }
  const pct = (db) => Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
  const timer = setInterval(() => {
    const s = setup.status(), m = s.meter;
    const live = s.connected && m?.running;
    $("#gh-bar").style.width = `${live ? pct(m.peakDb) : 0}%`;
    $("#gh-held").style.left = `${live ? pct(m.heldDb) : 0}%`;
    $("#gh-level").textContent = live ? `peak ${m.heldDb.toFixed(0)} dB - ${m.quality}` : "";
  }, 50);

  $("#gh-refresh").onclick = fillDevices;
  $("#gh-connect").onclick = async () => {
    $("#gh-connect").disabled = true;
    await setup.connect($("#gh-dev").value, +$("#gh-ch").value);
    $("#gh-connect").disabled = false;
    await fillDevices();   // labels appear once the browser has permission
    refresh();
  };
  $("#gh-disconnect").onclick = () => { setup.disconnect(); refresh(); };
  $("#gh-ch").onchange = async () => { if (setup.status().connected) await setup.connect($("#gh-dev").value, +$("#gh-ch").value); refresh(); };
  $("#gh-gain").oninput = () => { setup.setGain(+$("#gh-gain").value); refresh(); };
  $("#gh-mon").onchange = () => { setup.setMonitor($("#gh-mon").checked, +$("#gh-mondb").value); refresh(); };
  $("#gh-mondb").oninput = () => { setup.setMonitor($("#gh-mon").checked, +$("#gh-mondb").value); refresh(); };
  const close = () => { clearInterval(timer); root.remove(); open = null; document.removeEventListener("keydown", onKey); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $("#gh-close").onclick = close;
  root.addEventListener("click", (e) => { if (e.target === root) close(); });

  await setup.start();
  await fillDevices();
  refresh();
  $("#gh-connect").focus();
}
