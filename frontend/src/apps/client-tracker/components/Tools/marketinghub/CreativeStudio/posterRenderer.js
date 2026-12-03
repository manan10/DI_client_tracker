import { CARD_FONTS } from "./studioConstants";

export function roundedRectPath(ctx, x, y, w, h, r) {
  const radii = Array.isArray(r) ? r : [r, r, r, r];
  const [tl, tr, br, bl] = radii.map((val) =>
    Math.max(0, Math.min(val, Math.min(w, h) / 2))
  );
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

export function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  if (!text) return y;
  const words = String(text).split(/\s+/);
  let line = "";
  let lineCount = 0;
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line.trim()}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line.trim(), x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line.trim(), x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawSignatureLogo(ctx, logoImg, cx, cy, height) {
  if (!logoImg || !logoImg.complete) return 0;
  const ratio = logoImg.width / logoImg.height || 1;
  const width = height * ratio;

  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, height * 0.72);
  aura.addColorStop(0, "rgba(251, 191, 36, 0.28)");
  aura.addColorStop(1, "transparent");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, height * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.drawImage(logoImg, cx - width / 2, cy - height / 2, width, height);
  return width;
}

/**
 * Multi-Layout, Multi-Typography Private Wealth Advertising Poster Renderer (1080x1080 or 1080x1920)
 */
export function drawPosterToCanvas({
  canvas,
  content,
  theme,
  cardFormat,
  layoutId = "dual-vs",
  fontId = "sovereign-editorial",
  logoImg
}) {
  if (!canvas) return;

  const fontSpec = CARD_FONTS.find((f) => f.id === fontId) || CARD_FONTS[0];
  const scale = fontSpec.headingScale || 1;

  const fBrand = (px) => `${fontSpec.brandWeight} ${Math.round(px)}px ${fontSpec.brandFont}`;
  const fHead = (px) => `${fontSpec.headingWeight} ${Math.round(px * scale)}px ${fontSpec.headingFont}`;
  const fNum = (px) => `${fontSpec.numberWeight} ${Math.round(px)}px ${fontSpec.numberFont}`;
  const fBody = (px, weight) => `${weight || fontSpec.bodyWeight} ${Math.round(px)}px ${fontSpec.bodyFont}`;

  const isStatus = cardFormat === "status";
  const width = 1080;
  const height = isStatus ? 1920 : 1080;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // =========================================================================
  // 1. MULTI-STOP STUDIO GRADIENT BACKDROP & LIGHTING
  // =========================================================================
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, theme.bgStart);
  bgGrad.addColorStop(0.5, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const topGlow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.16,
    20,
    width * 0.5,
    height * 0.16,
    660
  );
  topGlow.addColorStop(0, theme.glowPrimary);
  topGlow.addColorStop(1, "transparent");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  const botGlow = ctx.createRadialGradient(
    width * 0.78,
    height * 0.84,
    20,
    width * 0.78,
    height * 0.84,
    580
  );
  botGlow.addColorStop(0, theme.glowSecondary);
  botGlow.addColorStop(1, "transparent");
  ctx.fillStyle = botGlow;
  ctx.fillRect(0, 0, width, height);

  // Subtle Upward Compounding Arc in Background
  ctx.save();
  ctx.strokeStyle = theme.accentBright;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.12;
  ctx.beginPath();
  ctx.moveTo(36, height * 0.82);
  ctx.bezierCurveTo(
    width * 0.35,
    height * 0.78,
    width * 0.68,
    height * 0.52,
    width - 36,
    height * 0.24
  );
  ctx.stroke();
  ctx.restore();

  // Outer Frame Border
  const padOuter = 30;
  ctx.save();
  roundedRectPath(
    ctx,
    padOuter,
    padOuter,
    width - padOuter * 2,
    height - padOuter * 2,
    26
  );
  ctx.strokeStyle = layoutId === "bullion-crest" ? theme.highlightGold : theme.cardBorder;
  ctx.lineWidth = layoutId === "bullion-crest" ? 3 : 2;
  ctx.stroke();

  if (layoutId === "bullion-crest") {
    roundedRectPath(
      ctx,
      padOuter + 10,
      padOuter + 10,
      width - (padOuter + 10) * 2,
      height - (padOuter + 10) * 2,
      20
    );
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  const padX = 68;
  const innerW = width - padX * 2;
  let y = isStatus ? 88 : 64;

  // =========================================================================
  // 2. SINGLE AUTHORITATIVE BRAND MASTHEAD (ALIGNED WITH CREDENTIALS & PHONE)
  // =========================================================================
  const tagText = (content.categoryTag || "WEALTH INSIGHT").toUpperCase();
  const credentialText = "Uday Ashokbhai Dalal  •  ARN-6217  •  +91 98980 65499";

  if (layoutId === "bullion-crest") {
    const logoH = isStatus ? 104 : 84;
    drawSignatureLogo(ctx, logoImg, width / 2, y + logoH / 2, logoH);
    y += logoH + 16;

    ctx.fillStyle = theme.textPrimary;
    ctx.textAlign = "center";
    ctx.font = fBrand(isStatus ? 48 : 42);
    ctx.fillText("Dalal Investment", width / 2, y + 34);
    y += 46;

    const ruleW = 540;
    const ruleGrad = ctx.createLinearGradient(
      width / 2 - ruleW / 2,
      y,
      width / 2 + ruleW / 2,
      y
    );
    ruleGrad.addColorStop(0, "transparent");
    ruleGrad.addColorStop(0.5, theme.highlightGold);
    ruleGrad.addColorStop(1, "transparent");
    ctx.fillStyle = ruleGrad;
    ctx.fillRect(width / 2 - ruleW / 2, y + 4, ruleW, 2.5);
    y += 26;

    ctx.fillStyle = theme.highlightGold;
    ctx.font = fBody(17, "800");
    ctx.fillText(credentialText.toUpperCase(), width / 2, y + 10);

    ctx.fillStyle = theme.textMuted;
    ctx.font = fBody(12, "700");
    ctx.fillText("AMFI REGISTERED MUTUAL FUND DISTRIBUTOR", width / 2, y + 30);
    ctx.textAlign = "left";

    y += isStatus ? 64 : 46;
  } else {
    const logoH = isStatus ? 96 : 82;
    const ratio = logoImg && logoImg.complete ? logoImg.width / logoImg.height || 1 : 1;
    const logoW = logoImg && logoImg.complete ? logoH * ratio : 0;

    if (logoW > 0) {
      drawSignatureLogo(ctx, logoImg, padX + logoW / 2, y + logoH / 2, logoH);
    }

    const brandX = logoW > 0 ? padX + logoW + 22 : padX;

    // Measure both lines first so the gold accent rule matches the full block width
    ctx.font = fBrand(isStatus ? 44 : 38);
    const nameWidth = ctx.measureText("Dalal Investment").width;

    const credFontSize = isStatus ? 16.5 : 15;
    ctx.font = fBody(credFontSize, "800");
    const credWidth = ctx.measureText(credentialText).width;

    // Topic Pill on Top Right
    ctx.font = fBody(13.5, "800");
    const tagW = Math.min(ctx.measureText(tagText).width + 30, 230);
    const maxBrandAreaW = innerW - (logoW > 0 ? logoW + 22 : 0) - tagW - 24;
    const ruleWidth = Math.min(Math.max(nameWidth, credWidth), maxBrandAreaW);

    // Firm Title
    ctx.fillStyle = theme.textPrimary;
    ctx.font = fBrand(isStatus ? 44 : 38);
    ctx.fillText("Dalal Investment", brandX, y + (isStatus ? 36 : 30));

    // Proportional Gold-to-Accent Rule spanning full width of text block
    const lineGrad = ctx.createLinearGradient(brandX, y, brandX + ruleWidth, y);
    lineGrad.addColorStop(0, theme.highlightGold);
    lineGrad.addColorStop(0.75, theme.accentBright);
    lineGrad.addColorStop(1, "transparent");
    ctx.fillStyle = lineGrad;
    ctx.fillRect(brandX, y + (isStatus ? 46 : 39), ruleWidth, 2.5);

    // Distributor Name • ARN • Mobile Number
    ctx.fillStyle = theme.highlightGold;
    ctx.font = fBody(credFontSize, "800");
    ctx.fillText(
      credentialText,
      brandX,
      y + (isStatus ? 73 : 63),
      maxBrandAreaW
    );

    // AMFI Sub-designation
    ctx.fillStyle = theme.textMuted;
    ctx.font = fBody(11.5, "700");
    ctx.fillText(
      "AMFI REGISTERED MUTUAL FUND DISTRIBUTOR",
      brandX,
      y + (isStatus ? 93 : 81)
    );

    // Render Topic Pill on Top Right
    ctx.font = fBody(13.5, "800");
    const tagGrad = ctx.createLinearGradient(width - padX - tagW, y, width - padX, y + 36);
    tagGrad.addColorStop(0, theme.ctaBgStart);
    tagGrad.addColorStop(1, theme.ctaBgEnd);

    ctx.fillStyle = tagGrad;
    roundedRectPath(ctx, width - padX - tagW, y + 14, tagW, 36, 999);
    ctx.fill();

    ctx.fillStyle = theme.ctaText;
    ctx.textAlign = "right";
    ctx.fillText(tagText, width - padX - 15, y + 37);
    ctx.textAlign = "left";

    y += logoH + (isStatus ? 34 : 24);

    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();

    y += isStatus ? 56 : 38;
  }

  // =========================================================================
  // 3. EXPRESSIVE ADVERTISING HEADLINE
  // =========================================================================
  const isCentered = layoutId === "bullion-crest";
  ctx.fillStyle = theme.textPrimary;
  ctx.font = fHead(isStatus ? 64 : 50);
  if (isCentered) ctx.textAlign = "center";
  y = drawWrappedText(
    ctx,
    content.headline || "",
    isCentered ? width / 2 : padX,
    y + 40,
    innerW,
    isStatus ? 78 : 60,
    2
  );
  ctx.textAlign = "left";

  y += isStatus ? 44 : 28;

  // Comparison Context Sub-header
  const compTitle = (content.comparisonTitle || "ILLUSTRATIVE COMPARISON").toUpperCase();
  ctx.fillStyle = theme.accentBright;
  ctx.font = fBody(isStatus ? 21 : 17, "800");
  if (isCentered) {
    ctx.textAlign = "center";
    ctx.fillText(compTitle, width / 2, y + 16);
    ctx.textAlign = "left";
  } else {
    ctx.fillText(compTitle, padX, y + 16);
  }

  y += isStatus ? 44 : 32;

  // =========================================================================
  // 4. LAYOUT-SPECIFIC DATA VISUALIZATION & HERO CALLOUT
  // =========================================================================
  if (layoutId === "exec-stack") {
    const panelH = isStatus ? 410 : 275;
    ctx.fillStyle = theme.cardBg;
    roundedRectPath(ctx, padX, y, innerW, panelH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    const pPad = 36;
    let py = y + (isStatus ? 68 : 54);

    const drawFullBar = (barObj, isWinner, barY) => {
      const pct = Math.max(25, Math.min(100, Number(barObj?.percent) || 50));
      ctx.fillStyle = isWinner ? theme.textPrimary : theme.textSecondary;
      ctx.font = fBody(isStatus ? 26 : 23, isWinner ? "800" : "600");
      ctx.fillText(barObj?.label || "", padX + pPad, barY);

      ctx.fillStyle = isWinner ? theme.highlightGold : theme.textSecondary;
      ctx.font = fNum(isStatus ? 36 : 30);
      ctx.textAlign = "right";
      ctx.fillText(barObj?.valueText || "—", width - padX - pPad, barY);
      ctx.textAlign = "left";

      const trackY = barY + 16;
      const trackW = innerW - pPad * 2;
      const trackH = isStatus ? 34 : 26;
      ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.08)" : "rgba(0,0,0,0.42)";
      roundedRectPath(ctx, padX + pPad, trackY, trackW, trackH, 999);
      ctx.fill();

      const fillW = (trackW * pct) / 100;
      if (isWinner) {
        const g = ctx.createLinearGradient(padX + pPad, trackY, padX + pPad + fillW, trackY);
        g.addColorStop(0, theme.accent);
        g.addColorStop(1, theme.highlightGold);
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = theme.textMuted;
      }
      roundedRectPath(ctx, padX + pPad, trackY, fillW, trackH, 999);
      ctx.fill();
    };

    drawFullBar(content.barA, false, py);
    py += isStatus ? 168 : 115;
    drawFullBar(content.barB, true, py);

    y += panelH + (isStatus ? 48 : 30);
  } else if (layoutId === "hero-split") {
    const blockH = isStatus ? 560 : 410;
    const leftW = innerW * 0.48;
    const rightW = innerW * 0.48;
    const rightX = padX + innerW - rightW;
    const subH = (blockH - 26) / 2;

    // Top-Left Card
    ctx.fillStyle = theme.cardBg;
    roundedRectPath(ctx, padX, y, leftW, subH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = theme.textMuted;
    ctx.font = fBody(20, "700");
    ctx.fillText(content.barA?.label || "Option A", padX + 28, y + 48);
    ctx.fillStyle = theme.textSecondary;
    ctx.font = fNum(48);
    ctx.fillText(content.barA?.valueText || "—", padX + 28, y + subH - 36);

    // Bottom-Left Card
    const botY = y + subH + 26;
    ctx.fillStyle = theme.cardBg;
    roundedRectPath(ctx, padX, botY, leftW, subH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.highlightGold;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = theme.accentBright;
    ctx.font = fBody(20, "800");
    ctx.fillText(content.barB?.label || "Smart Option", padX + 28, botY + 48);
    ctx.fillStyle = theme.highlightGold;
    ctx.font = fNum(50);
    ctx.fillText(content.barB?.valueText || "—", padX + 28, botY + subH - 36);

    // Right Full-Height Hero Spotlight Card
    const heroGrad = ctx.createLinearGradient(rightX, y, rightX + rightW, y + blockH);
    heroGrad.addColorStop(0, theme.ctaBgStart);
    heroGrad.addColorStop(1, theme.ctaBgEnd);
    ctx.save();
    ctx.shadowColor = theme.glowPrimary;
    ctx.shadowBlur = 28;
    ctx.fillStyle = heroGrad;
    roundedRectPath(ctx, rightX, y, rightW, blockH, 24);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = theme.ctaText;
    ctx.textAlign = "center";
    ctx.font = fBody(18, "800");
    ctx.fillText("NET ADVANTAGE", rightX + rightW / 2, y + 60);

    ctx.font = fNum(isStatus ? 64 : 54);
    drawWrappedText(
      ctx,
      content.keyMetric?.value || "",
      rightX + rightW / 2,
      y + blockH * 0.5,
      rightW - 36,
      62,
      2
    );

    if (content.keyMetric?.label) {
      ctx.font = fBody(18, "800");
      drawWrappedText(
        ctx,
        content.keyMetric.label.toUpperCase(),
        rightX + rightW / 2,
        y + blockH - 72,
        rightW - 40,
        24,
        2
      );
    }
    ctx.textAlign = "left";

    y += blockH + (isStatus ? 56 : 36);
  } else {
    const gap = 36;
    const colW = (innerW - gap) / 2;
    const cardH = isStatus ? 390 : 255;

    // Left Card
    ctx.save();
    ctx.fillStyle = theme.cardBg;
    roundedRectPath(ctx, padX, y, colW, cardH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = theme.textMuted;
    ctx.font = fBody(isStatus ? 23 : 19, "700");
    drawWrappedText(
      ctx,
      content.barA?.label || "Option A",
      padX + 30,
      y + (isStatus ? 58 : 44),
      colW - 60,
      26,
      2
    );

    ctx.fillStyle = theme.textSecondary;
    ctx.font = fNum(isStatus ? 62 : 48);
    ctx.fillText(
      content.barA?.valueText || "—",
      padX + 30,
      y + (isStatus ? 225 : 158)
    );

    const pctA = Math.max(25, Math.min(100, Number(content.barA?.percent) || 50));
    const meterW = colW - 60;
    const meterY = y + cardH - (isStatus ? 50 : 38);
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.08)" : "rgba(0, 0, 0, 0.42)";
    roundedRectPath(ctx, padX + 30, meterY, meterW, 13, 999);
    ctx.fill();
    ctx.fillStyle = theme.textMuted;
    roundedRectPath(ctx, padX + 30, meterY, (meterW * pctA) / 100, 13, 999);
    ctx.fill();

    // Right Card
    const rightX = padX + colW + gap;
    ctx.save();
    ctx.shadowColor = theme.glowPrimary;
    ctx.shadowBlur = 26;
    ctx.fillStyle = theme.cardBg;
    roundedRectPath(ctx, rightX, y, colW, cardH, 22);
    ctx.fill();
    ctx.strokeStyle = theme.highlightGold;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = theme.accentBright;
    ctx.font = fBody(isStatus ? 23 : 19, "800");
    drawWrappedText(
      ctx,
      content.barB?.label || "Smart Strategy",
      rightX + 30,
      y + (isStatus ? 58 : 44),
      colW - 60,
      26,
      2
    );

    ctx.fillStyle = theme.highlightGold;
    ctx.font = fNum(isStatus ? 66 : 52);
    ctx.fillText(
      content.barB?.valueText || "—",
      rightX + 30,
      y + (isStatus ? 225 : 158)
    );

    const pctB = Math.max(40, Math.min(100, Number(content.barB?.percent) || 100));
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.08)" : "rgba(0, 0, 0, 0.42)";
    roundedRectPath(ctx, rightX + 30, meterY, meterW, 13, 999);
    ctx.fill();
    const barGrad = ctx.createLinearGradient(rightX + 30, meterY, rightX + 30 + meterW, meterY);
    barGrad.addColorStop(0, theme.accent);
    barGrad.addColorStop(1, theme.highlightGold);
    ctx.fillStyle = barGrad;
    roundedRectPath(ctx, rightX + 30, meterY, (meterW * pctB) / 100, 13, 999);
    ctx.fill();

    // Center "VS" Medallion
    const vsR = isStatus ? 34 : 28;
    const vsCx = width / 2;
    const vsCy = y + cardH / 2;
    ctx.save();
    ctx.fillStyle = theme.bgStart;
    ctx.beginPath();
    ctx.arc(vsCx, vsCy, vsR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.highlightGold;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = theme.highlightGold;
    ctx.font = fBody(isStatus ? 20 : 16, "800");
    ctx.textAlign = "center";
    ctx.fillText("VS", vsCx, vsCy + 6);
    ctx.textAlign = "left";
    ctx.restore();

    y += cardH + (isStatus ? 48 : 30);
  }

  // Hero Banner
  if (layoutId !== "hero-split" && content.keyMetric?.value) {
    const heroH = isStatus ? 176 : 132;
    const heroGrad = ctx.createLinearGradient(padX, y, width - padX, y + heroH);
    heroGrad.addColorStop(0, theme.ctaBgStart);
    heroGrad.addColorStop(1, theme.ctaBgEnd);

    ctx.save();
    ctx.shadowColor = theme.glowPrimary;
    ctx.shadowBlur = 28;
    ctx.fillStyle = heroGrad;
    roundedRectPath(ctx, padX, y, innerW, heroH, 22);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = theme.ctaText;
    ctx.textAlign = "center";
    ctx.font = fNum(isStatus ? 70 : 54);
    ctx.fillText(content.keyMetric.value, width / 2, y + (isStatus ? 92 : 68));

    if (content.keyMetric.label) {
      ctx.font = fBody(isStatus ? 21 : 17, "800");
      ctx.fillText(
        content.keyMetric.label.toUpperCase(),
        width / 2,
        y + (isStatus ? 138 : 104)
      );
    }
    ctx.textAlign = "left";

    y += heroH + (isStatus ? 56 : 34);
  }

  // =========================================================================
  // 5. CENTERED TAKEAWAY LINE (SPACED EVENLY ABOVE FOOTER)
  // =========================================================================
  const footerY = height - padOuter - (isStatus ? 116 : 86);

  if (content.takeaway) {
    const availableSpace = Math.max(60, footerY - y);
    const takeawayY = y + availableSpace * 0.42;

    ctx.fillStyle = theme.textSecondary;
    ctx.font = fBody(isStatus ? 30 : 22, "700");
    ctx.textAlign = "center";
    drawWrappedText(
      ctx,
      content.takeaway,
      width / 2,
      takeawayY,
      innerW - 40,
      isStatus ? 42 : 30,
      2
    );
    ctx.textAlign = "left";
  }

  // =========================================================================
  // 6. CLEAN CALL-TO-ACTION & SEBI DISCLAIMER FOOTER
  // =========================================================================
  const footGrad = ctx.createLinearGradient(padX, footerY, width - padX, footerY);
  footGrad.addColorStop(0, "transparent");
  footGrad.addColorStop(0.2, theme.highlightGold);
  footGrad.addColorStop(0.8, theme.accentBright);
  footGrad.addColorStop(1, "transparent");
  ctx.fillStyle = footGrad;
  ctx.fillRect(padX, footerY, innerW, 2);

  ctx.fillStyle = theme.highlightGold;
  ctx.font = fBody(isStatus ? 18 : 15, "800");
  ctx.textAlign = "center";
  ctx.fillText(
    "CONNECT WITH US TO START OR REVIEW YOUR INVESTMENT PLAN",
    width / 2,
    footerY + (isStatus ? 40 : 32)
  );

  ctx.fillStyle = theme.textMuted;
  ctx.font = fBody(isStatus ? 14 : 12.5, "500");
  ctx.fillText(
    "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    width / 2,
    footerY + (isStatus ? 70 : 56)
  );
  ctx.textAlign = "left";
}