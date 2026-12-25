// Interactive charts for the project page. Plain SVG, no external libraries; data in data/results.js.
(function () {
  "use strict";
  const R = window.RESULTS;
  const NS = "http://www.w3.org/2000/svg";
  const C = {
    blue: "#2f4fae", red: "#c0442f", green: "#1f8a70", amber: "#b7791f",
    grey: "#b8bfcc", ink: "#1c2230", ink2: "#4a5263", line: "#e2e5ec", muted: "#7a8293"
  };

  // ---------- helpers ----------
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, attrs) {
    const t = el("text", Object.assign({ x: x, y: y, "font-size": 12, fill: C.ink2 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function svgFor(container, height) {
    container.innerHTML = "";
    const w = Math.max(container.clientWidth, 300);
    const svg = el("svg", { viewBox: "0 0 " + w + " " + height, width: "100%", height: height, role: "img" }, container);
    return { svg: svg, w: w };
  }
  const tip = document.getElementById("tooltip");
  function hover(node, html) {
    const show = (ev) => {
      tip.innerHTML = html;
      tip.classList.add("show");
      const x = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const y = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const r = tip.getBoundingClientRect();
      tip.style.left = Math.min(x + 14, window.innerWidth - r.width - 8) + "px";
      tip.style.top = Math.max(y - r.height - 12, 8) + "px";
    };
    node.addEventListener("mousemove", show);
    node.addEventListener("touchstart", show, { passive: true });
    node.addEventListener("mouseleave", () => tip.classList.remove("show"));
  }
  document.addEventListener("touchstart", (e) => {
    if (!e.target.closest || !e.target.closest(".bar-rect, .seg-rect")) tip.classList.remove("show");
  }, { passive: true });
  function fmt(v, d) { return (v > 0 ? "+" : v < 0 ? "\u2212" : "") + Math.abs(v).toFixed(d == null ? 1 : d); }
  function segGroup(attr, onChange) {
    const btns = document.querySelectorAll("[data-" + attr + "]");
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => x.classList.toggle("active", x === b));
      onChange(b.dataset[attr]);
    }));
  }

  // ---------- tabs ----------
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => { x.classList.toggle("active", x === t); x.setAttribute("aria-selected", x === t); });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      const on = p.id === "panel-" + t.dataset.tab;
      p.hidden = !on;
      p.classList.toggle("active", on);
    });
    redraw();
  }));

  // ---------- E1: stacked bar of the 607 wrong answers ----------
  let e1Mode = "types";
  const e1Colors = {
    types: [C.red, C.amber, C.blue, C.grey, "#d9dde5"],
    origin: [C.red, "#e08b7a", C.grey]
  };
  function drawE1() {
    const box = document.getElementById("e1-chart");
    if (!box || box.offsetParent === null) return;
    const data = e1Mode === "types" ? R.e1Types : R.e1Origin;
    const cols = e1Colors[e1Mode];
    const { svg, w } = svgFor(box, 86);
    const total = data.reduce((s, d) => s + d.count, 0);
    let x = 0;
    data.forEach((d, i) => {
      const bw = (d.count / total) * w;
      const r = el("rect", { x: x, y: 8, width: Math.max(bw - 2, 1), height: 46, rx: 4, fill: cols[i], class: "seg-rect" }, svg);
      hover(r, "<b>" + d.label + "</b><br>" + d.count + " of " + total + " (" + d.share.toFixed(1) + "%)" + (d.note ? "<br><span style='opacity:.8'>" + d.note + "</span>" : ""));
      if (bw > 54) {
        text(svg, x + bw / 2, 37, d.share.toFixed(1) + "%", { "text-anchor": "middle", fill: i === cols.length - 1 && e1Mode === "types" ? C.ink : "#fff", "font-weight": 700, "font-size": 13 });
      }
      x += bw;
    });
    text(svg, 0, 76, "0", { fill: C.muted, "font-size": 11 });
    text(svg, w, 76, total + " wrong answers", { fill: C.muted, "font-size": 11, "text-anchor": "end" });
    const lg = document.getElementById("e1-legend");
    lg.innerHTML = data.map((d, i) => "<span><i style='background:" + cols[i] + "'></i>" + d.label + " &middot; " + d.count + "</span>").join("");
    document.getElementById("e1-note").textContent = e1Mode === "types"
      ? "From recomputing all 2,101 equations in the wrong responses: only 90 (4.3%) were miscalculated. About 80 of the 125 intrusions (13% of wrong answers) are beyond chance."
      : "125 of the 607 wrong answers (20.6%) are numbers from the problem, against 7.4% expected by chance (permutation test, p = 0.002).";
  }
  segGroup("e1", (m) => { e1Mode = m; drawE1(); });

  // ---------- E4: horizontal bars ----------
  let e4Mode = "acc";
  const e4Notes = {
    acc: "Accuracy with 95% Wilson interval. The similar and length-matched sentences carry the same number; only resemblance differs.",
    used: "Share of solutions in which the distractor number appears next to an arithmetic operator or an equals sign. The baseline row counts coincidental use of the same number.",
    mentioned: "Share of solutions in which the distractor number appears as a standalone number."
  };
  function drawE4() {
    const box = document.getElementById("e4-chart");
    if (!box || box.offsetParent === null) return;
    const rowH = 40, top = 6, H = top + R.e4.length * rowH + 26;
    const { svg, w } = svgFor(box, H);
    const labelW = Math.min(215, w * 0.42), right = 54;
    const max = e4Mode === "acc" ? 60 : 70;
    const sx = (v) => labelW + (v / max) * (w - labelW - right);
    for (let g = 0; g <= max; g += 10) {
      el("line", { x1: sx(g), x2: sx(g), y1: top, y2: H - 22, stroke: C.line }, svg);
      text(svg, sx(g), H - 6, g + "%", { "text-anchor": "middle", fill: C.muted, "font-size": 11 });
    }
    R.e4.forEach((d, i) => {
      const y = top + i * rowH;
      const v = d[e4Mode];
      const col = i === 0 ? C.grey : i === 4 ? C.amber : d.highlight ? C.red : C.blue;
      text(svg, labelW - 10, y + rowH / 2 + 4, w < 520 ? d.short : d.label.replace(" (from a training problem)", ""), { "text-anchor": "end", "font-size": 12.5, fill: C.ink });
      const r = el("rect", { x: sx(0), y: y + 8, width: Math.max(sx(v) - sx(0), 1), height: rowH - 16, rx: 4, fill: col, class: "bar-rect" }, svg);
      let tipHtml = "<b>" + d.label + "</b><br>Accuracy " + d.acc + "% (" + d.lo + "\u2013" + d.hi + ")<br>Number mentioned " + d.mentioned + "%<br>Used in a calculation " + d.used + "%";
      hover(r, tipHtml);
      if (e4Mode === "acc") {
        el("line", { x1: sx(d.lo), x2: sx(d.hi), y1: y + rowH / 2, y2: y + rowH / 2, stroke: C.ink, "stroke-width": 1.5 }, svg);
        el("line", { x1: sx(d.lo), x2: sx(d.lo), y1: y + rowH / 2 - 5, y2: y + rowH / 2 + 5, stroke: C.ink, "stroke-width": 1.5 }, svg);
        el("line", { x1: sx(d.hi), x2: sx(d.hi), y1: y + rowH / 2 - 5, y2: y + rowH / 2 + 5, stroke: C.ink, "stroke-width": 1.5 }, svg);
      }
      text(svg, (e4Mode === "acc" ? sx(d.hi) : sx(v)) + 6, y + rowH / 2 + 4, v.toFixed(1) + "%", { "font-weight": 700, fill: C.ink, "font-size": 12 });
    });
    document.getElementById("e4-note").textContent = e4Notes[e4Mode];
  }
  segGroup("e4", (m) => { e4Mode = m; drawE4(); });

  // seeds table
  (function () {
    const tb = document.querySelector("#seeds-table tbody");
    tb.innerHTML = R.seeds.map((d, i) =>
      "<tr" + (i === 3 ? " class='highlight'" : "") + "><td>" + d.label + "</td>" +
      d.s.map((v) => "<td class='num'>" + v.toFixed(1) + "</td>").join("") +
      "<td class='num'>" + d.acc + "</td><td class='num'>" + d.used + "</td></tr>").join("");
  })();

  // ---------- Remedies: diverging bars ----------
  let remMode = "sim";
  const famCol = { Instruction: C.blue, "Few-shot": C.amber, Filter: C.green };
  function drawRem() {
    const box = document.getElementById("rem-chart");
    if (!box) return;
    const data = R.remedies.slice(1);
    const rowH = 36, top = 4, H = top + data.length * rowH + 28;
    const { svg, w } = svgFor(box, H);
    const labelW = Math.min(210, w * 0.4), right = 60;
    const lo = -20, hi = 12;
    const sx = (v) => labelW + ((v - lo) / (hi - lo)) * (w - labelW - right);
    for (let g = -20; g <= hi; g += 5) {
      el("line", { x1: sx(g), x2: sx(g), y1: top, y2: H - 24, stroke: g === 0 ? C.ink2 : C.line, "stroke-width": g === 0 ? 1.2 : 1 }, svg);
      text(svg, sx(g), H - 8, (g > 0 ? "+" : g < 0 ? "\u2212" : "") + Math.abs(g), { "text-anchor": "middle", fill: C.muted, "font-size": 11 });
    }
    data.forEach((d, i) => {
      const y = top + i * rowH;
      const v = remMode === "sim" ? d.simDelta : d.cleanDelta;
      const p = remMode === "sim" ? d.p : d.cleanP;
      const sig = p.indexOf("<") === 0 || parseFloat(p) < 0.05;
      text(svg, labelW - 10, y + rowH / 2 + 4, d.label, { "text-anchor": "end", "font-size": 12.5, fill: C.ink });
      const x0 = sx(Math.min(0, v)), x1 = sx(Math.max(0, v));
      const r = el("rect", { x: x0, y: y + 7, width: Math.max(x1 - x0, 1.5), height: rowH - 14, rx: 3, fill: famCol[d.family], opacity: sig ? 1 : 0.35, class: "bar-rect" }, svg);
      hover(r, "<b>" + d.label + "</b> (" + d.family.toLowerCase() + ")<br>" +
        "Similar distractor: " + d.simAcc + "% (" + fmt(d.simDelta) + " pp, p " + (d.p.indexOf("<") === 0 ? d.p : "= " + d.p) + ")<br>" +
        "Used in a calculation: " + d.used + "%<br>Gap recovered: " + d.gap + "%<br>" +
        "No distractor: " + d.cleanAcc + "% (" + fmt(d.cleanDelta) + " pp, p " + (d.cleanP.indexOf("<") === 0 ? d.cleanP : "= " + d.cleanP) + ")");
      const lx = v >= 0 ? x1 + 6 : x0 - 6;
      text(svg, lx, y + rowH / 2 + 4, fmt(v), { "text-anchor": v >= 0 ? "start" : "end", "font-weight": 700, "font-size": 12, fill: C.ink });
    });
    document.getElementById("rem-title").textContent = remMode === "sim"
      ? "Change in accuracy from the default prompt, with a similar distractor (pp)"
      : "Change in accuracy from the default prompt, without a distractor (pp)";
  }
  segGroup("rem", (m) => { remMode = m; drawRem(); });

  (function () {
    const tb = document.querySelector("#rem-table tbody");
    const pv = (p) => p == null ? "" : " (" + p + ")";
    let fam = null, html = "";
    R.remedies.forEach((d) => {
      if (d.family !== "Reference" && d.family !== fam) {
        fam = d.family;
        html += "<tr class='family-row'><td colspan='7'>" + ({ Instruction: "Instruction wordings", "Few-shot": "Few-shot examples", Filter: "Input filtering" })[fam] + "</td></tr>";
      }
      const best = d.label === "State the goal first" || d.label === "Lexical filter";
      html += "<tr><td>" + d.label + "</td>" +
        "<td class='num" + (best ? " best" : "") + "'>" + d.simAcc.toFixed(1) + "</td>" +
        "<td class='num" + (d.simDelta != null && d.simDelta < 0 ? " worse" : "") + "'>" + (d.simDelta == null ? "\u2013" : fmt(d.simDelta) + pv(d.p)) + "</td>" +
        "<td class='num'>" + d.used.toFixed(1) + "</td>" +
        "<td class='num'>" + (d.gap == null ? "\u2013" : String(d.gap).replace("-", "\u2212")) + "</td>" +
        "<td class='num'>" + d.cleanAcc.toFixed(1) + "</td>" +
        "<td class='num" + (d.cleanDelta != null && d.cleanDelta < 0 ? " worse" : "") + "'>" + (d.cleanDelta == null ? "\u2013" : fmt(d.cleanDelta) + pv(d.cleanP)) + "</td></tr>";
    });
    tb.innerHTML = html;
  })();

  // ---------- Cross-model: dumbbell chart ----------
  let cmMode = "intr";
  function drawCM() {
    const box = document.getElementById("cm-chart");
    if (!box) return;
    const data = R.crossModel;
    const rowH = 40, top = 6, H = top + data.length * rowH + 28;
    const { svg, w } = svgFor(box, H);
    const labelW = Math.min(190, w * 0.4), right = 30;
    const min = cmMode === "intr" ? 40 : 0, max = cmMode === "intr" ? 100 : 60;
    const sx = (v) => labelW + ((v - min) / (max - min)) * (w - labelW - right);
    for (let g = min; g <= max; g += 10) {
      el("line", { x1: sx(g), x2: sx(g), y1: top, y2: H - 24, stroke: C.line }, svg);
      text(svg, sx(g), H - 8, g + "%", { "text-anchor": "middle", fill: C.muted, "font-size": 11 });
    }
    data.forEach((d, i) => {
      const y = top + i * rowH + rowH / 2;
      const obs = cmMode === "intr" ? d.intrPct : d.nearPct;
      const ch = cmMode === "intr" ? d.intrChance : d.nearChance;
      const frac = cmMode === "intr" ? d.intr : d.near;
      text(svg, labelW - 10, y + 4, w < 520 ? d.model.replace("-Instruct", "") : d.model, { "text-anchor": "end", "font-size": 12.5, fill: C.ink, "font-weight": d.model.indexOf("Llama-3.2-1B") === 0 ? 700 : 400 });
      el("line", { x1: sx(ch), x2: sx(obs), y1: y, y2: y, stroke: C.grey, "stroke-width": 4, "stroke-linecap": "round" }, svg);
      const c1 = el("circle", { cx: sx(ch), cy: y, r: 7, fill: "#fff", stroke: C.ink2, "stroke-width": 2, class: "bar-rect" }, svg);
      const c2 = el("circle", { cx: sx(obs), cy: y, r: 8, fill: C.red, class: "bar-rect" }, svg);
      const html = "<b>" + d.model + "</b><br>Observed " + frac + " = " + obs + "%<br>Chance " + ch + "%<br>Step accuracy " + d.stepAcc + "%";
      hover(c1, html); hover(c2, html);
      text(svg, sx(obs) + 13, y + 4, obs.toFixed(1) + "%", { "font-weight": 700, "font-size": 12, fill: C.ink });
    });
  }
  segGroup("cm", (m) => { cmMode = m; drawCM(); });

  (function () {
    const tb = document.querySelector("#cm-table tbody");
    tb.innerHTML = R.crossModel.map((d) =>
      "<tr" + (d.model.indexOf("Llama-3.2-1B") === 0 ? " class='highlight'" : "") + "><td>" + d.model + "</td><td class='num'>" + d.d + "</td><td class='num'>" + d.stepAcc.toFixed(1) + "</td>" +
      "<td class='num'>" + d.intr + " = " + d.intrPct.toFixed(1) + " (" + d.intrChance.toFixed(1) + ")</td>" +
      "<td class='num'>" + d.near + " = " + d.nearPct.toFixed(1) + " (" + d.nearChance.toFixed(1) + ")</td></tr>").join("");
  })();

  // ---------- draw and keep responsive ----------
  function redraw() { drawE1(); drawE4(); drawRem(); drawCM(); }
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(redraw, 120); });
  redraw();
})();
