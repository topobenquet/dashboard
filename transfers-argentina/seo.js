/* Transfers Argentina: pestaña SEO
 * Lee seo.json (lo arma content-publisher/src/seo/ta-gsc-build.mjs desde Search Console) y pinta en #seo.
 * Independiente del Operativo: si falla, lo demás sigue.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fN = (n) => (n == null ? "–" : Math.round(n).toLocaleString("es-AR"));
  const fC = (x) => (x * 100).toFixed(1).replace(".", ",") + "%";
  const fP = (n) => (n == null ? "–" : String(n).replace(".", ","));
  const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const kpi = (label, val, sub) => `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${val}</div>${sub ? `<div class="kpi-sub">${sub}</div>` : ""}</div>`;
  const delta = (a, b) => { if (!b) return a ? '<span class="pos">nuevo</span>' : '<span class="neu">–</span>'; const d = Math.round((100 * (a - b)) / b); return `<span class="${d > 0 ? "pos" : d < 0 ? "neg" : "neu"}">${d > 0 ? "+" : ""}${d}%</span>`; };
  const dpos = (a, b) => { if (a == null || b == null) return '<span class="neu">–</span>'; const d = Math.round((b - a) * 10) / 10; return `<span class="${d > 0 ? "pos" : d < 0 ? "neg" : "neu"}">${d > 0 ? "▲" : d < 0 ? "▼" : ""}${fP(Math.abs(d))}</span>`; };
  const short = (p) => (p.length > 60 ? p.slice(0, 58) + "…" : p);
  const link = (p) => /^lp\./.test(p) ? esc(short(p)) : `<a href="https://transfersargentina.com${esc(p)}" target="_blank" rel="noopener" style="color:#1F4E78;text-decoration:none" title="${esc(p)}">${esc(short(p))}</a>`;
  const IDIOMA = { es: "Español (/es/)", en: "Inglés", pt: "Portugués (/pt-br/)", lp: "Landings de Ads (lp.)" };
  let S = null, pintado = false;

  function barras(serie, key, color, money) {
    const W = 760, H = 170, m = { t: 10, r: 10, b: 24, l: 44 };
    const mx = Math.max(1, ...serie.map((x) => x[key]));
    const bw = (W - m.l - m.r) / serie.length;
    let s = "";
    serie.forEach((x, i) => {
      const h = ((H - m.t - m.b) * x[key]) / mx, X = m.l + i * bw;
      s += `<rect x="${(X + bw * 0.15).toFixed(1)}" y="${(H - m.b - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${color}"><title>Semana del ${dm(x.start)}: ${fN(x[key])}</title></rect>`;
      if (serie.length <= 20 || i % 2 === 0) s += `<text x="${(X + bw / 2).toFixed(1)}" y="${H - m.b + 13}" text-anchor="middle" font-size="8.5" fill="#9CA3AF">${dm(x.start)}</text>`;
    });
    s += `<text x="${m.l - 6}" y="${m.t + 8}" text-anchor="end" font-size="9" fill="#9CA3AF">${fN(mx)}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">${s}</svg>`;
  }

  function tabla(titulo, filas, cols, nota) {
    if (!filas.length) return "";
    return `<div class="section"><div class="section-title">${titulo}</div><div class="ft-wrap"><table class="ft" style="min-width:560px">
      <thead><tr>${cols.map((c) => `<th class="${c.tl ? "tl" : ""}" style="${c.w ? `width:${c.w}` : ""}">${c.t}</th>`).join("")}</tr></thead>
      <tbody>${filas.map((r) => `<tr>${cols.map((c) => `<td class="${c.tl ? "tl" : ""}">${c.f(r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${nota ? `<div class="info-box info-gray" style="margin-top:8px">${nota}</div>` : ""}</div>`;
  }

  function pintar() {
    const A = S.total.actual, B = S.total.anterior, w = S.ventana;
    const colsQ = [
      { t: "Consulta", tl: 1, w: "38%", f: (r) => esc(r.k) },
      { t: "Clics", f: (r) => fN(r.clicks) }, { t: "vs antes", f: (r) => delta(r.clicks, r.clicksPrev) },
      { t: "Impresiones", f: (r) => fN(r.impr) }, { t: "CTR", f: (r) => fC(r.ctr) },
      { t: "Posición", f: (r) => fP(r.pos) }, { t: "Cambio", f: (r) => dpos(r.posPrev, r.pos) },
    ];
    const colsP = [{ ...colsQ[0], t: "Página", f: (r) => link(r.k) }, ...colsQ.slice(1)];
    $("seo").innerHTML = `
      <div class="section"><div class="section-title">Últimos 28 días con datos: ${dm(w.actual[0])} a ${dm(w.actual[1])} · Search Console</div>
        <div class="kpi-row kpi-row-4">
          ${kpi("Clics", fN(A.clicks), `${delta(A.clicks, B.clicks)} vs los 28 anteriores (${fN(B.clicks)})`)}
          ${kpi("Impresiones", fN(A.impr), `${delta(A.impr, B.impr)} vs ${fN(B.impr)}`)}
          ${kpi("CTR", fC(A.ctr), `antes ${fC(B.ctr)}`)}
          ${kpi("Posición promedio", fP(A.pos), `antes ${fP(B.pos)} · ${S.paginasConImpresiones} páginas con impresiones`)}
        </div></div>
      <div class="section"><div class="section-title">Clics por semana (lunes a domingo, desde agosto)</div>
        <div class="chart-card">${barras(S.semanas, "clicks", "#1F4E78")}</div>
        <div class="section-title" style="margin-top:12px">Impresiones por semana</div>
        <div class="chart-card">${barras(S.semanas, "impr", "#7C3AED")}</div></div>
      ${tabla("Mes a mes", S.mensual, [
        { t: "Mes", tl: 1, f: (r) => `<strong>${MES[+r.ym.slice(5, 7) - 1]} ${r.ym.slice(0, 4)}</strong>${r.ym === S.hasta.slice(0, 7) ? ` <span class="neu">(al ${dm(S.hasta)})</span>` : ""}` },
        { t: "Clics", f: (r) => fN(r.clicks) }, { t: "Impresiones", f: (r) => fN(r.impr) }, { t: "CTR", f: (r) => fC(r.ctr) }, { t: "Posición", f: (r) => fP(r.pos) },
      ])}
      ${tabla("Por idioma (28 días)", S.porIdioma, [
        { t: "Idioma", tl: 1, f: (r) => IDIOMA[r.k] || r.k }, { t: "Páginas", f: (r) => fN(r.paginas) },
        { t: "Clics", f: (r) => fN(r.clicks) }, { t: "Impresiones", f: (r) => fN(r.impr) }, { t: "CTR", f: (r) => fC(r.ctr) }, { t: "Posición", f: (r) => fP(r.pos) },
      ])}
      ${tabla("Consultas que más clics traen (28 días)", S.queries.slice(0, 25), colsQ, "Cambio de posición contra los 28 días anteriores: ▲ es que subió.")}
      ${tabla("Páginas que más clics traen (28 días)", S.pages.slice(0, 25), colsP)}
      ${tabla("Cerca de la primera página (posición 5 a 20)", S.striking, colsQ, "Consultas con impresiones que están a un empujón de la primera página: candidatas a reforzar la página que rankea.")}
      ${tabla("Consultas nuevas (no aparecían en los 28 días anteriores)", S.nuevas, colsQ)}
      ${tabla("Países (28 días)", S.countries, [
        { t: "País", tl: 1, f: (r) => esc(r.k) }, { t: "Clics", f: (r) => fN(r.clicks) }, { t: "Impresiones", f: (r) => fN(r.impr) }, { t: "CTR", f: (r) => fC(r.ctr) }, { t: "Posición", f: (r) => fP(r.pos) },
      ], "Código de país de Search Console (ARG Argentina, USA Estados Unidos, BRA Brasil...).")}`;
  }

  window.pintarSEO = async function () {
    if (pintado) return; pintado = true;
    try { const r = await fetch("seo.json?t=" + Date.now()); if (!r.ok) throw new Error("HTTP " + r.status); S = await r.json(); pintar(); }
    catch (e) { $("seo").innerHTML = `<div class="err">No pude cargar seo.json. ${esc(e.message)}</div>`; pintado = false; }
  };
  if (location.hash === "#seo") window.pintarSEO();
})();
