import { formatINRCompact } from "./mathUtils";

function buildPrintSvgChart(chartConfig) {
  if (!chartConfig || !Array.isArray(chartConfig.data) || chartConfig.data.length < 2) {
    return "";
  }

  const { data, mode = "standard", showFd = false, crossoverYear = null, labels = {} } = chartConfig;
  const W = 400;
  const H = 152;
  const padL = 46;
  const padR = 10;
  const padT = 18;
  const padB = 18;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allValues = [0];
  data.forEach((d) => {
    if (mode === "compare") {
      allValues.push(d.plan1Corpus || 0, d.plan2Corpus || 0);
    } else if (mode === "montecarlo") {
      allValues.push(d.optimistic || 0, d.expected || 0, d.pessimistic || 0);
    } else {
      allValues.push(d.endBalance || 0, d.totalInvested || 0);
    }
    if (showFd && d.fdPostTax) allValues.push(d.fdPostTax);
  });

  const maxY = Math.max(...allValues, 1);
  const n = data.length;

  const xAt = (idx) => padL + (n === 1 ? plotW / 2 : (idx / (n - 1)) * plotW);
  const yAt = (val) => padT + plotH - ((val || 0) / maxY) * plotH;

  const toPoints = (getter) =>
    data.map((d, i) => `${xAt(i).toFixed(1)},${yAt(getter(d)).toFixed(1)}`).join(" ");

  const toAreaPath = (getter) => {
    const pts = data.map((d, i) => `${xAt(i).toFixed(1)},${yAt(getter(d)).toFixed(1)}`);
    const firstX = xAt(0).toFixed(1);
    const lastX = xAt(n - 1).toFixed(1);
    const baseY = (padT + plotH).toFixed(1);
    return `M ${firstX},${baseY} L ${pts.join(" L ")} L ${lastX},${baseY} Z`;
  };

  const yTicks = [0, 0.5, 1].map((frac) => {
    const val = maxY * frac;
    const y = yAt(val).toFixed(1);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e5e7eb" stroke-width="0.7" />
      <text x="${padL - 6}" y="${Number(y) + 2.5}" text-anchor="end" font-size="7.5" fill="#4b5563" font-weight="500">${formatINRCompact(val)}</text>
    `;
  });

  const xIndices = Array.from(new Set([0, Math.floor((n - 1) / 2), n - 1]));
  const xTicks = xIndices.map((idx) => {
    const x = xAt(idx).toFixed(1);
    return `<text x="${x}" y="${H - 4}" text-anchor="middle" font-size="7.5" fill="#4b5563" font-weight="500">Yr ${data[idx].year}</text>`;
  });

  let crossoverSvg = "";
  if (crossoverYear && mode !== "compare") {
    const cIdx = data.findIndex((d) => d.year === crossoverYear);
    if (cIdx >= 0) {
      const cx = xAt(cIdx).toFixed(1);
      crossoverSvg = `
        <line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="#1e3a5f" stroke-width="0.9" stroke-dasharray="2.5,2" />
        <text x="${cx}" y="${padT - 5}" text-anchor="middle" font-size="7.2" fill="#1e3a5f" font-weight="700">Inflection: Yr ${crossoverYear}</text>
      `;
    }
  }

  let seriesSvg = "";
  let legendHtml = "";

  if (mode === "compare") {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.plan2Corpus)}" fill="#1e3a5f" fill-opacity="0.08" />
      <polyline fill="none" stroke="#1e3a5f" stroke-width="1.9" points="${toPoints((d) => d.plan2Corpus)}" />
      <polyline fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3,2" points="${toPoints((d) => d.plan1Corpus)}" />
    `;
    legendHtml = `
      <span><i style="background:#64748b"></i>${labels.plan1 || "Plan A"}</span>
      <span><i style="background:#1e3a5f"></i>${labels.plan2 || "Plan B"}</span>
    `;
  } else if (mode === "montecarlo") {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.optimistic)}" fill="#15803d" fill-opacity="0.07" />
      <polyline fill="none" stroke="#15803d" stroke-width="1.5" points="${toPoints((d) => d.optimistic)}" />
      <polyline fill="none" stroke="#1e3a5f" stroke-width="1.9" points="${toPoints((d) => d.expected)}" />
      <polyline fill="none" stroke="#b45309" stroke-width="1.3" stroke-dasharray="3,2" points="${toPoints((d) => d.pessimistic)}" />
    `;
    legendHtml = `
      <span><i style="background:#15803d"></i>${labels.optimistic || "Strong (P75)"}</span>
      <span><i style="background:#1e3a5f"></i>${labels.expected || "Expected (P50)"}</span>
      <span><i style="background:#b45309"></i>${labels.pessimistic || "Weak (P25)"}</span>
    `;
  } else {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.endBalance)}" fill="#1e3a5f" fill-opacity="0.07" />
      <polyline fill="none" stroke="#1e3a5f" stroke-width="1.9" points="${toPoints((d) => d.endBalance)}" />
      <polyline fill="none" stroke="#6b7280" stroke-width="1.4" stroke-dasharray="3,2" points="${toPoints((d) => d.totalInvested)}" />
    `;
    legendHtml = `
      <span><i style="background:#1e3a5f"></i>${labels.total || "Projected Corpus"}</span>
      <span><i style="background:#6b7280"></i>${labels.invested || "Capital Contributed"}</span>
    `;
  }

  if (showFd && mode !== "compare") {
    seriesSvg += `<polyline fill="none" stroke="#b45309" stroke-width="1.4" stroke-dasharray="2,2" points="${toPoints((d) => d.fdPostTax)}" />`;
    legendHtml += `<span><i style="background:#b45309"></i>${labels.fd || "Bank FD"}</span>`;
  }

  return `
    <div class="fig-box">
      <div class="fig-head">
        <span class="fig-title">${labels.chartTitle || "Cumulative Wealth Trajectory"}</span>
        <div class="fig-legend">${legendHtml}</div>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%; height:152px; display:block;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#9ca3af" stroke-width="0.9" />
        ${yTicks.join("")}
        ${xTicks.join("")}
        ${crossoverSvg}
        ${seriesSvg}
      </svg>
    </div>
  `;
}

function buildAnnualBarSvgChart(barConfig) {
  if (!barConfig || !Array.isArray(barConfig.data) || barConfig.data.length < 2) {
    return "";
  }

  const { data, title = "Annual Outlay vs. Earnings", turningPointYear = null } = barConfig;
  const W = 400;
  const H = 152;
  const padL = 46;
  const padR = 10;
  const padT = 18;
  const padB = 18;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxY = Math.max(
    ...data.map((d) => Math.max(d.yearInvested || 0, d.annualGainPositive || 0)),
    1
  );
  const n = data.length;
  const slotW = plotW / n;
  const pairGap = Math.max(1.2, slotW * 0.08);
  const barW = Math.min(10, Math.max(2.5, (slotW * 0.72 - pairGap) / 2));

  const yTicks = [0, 0.5, 1].map((frac) => {
    const val = maxY * frac;
    const y = (padT + plotH - frac * plotH).toFixed(1);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e5e7eb" stroke-width="0.7" />
      <text x="${padL - 6}" y="${Number(y) + 2.5}" text-anchor="end" font-size="7.5" fill="#4b5563" font-weight="500">${formatINRCompact(val)}</text>
    `;
  });

  const labelStep = n > 20 ? 4 : n > 12 ? 3 : 2;
  const barsSvg = data
    .map((d, i) => {
      const inv = Math.max(0, d.yearInvested || 0);
      const prof = Math.max(0, d.annualGainPositive || 0);
      const invH = (inv / maxY) * plotH;
      const profH = (prof / maxY) * plotH;
      const groupW = barW * 2 + pairGap;
      const groupX = padL + i * slotW + (slotW - groupW) / 2;
      const baseY = padT + plotH;
      const invY = baseY - invH;
      const profY = baseY - profH;
      const showLabel = i === 0 || i === n - 1 || (i + 1) % labelStep === 0;

      return `
        <rect x="${groupX.toFixed(1)}" y="${invY.toFixed(1)}" width="${barW.toFixed(1)}" height="${invH.toFixed(1)}" fill="#94a3b8" />
        <rect x="${(groupX + barW + pairGap).toFixed(1)}" y="${profY.toFixed(1)}" width="${barW.toFixed(1)}" height="${profH.toFixed(1)}" fill="#1e3a5f" />
        ${
          showLabel
            ? `<text x="${(groupX + groupW / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="7.5" fill="#4b5563" font-weight="500">Y${d.year}</text>`
            : ""
        }
      `;
    })
    .join("");

  return `
    <div class="fig-box">
      <div class="fig-head">
        <span class="fig-title">${title}</span>
        <div class="fig-legend">
          <span><i style="background:#94a3b8"></i>Outlay</span>
          <span><i style="background:#1e3a5f"></i>Gain</span>
        </div>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%; height:152px; display:block;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#9ca3af" stroke-width="0.9" />
        ${
          turningPointYear
            ? `<text x="${W - padR}" y="${padT - 5}" text-anchor="end" font-size="7.2" fill="#1e3a5f" font-weight="700">Inflection: Yr ${turningPointYear}</text>`
            : ""
        }
        ${yTicks.join("")}
        ${barsSvg}
      </svg>
    </div>
  `;
}

/**
 * Print-Native Institutional Investment Quotation (1-Page A4)
 * - Classic editorial typography (Serif titles + tabular sans figures)
 * - Accounting statement valuation table (no web cards, no dark fintech blocks)
 */
export function printClientIllustration({ logoUrl, clientName, sharePayload }) {
  const printWindow = window.open("", "_blank", "width=960,height=980");
  if (!printWindow) {
    return false;
  }

  const todayStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const refCode = `DI-${new Date().getFullYear().toString().slice(-2)}${String(
    new Date().getMonth() + 1
  ).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

  const cleanDisclaimer = (
    sharePayload.disclaimer ||
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Figures above are purely hypothetical arithmetic illustrations based on assumed parameters and do not guarantee future performance. Dalal Investments (ARN-6217) is an AMFI-Registered Mutual Fund Distributor."
  ).replace(/^(Statutory )?Disclaimer:\s*/i, "");

  // Section I-A: Proposed Mandate & Assumptions (Formal Ledger)
  const assumptionsRowsHtml = (sharePayload.assumptions || [])
    .map(
      (item) => `
      <tr>
        <td class="kv-k">${item.label}</td>
        <td class="kv-v">${item.value}</td>
      </tr>`
    )
    .join("");

  // Section I-B: Projected Valuation Statement (Accounting Format)
  const mw = sharePayload.mathWaterfall;
  let valuationHtml = "";
  if (mw) {
    valuationHtml = `
      <table class="acct-table">
        <tbody>
          <tr>
            <td>
              <div class="acct-k">${mw.invested.label}</div>
              <div class="acct-sub">${mw.invested.sub}</div>
            </td>
            <td class="acct-v">${mw.invested.value}</td>
          </tr>
          <tr>
            <td>
              <div class="acct-k">${mw.profit.label}</div>
              <div class="acct-sub">${mw.profit.sub}</div>
            </td>
            <td class="acct-v acct-pos">${mw.profit.value}</td>
          </tr>
          <tr class="acct-subtotal">
            <td>
              <div class="acct-k">${mw.preTaxHero.label}${mw.preTaxHero.multiplier ? ` <span class="acct-mult">(${mw.preTaxHero.multiplier})</span>` : ""}</div>
            </td>
            <td class="acct-v">${mw.preTaxHero.value}</td>
          </tr>
          <tr>
            <td>
              <div class="acct-k">Less: ${mw.tax.label}</div>
              <div class="acct-sub">${mw.tax.sub}</div>
            </td>
            <td class="acct-v acct-neg">(${mw.tax.value.replace(/^-/, "")})</td>
          </tr>
          <tr class="acct-total">
            <td>
              <div class="acct-k">${mw.postTax.label}</div>
              ${mw.postTax.purchasingPower ? `<div class="acct-pp">${mw.postTax.purchasingPower}</div>` : ""}
            </td>
            <td class="acct-v">${mw.postTax.value}</td>
          </tr>
        </tbody>
      </table>
    `;
  } else {
    const hl = sharePayload.highlights || [];
    valuationHtml = `
      <table class="acct-table">
        <tbody>
          ${hl
            .map(
              (h, idx) => `
            <tr class="${h.isHero || idx === hl.length - 1 ? "acct-total" : ""}">
              <td>
                <div class="acct-k">${h.label}</div>
                ${h.sub ? `<div class="acct-sub">${h.sub}</div>` : ""}
              </td>
              <td class="acct-v">${h.value}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  const chartSvgHtml = buildPrintSvgChart(sharePayload.printChart);
  const annualBarSvgHtml = buildAnnualBarSvgChart(sharePayload.annualBarChart);

  const activeScenarios = Array.isArray(sharePayload.activeScenarios)
    ? sharePayload.activeScenarios
    : [];
  const activeScenariosHtml =
    activeScenarios.length > 0
      ? `<div class="section-block">
          <div class="sec-heading">III. Scenario & Comparative Analysis</div>
          ${activeScenarios
            .map((sc) => {
              if (sc.type === "compare") {
                return `
                  <table class="formal-table" style="margin-bottom:6px;">
                    <thead>
                      <tr>
                        <th>Scenario</th>
                        <th>Parameters</th>
                        <th class="num">Capital Outlay</th>
                        <th class="num">Pre-Tax Corpus</th>
                        <th class="num">Post-Tax Net</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style="font-weight:700;">${sc.planA.label}</td>
                        <td>${sc.planA.summary}</td>
                        <td class="num">${sc.planA.invested}</td>
                        <td class="num">${sc.planA.preTax}</td>
                        <td class="num" style="font-weight:700;">${sc.planA.postTax}</td>
                      </tr>
                      <tr>
                        <td style="font-weight:700; color:#1e3a5f;">${sc.planB.label}</td>
                        <td>${sc.planB.summary}</td>
                        <td class="num">${sc.planB.invested}</td>
                        <td class="num">${sc.planB.preTax}</td>
                        <td class="num" style="font-weight:700; color:#1e3a5f;">${sc.planB.postTax}</td>
                      </tr>
                      <tr class="acct-subtotal">
                        <td colspan="4" style="font-weight:700;">Net Post-Tax Advantage (${sc.winner})</td>
                        <td class="num acct-pos" style="font-weight:800;">+${sc.diff}</td>
                      </tr>
                    </tbody>
                  </table>`;
              }
              if (sc.type === "fd") {
                return `
                  <table class="formal-table" style="margin-bottom:6px;">
                    <thead>
                      <tr>
                        <th>Benchmark Comparison</th>
                        <th class="num">Bank FD (Post-Tax)</th>
                        <th class="num">Mutual Fund SIP (Post-Tax)</th>
                        <th class="num">Net SIP Advantage</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>${sc.title}</td>
                        <td class="num">${sc.fdPostTax}</td>
                        <td class="num" style="font-weight:700;">${sc.mfPostTax}</td>
                        <td class="num acct-pos" style="font-weight:800;">${sc.advantage}</td>
                      </tr>
                    </tbody>
                  </table>`;
              }
              if (sc.type === "cycles") {
                return `
                  <table class="formal-table" style="margin-bottom:6px;">
                    <thead>
                      <tr>
                        <th>${sc.title}</th>
                        <th class="num">${sc.optimistic.label}</th>
                        <th class="num">${sc.expected.label}</th>
                        <th class="num">${sc.pessimistic.label}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Projected Corpus & Implied CAGR</td>
                        <td class="num"><strong>${sc.optimistic.val}</strong> <span class="muted">(${sc.optimistic.cagr})</span></td>
                        <td class="num"><strong>${sc.expected.val}</strong> <span class="muted">(${sc.expected.cagr})</span></td>
                        <td class="num"><strong>${sc.pessimistic.val}</strong> <span class="muted">(${sc.pessimistic.cagr})</span></td>
                      </tr>
                    </tbody>
                  </table>`;
              }
              return "";
            })
            .join("")}
        </div>`
      : "";

  const extraNoteHtml = sharePayload.printExtraNote
    ? `<div class="memo-note">${sharePayload.printExtraNote}</div>`
    : "";

  const insightsHtml =
    Array.isArray(sharePayload.insights) && sharePayload.insights.length > 0
      ? `
      <div class="section-block">
        <div class="sec-heading">Key Illustrative Observations</div>
        <ol class="advisory-list">
          ${sharePayload.insights
            .map(
              (ins) =>
                `<li><strong>${ins.title}:</strong> ${ins.body}</li>`
            )
            .join("")}
        </ol>
      </div>`
      : "";

  const fullTable = sharePayload.fullTable;
  let tableHtml = "";
  if (fullTable && Array.isArray(fullTable.headers) && Array.isArray(fullTable.rows)) {
    const rawRows = fullTable.rows;
    const isCondensed = rawRows.length > 10;
    const step = rawRows.length > 24 ? 4 : rawRows.length > 14 ? 2 : 1;
    const displayRows = isCondensed
      ? rawRows.filter(
          (r, idx) =>
            idx === 0 ||
            idx === rawRows.length - 1 ||
            r.highlight ||
            (idx + 1) % step === 0
        )
      : rawRows;

    tableHtml = `
      <div class="section-block">
        <div class="sec-heading">${fullTable.title || "Projected Milestone Schedule"}${
      isCondensed ? " (Selected Milestones)" : ""
    }</div>
        <table class="formal-table">
          <thead>
            <tr>
              ${fullTable.headers
                .map(
                  (h, idx) =>
                    `<th class="${idx >= 2 ? "num" : ""}">${h}</th>`
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${displayRows
              .map(
                (r) => `
              <tr class="${r.highlight ? "inflection-row" : ""}">
                ${r.cells
                  .map(
                    (cell, idx) =>
                      `<td class="${idx >= 2 ? "num" : ""}" style="${
                        idx === r.cells.length - 1 ? "font-weight:700; color:#111827;" : ""
                      }">${cell}${r.highlight && idx === 0 ? " *" : ""}</td>`
                  )
                  .join("")}
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${sharePayload.title} — Dalal Investments</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
          @page {
            size: A4 portrait;
            margin: 12mm 14mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0;
            padding: 0;
            font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            color: #111827;
            background: #ffffff;
            line-height: 1.38;
          }

          .sheet {
            width: 100%;
            max-width: 760px;
            min-height: 270mm;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .sheet-main {
            display: flex;
            flex-direction: column;
            gap: 15px;
          }

          /* 1. Formal Letterhead & Quotation Meta */
          .brand-topbar {
            height: 3px;
            background: linear-gradient(90deg, #1e3a5f 0%, #1e3a5f 72%, #b45309 72%, #b45309 100%);
            margin-bottom: 10px;
          }
          .letterhead {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 10px;
            border-bottom: 1.5px solid #111827;
          }
          .brand { display: flex; align-items: center; gap: 12px; }
          .brand img { height: 40px; width: auto; object-fit: contain; }
          .brand-name {
            font-family: 'Playfair Display', Georgia, "Times New Roman", serif;
            font-size: 21px;
            font-weight: 700;
            color: #111827;
            letter-spacing: -0.01em;
            line-height: 1.1;
          }
          .brand-sub {
            font-size: 7.5px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #92400e;
            margin-top: 2px;
          }
          .brand-reg {
            font-size: 7.2px;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: #4b5563;
            margin-top: 1px;
          }
          .meta-table {
            border-collapse: collapse;
            font-size: 8.2px;
          }
          .meta-table td { padding: 2px 0 2px 14px; }
          .meta-k { color: #6b7280; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; text-align: right; }
          .meta-v { color: #111827; font-weight: 700; text-align: right; }

          /* 2. Document Title & Lead */
          .doc-title-block {
            padding-bottom: 8px;
            border-bottom: 0.75px solid #d1d5db;
          }
          .doc-kicker {
            font-size: 7.8px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #1e3a5f;
          }
          .doc-title {
            font-family: 'Playfair Display', Georgia, "Times New Roman", serif;
            font-size: 18px;
            font-weight: 700;
            color: #111827;
            margin-top: 2px;
          }
          .doc-lead {
            font-size: 9.5px;
            color: #374151;
            margin-top: 4px;
          }

          /* 3. Section Headings */
          .sec-heading {
            font-size: 8.2px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #1e3a5f;
            border-bottom: 1px solid #1e3a5f;
            padding-bottom: 3px;
            margin-bottom: 7px;
          }
          .section-block { break-inside: avoid; }

          /* 4. Executive Two-Column Statement (Mandate vs Valuation) */
          .exec-grid {
            display: grid;
            grid-template-columns: 0.92fr 1.12fr;
            gap: 22px;
            align-items: start;
          }
          .kv-table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
          }
          .kv-table td {
            padding: 5.5px 0;
            border-bottom: 0.5px solid #e5e7eb;
            font-size: 8.8px;
          }
          .kv-k { color: #4b5563; font-weight: 500; }
          .kv-v { color: #111827; font-weight: 700; text-align: right; }

          .acct-table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
          }
          .acct-table td {
            padding: 4.5px 0;
            vertical-align: top;
            border-bottom: 0.5px solid #e5e7eb;
          }
          .acct-k { font-size: 8.8px; font-weight: 600; color: #1f2937; }
          .acct-sub { font-size: 7.5px; color: #6b7280; margin-top: 1px; }
          .acct-pp { font-size: 7.5px; color: #1e3a5f; font-weight: 600; margin-top: 1.5px; }
          .acct-v { font-size: 10px; font-weight: 700; color: #111827; text-align: right; white-space: nowrap; padding-left: 10px; }
          .acct-pos { color: #15803d; }
          .acct-neg { color: #991b1b; }
          .acct-mult { font-size: 7.8px; font-weight: 700; color: #1e3a5f; }
          .acct-subtotal td {
            border-top: 1px solid #111827;
            border-bottom: 1px solid #111827;
            background: #f9fafb;
            padding: 5.5px 4px;
          }
          .acct-subtotal .acct-k { font-weight: 700; color: #111827; }
          .acct-subtotal .acct-v { font-size: 11.5px; font-weight: 700; }
          .acct-total td {
            border-top: 1px solid #111827;
            border-bottom: 2.5px double #111827;
            background: #f8fafc;
            padding: 6px 4px;
          }
          .acct-total .acct-k { font-size: 9.2px; font-weight: 700; color: #111827; text-transform: uppercase; letter-spacing: 0.04em; }
          .acct-total .acct-v { font-size: 13px; font-weight: 700; color: #1e3a5f; }

          /* 5. Visual Charts Grid */
          .charts-grid {
            display: grid;
            grid-template-columns: ${chartSvgHtml && annualBarSvgHtml ? "1fr 1fr" : "1fr"};
            gap: 14px;
            break-inside: avoid;
          }
          .fig-box {
            border: 0.75px solid #d1d5db;
            padding: 8px 10px 5px 10px;
            background: #ffffff;
          }
          .fig-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 6px;
            margin-bottom: 4px;
            padding-bottom: 4px;
            border-bottom: 0.5px solid #e5e7eb;
          }
          .fig-title { font-size: 7.6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #111827; white-space: nowrap; }
          .fig-legend { display: flex; flex-wrap: nowrap; gap: 7px; font-size: 7px; color: #4b5563; font-weight: 500; white-space: nowrap; }
          .fig-legend span { display: inline-flex; align-items: center; gap: 3px; }
          .fig-legend i { display: inline-block; width: 7px; height: 2px; }

          /* 6. Formal Ledger Tables */
          .formal-table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
          }
          .formal-table th {
            padding: 5.5px 7px;
            font-size: 7.5px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            text-align: left;
            color: #374151;
            border-top: 1.2px solid #111827;
            border-bottom: 1px solid #111827;
            background: #f9fafb;
          }
          .formal-table td {
            padding: 5px 7px;
            font-size: 8.4px;
            color: #374151;
            border-bottom: 0.5px solid #e5e7eb;
          }
          .formal-table tbody tr:last-child td { border-bottom: 1.2px solid #111827; }
          .formal-table .num { text-align: right; }
          .inflection-row td { background: #f8fafc; font-weight: 600; color: #1e3a5f; }
          .muted { color: #6b7280; font-size: 7.4px; }

          /* 7. Advisory Notes */
          .advisory-list {
            margin: 0;
            padding-left: 16px;
            font-size: 8.4px;
            color: #374151;
            line-height: 1.48;
          }
          .advisory-list li { margin-bottom: 4px; }
          .advisory-list strong { color: #111827; }

          .memo-note {
            font-size: 7.8px;
            color: #374151;
            border-left: 2px solid #1e3a5f;
            padding-left: 8px;
            font-style: italic;
          }

          /* 8. Sign-Off & Statutory Footer */
          .doc-footer {
            margin-top: auto;
            padding-top: 8px;
          }
          .signoff-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding-bottom: 6px;
            border-bottom: 1px solid #111827;
            font-size: 7.8px;
            color: #374151;
          }
          .signoff-firm strong { display: block; color: #111827; font-size: 8.5px; }
          .disclaimer {
            padding-top: 5px;
            font-size: 6.8px;
            color: #6b7280;
            line-height: 1.32;
            text-align: justify;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="sheet-main">
            <div class="brand-topbar"></div>
            <header class="letterhead">
              <div class="brand">
                <img src="${logoUrl}" alt="Dalal Investments" />
                <div>
                  <div class="brand-name">Dalal Investments</div>
                  <div class="brand-sub">Mutual Fund Distribution</div>
                  <div class="brand-reg">AMFI-Registered Mutual Fund Distributor · ARN-6217</div>
                </div>
              </div>
              <table class="meta-table">
                <tr><td class="meta-k">Document</td><td class="meta-v">Investment Quotation</td></tr>
                <tr><td class="meta-k">Reference</td><td class="meta-v">${refCode}</td></tr>
                <tr><td class="meta-k">Date</td><td class="meta-v">${todayStr}</td></tr>
                ${
                  clientName?.trim()
                    ? `<tr><td class="meta-k">Prepared For</td><td class="meta-v">${clientName.trim()}</td></tr>`
                    : ""
                }
              </table>
            </header>

            <section class="doc-title-block">
              <div class="doc-kicker">${sharePayload.subtitle || "Mutual Fund Illustration"}</div>
              <div class="doc-title">${sharePayload.title}</div>
              ${sharePayload.takeaway ? `<div class="doc-lead">${sharePayload.takeaway}</div>` : ""}
            </section>

            <section class="section-block">
              <div class="exec-grid">
                <div>
                  <div class="sec-heading">I. Proposed Mandate</div>
                  <table class="kv-table">
                    <tbody>${assumptionsRowsHtml}</tbody>
                  </table>
                </div>
                <div>
                  <div class="sec-heading">II. Projected Valuation Statement</div>
                  ${valuationHtml}
                </div>
              </div>
            </section>

            ${
              chartSvgHtml || annualBarSvgHtml
                ? `<section class="charts-grid">
                    ${chartSvgHtml}
                    ${annualBarSvgHtml}
                  </section>`
                : ""
            }

            ${activeScenariosHtml}
            ${extraNoteHtml}
            ${tableHtml}
            ${insightsHtml}
          </div>

          <footer class="doc-footer">
            <div class="signoff-row">
              <div class="signoff-firm">
                <strong>Dalal Investments</strong>
                <span>AMFI-Registered Mutual Fund Distributor (ARN-6217)</span>
              </div>
              <div>* Indicates compounding inflection year (annual gain exceeds annual outlay)</div>
            </div>
            <div class="disclaimer">
              <strong>Statutory Disclosure:</strong> ${cleanDisclaimer}
            </div>
          </footer>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 180);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
  return true;
}
