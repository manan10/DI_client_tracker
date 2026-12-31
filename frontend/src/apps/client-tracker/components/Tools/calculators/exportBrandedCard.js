/**
 * Branded PNG Advisory Fact Sheet Renderer (HTML5 Canvas @ 2x DPI)
 * Dalal Investments — Private Wealth Desk
 */
import { formatINRCompact } from "./mathUtils";

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const wrapText = (ctx, text, maxWidth) => {
  const words = String(text || "").split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
};

/**
 * Draws an editorial vector-style trajectory chart directly on the 2x Canvas
 * Supports Standard, Monte Carlo, and Two-Plan Comparison modes.
 */
const drawCanvasChart = (ctx, x, y, w, h, chartConfig) => {
  if (!chartConfig || !Array.isArray(chartConfig.data) || chartConfig.data.length < 2) {
    return;
  }

  const { data, mode = "standard", showFd = false, crossoverYear = null, labels = {} } = chartConfig;

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = "#334155";
  ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText((labels.chartTitle || "WEALTH GROWTH JOURNEY").toUpperCase(), x + 16, y + 24);

  const legendItems =
    mode === "compare"
      ? [
          { label: labels.plan1 || "Plan A", color: "#4f46e5" },
          { label: labels.plan2 || "Plan B", color: "#0284c7" },
        ]
      : mode === "montecarlo"
      ? [
          { label: labels.optimistic || "Good Market (P75)", color: "#059669" },
          { label: labels.expected || "Expected (P50)", color: "#4f46e5" },
          { label: labels.pessimistic || "Weak Market (P25)", color: "#d97706" },
        ]
      : [
          { label: labels.total || "Total Wealth", color: "#059669" },
          { label: labels.invested || "Invested", color: "#0284c7" },
        ];

  if (showFd && mode !== "compare") {
    legendItems.push({ label: labels.fd || "Bank FD (Post-Tax)", color: "#d97706" });
  }

  let legX = x + 16;
  const legY = y + 44;
  ctx.font = "600 11px -apple-system, BlinkMacSystemFont, sans-serif";
  legendItems.forEach((item) => {
    ctx.fillStyle = item.color;
    ctx.fillRect(legX, legY - 7, 10, 3);
    ctx.fillStyle = "#475569";
    ctx.fillText(item.label, legX + 14, legY - 2);
    legX += ctx.measureText(item.label).width + 26;
  });

  const padL = 68;
  const padR = 18;
  const padT = 62;
  const padB = 28;
  const plotX = x + padL;
  const plotY = y + padT;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const allVals = [0];
  data.forEach((d) => {
    if (mode === "compare") {
      allVals.push(d.plan1Corpus || 0, d.plan2Corpus || 0);
    } else if (mode === "montecarlo") {
      allVals.push(d.optimistic || 0, d.expected || 0, d.pessimistic || 0);
    } else {
      allVals.push(d.endBalance || 0, d.totalInvested || 0);
    }
    if (showFd && d.fdPostTax) allVals.push(d.fdPostTax);
  });

  const maxY = Math.max(...allVals, 1);
  const n = data.length;
  const xAt = (idx) => plotX + (n === 1 ? plotW / 2 : (idx / (n - 1)) * plotW);
  const yAt = (val) => plotY + plotH - ((val || 0) / maxY) * plotH;

  [0, 0.5, 1].forEach((frac) => {
    const val = maxY * frac;
    const gy = yAt(val);
    ctx.save();
    ctx.strokeStyle = frac === 0 ? "#94a3b8" : "#e2e8f0";
    ctx.lineWidth = 1;
    if (frac > 0) ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = "right";
    ctx.fillStyle = "#64748b";
    ctx.font = "600 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(formatINRCompact(val), plotX - 8, gy + 4);
    ctx.textAlign = "left";
  });

  const xIndices = Array.from(new Set([0, Math.floor((n - 1) / 2), n - 1]));
  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = "600 11px -apple-system, BlinkMacSystemFont, sans-serif";
  xIndices.forEach((idx) => {
    ctx.fillText(`Yr ${data[idx].year}`, xAt(idx), plotY + plotH + 17);
  });
  ctx.textAlign = "left";

  if (crossoverYear && mode !== "compare") {
    const cIdx = data.findIndex((d) => d.year === crossoverYear);
    if (cIdx >= 0) {
      const cx = xAt(cIdx);
      ctx.save();
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, plotY);
      ctx.lineTo(cx, plotY + plotH);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = "#0284c7";
      ctx.font = "700 10px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`Yr ${crossoverYear}: Turning Point`, cx, plotY - 5);
      ctx.textAlign = "left";
    }
  }

  const drawSeries = (getter, strokeColor, fillAlpha = 0, dashed = false, lineWidth = 2.4) => {
    if (fillAlpha > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xAt(0), plotY + plotH);
      data.forEach((d, i) => ctx.lineTo(xAt(i), yAt(getter(d))));
      ctx.lineTo(xAt(n - 1), plotY + plotH);
      ctx.closePath();
      ctx.fillStyle = strokeColor;
      ctx.globalAlpha = fillAlpha;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([5, 3]);
    ctx.beginPath();
    data.forEach((d, i) => {
      const px = xAt(i);
      const py = yAt(getter(d));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  };

  if (mode === "compare") {
    drawSeries((d) => d.plan2Corpus, "#0284c7", 0.14, false, 2.6);
    drawSeries((d) => d.plan1Corpus, "#4f46e5", 0.1, false, 2.2);
  } else if (mode === "montecarlo") {
    drawSeries((d) => d.optimistic, "#059669", 0.1, false, 2);
    drawSeries((d) => d.expected, "#4f46e5", 0.14, false, 2.6);
    drawSeries((d) => d.pessimistic, "#d97706", 0, true, 1.8);
  } else {
    drawSeries((d) => d.endBalance, "#059669", 0.14, false, 2.6);
    drawSeries((d) => d.totalInvested, "#0284c7", 0.1, false, 2);
  }

  if (showFd && mode !== "compare") {
    drawSeries((d) => d.fdPostTax, "#d97706", 0, true, 1.8);
  }
};

export const generateBrandedPngCard = async ({
  logoSrc,
  clientName,
  sharePayload,
  pinnedPlanA,
}) => {
  const width = 1080;
  const padX = 64;
  const contentW = width - padX * 2;

  const hasClient = Boolean(clientName && clientName.trim());
  const hasTakeaway = Boolean(sharePayload?.takeaway);
  const assumptions = (sharePayload?.assumptions || []).slice(0, 4);
  const hasChart =
    Boolean(sharePayload?.printChart?.data) && sharePayload.printChart.data.length >= 2;
  const storyChapters = Array.isArray(sharePayload?.storyChapters)
    ? sharePayload.storyChapters.slice(0, 3)
    : [];
  const hasStory = storyChapters.length > 0;
  const insights = Array.isArray(sharePayload?.insights) ? sharePayload.insights.slice(0, 3) : [];
  const hasInsights = insights.length > 0;
  const extraNote = sharePayload?.printExtraNote || "";
  const hasExtraNote = Boolean(extraNote);
  const hasPlanA = Boolean(pinnedPlanA);
  const activeScenarios = Array.isArray(sharePayload?.activeScenarios)
    ? sharePayload.activeScenarios
    : [];
  const hasScenarios = activeScenarios.length > 0;
  const milestones = Array.isArray(sharePayload?.milestones)
    ? sharePayload.milestones.slice(0, 6)
    : [];
  const hasMilestones = milestones.length >= 2 && sharePayload?.printChart?.mode !== "compare";

  let estimatedHeight = 148;
  estimatedHeight += 78;
  if (hasTakeaway) estimatedHeight += 66;
  if (assumptions.length > 0) estimatedHeight += 86;
  estimatedHeight += hasChart ? 268 : 195;
  if (hasStory) estimatedHeight += 156;
  if (hasInsights) estimatedHeight += 136;
  if (hasExtraNote) estimatedHeight += 62;
  if (hasScenarios) estimatedHeight += activeScenarios.length * 102;
  if (hasPlanA) estimatedHeight += 135;
  if (hasMilestones) estimatedHeight += 160;
  estimatedHeight += 74;

  const height = Math.max(840, estimatedHeight);
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(24, 24, width - 48, 8);

  // =========================================================================
  // 1. MASTHEAD
  // =========================================================================
  let cursorY = 58;
  const logoImg = await loadImage(logoSrc);
  if (logoImg) {
    const aspect = logoImg.width / Math.max(1, logoImg.height);
    const drawH = 46;
    const drawW = drawH * aspect;
    ctx.drawImage(logoImg, padX, cursorY, drawW, drawH);
  }

  const brandTextX = logoImg ? padX + 64 : padX;
  ctx.fillStyle = "#0f172a";
  ctx.font = 'bold 25px Georgia, "Times New Roman", serif';
  ctx.fillText("Dalal Investments", brandTextX, cursorY + 22);

  ctx.fillStyle = "#0284c7";
  ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("AMFI-REGISTERED MFD (ARN-6217)  •  ILLUSTRATIVE PLANNING SHEET", brandTextX, cursorY + 41);

  const todayStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  ctx.font = "600 12px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Illustration Date", width - padX, cursorY + 18);
  ctx.fillStyle = "#0f172a";
  ctx.font = "800 14px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(todayStr, width - padX, cursorY + 38);
  ctx.textAlign = "left";

  cursorY += 62;

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, cursorY);
  ctx.lineTo(width - padX, cursorY);
  ctx.stroke();

  cursorY += 30;

  // =========================================================================
  // 2. DOCUMENT TITLE + CLIENT LINE
  // =========================================================================
  ctx.fillStyle = "#0f172a";
  ctx.font = "800 24px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(sharePayload.title || "Financial Illustration", padX, cursorY);

  if (hasClient) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#334155";
    ctx.font = "700 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`Prepared for ${clientName.trim()}`, width - padX, cursorY - 2);
    ctx.textAlign = "left";
  }

  cursorY += 22;

  if (sharePayload.subtitle) {
    ctx.fillStyle = "#0284c7";
    ctx.font = "700 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(sharePayload.subtitle, padX, cursorY);
  }

  cursorY += 24;

  // =========================================================================
  // 3. STORY HEADLINE LEAD
  // =========================================================================
  if (hasTakeaway) {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(padX, cursorY, contentW, 46);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(padX, cursorY, 4, 46);

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 14px -apple-system, BlinkMacSystemFont, sans-serif";
    const lines = wrapText(ctx, sharePayload.takeaway, contentW - 24).slice(0, 2);
    lines.forEach((line, i) => {
      ctx.fillText(line, padX + 16, cursorY + 18 + i * 20);
    });
    cursorY += 62;
  }

  // =========================================================================
  // 4. PARAMETERS HORIZONTAL LEDGER BAR
  // =========================================================================
  if (assumptions.length > 0) {
    const barH = 58;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(padX, cursorY, contentW, barH);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, cursorY);
    ctx.lineTo(padX + contentW, cursorY);
    ctx.moveTo(padX, cursorY + barH);
    ctx.lineTo(padX + contentW, cursorY + barH);
    ctx.stroke();

    const cellW = contentW / assumptions.length;
    assumptions.forEach((a, idx) => {
      const cx = padX + idx * cellW;
      if (idx > 0) {
        ctx.strokeStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(cx, cursorY + 8);
        ctx.lineTo(cx, cursorY + barH - 8);
        ctx.stroke();
      }
      ctx.fillStyle = "#64748b";
      ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText((a.label || "").toUpperCase().slice(0, 22), cx + 14, cursorY + 22);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 14.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(String(a.value || "").slice(0, 24), cx + 14, cursorY + 44);
    });

    cursorY += barH + 22;
  }

  // =========================================================================
  // 5. TWO-COLUMN OUTCOME METRICS + TRAJECTORY CHART
  // =========================================================================
  const highlights = sharePayload.highlights || [];
  const heroItem = highlights.find((h) => h.isHero) || highlights[highlights.length - 1];
  const secondaryItems = highlights.filter((h) => h !== heroItem).slice(0, 2);

  const stageH = hasChart ? 242 : 172;
  const leftW = hasChart ? 400 : contentW;
  const rightW = contentW - leftW - 20;

  const orderedMetrics = [...secondaryItems, ...(heroItem ? [heroItem] : [])];
  const rowH = stageH / Math.max(1, orderedMetrics.length);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, cursorY);
  ctx.lineTo(padX + leftW, cursorY);
  ctx.stroke();

  orderedMetrics.forEach((m, idx) => {
    const ry = cursorY + idx * rowH;
    const isHero = Boolean(m.isHero);

    if (isHero) {
      ctx.fillStyle = "#f0f9ff";
      ctx.fillRect(padX, ry, leftW, rowH);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(padX, ry, 5, rowH);
    }

    ctx.strokeStyle = isHero ? "#0284c7" : "#e2e8f0";
    ctx.lineWidth = isHero ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(padX, ry + rowH);
    ctx.lineTo(padX + leftW, ry + rowH);
    ctx.stroke();

    ctx.fillStyle = isHero ? "#0369a1" : "#334155";
    ctx.font = isHero
      ? "800 13px -apple-system, BlinkMacSystemFont, sans-serif"
      : "700 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText((m.label || "").slice(0, 26), padX + 14, ry + rowH * 0.44);

    if (m.sub) {
      ctx.fillStyle = "#64748b";
      ctx.font = "500 11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(String(m.sub).slice(0, 34), padX + 14, ry + rowH * 0.72);
    }

    ctx.textAlign = "right";
    ctx.fillStyle = "#0f172a";
    ctx.font = isHero
      ? "900 20px -apple-system, BlinkMacSystemFont, sans-serif"
      : "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(String(m.value || "").split("(")[0].trim(), padX + leftW - 12, ry + rowH * 0.56);
    ctx.textAlign = "left";
  });

  if (hasChart) {
    drawCanvasChart(ctx, padX + leftW + 20, cursorY, rightW, stageH, sharePayload.printChart);
  }

  cursorY += stageH + 22;

  // =========================================================================
  // 6. THE 3-CHAPTER WEALTH STORY CARDS
  // =========================================================================
  if (hasStory) {
    ctx.fillStyle = "#475569";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("THE 3-CHAPTER WEALTH STORY", padX, cursorY);
    cursorY += 10;

    const storyH = 114;
    const gap = 14;
    const cardW = (contentW - gap * (storyChapters.length - 1)) / storyChapters.length;
    const themes = [
      { bg: "#f8fafc", border: "#64748b", tag: "#475569" },
      { bg: "#f0fdf4", border: "#059669", tag: "#047857" },
      { bg: "#f0f9ff", border: "#0284c7", tag: "#0369a1" },
    ];

    storyChapters.forEach((ch, idx) => {
      const cx = padX + idx * (cardW + gap);
      const th = themes[idx % themes.length];

      ctx.fillStyle = th.bg;
      ctx.fillRect(cx, cursorY, cardW, storyH);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.strokeRect(cx, cursorY, cardW, storyH);

      ctx.fillStyle = th.border;
      ctx.fillRect(cx, cursorY, cardW, 4);

      ctx.fillStyle = th.tag;
      ctx.font = "800 10px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText((ch.tag || "").toUpperCase().slice(0, 32), cx + 12, cursorY + 22);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 13px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(String(ch.title || "").slice(0, 34), cx + 12, cursorY + 42);

      ctx.fillStyle = "#334155";
      ctx.font = "500 11px -apple-system, BlinkMacSystemFont, sans-serif";
      const bodyLines = wrapText(ctx, ch.body, cardW - 24).slice(0, 3);
      bodyLines.forEach((line, lIdx) => {
        ctx.fillText(line, cx + 12, cursorY + 61 + lIdx * 16);
      });
    });

    cursorY += storyH + 20;
  }

  // =========================================================================
  // 7. KEY PLANNING INSIGHTS 3-COLUMN STRIP
  // =========================================================================
  if (hasInsights) {
    ctx.fillStyle = "#475569";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("KEY PLANNING INSIGHTS", padX, cursorY);
    cursorY += 10;

    const insH = 98;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, cursorY);
    ctx.lineTo(padX + contentW, cursorY);
    ctx.moveTo(padX, cursorY + insH);
    ctx.lineTo(padX + contentW, cursorY + insH);
    ctx.stroke();

    const colW = contentW / insights.length;
    insights.forEach((ins, idx) => {
      const ix = padX + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(ix, cursorY + 8);
        ctx.lineTo(ix, cursorY + insH - 8);
        ctx.stroke();
      }

      ctx.fillStyle = "#0284c7";
      ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText((ins.title || "").toUpperCase().slice(0, 32), ix + 12, cursorY + 22);

      ctx.fillStyle = "#334155";
      ctx.font = "500 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      const bodyLines = wrapText(ctx, ins.body, colW - 24).slice(0, 3);
      bodyLines.forEach((line, lIdx) => {
        ctx.fillText(line, ix + 12, cursorY + 42 + lIdx * 17);
      });
    });

    cursorY += insH + 18;
  }

  // =========================================================================
  // 8. TAX / FD / MONTE CARLO PROOF STRIP
  // =========================================================================
  if (hasExtraNote) {
    ctx.fillStyle = "#fefce8";
    ctx.fillRect(padX, cursorY, contentW, 44);
    ctx.fillStyle = "#d97706";
    ctx.fillRect(padX, cursorY, 4, 44);

    ctx.fillStyle = "#1e293b";
    ctx.font = "600 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const noteLines = wrapText(ctx, extraNote, contentW - 24).slice(0, 2);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, padX + 14, cursorY + 17 + idx * 16);
    });
    cursorY += 58;
  }

  // =========================================================================
  // 9. OPTIONAL LEGACY PLAN A VS PLAN B STRIP
  // =========================================================================
  if (hasPlanA && pinnedPlanA) {
    const heroA =
      (pinnedPlanA.highlights || []).find((h) => h.isHero) ||
      (pinnedPlanA.highlights || []).slice(-1)[0];

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(padX, cursorY, contentW, 110);
    ctx.strokeStyle = "#cbd5e1";
    ctx.strokeRect(padX, cursorY, contentW, 110);

    ctx.fillStyle = "#3730a3";
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("SIDE-BY-SIDE SCENARIO COMPARISON", padX + 16, cursorY + 24);

    ctx.fillStyle = "#4f46e5";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("PLAN A", padX + 16, cursorY + 48);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 18px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText((heroA?.value || "—").split("(")[0].trim(), padX + 16, cursorY + 72);

    const midX = width / 2 + 12;
    ctx.fillStyle = "#0284c7";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("PLAN B", midX, cursorY + 48);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 18px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText((heroItem?.value || "—").split("(")[0].trim(), midX, cursorY + 72);

    cursorY += 126;
  }

  // =========================================================================
  // 9B. ACTIVE SCENARIOS (Plan A vs B, FD Comparison, Market Stress Test)
  // =========================================================================
  if (hasScenarios) {
    activeScenarios.forEach((sc) => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(padX, cursorY, contentW, 88);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.strokeRect(padX, cursorY, contentW, 88);

      ctx.fillStyle = "#1e3a5f";
      ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText((sc.title || "").toUpperCase(), padX + 14, cursorY + 20);

      if (sc.type === "compare") {
        const colW = (contentW - 28) / 3;
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.planA.label, padX + 14, cursorY + 42);
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.planA.postTax, padX + 14, cursorY + 64);

        ctx.fillStyle = "#0284c7";
        ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.planB.label, padX + 14 + colW, cursorY + 42);
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.planB.postTax, padX + 14 + colW, cursorY + 64);

        ctx.fillStyle = "#059669";
        ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(`${sc.winner} Advantage`, padX + 14 + colW * 2, cursorY + 42);
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(`+${sc.diff}`, padX + 14 + colW * 2, cursorY + 64);
      } else if (sc.type === "fd") {
        const colW = (contentW - 28) / 3;
        ctx.fillStyle = "#64748b";
        ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("BANK FD POST-TAX", padX + 14, cursorY + 42);
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.fdPostTax, padX + 14, cursorY + 64);

        ctx.fillStyle = "#64748b";
        ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("MUTUAL FUND POST-TAX", padX + 14 + colW, cursorY + 42);
        ctx.fillStyle = "#059669";
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.mfPostTax, padX + 14 + colW, cursorY + 64);

        ctx.fillStyle = "#64748b";
        ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("NET SIP ADVANTAGE", padX + 14 + colW * 2, cursorY + 42);
        ctx.fillStyle = "#059669";
        ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(sc.advantage, padX + 14 + colW * 2, cursorY + 64);
      } else if (sc.type === "cycles") {
        const colW = (contentW - 28) / 3;
        [sc.optimistic, sc.expected, sc.pessimistic].forEach((item, idx) => {
          const cx = padX + 14 + idx * colW;
          ctx.fillStyle = idx === 0 ? "#059669" : idx === 1 ? "#1e3a5f" : "#b45309";
          ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
          ctx.fillText((item.label || "").toUpperCase(), cx, cursorY + 42);
          ctx.fillStyle = "#0f172a";
          ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
          ctx.fillText(`${item.val}`, cx, cursorY + 64);
        });
      }

      cursorY += 102;
    });
  }

  // =========================================================================
  // 10. MILESTONE LEDGER TABLE
  // =========================================================================
  if (hasMilestones) {
    ctx.fillStyle = "#475569";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("GROWTH MILESTONE SCHEDULE", padX, cursorY);
    cursorY += 10;

    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(padX, cursorY, contentW, 28);
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(padX, cursorY);
    ctx.lineTo(padX + contentW, cursorY);
    ctx.moveTo(padX, cursorY + 28);
    ctx.lineTo(padX + contentW, cursorY + 28);
    ctx.stroke();

    const cols = [padX + 12, padX + 160, padX + 370, padX + 590, padX + contentW - 12];
    ctx.fillStyle = "#334155";
    ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("YEAR", cols[0], cursorY + 18);
    ctx.fillText("MONTHLY SIP", cols[1], cursorY + 18);
    ctx.fillText("TOTAL INVESTED", cols[2], cursorY + 18);
    ctx.fillText("WEALTH GAIN", cols[3], cursorY + 18);
    ctx.textAlign = "right";
    ctx.fillText("PORTFOLIO VALUE", cols[4], cursorY + 18);
    ctx.textAlign = "left";

    cursorY += 28;

    milestones.forEach((m) => {
      const rH = 24;
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(padX, cursorY + rH);
      ctx.lineTo(padX + contentW, cursorY + rH);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`Year ${m.year}`, cols[0], cursorY + 16);

      ctx.fillStyle = "#475569";
      ctx.font = "500 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(String(m.sip || ""), cols[1], cursorY + 16);
      ctx.fillText(String(m.invested || ""), cols[2], cursorY + 16);

      ctx.fillStyle = "#059669";
      ctx.font = "700 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(`+${String(m.profit || "").replace(/^\+/, "")}`, cols[3], cursorY + 16);

      ctx.textAlign = "right";
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(String(m.total || ""), cols[4], cursorY + 16);
      ctx.textAlign = "left";

      cursorY += rH;
    });

    cursorY += 16;
  }

  // =========================================================================
  // 11. EDITORIAL FOOTER DISCLAIMER
  // =========================================================================
  const cleanDisc = (
    sharePayload.disclaimer ||
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Figures above are hypothetical arithmetic illustrations based on assumed parameters and do not guarantee future performance. Dalal Investments (ARN-6217) is an AMFI-Registered Mutual Fund Distributor."
  ).replace(/^(Statutory )?Disclaimer:\s*/i, "");

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, height - 74);
  ctx.lineTo(width - padX, height - 74);
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.font = "500 10px -apple-system, BlinkMacSystemFont, sans-serif";
  const discLines = wrapText(
    ctx,
    `Statutory Disclaimer: ${cleanDisc}`,
    contentW
  ).slice(0, 4);
  discLines.forEach((line, idx) => {
    ctx.fillText(line, padX, height - 58 + idx * 14);
  });

  return canvas.toDataURL("image/png");
};