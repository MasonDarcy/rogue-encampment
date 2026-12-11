// TAB Library: import the user's own TAB files, then browse, search, tag and delete them.
// Files are read here; Guitar Pro / MusicXML / alphaTex are converted with alphaTab (importers.js),
// PDF TAB with pdf.js (pdftab.js), text TAB is parsed natively. The app validates and stores every
// song (SongLibrary).

import { call } from "./bridge.js";
import { icons } from "./icons.js";
import { ACCEPT, FORMATS, extOf, readScore, scoreToSong } from "./importers.js";
import { readPdfTab } from "./pdftab.js";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const FORMAT_NAMES = { gp3: "Guitar Pro 3", gp4: "Guitar Pro 4", gp5: "Guitar Pro 5", gpx: "Guitar Pro 6", gp: "Guitar Pro 7+",
  musicxml: "MusicXML", xml: "MusicXML", mxl: "MusicXML", alphatex: "alphaTex", atex: "alphaTex", ascii: "Text TAB", pdf: "PDF TAB" };

export async function renderLibrary(root) {
  root.innerHTML = `
    <div class="page-head">
      <h1>TAB Library</h1>
      <p>Import TAB files you own or wrote yourself. Songs are converted once and kept on this computer; nothing is uploaded.</p>
    </div>
    <div class="card drop" id="l-drop">
      <div class="row" style="justify-content: space-between">
        <div class="row">
          <button class="btn primary" id="l-import">${icons.upload}Import TAB files</button>
          <input type="file" id="l-file" accept="${ACCEPT}" multiple hidden />
          <span class="hint">or drop files here &middot; Guitar Pro 3&ndash;8 (.gp3 .gp4 .gp5 .gpx .gp), MusicXML, alphaTex, text TAB (.txt .tab), PDF TAB (.pdf)</span>
        </div>
        <input type="search" id="l-search" placeholder="Search title, artist, tag" aria-label="Search the library" />
      </div>
      <div id="l-report"></div>
    </div>
    <div id="l-list" class="song-list"></div>
    <p class="hint" id="l-folder"></p>`;

  const list = root.querySelector("#l-list");
  const report = root.querySelector("#l-report");
  let songs = [];

  const refresh = async () => { songs = (await call("listSongs")) ?? []; draw(); };
  const draw = () => {
    const q = root.querySelector("#l-search").value.trim().toLowerCase();
    const shown = songs.filter((s) => !q || [s.title, s.artist, s.sourceFile, ...(s.tags ?? [])].join(" ").toLowerCase().includes(q));
    if (!songs.length) {
      list.innerHTML = `<div class="card empty">${icons.library}<h2>Your library is empty</h2>
        <p>Import a Guitar Pro, PDF or text TAB file to start, then press Play on a song to practise along with it.</p></div>`;
      return;
    }
    list.innerHTML = shown.length ? shown.map(songCard).join("") : `<p class="hint">No songs match &ldquo;${esc(q)}&rdquo;.</p>`;
  };

  const importFiles = async (files) => {
    const lines = [];
    for (const file of files) {
      const ext = extOf(file.name);
      const kind = FORMATS[ext];
      try {
        if (!kind) { lines.push(["bad", `${file.name}: not a supported TAB file.`]); continue; }
        let r, readerWarnings = [];
        if (kind === "ascii") r = await call("importAscii", await file.text(), file.name);
        else if (kind === "pdf") {
          const { song, warnings } = await readPdfTab(await file.arrayBuffer(), file.name);
          readerWarnings = warnings;
          r = await call("importSong", JSON.stringify(song), file.name);
        } else {
          const data = kind === "alphatex" ? await file.text() : await file.arrayBuffer();
          const score = await readScore(ext, data);
          const song = scoreToSong(score, file.name, ext === "atex" ? "alphatex" : ext);
          if (!song.tracks.length) { lines.push(["bad", `${file.name}: no guitar tracks with TAB (only drums, vocals or notation?).`]); continue; }
          r = await call("importSong", JSON.stringify(song), file.name);
        }
        if (r?.ok) {
          const s = r.summary;
          lines.push(["ok", `${esc(file.name)}: imported "${esc(s.title || file.name)}" &ndash; ${s.tracks.length} track${s.tracks.length === 1 ? "" : "s"}, ${s.measures} bars.`]);
          for (const w of [...readerWarnings, ...(r.warnings ?? [])]) lines.push(["warn", `${esc(file.name)}: ${esc(w)}`]);
        } else lines.push(["bad", r?.error ? esc(r.error) : `${esc(file.name)}: import failed.`]);
      } catch (e) {
        lines.push(["bad", `${esc(file.name)}: could not be read (${esc(e.message || e)}).`]);
      }
    }
    report.innerHTML = `<ul class="import-report">${lines.map(([k, t]) =>
      `<li class="${k}">${k === "ok" ? "&#10003;" : k === "warn" ? "!" : "&#10007;"} ${t}</li>`).join("")}</ul>`;
    await refresh();
  };

  root.querySelector("#l-import").onclick = () => root.querySelector("#l-file").click();
  root.querySelector("#l-file").onchange = (e) => { importFiles([...e.target.files]); e.target.value = ""; };
  root.querySelector("#l-search").oninput = draw;
  const drop = root.querySelector("#l-drop");
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); importFiles([...e.dataTransfer.files]); });

  list.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = b.closest("[data-id]").dataset.id;
    const song = songs.find((s) => s.id === id);
    if (b.dataset.act === "delete") {
      if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Click again to delete"; setTimeout(() => { b.dataset.armed = ""; b.textContent = "Delete"; }, 3000); return; }
      await call("deleteSong", id);
      await refresh();
    } else if (b.dataset.act === "untag") {
      await call("setSongTags", id, song.tags.filter((t) => t !== b.dataset.tag));
      await refresh();
    }
  });
  list.addEventListener("keydown", async (e) => {
    const input = e.target.closest("input[data-act='tag']");
    if (!input || e.key !== "Enter" || !input.value.trim()) return;
    const id = input.closest("[data-id]").dataset.id;
    const song = songs.find((s) => s.id === id);
    await call("setSongTags", id, [...(song.tags ?? []), input.value.trim()]);
    await refresh();
  });

  const folder = await call("getLibraryFolder");
  if (folder) root.querySelector("#l-folder").textContent = `Stored in ${folder}`;
  await refresh();
}

function songCard(s) {
  if (s.error) return `<div class="card song" data-id="${esc(s.id)}"><b>${esc(s.id)}</b><p>Could not read this song: ${esc(s.error)}</p>
    <div class="row"><button class="btn" data-act="delete">Delete</button></div></div>`;
  const tracks = (s.tracks ?? []).map((t) => `<li><b>${esc(t.name)}</b> &middot; ${t.strings} strings (${t.tuning.map(esc).join(" ")})${t.capo ? ` &middot; capo ${t.capo}` : ""} &middot; ${t.notes} notes</li>`).join("");
  return `
    <article class="card song" data-id="${esc(s.id)}">
      <div class="song-head">
        <div>
          <h2>${esc(s.title || s.sourceFile)}</h2>
          <div class="song-meta">${esc(s.artist || "Unknown artist")} &middot; ${mmss(s.durationSec || 0)} &middot; ${Math.round(s.bpm)} bpm${s.tempoChanges > 0 ? " (changes)" : ""} &middot; ${s.measures} bars</div>
        </div>
        <span class="chip ready">${esc(FORMAT_NAMES[s.sourceFormat] || s.sourceFormat)}</span>
      </div>
      <ul class="song-tracks">${tracks}</ul>
      ${s.sections?.length ? `<div class="song-meta">Sections: ${s.sections.slice(0, 12).map(esc).join(" &middot; ")}${s.sections.length > 12 ? " &hellip;" : ""}</div>` : ""}
      <div class="row tags">
        ${(s.tags ?? []).map((t) => `<button class="tag" data-act="untag" data-tag="${esc(t)}" title="Remove tag">${esc(t)} &times;</button>`).join("")}
        <input data-act="tag" class="tag-input" placeholder="+ tag (Enter)" maxlength="40" aria-label="Add a tag" />
      </div>
      <div class="row song-actions">
        <button class="btn primary" data-go="#/song/${encodeURIComponent(s.id)}">Open</button>
        <button class="btn" data-go="#/play/${encodeURIComponent(s.id)}">&#9654; Play along</button>
        <span class="hint">From ${esc(s.sourceFile)}</span>
        <span class="spacer" style="flex:1"></span>
        <button class="btn" data-act="delete">Delete</button>
      </div>
    </article>`;
}
