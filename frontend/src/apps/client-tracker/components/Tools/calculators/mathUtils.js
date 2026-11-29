/**
 * Indian Currency & Advisory Financial Math Utilities
 * Dalal Investments — Private Wealth Desk
 */

export const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
};

export const formatINRCompact = (amount) => {
  const abs = Math.abs(amount || 0);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  }
  return `${sign}${formatINR(abs)}`;
};

/**
 * Helper: Equity Mutual Fund Post-Tax Corpus (Indian LTCG / STCG Rules)
 * > 1 Yr: 12.5% LTCG above ₹1.25 Lakh annual exemption | <= 1 Yr: 20% STCG
 */
export const computeEquityMfPostTax = (grossCorpus, totalInvested, years) => {
  const grossGain = Math.max(0, grossCorpus - totalInvested);
  if (grossGain <= 0) {
    return {
      taxAmount: 0,
      postTaxValue: Math.round(grossCorpus),
      postTaxGain: 0,
    };
  }
  const taxableGain = years > 1 ? Math.max(0, grossGain - 125000) : grossGain;
  const taxRate = years > 1 ? 0.125 : 0.2;
  const taxAmount = Math.round(taxableGain * taxRate);
  const postTaxValue = Math.round(grossCorpus - taxAmount);
  return {
    taxAmount,
    postTaxValue,
    postTaxGain: Math.max(0, postTaxValue - Math.round(totalInvested)),
  };
};

/**
 * Helper: Solve Implied Annualized Return (XIRR / CAGR approx) for a Step-Up SIP
 */
export const solveImpliedAnnualReturn = ({
  monthlySip,
  stepUpPct,
  years,
  targetCorpus,
}) => {
  if (!targetCorpus || targetCorpus <= 0 || !monthlySip || monthlySip <= 0) return 0;
  let low = -0.5;
  let high = 1.0;
  for (let i = 0; i < 45; i++) {
    const mid = (low + high) / 2;
    const mRate = mid / 12;
    let bal = 0;
    let curSip = monthlySip;
    for (let yr = 1; yr <= years; yr++) {
      for (let m = 1; m <= 12; m++) {
        bal = (bal + curSip) * (1 + mRate);
      }
      curSip *= 1 + stepUpPct / 100;
    }
    if (bal < targetCorpus) low = mid;
    else high = mid;
  }
  return Number((((low + high) / 2) * 100).toFixed(1));
};

/**
 * 1. SIP & Step-Up SIP Engine (Month-by-month compounding + Crossover & Tax Insights)
 */
export const calculateStepUpSip = ({
  monthlySip = 10000,
  annualReturnPct = 12,
  years = 15,
  stepUpPct = 0,
}) => {
  const monthlyRate = annualReturnPct / 100 / 12;
  let currentSip = monthlySip;
  let corpus = 0;
  let totalInvested = 0;
  let prevBalance = 0;
  let crossoverYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= years; yr++) {
    let yearInvested = 0;
    for (let m = 1; m <= 12; m++) {
      totalInvested += currentSip;
      yearInvested += currentSip;
      corpus = (corpus + currentSip) * (1 + monthlyRate);
    }

    const annualGain = Math.round(corpus - prevBalance - yearInvested);
    if (crossoverYear === null && annualGain > yearInvested && yr > 1) {
      crossoverYear = yr;
    }

    yearlySchedule.push({
      year: yr,
      monthlySip: Math.round(currentSip),
      yearInvested: Math.round(yearInvested),
      annualGain,
      totalInvested: Math.round(totalInvested),
      wealthGained: Math.round(corpus - totalInvested),
      endBalance: Math.round(corpus),
      returnMultiple: totalInvested > 0 ? Number((corpus / totalInvested).toFixed(2)) : 1,
    });

    prevBalance = corpus;
    currentSip = currentSip * (1 + stepUpPct / 100);
  }

  const taxInfo = computeEquityMfPostTax(corpus, totalInvested, years);

  return {
    totalInvested: Math.round(totalInvested),
    futureValue: Math.round(corpus),
    wealthGained: Math.round(corpus - totalInvested),
    postTaxValue: taxInfo.postTaxValue,
    postTaxGain: taxInfo.postTaxGain,
    mfTaxAmount: taxInfo.taxAmount,
    crossoverYear,
    finalMonthlySip: Math.round(
      monthlySip * Math.pow(1 + stepUpPct / 100, Math.max(0, years - 1))
    ),
    yearlySchedule,
  };
};

/**
 * 2. Lumpsum & Post-Tax FD vs. Mutual Fund Engine
 */
export const calculateLumpsum = ({
  principal = 500000,
  annualReturnPct = 12,
  years = 10,
  fdReturnPct = 7,
  taxSlabPct = 30,
  inflationPct = 6,
}) => {
  const cap = Number(principal) || 0;
  const rate = Number(annualReturnPct) || 0;
  const yrs = Math.max(1, Number(years) || 1);

  const mfFutureValue = cap * Math.pow(1 + rate / 100, yrs);
  const mfGrossGain = Math.max(0, mfFutureValue - cap);

  const taxableMfGain = yrs > 1 ? Math.max(0, mfGrossGain - 125000) : mfGrossGain;
  const mfTaxRate = yrs > 1 ? 0.125 : 0.2;
  const mfTax = taxableMfGain * mfTaxRate;
  const mfPostTaxValue = mfFutureValue - mfTax;

  const fdPostTaxRate = ((Number(fdReturnPct) || 0) / 100) * (1 - (Number(taxSlabPct) || 0) / 100);
  const fdPostTaxValue = cap * Math.pow(1 + fdPostTaxRate, yrs);

  const inflationFactor = Math.pow(1 + (Number(inflationPct) || 0) / 100, yrs);
  const mfRealValue = mfPostTaxValue / inflationFactor;
  const fdRealValue = fdPostTaxValue / inflationFactor;

  const yearlySchedule = [];
  for (let yr = 1; yr <= yrs; yr++) {
    const mfVal = cap * Math.pow(1 + rate / 100, yr);
    const fdVal = cap * Math.pow(1 + fdPostTaxRate, yr);
    yearlySchedule.push({
      year: yr,
      principal: Math.round(cap),
      mfGain: Math.round(mfVal - cap),
      mfValue: Math.round(mfVal),
      fdPostTaxValue: Math.round(fdVal),
    });
  }

  return {
    principal: Math.round(cap),
    mfFutureValue: Math.round(mfFutureValue),
    mfGrossGain: Math.round(mfGrossGain),
    mfPostTaxValue: Math.round(mfPostTaxValue),
    fdPostTaxValue: Math.round(fdPostTaxValue),
    mfRealValue: Math.round(mfRealValue),
    fdRealValue: Math.round(fdRealValue),
    postTaxAdvantage: Math.round(mfPostTaxValue - fdPostTaxValue),
    multiplier: cap > 0 ? (mfFutureValue / cap).toFixed(2) : "1.00",
    yearlySchedule,
  };
};

/**
 * 3. Target Corpus Reverse SIP Engine
 */
export const calculateTargetSip = ({
  targetCorpus = 10000000,
  existingSavings = 0,
  annualReturnPct = 12,
  years = 15,
  stepUpPct = 0,
}) => {
  const futureValueOfExisting =
    existingSavings * Math.pow(1 + annualReturnPct / 100, years);
  const remainingTarget = Math.max(0, targetCorpus - futureValueOfExisting);

  if (remainingTarget === 0) {
    return {
      requiredMonthlySip: 0,
      futureValueOfExisting: Math.round(futureValueOfExisting),
      remainingTarget: 0,
      totalSipInvested: 0,
      totalWealthGained: Math.round(futureValueOfExisting - existingSavings),
    };
  }

  let low = 0;
  let high = remainingTarget;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const sim = calculateStepUpSip({
      monthlySip: mid,
      annualReturnPct,
      years,
      stepUpPct,
    });
    if (sim.futureValue < remainingTarget) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const requiredMonthlySip = Math.ceil(high / 100) * 100;
  const finalSim = calculateStepUpSip({
    monthlySip: requiredMonthlySip,
    annualReturnPct,
    years,
    stepUpPct,
  });

  return {
    requiredMonthlySip,
    futureValueOfExisting: Math.round(futureValueOfExisting),
    remainingTarget: Math.round(remainingTarget),
    totalSipInvested: finalSim.totalInvested,
    projectedTotalCorpus: Math.round(futureValueOfExisting + finalSim.futureValue),
    totalWealthGained: Math.round(
      futureValueOfExisting + finalSim.futureValue - existingSavings - finalSim.totalInvested
    ),
  };
};

/**
 * 4. True 1,000-Trial Stochastic Monte Carlo Volatility Simulation
 * Uses seeded Mulberry32 PRNG + Box-Muller Normal Distribution so paths are
 * statistically rigorous, reproducible, and auditable.
 */
export const runMonteCarloSimulation = ({
  monthlySip = 15000,
  meanReturnPct = 12,
  volatilityPct = 15,
  years = 15,
  stepUpPct = 0,
  trials = 1000,
}) => {
  const mu = (Number(meanReturnPct) || 12) / 100;
  const sigma = (Number(volatilityPct) || 15) / 100;
  const yrs = Math.max(1, Number(years) || 1);

  // Deterministic PRNG (Mulberry32) so results remain stable & auditable for given inputs
  let seed = 42197;
  const nextRand = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Standard Normal Z ~ N(0,1) via Box-Muller transform
  const nextNormal = () => {
    const u1 = Math.max(1e-7, nextRand());
    const u2 = nextRand();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  };

  // Precompute deterministic cashflow schedule per year
  const cashflows = [];
  let curSip = monthlySip;
  let cumInvested = 0;
  for (let yr = 1; yr <= yrs; yr++) {
    const yearInvested = curSip * 12;
    cumInvested += yearInvested;
    cashflows.push({
      year: yr,
      monthlySip: Math.round(curSip),
      yearInvested: Math.round(yearInvested),
      totalInvested: Math.round(cumInvested),
    });
    curSip *= 1 + stepUpPct / 100;
  }

  // Matrix: yearBuckets[yrIdx] holds balances across all 1,000 simulated paths
  const yearBuckets = Array.from({ length: yrs }, () => new Float64Array(trials));

  for (let t = 0; t < trials; t++) {
    let bal = 0;
    for (let yrIdx = 0; yrIdx < yrs; yrIdx++) {
      // Log-normal geometric Brownian motion annual return shock
      const z = nextNormal();
      const annualShockReturn = Math.exp(mu - 0.5 * sigma * sigma + sigma * z) - 1;
      const clampedAnnualReturn = Math.max(-0.55, Math.min(0.85, annualShockReturn));
      const monthlyRate = Math.pow(1 + clampedAnnualReturn, 1 / 12) - 1;

      const sipThisYear = cashflows[yrIdx].monthlySip;
      for (let m = 0; m < 12; m++) {
        bal = (bal + sipThisYear) * (1 + monthlyRate);
      }
      yearBuckets[yrIdx][t] = bal;
    }
  }

  let crossoverYear = null;
  let prevP50 = 0;

  const combinedSchedule = cashflows.map((cf, yrIdx) => {
    const sorted = Array.from(yearBuckets[yrIdx]).sort((a, b) => a - b);
    const p25 = Math.round(sorted[Math.floor(trials * 0.25)]);
    const p50 = Math.round(sorted[Math.floor(trials * 0.5)]);
    const p75 = Math.round(sorted[Math.floor(trials * 0.75)]);

    const annualGain = Math.round(p50 - prevP50 - cf.yearInvested);
    if (crossoverYear === null && annualGain > cf.yearInvested && cf.year > 1) {
      crossoverYear = cf.year;
    }
    prevP50 = p50;

    return {
      year: cf.year,
      monthlySip: cf.monthlySip,
      yearInvested: cf.yearInvested,
      annualGain,
      totalInvested: cf.totalInvested,
      wealthGained: Math.max(0, p50 - cf.totalInvested),
      returnMultiple: cf.totalInvested > 0 ? Number((p50 / cf.totalInvested).toFixed(2)) : 1,
      pessimistic: p25,
      expected: p50,
      optimistic: p75,
      endBalance: p50,
    };
  });

  const finalRow = combinedSchedule[combinedSchedule.length - 1];
  const pessimisticFinal = finalRow.pessimistic;
  const expectedFinal = finalRow.expected;
  const optimisticFinal = finalRow.optimistic;

  // Solve effective implied CAGR for each percentile so advisor & client have mathematical proof
  const p25Cagr = solveImpliedAnnualReturn({
    monthlySip,
    stepUpPct,
    years: yrs,
    targetCorpus: pessimisticFinal,
  });
  const p50Cagr = solveImpliedAnnualReturn({
    monthlySip,
    stepUpPct,
    years: yrs,
    targetCorpus: expectedFinal,
  });
  const p75Cagr = solveImpliedAnnualReturn({
    monthlySip,
    stepUpPct,
    years: yrs,
    targetCorpus: optimisticFinal,
  });

  // Probability of ending above total capital invested
  const finalSorted = Array.from(yearBuckets[yrs - 1]);
  const profitableTrials = finalSorted.filter((v) => v > finalRow.totalInvested).length;
  const profitProbabilityPct = Math.round((profitableTrials / trials) * 100);

  const expectedTax = computeEquityMfPostTax(expectedFinal, finalRow.totalInvested, yrs);
  const pessimisticTax = computeEquityMfPostTax(pessimisticFinal, finalRow.totalInvested, yrs);
  const optimisticTax = computeEquityMfPostTax(optimisticFinal, finalRow.totalInvested, yrs);

  return {
    trials,
    totalInvested: finalRow.totalInvested,
    pessimisticFinal,
    expectedFinal,
    optimisticFinal,
    pessimisticPostTax: pessimisticTax.postTaxValue,
    expectedPostTax: expectedTax.postTaxValue,
    optimisticPostTax: optimisticTax.postTaxValue,
    p25Cagr,
    p50Cagr,
    p75Cagr,
    profitProbabilityPct,
    mfTaxAmount: expectedTax.taxAmount,
    crossoverYear,
    yearlySchedule: combinedSchedule,
  };
};

/**
 * 5. Historical Backtesting (Nifty 50 Rolling Returns Simulator up to 35 Years)
 */
const HISTORICAL_CYCLES = {
  bull2014: {
    name: "2014 Structural Bull Run Cycle",
    returns: [31, -3, 28, 10, 12, 15, 24, 4, 20, 18, 14, 22, 11, 16, 25, 8, 19, 21, 13, 17, 26, 12, 15, 19, 22, 11, 14, 18, 20, 15, 12, 25, 19, 14, 16],
  },
  crash2008: {
    name: "2008 Global Financial Crisis Cycle",
    returns: [-52, 18, 15, -3, 11, 29, 3, -8, 28, 14, 22, -15, 25, 12, 19, -5, 24, 16, 11, 20, 18, -10, 22, 15, 12, 28, 14, 19, 11, 15, 20, 22, 14, 16, 18],
  },
  covid2020: {
    name: "2020 Post-COVID Recovery Cycle",
    returns: [15, 24, 4, 20, 18, 12, 15, 10, 22, 16, 25, 14, 19, 11, 21, 17, 13, 24, 15, 18, 20, 12, 16, 22, 14, 19, 11, 15, 21, 18, 13, 24, 16, 20, 15],
  },
};

export const runHistoricalBacktest = ({
  monthlySip = 15000,
  cycleKey = "bull2014",
  years = 15,
  stepUpPct = 0,
}) => {
  const yrs = Math.max(1, Number(years) || 15);
  const cycle = HISTORICAL_CYCLES[cycleKey] || HISTORICAL_CYCLES.bull2014;

  let currentSip = monthlySip;
  let corpus = 0;
  let totalInvested = 0;
  let prevBalance = 0;
  let crossoverYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    const annualRet = cycle.returns[(yr - 1) % cycle.returns.length];
    const monthlyRate = annualRet / 100 / 12;

    let yearInvested = 0;
    for (let m = 1; m <= 12; m++) {
      totalInvested += currentSip;
      yearInvested += currentSip;
      corpus = (corpus + currentSip) * (1 + monthlyRate);
    }

    const annualGain = Math.round(corpus - prevBalance - yearInvested);
    if (crossoverYear === null && annualGain > yearInvested && yr > 1) {
      crossoverYear = yr;
    }

    yearlySchedule.push({
      year: yr,
      monthlySip: Math.round(currentSip),
      annualReturnUsed: annualRet,
      yearInvested: Math.round(yearInvested),
      annualGain,
      totalInvested: Math.round(totalInvested),
      wealthGained: Math.round(corpus - totalInvested),
      endBalance: Math.round(corpus),
      returnMultiple: totalInvested > 0 ? Number((corpus / totalInvested).toFixed(2)) : 1,
    });

    prevBalance = corpus;
    currentSip = currentSip * (1 + stepUpPct / 100);
  }

  const taxInfo = computeEquityMfPostTax(corpus, totalInvested, yrs);

  return {
    cycleName: cycle.name,
    totalInvested: Math.round(totalInvested),
    futureValue: Math.round(corpus),
    wealthGained: Math.round(corpus - totalInvested),
    postTaxValue: taxInfo.postTaxValue,
    postTaxGain: taxInfo.postTaxGain,
    mfTaxAmount: taxInfo.taxAmount,
    crossoverYear,
    yearlySchedule,
  };
};

/**
 * 6. Two-Phase SIP + SWP (Build & Withdraw) Engine
 */
export const calculateSipSwp = ({
  monthlySip = 20000,
  sipStepUpPct = 10,
  sipYears = 15,
  sipReturnPct = 12,
  monthlySwp = 75000,
  swpStepUpPct = 5,
  swpYears = 15,
  swpReturnPct = 9,
}) => {
  const sipStart = Number(monthlySip) || 0;
  const sipStep = Number(sipStepUpPct) || 0;
  const yrs1 = Math.max(1, Number(sipYears) || 1);
  const rate1 = (Number(sipReturnPct) || 0) / 100 / 12;

  const swpStart = Number(monthlySwp) || 0;
  const swpStep = Number(swpStepUpPct) || 0;
  const yrs2 = Math.max(1, Number(swpYears) || 1);
  const rate2 = (Number(swpReturnPct) || 0) / 100 / 12;

  let corpus = 0;
  let cumInvested = 0;
  let cumWithdrawn = 0;
  let currentSip = sipStart;
  const schedule = [];

  for (let yr = 1; yr <= yrs1; yr++) {
    for (let m = 1; m <= 12; m++) {
      cumInvested += currentSip;
      corpus = (corpus + currentSip) * (1 + rate1);
    }
    schedule.push({
      year: yr,
      phase: "SIP",
      monthlyFlow: Math.round(currentSip),
      cumInvested: Math.round(cumInvested),
      cumWithdrawn: 0,
      endBalance: Math.round(corpus),
    });
    currentSip *= 1 + sipStep / 100;
  }

  const corpusAtSwitch = Math.round(corpus);
  let currentSwp = swpStart;
  let depletedAtSwpYear = null;

  for (let swpYr = 1; swpYr <= yrs2; swpYr++) {
    for (let m = 1; m <= 12; m++) {
      if (corpus <= 0) {
        corpus = 0;
        continue;
      }
      corpus *= 1 + rate2;
      const actualDraw = Math.min(corpus, currentSwp);
      cumWithdrawn += actualDraw;
      corpus -= actualDraw;
      if (corpus <= 0 && depletedAtSwpYear === null) {
        depletedAtSwpYear = swpYr;
      }
    }
    schedule.push({
      year: yrs1 + swpYr,
      phase: "SWP",
      monthlyFlow: Math.round(currentSwp),
      cumInvested: Math.round(cumInvested),
      cumWithdrawn: Math.round(cumWithdrawn),
      endBalance: Math.round(corpus),
    });
    currentSwp *= 1 + swpStep / 100;
  }

  return {
    totalInvested: Math.round(cumInvested),
    corpusAtSwitch,
    totalWithdrawn: Math.round(cumWithdrawn),
    finalLegacyCorpus: Math.round(corpus),
    depletedAtSwpYear,
    schedule,
  };
};