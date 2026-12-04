const types = ["Customer Pay", "Warranty", "Internal"];
const dates = [
  "2026-11-30",
  "2026-12-01",
  "2026-12-02",
  "2026-12-03",
  "2026-12-04",
];

//testing data map

const seed = [];

// end of testing data map

let state = JSON.parse(localStorage.getItem("baylog-v1") || "null") || {
  records: seed,
  rate: 32,
  clock: 40,
};
let draft, index;
const app = document.getElementById("app");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const sum = (ls) => ls.reduce((s, l) => s + (Number(l.h) || 0), 0);
const fmt = (n) => n.toFixed(1);
const save = () => localStorage.setItem("baylog-v1", JSON.stringify(state));
const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
function show(tab) {
  const all = state.records.flatMap((r) => r.lines),
    total = sum(all),
    paid = sum(all.filter((l) => l.paid));
  if (tab === "home")
    app.innerHTML = `<h2>Performance dashboard</h2><section><small>All logged flagged hours</small><div class="big">${fmt(total)} hrs</div><p>${state.clock > 0 ? fmt((total / state.clock) * 100) + "%" : "—"} efficiency · ${state.clock} clock hours</p></section><div class="grid"><section><small>Projected gross</small><h2>${money(total * state.rate)}</h2></section><section><small>Repair orders</small><h2>${state.records.length}</h2></section></div><section><h3>Labor breakdown</h3>${types
      .map((t, i) => {
        let n = sum(all.filter((l) => l.type === t));
        return `<div class="row"><span>${t}</span><b>${fmt(n)} h</b></div><div class="track"><div class="fill" style="width:${total ? (n / total) * 100 : 0}%;background:${["#38bdf8", "#a78bfa", "#fbbf24"][i]}"></div></div>`;
      })
      .join("")}</section><section><h3>Daily completed hours</h3>${[
      ...new Set(all.map((l) => l.done).filter(Boolean)),
    ]
      .sort()
      .map((d) => {
        let n = sum(all.filter((l) => l.done === d));
        return `<div class="row"><span>${esc(d)}</span><b>${fmt(n)} h</b></div><div class="track"><div class="fill" style="width:${total ? (n / total) * 100 : 0}%"></div></div>`;
      })
      .join(
        "",
      )}</section><section>Paid: ${fmt(paid)} h · Unpaid: ${fmt(total - paid)} h</section><button class="primary" onclick="edit(-1)">+ New repair order</button>`;
  if (tab === "log")
    app.innerHTML =
      "<h2>Repair order log</h2>" +
      state.records
        .map(
          (r, i) =>
            `<article><div class="row"><b>RO #${esc(r.ro)}</b><b>${fmt(sum(r.lines))} h</b></div><small>In: ${esc(r.date)} · Out: ${esc(r.out || "Open")}</small>${r.lines.map((l) => `<div class="line"><div class="row"><b>Line ${esc(l.n)} · ${esc(l.type)}</b><b>${fmt(Number(l.h))} h</b></div><small>${esc(l.desc)} · ${l.paid ? "Paid" : "Unpaid"}</small></div>`).join("")}<p><button onclick="edit(${i})">Edit RO</button></p></article>`,
        )
        .join("");
  if (tab === "settings")
    app.innerHTML = `<h2>Settings</h2><section><label>Flat rate ($/hour)</label><input type="number" min="0" value="${state.rate}" onchange="setting('rate',this.value)"><label>Clock hours (same period as records)</label><input type="number" min="0" value="${state.clock}" onchange="setting('clock',this.value)"></section><button onclick="exportData()">Export JSON backup</button>`;
  const resetBtn = document.createElement("button");
  resetBtn.textContent = "Reset All Data";
  resetBtn.style.backgroundColor = "#dc2626";
  resetBtn.style.color = "white";
  resetBtn.style.marginTop = "12px";

  resetBtn.onclick = () => {
    if (confirm("Permanently delete all saved records and settings?")) {
      localStorage.removeItem("baylog-v1");
      location.reload();
    }
  };

  app.appendChild(resetBtn);
}
function setting(k, v) {
  if (Number.isFinite(+v) && +v >= 0) {
    state[k] = +v;
    save();
  }
}
function edit(i) {
  index = i;
  draft =
    i < 0
      ? {
          ro: "",
          date: new Date().toLocaleDateString("en-CA"),
          out: "",
          lines: [
            { n: 1, type: types[0], h: "", desc: "", done: "", paid: "" },
          ],
        }
      : JSON.parse(JSON.stringify(state.records[i]));
  if (i < 0) {
    const d = new Date();
    draft.date = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  render();
}
function field(label, key, type = "text") {
  return `<label>${label}</label><input type="${type}" value="${esc(draft[key])}" oninput="draft['${key}']=this.value">`;
}
function lf(i, label, key, type = "text") {
  return `<label>${label}</label><input type="${type}" ${type === "number" ? 'min="0" step="any"' : ""} value="${esc(draft.lines[i][key])}" oninput="update(${i},'${key}',this.value)">`;
}
function render() {
  app.innerHTML = `<h2>${index < 0 ? "New" : "Edit"} repair order</h2><section>${field("RO number", "ro")}<div class="grid"><div>${field("Date in", "date", "date")}</div><div>${field("Date out", "out", "date")}</div></div></section>${draft.lines.map((l, i) => `<section><div class="row"><b>Labor line</b><button onclick="removeLine(${i})">Remove</button></div><div class="grid"><div>${lf(i, "Line number", "n", "number")}</div><div>${lf(i, "Flagged hours", "h", "number")}</div></div><label>Pay type</label><select onchange="update(${i},'type',this.value)">${types.map((t) => `<option ${t === l.type ? "selected" : ""}>${t}</option>`).join("")}</select>${lf(i, "Description (optional)", "desc")}<div class="grid"><div>${lf(i, "Date completed", "done", "date")}</div><div>${lf(i, "Date paid", "paid", "date")}</div></div></section>`).join("")}<button onclick="addLine()">+ Add labor line</button><section id="summary"></section><p id="error" role="alert"></p><button class="primary" onclick="submitRO()">Save repair order</button>`;
  summary();
}
function update(i, k, v) {
  draft.lines[i][k] = v;
  summary();
}
function summary() {
  document.getElementById("summary").innerHTML =
    types
      .map(
        (t) =>
          `<div class="row">${t}<b>${fmt(sum(draft.lines.filter((l) => l.type === t)))} h</b></div>`,
      )
      .join("") + `<div class="big">${fmt(sum(draft.lines))} h total</div>`;
}
function addLine() {
  draft.lines.push({
    n: Math.max(0, ...draft.lines.map((l) => +l.n || 0)) + 1,
    type: types[0],
    h: "",
    desc: "",
    done: "",
    paid: "",
  });
  render();
}
function removeLine(i) {
  if (draft.lines.length > 1) {
    draft.lines.splice(i, 1);
    render();
  }
}
function submitRO() {
  const fail = (m) => (document.getElementById("error").textContent = m);
  draft.ro = draft.ro.trim();
  if (!draft.ro || !draft.date) return fail("Enter an RO number and date in.");
  if (state.records.some((r, i) => i !== index && r.ro === draft.ro))
    return fail("RO number already exists.");
  if (
    draft.lines.some(
      (l) =>
        !Number.isInteger(+l.n) ||
        +l.n < 1 ||
        String(l.h).trim() === "" ||
        !Number.isFinite(+l.h) ||
        +l.h < 0,
    ) ||
    new Set(draft.lines.map((l) => +l.n)).size !== draft.lines.length
  )
    return fail("Use unique positive line numbers and valid hours.");
  if (index < 0) state.records.push(draft);
  else state.records[index] = draft;
  save();
  show("log");
}
function exportData() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
  );
  a.download = "baylog-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
show("home");
