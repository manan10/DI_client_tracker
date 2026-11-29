import { formatINRCompact } from "./mathUtils";

/**
 * Generates an inline crisp vector SVG chart with explicit dimensions so
 * browsers & PDF print engines always render it reliably.
 */
function buildPrintSvgChart(chartConfig) {
  if (!chartConfig || !Array.isArray(chartConfig.data) || chartConfig.data.length < 2) {
    return "";
  }

  const { data, mode = "standard", showFd = false, crossoverYear = null, labels = {} } = chartConfig;
  const W = 460;
  const H = 165;
  const padL = 52;
  const padR = 14;
  const padT = 18;
  const padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allValues = [0];
  data.forEach((d) => {
    if (mode === "montecarlo") {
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
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="2,2" />
      <text x="${padL - 6}" y="${Number(y) + 3}" text-anchor="end" font-size="8.5" fill="#64748b" font-weight="600">${formatINRCompact(val)}</text>
    `;
  });

  const xIndices = Array.from(new Set([0, Math.floor((n - 1) / 2), n - 1]));
  const xTicks = xIndices.map((idx) => {
    const x = xAt(idx).toFixed(1);
    return `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="8.5" fill="#64748b" font-weight="600">Yr ${data[idx].year}</text>`;
  });

  let crossoverSvg = "";
  if (crossoverYear) {
    const cIdx = data.findIndex((d) => d.year === crossoverYear);
    if (cIdx >= 0) {
      const cx = xAt(cIdx).toFixed(1);
      crossoverSvg = `
        <line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="#0284c7" stroke-width="1.1" stroke-dasharray="3,2" />
        <text x="${cx}" y="${padT - 5}" text-anchor="middle" font-size="8" fill="#0284c7" font-weight="700">Yr ${crossoverYear}: Inflection</text>
      `;
    }
  }

  let seriesSvg = "";
  let legendHtml = "";

  if (mode === "montecarlo") {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.optimistic)}" fill="#10b981" fill-opacity="0.12" />
      <polyline fill="none" stroke="#10b981" stroke-width="1.8" points="${toPoints((d) => d.optimistic)}" />
      <path d="${toAreaPath((d) => d.expected)}" fill="#4f46e5" fill-opacity="0.16" />
      <polyline fill="none" stroke="#4f46e5" stroke-width="2.2" points="${toPoints((d) => d.expected)}" />
      <polyline fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="3,2" points="${toPoints((d) => d.pessimistic)}" />
    `;
    legendHtml = `
      <span><i style="background:#10b981"></i>${labels.optimistic || "Optimistic (P75)"}</span>
      <span><i style="background:#4f46e5"></i>${labels.expected || "Expected (P50)"}</span>
      <span><i style="background:#d97706"></i>${labels.pessimistic || "Conservative (P25)"}</span>
    `;
  } else {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.endBalance)}" fill="#059669" fill-opacity="0.16" />
      <polyline fill="none" stroke="#059669" stroke-width="2.2" points="${toPoints((d) => d.endBalance)}" />
      <path d="${toAreaPath((d) => d.totalInvested)}" fill="#0284c7" fill-opacity="0.12" />
      <polyline fill="none" stroke="#0284c7" stroke-width="1.8" points="${toPoints((d) => d.totalInvested)}" />
    `;
    legendHtml = `
      <span><i style="background:#059669"></i>${labels.total || "MF Corpus"}</span>
      <span><i style="background:#0284c7"></i>${labels.invested || "Capital Invested"}</span>
    `;
  }

  if (showFd) {
    seriesSvg += `<polyline fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="4,2" points="${toPoints((d) => d.fdPostTax)}" />`;
    legendHtml += `<span><i style="background:#d97706"></i>${labels.fd || "Bank FD (Post-Tax)"}</span>`;
  }

  return `
    <div class="chart-panel">
      <div class="chart-top">
        <span class="chart-heading">${labels.chartTitle || "Wealth Growth Trajectory"}</span>
        <div class="chart-legends">${legendHtml}</div>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%; height:146px; display:block;">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1" />
        ${yTicks.join("")}
        ${xTicks.join("")}
        ${crossoverSvg}
        ${seriesSvg}
      </svg>
    </div>
  `;
}

/**
 * Editorial, Institutional 1-Page A4 Client Illustration Sheet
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

  const cleanDisclaimer = (sharePayload.disclaimer || "").replace(/^Disclaimer:\s*/i, "");

  const preparedForHtml = clientName?.trim()
    ? `<div class="client-tag">Prepared for <strong>${clientName.trim()}</strong></div>`
    : "";

  // Clean horizontal key-value ledger for parameters (no rounded widget boxes)
  const assumptionsHtml = (sharePayload.assumptions || [])
    .map(
      (item) => `
      <div class="param-cell">
        <span class="param-k">${item.label}</span>
        <span class="param-v">${item.value}</span>
      </div>`
    )
    .join("");

  // Editorial metric blocks (separated by clean hairlines, hero metric accented with navy left bar)
  const highlightsHtml = (sharePayload.highlights || [])
    .map(
      (item) => `
      <div class="metric-row ${item.isHero ? "metric-hero" : ""}">
        <div class="metric-meta">
          <div class="metric-name">${item.label}</div>
          ${item.sub ? `<div class="metric-note">${item.sub}</div>` : ""}
        </div>
        <div class="metric-num">${item.value}</div>
      </div>`
    )
    .join("");

  const chartSvgHtml = buildPrintSvgChart(sharePayload.printChart);

  const insightsHtml =
    Array.isArray(sharePayload.insights) && sharePayload.insights.length > 0
      ? `
      <div class="section-label">Advisory Insights & Key Takeaways</div>
      <div class="insights-strip">
        ${sharePayload.insights
          .map(
            (ins) => `
          <div class="insight-col">
            <div class="insight-h">${ins.title}</div>
            <div class="insight-p">${ins.body}</div>
          </div>`
          )
          .join("")}
      </div>`
      : "";

  const extraNoteHtml = sharePayload.printExtraNote
    ? `<div class="proof-banner">${sharePayload.printExtraNote}</div>`
    : "";

  const fullTable = sharePayload.fullTable;
  let tableHtml = "";
  const rowCount = fullTable?.rows?.length || sharePayload.milestones?.length || 0;
  const densityClass = rowCount > 22 ? "dense-ultra" : rowCount > 14 ? "dense" : "";

  if (fullTable && Array.isArray(fullTable.headers) && Array.isArray(fullTable.rows)) {
    tableHtml = `
      <div class="section-label">${fullTable.title || "Year-by-Year Wealth Schedule"}</div>
      <table class="ledger-table ${densityClass}">
        <thead>
          <tr>
            ${fullTable.headers
              .map(
                (h, idx) =>
                  `<th style="${idx === fullTable.headers.length - 1 ? "text-align:right;" : ""}">${h}</th>`
              )
              .join("")}
          </tr>
        </thead>
        <tbody>
          ${fullTable.rows
            .map(
              (r) => `
            <tr class="${r.highlight ? "inflection-row" : ""}">
              ${r.cells
                .map(
                  (cell, idx) =>
                    `<td style="${
                      idx === r.cells.length - 1 ? "text-align:right; font-weight:800; color:#0f172a;" : ""
                    }">${cell}</td>`
                )
                .join("")}
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  } else if (sharePayload.milestones && sharePayload.milestones.length > 0) {
    tableHtml = `
      <div class="section-label">Growth Milestone Snapshot</div>
      <table class="ledger-table ${densityClass}">
        <thead>
          <tr>
            <th>Year</th>
            <th>Cashflow</th>
            <th>Invested / Principal</th>
            <th>Wealth Gain</th>
            <th style="text-align:right;">Projected Value</th>
          </tr>
        </thead>
        <tbody>
          ${sharePayload.milestones
            .map(
              (m) => `
            <tr>
              <td><strong>Yr ${m.year}</strong></td>
              <td>${m.sip}</td>
              <td>${m.invested}</td>
              <td style="color:#0284c7; font-weight:600;">${m.profit}</td>
              <td style="text-align:right; font-weight:800;">${m.total}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${sharePayload.title} — Dalal Investments</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
          @page {
            size: A4 portrait;
            margin: 8mm 11mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0;
            padding: 0;
            font-family: 'Sora', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #0f172a;
            background: #ffffff;
            line-height: 1.32;
          }
          .sheet {
            width: 100%;
            max-width: 780px;
            margin: 0 auto;
            padding: 10px 14px;
          }

          /* 1. Institutional Masthead */
          .masthead {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 8px;
            border-bottom: 2px solid #0f172a;
            margin-bottom: 10px;
          }
          .brand { display: flex; align-items: center; gap: 10px; }
          .brand img { height: 32px; width: auto; object-fit: contain; }
          .brand-title { font-family: Georgia, "Times New Roman", serif; font-size: 17px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em; }
          .brand-tag { font-size: 8px; font-weight: 700; letter-spacing: 0.16em; color: #0284c7; text-transform: uppercase; margin-top: 1px; }
          .date-block { text-align: right; font-size: 9px; color: #64748b; }
          .date-block strong { display: block; font-size: 10.5px; color: #0f172a; font-weight: 700; }

          /* 2. Report Title & Client Line */
          .report-head {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 12px;
            margin-bottom: 6px;
          }
          .report-title { font-size: 15px; font-weight: 800; color: #0f172a; letter-spacing: -0.015em; }
          .report-sub { font-size: 9.5px; font-weight: 600; color: #0284c7; margin-top: 1px; }
          .client-tag { font-size: 10px; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; white-space: nowrap; }

          /* 3. Executive Narrative (Clean Editorial Lead, No Box) */
          .exec-lead {
            font-size: 10px;
            color: #1e293b;
            padding: 5px 0 7px 10px;
            border-left: 2.5px solid #0284c7;
            margin-bottom: 8px;
          }

          /* 4. Parameters Horizontal Ledger Strip */
          .params-bar {
            display: flex;
            border-top: 1px solid #cbd5e1;
            border-bottom: 1px solid #cbd5e1;
            background: #f8fafc;
            margin-bottom: 10px;
          }
          .param-cell {
            flex: 1;
            padding: 5px 10px;
            border-right: 1px solid #e2e8f0;
          }
          .param-cell:last-child { border-right: none; }
          .param-k { display: block; font-size: 8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
          .param-v { display: block; font-size: 11px; font-weight: 800; color: #0f172a; margin-top: 1px; }

          /* 5. Two-Column Outcome Summary + Vector Trajectory Chart */
          .split-stage {
            display: grid;
            grid-template-columns: ${chartSvgHtml ? "0.95fr 1.35fr" : "1fr"};
            gap: 14px;
            align-items: stretch;
            margin-bottom: 10px;
          }
          .metrics-list {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            border-top: 1px solid #e2e8f0;
          }
          .metric-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 4px;
            border-bottom: 1px solid #e2e8f0;
          }
          .metric-name { font-size: 9.5px; font-weight: 700; color: #334155; }
          .metric-note { font-size: 8px; color: #64748b; margin-top: 1px; }
          .metric-num { font-size: 11.5px; font-weight: 800; color: #0f172a; font-variant-numeric: tabular-nums; }
          .metric-hero {
            background: #f0f9ff;
            border-left: 3px solid #0284c7;
            border-bottom: 1.5px solid #0284c7;
            padding: 7px 8px;
          }
          .metric-hero .metric-name { color: #0369a1; font-size: 10px; font-weight: 800; }
          .metric-hero .metric-num { color: #0f172a; font-size: 13.5px; font-weight: 800; }

          .chart-panel {
            border: 1px solid #e2e8f0;
            padding: 6px 8px 4px 8px;
            background: #ffffff;
          }
          .chart-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 6px;
            margin-bottom: 2px;
          }
          .chart-heading { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; }
          .chart-legends { display: flex; flex-wrap: wrap; gap: 7px; font-size: 8px; font-weight: 600; color: #475569; }
          .chart-legends span { display: inline-flex; align-items: center; gap: 3px; }
          .chart-legends i { display: inline-block; width: 7px; height: 2.5px; }

          /* 6. Editorial 3-Column Insights Strip */
          .section-label {
            font-size: 8.5px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #475569;
            margin-bottom: 4px;
          }
          .insights-strip {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            border-top: 1px solid #cbd5e1;
            border-bottom: 1px solid #cbd5e1;
            margin-bottom: 9px;
          }
          .insight-col {
            padding: 6px 8px;
            border-right: 1px solid #e2e8f0;
          }
          .insight-col:last-child { border-right: none; }
          .insight-h { font-size: 8.5px; font-weight: 800; color: #0284c7; margin-bottom: 2px; }
          .insight-p { font-size: 8.5px; color: #334155; line-height: 1.32; }

          .proof-banner {
            font-size: 8.5px;
            color: #1e293b;
            background: #f8fafc;
            border-left: 2.5px solid #4f46e5;
            padding: 4px 8px;
            margin-bottom: 8px;
          }

          /* 7. Full Schedule Ledger Table */
          .ledger-table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
          }
          .ledger-table th {
            background: #f1f5f9;
            padding: 4px 6px;
            font-size: 8px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            text-align: left;
            color: #334155;
            border-top: 1.5px solid #94a3b8;
            border-bottom: 1px solid #94a3b8;
          }
          .ledger-table td {
            padding: 3px 6px;
            font-size: 8.5px;
            border-bottom: 1px solid #e2e8f0;
            color: #334155;
          }
          .ledger-table.dense th, .ledger-table.dense td {
            padding: 2px 5px;
            font-size: 7.8px;
          }
          .ledger-table.dense-ultra th, .ledger-table.dense-ultra td {
            padding: 1.3px 5px;
            font-size: 7.1px;
          }
          .inflection-row {
            background: #f0f9ff;
            font-weight: 700;
          }

          /* 8. Footer */
          .footer {
            margin-top: 8px;
            padding-top: 5px;
            border-top: 1px solid #cbd5e1;
            font-size: 7.5px;
            color: #64748b;
            line-height: 1.3;
          }
          @media print {
            .sheet { padding: 0; max-width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="masthead">
            <div class="brand">
              <img src="${logoUrl}" alt="Dalal Investments" />
              <div>
                <div class="brand-title">Dalal Investments</div>
                <div class="brand-tag">Private Wealth Desk • Financial Illustration</div>
              </div>
            </div>
            <div class="date-block">
              <span>Illustration Date</span>
              <strong>${todayStr}</strong>
            </div>
          </div>

          <div class="report-head">
            <div>
              <div class="report-title">${sharePayload.title}</div>
              ${sharePayload.subtitle ? `<div class="report-sub">${sharePayload.subtitle}</div>` : ""}
            </div>
            ${preparedForHtml}
          </div>

          ${sharePayload.takeaway ? `<div class="exec-lead">${sharePayload.takeaway}</div>` : ""}
          ${assumptionsHtml ? `<div class="params-bar">${assumptionsHtml}</div>` : ""}

          <div class="split-stage">
            <div class="metrics-list">${highlightsHtml}</div>
            ${chartSvgHtml}
          </div>

          ${insightsHtml}
          ${extraNoteHtml}
          ${tableHtml}

          <div class="footer">
            <strong>Disclaimer:</strong> ${cleanDisclaimer} Figures above are arithmetic illustrations based on assumed parameters and do not guarantee future performance.
          </div>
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