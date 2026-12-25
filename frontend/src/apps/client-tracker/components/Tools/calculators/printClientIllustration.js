import { formatINRCompact } from "./mathUtils";

function buildPrintSvgChart(chartConfig) {
  if (!chartConfig || !Array.isArray(chartConfig.data) || chartConfig.data.length < 2) {
    return "";
  }

  const { data, mode = "standard", showFd = false, crossoverYear = null, labels = {} } = chartConfig;
  const W = 440;
  const H = 205;
  const padL = 54;
  const padR = 14;
  const padT = 22;
  const padB = 22;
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
  if (crossoverYear && mode !== "compare") {
    const cIdx = data.findIndex((d) => d.year === crossoverYear);
    if (cIdx >= 0) {
      const cx = xAt(cIdx).toFixed(1);
      crossoverSvg = `
        <line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="3,2" />
        <text x="${cx}" y="${padT - 6}" text-anchor="middle" font-size="8" fill="#0284c7" font-weight="700">Yr ${crossoverYear}: Turning Point</text>
      `;
    }
  }

  let seriesSvg = "";
  let legendHtml = "";

  if (mode === "compare") {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.plan2Corpus)}" fill="#0284c7" fill-opacity="0.14" />
      <polyline fill="none" stroke="#0284c7" stroke-width="2.3" points="${toPoints((d) => d.plan2Corpus)}" />
      <path d="${toAreaPath((d) => d.plan1Corpus)}" fill="#4f46e5" fill-opacity="0.1" />
      <polyline fill="none" stroke="#4f46e5" stroke-width="2" points="${toPoints((d) => d.plan1Corpus)}" />
    `;
    legendHtml = `
      <span><i style="background:#4f46e5"></i>${labels.plan1 || "Plan 1"}</span>
      <span><i style="background:#0284c7"></i>${labels.plan2 || "Plan 2"}</span>
    `;
  } else if (mode === "montecarlo") {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.optimistic)}" fill="#10b981" fill-opacity="0.12" />
      <polyline fill="none" stroke="#10b981" stroke-width="1.9" points="${toPoints((d) => d.optimistic)}" />
      <path d="${toAreaPath((d) => d.expected)}" fill="#4f46e5" fill-opacity="0.16" />
      <polyline fill="none" stroke="#4f46e5" stroke-width="2.3" points="${toPoints((d) => d.expected)}" />
      <polyline fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="3,2" points="${toPoints((d) => d.pessimistic)}" />
    `;
    legendHtml = `
      <span><i style="background:#10b981"></i>${labels.optimistic || "Good Market (P75)"}</span>
      <span><i style="background:#4f46e5"></i>${labels.expected || "Expected (P50)"}</span>
      <span><i style="background:#d97706"></i>${labels.pessimistic || "Weak Market (P25)"}</span>
    `;
  } else {
    seriesSvg = `
      <path d="${toAreaPath((d) => d.endBalance)}" fill="#059669" fill-opacity="0.16" />
      <polyline fill="none" stroke="#059669" stroke-width="2.4" points="${toPoints((d) => d.endBalance)}" />
      <path d="${toAreaPath((d) => d.totalInvested)}" fill="#0284c7" fill-opacity="0.12" />
      <polyline fill="none" stroke="#0284c7" stroke-width="1.9" points="${toPoints((d) => d.totalInvested)}" />
    `;
    legendHtml = `
      <span><i style="background:#059669"></i>${labels.total || "Total Wealth"}</span>
      <span><i style="background:#0284c7"></i>${labels.invested || "Capital Invested"}</span>
    `;
  }

  if (showFd && mode !== "compare") {
    seriesSvg += `<polyline fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="4,2" points="${toPoints((d) => d.fdPostTax)}" />`;
    legendHtml += `<span><i style="background:#d97706"></i>${labels.fd || "Bank FD (Post-Tax)"}</span>`;
  }

  return `
    <div class="chart-panel">
      <div class="chart-top">
        <span class="chart-heading">${labels.chartTitle || "Wealth Growth Journey"}</span>
        <div class="chart-legends">${legendHtml}</div>
      </div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%; height:196px; display:block;">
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
 * Full-Page Balanced 1-Page A4 Client Illustration Sheet
 * - Uses full A4 height with generous spacing and bottom-pinned disclaimer
 * - High-contrast display figures for Expected Return, Profit Earned & Final Corpus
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

  const cleanDisclaimer = (sharePayload.disclaimer || "Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Figures above are purely hypothetical arithmetic illustrations based on assumed parameters and do not guarantee future performance. Dalal Investments (ARN-6217) is an AMFI-Registered Mutual Fund Distributor.").replace(/^(Statutory )?Disclaimer:\s*/i, "");

  const preparedForHtml = clientName?.trim()
    ? `<div class="client-tag">Prepared for <strong>${clientName.trim()}</strong></div>`
    : "";

  const assumptionsHtml = (sharePayload.assumptions || [])
    .map(
      (item, idx) => `
      <div class="param-cell ${idx === 2 ? "param-accent" : ""}">
        <span class="param-k">${item.label}</span>
        <span class="param-v">${item.value}</span>
      </div>`
    )
    .join("");

  const chartSvgHtml = buildPrintSvgChart(sharePayload.printChart);

  const storyChapters = Array.isArray(sharePayload.storyChapters) ? sharePayload.storyChapters.slice(0, 3) : [];
  const fallbackHighlights = (sharePayload.highlights || []).map((h, i) => ({
    tag: `Step ${i + 1}`,
    title: h.label,
    amount: h.value,
    body: h.sub || "",
  }));
  const narrativeSteps = storyChapters.length > 0 ? storyChapters : fallbackHighlights;

  const storySpineHtml = narrativeSteps
    .map((ch, idx) => {
      // Support both explicit `amount` field and legacy `Title: Amount` format
      let heading = ch.title || "";
      let amount = ch.amount || "";
      if (!amount && heading.includes(":")) {
        const parts = heading.split(":");
        heading = parts[0].trim();
        amount = parts.slice(1).join(":").trim();
      }
      return `
      <div class="spine-step spine-step-${idx + 1}">
        <div class="spine-top">
          <div>
            <span class="spine-tag">${ch.tag}</span>
            <div class="spine-title">${heading}</div>
          </div>
          ${amount ? `<div class="spine-amount">${amount}</div>` : ""}
        </div>
        <div class="spine-body">${ch.body}</div>
      </div>`;
    })
    .join("");

  const taxBridgeHtml = sharePayload.taxBridgeSummary
    ? `<div class="tax-bridge">${sharePayload.taxBridgeSummary}</div>`
    : "";

  const extraNoteHtml = sharePayload.printExtraNote
    ? `<div class="proof-banner">${sharePayload.printExtraNote}</div>`
    : "";

  const insightsHtml =
    Array.isArray(sharePayload.insights) && sharePayload.insights.length > 0
      ? `
      <div class="section-block">
        <div class="section-label">Key Takeaways & Planning Insights</div>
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
        </div>
      </div>`
      : "";

  const fullTable = sharePayload.fullTable;
  let tableHtml = "";
  if (fullTable && Array.isArray(fullTable.headers) && Array.isArray(fullTable.rows)) {
    const rawRows = fullTable.rows;
    const isCondensed = rawRows.length > 9;
    const step = rawRows.length > 24 ? 5 : rawRows.length > 15 ? 3 : rawRows.length > 9 ? 2 : 1;
    const displayRows = isCondensed
      ? rawRows.filter((r, idx) => idx === 0 || idx === rawRows.length - 1 || r.highlight || (idx + 1) % step === 0)
      : rawRows;

    tableHtml = `
      <div class="section-block">
        <div class="section-label">${fullTable.title || "Wealth Schedule"}${isCondensed ? " (Key Milestones)" : ""}</div>
        <table class="ledger-table">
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
            ${displayRows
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
          @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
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
            line-height: 1.4;
          }

          /* Full-height A4 sheet container so disclaimer sits cleanly at the very bottom */
          .sheet {
            width: 100%;
            max-width: 780px;
            min-height: 274mm;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .sheet-main {
            display: flex;
            flex-direction: column;
            gap: 13px;
          }

          /* 1. Masthead */
          .masthead {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 10px;
            border-bottom: 2px solid #0f172a;
          }
          .brand { display: flex; align-items: center; gap: 11px; }
          .brand img { height: 34px; width: auto; object-fit: contain; }
          .brand-title { font-family: Georgia, "Times New Roman", serif; font-size: 18px; font-weight: 700; color: #0f172a; }
          .brand-tag { font-size: 8px; font-weight: 700; letter-spacing: 0.16em; color: #0284c7; text-transform: uppercase; margin-top: 2px; }
          .date-block { text-align: right; font-size: 9px; color: #64748b; }
          .date-block strong { display: block; font-size: 10.5px; color: #0f172a; font-weight: 700; margin-top: 1px; }

          /* 2. Title & Story Headline */
          .report-head {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            gap: 12px;
            margin-bottom: 7px;
          }
          .report-title { font-size: 16px; font-weight: 800; color: #0f172a; letter-spacing: -0.015em; }
          .report-sub { font-size: 9.5px; font-weight: 600; color: #0284c7; margin-top: 2px; }
          .client-tag { font-size: 10px; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; white-space: nowrap; }

          .exec-lead {
            font-size: 11.5px;
            font-weight: 700;
            color: #0f172a;
            background: #f0f9ff;
            padding: 9px 13px;
            border-left: 4px solid #0284c7;
            border-radius: 0 5px 5px 0;
          }

          /* 3. Plan Inputs Strip (Highlights Expected Return clearly) */
          .params-bar {
            display: flex;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            background: #f8fafc;
            overflow: hidden;
          }
          .param-cell {
            flex: 1;
            padding: 7px 11px;
            border-right: 1px solid #e2e8f0;
          }
          .param-cell:last-child { border-right: none; }
          .param-accent { background: #eff6ff; }
          .param-k { display: block; font-size: 7.8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
          .param-accent .param-k { color: #0369a1; }
          .param-v { display: block; font-size: 12px; font-weight: 800; color: #0f172a; margin-top: 2px; }
          .param-accent .param-v { color: #0369a1; }

          /* 4. Two-Column Story Spine (Left) + Visual Trajectory Chart (Right) */
          .story-stage {
            display: grid;
            grid-template-columns: ${chartSvgHtml ? "1.08fr 1.12fr" : "1fr"};
            gap: 16px;
            align-items: stretch;
          }
          .spine-list {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 9px;
          }
          .spine-step {
            padding: 8px 11px;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
            border-left: 4px solid #64748b;
            background: #f8fafc;
          }
          .spine-step-2 { border-left-color: #059669; background: #ecfdf5; border-color: #a7f3d0; }
          .spine-step-3 { border-left-color: #0284c7; background: #f0f9ff; border-color: #bae6fd; }
          .spine-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 8px;
          }
          .spine-tag { display: block; font-size: 7.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
          .spine-step-2 .spine-tag { color: #047857; }
          .spine-step-3 .spine-tag { color: #0369a1; }
          .spine-title { font-size: 9.5px; font-weight: 700; color: #1e293b; margin-top: 1px; }
          .spine-amount {
            font-size: 13.5px;
            font-weight: 800;
            color: #0f172a;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
            line-height: 1.1;
          }
          .spine-step-2 .spine-amount { color: #047857; }
          .spine-step-3 .spine-amount { color: #0369a1; font-size: 15px; }
          .spine-body { font-size: 8px; color: #334155; line-height: 1.35; margin-top: 4px; }

          .chart-panel {
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 9px 10px 6px 10px;
            background: #ffffff;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .chart-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 6px;
            margin-bottom: 4px;
          }
          .chart-heading { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; }
          .chart-legends { display: flex; flex-wrap: wrap; gap: 8px; font-size: 8px; font-weight: 600; color: #475569; }
          .chart-legends span { display: inline-flex; align-items: center; gap: 3px; }
          .chart-legends i { display: inline-block; width: 7px; height: 2.5px; }

          /* 5. Tax & Purchasing Power Bridge Strip */
          .tax-bridge {
            font-size: 8.8px;
            font-weight: 700;
            color: #0f172a;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 5px;
            padding: 7px 12px;
            text-align: center;
            font-variant-numeric: tabular-nums;
          }

          .proof-banner {
            font-size: 8.2px;
            font-weight: 600;
            color: #1e293b;
            background: #fefce8;
            border-left: 3px solid #d97706;
            padding: 6px 10px;
          }

          /* 6. Insights Strip */
          .section-label {
            font-size: 8.5px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #475569;
            margin-bottom: 6px;
          }
          .insights-strip {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            overflow: hidden;
          }
          .insight-col {
            padding: 8px 10px;
            border-right: 1px solid #e2e8f0;
            background: #ffffff;
          }
          .insight-col:last-child { border-right: none; }
          .insight-h { font-size: 8.8px; font-weight: 800; color: #0284c7; margin-bottom: 3px; }
          .insight-p { font-size: 8.2px; color: #334155; line-height: 1.38; }

          /* 7. Addition Ledger Table */
          .ledger-table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
            border: 1px solid #cbd5e1;
          }
          .ledger-table th {
            background: #f1f5f9;
            padding: 6px 8px;
            font-size: 8px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            text-align: left;
            color: #334155;
            border-bottom: 1.5px solid #94a3b8;
          }
          .ledger-table td {
            padding: 5.5px 8px;
            font-size: 8.6px;
            border-bottom: 1px solid #e2e8f0;
            color: #334155;
          }
          .inflection-row {
            background: #f0f9ff;
            font-weight: 700;
          }

          /* 8. Bottom-Pinned Footer */
          .footer {
            margin-top: auto;
            padding-top: 8px;
            border-top: 1px solid #cbd5e1;
            font-size: 7.5px;
            color: #64748b;
            line-height: 1.38;
          }

          @media print {
            .sheet {
              max-width: 100%;
              min-height: 274mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="sheet-main">
            <div class="masthead">
              <div class="brand">
                <img src="${logoUrl}" alt="Dalal Investments" />
                <div>
                  <div class="brand-title">Dalal Investments</div>
                  <div class="brand-tag">AMFI-Registered Mutual Fund Distributor (ARN-6217) • Illustrative Sheet</div>
                </div>
              </div>
              <div class="date-block">
                <span>Illustration Date</span>
                <strong>${todayStr}</strong>
              </div>
            </div>

            <div>
              <div class="report-head">
                <div>
                  <div class="report-title">${sharePayload.title}</div>
                  ${sharePayload.subtitle ? `<div class="report-sub">${sharePayload.subtitle}</div>` : ""}
                </div>
                ${preparedForHtml}
              </div>
              ${sharePayload.takeaway ? `<div class="exec-lead">${sharePayload.takeaway}</div>` : ""}
            </div>

            ${assumptionsHtml ? `<div class="params-bar">${assumptionsHtml}</div>` : ""}

            <div class="story-stage">
              <div class="spine-list">${storySpineHtml}</div>
              ${chartSvgHtml}
            </div>

            ${taxBridgeHtml}
            ${extraNoteHtml}
            ${insightsHtml}
            ${tableHtml}
          </div>

          <div class="footer">
            <strong>Statutory Disclaimer:</strong> ${cleanDisclaimer}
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