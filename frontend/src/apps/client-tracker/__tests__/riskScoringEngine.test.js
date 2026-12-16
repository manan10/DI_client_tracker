import { describe, it, expect } from 'vitest';
import { calculateRiskAssessment } from '../../../shared/utils/riskProfiler/riskScoringEngine';
import { RISK_QUESTIONS } from '../../../shared/utils/riskProfiler/riskQuestions';

describe('calculateRiskAssessment (SEBI Risk Profiler)', () => {
  it('scores minimum-risk answers as Conservative', () => {
    const minAnswers = {};
    for (const q of RISK_QUESTIONS) {
      const lowest = [...q.options].sort((a, b) => a.points - b.points)[0];
      minAnswers[q.id] = lowest.value;
    }

    const result = calculateRiskAssessment(minAnswers, 'en');
    expect(result.isComplete).toBe(true);
    expect(result.tier.key).toBe('Conservative');
    expect(result.capacityScore).toBeLessThanOrEqual(40);
    expect(result.toleranceScore).toBeLessThanOrEqual(40);
  });

  it('scores maximum-risk answers as Aggressive when no guardrails trigger', () => {
    const maxAnswers = {};
    for (const q of RISK_QUESTIONS) {
      const highest = [...q.options].sort((a, b) => b.points - a.points)[0];
      maxAnswers[q.id] = highest.value;
    }

    const result = calculateRiskAssessment(maxAnswers, 'en');
    expect(result.isComplete).toBe(true);
    expect(result.tier.key).toBe('Aggressive');
    expect(result.overrideApplied).toBe(false);
    expect(result.capacityScore).toBe(100);
    expect(result.toleranceScore).toBe(100);
  });

  it('caps Aggressive profile at Conservative when horizon is under 1 year', () => {
    const maxAnswers = {};
    for (const q of RISK_QUESTIONS) {
      const highest = [...q.options].sort((a, b) => b.points - a.points)[0];
      maxAnswers[q.id] = highest.value;
    }
    const horizonQ = RISK_QUESTIONS.find((q) => q.id === 'horizon');
    const shortestHorizon = [...horizonQ.options].sort((a, b) => a.points - b.points)[0];
    maxAnswers.horizon = shortestHorizon.value;

    const result = calculateRiskAssessment(maxAnswers, 'en');
    expect(result.tier.key).toBe('Conservative');
    expect(result.overrideApplied).toBe(true);
  });
});
