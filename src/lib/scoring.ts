export type ScaleOption = { label: string; value: number };
export type Item = { id: string; text: string; reverse?: boolean; weight?: number; domain?: string };
export type Cutoff = { min: number; max: number; label: string; note?: string };
export type Scoring = { reverseMax?: number; method?: "sum" | "mean"; cutoffs?: Cutoff[]; domains?: string[]; };
export type InstrumentSpec = { slug: string; title: string; scale: ScaleOption[]; items: Item[]; scoring?: Scoring; };
export type Answers = Record<string, number>;

export function scoreInstrument(spec: InstrumentSpec, answers: Answers) {
  const reverseMax = spec.scoring?.reverseMax ?? Math.max(...spec.scale.map(s => s.value));
  const method = spec.scoring?.method ?? "sum";
  const itemScores: Record<string, number> = {};
  const domainTotals: Record<string, number> = {};
  const domainCounts: Record<string, number> = {};

  for (const item of spec.items) {
    const raw = answers[item.id];
    if (typeof raw !== "number") continue;
    const val = item.reverse ? (reverseMax - raw) : raw;
    const weighted = (item.weight ?? 1) * val;
    itemScores[item.id] = weighted;
    if (item.domain) {
      domainTotals[item.domain] = (domainTotals[item.domain] ?? 0) + weighted;
      domainCounts[item.domain] = (domainCounts[item.domain] ?? 0) + 1;
    }
  }

  const total = Object.values(itemScores).reduce((a,b)=>a+b,0);
  const denom = method === "mean" ? (Object.keys(itemScores).length || 1) : 1;
  const overall = total / denom;
  const domains = Object.fromEntries(Object.entries(domainTotals).map(([k,v])=>{
    const d = method==="mean" ? (domainCounts[k]||1) : 1;
    return [k, v/d];
  }));
  return { overall, domains, itemScores };
}

export function interpretFromCutoffs(score: number, cutoffs?: Cutoff[]) {
  if (!cutoffs || !cutoffs.length) return null;
  for (const c of cutoffs) { if (score >= c.min && score <= c.max) return { label: c.label, note: c.note ?? "" }; }
  return null;
}
import type { AssessmentSpec } from '@/questions';

export interface Answers {
  [questionId: string]: number;
}

export interface ScoreResult {
  rawScore: number;
  interpretation: string;
  severity?: string;
  percentile?: number;
  tScore?: number;
}

export interface AssessmentResults {
  [scaleName: string]: ScoreResult;
}

export function scoreInstrument(spec: AssessmentSpec, answers: Answers): AssessmentResults {
  if (!spec.scoring) {
    return {
      total: {
        rawScore: 0,
        interpretation: 'No scoring configuration available'
      }
    };
  }

  const results: AssessmentResults = {};

  // Handle different scoring types
  if (spec.scoring.type === 'sum') {
    // Simple sum scoring
    const score = spec.items.reduce((sum, item) => {
      const answer = answers[item.id];
      return sum + (typeof answer === 'number' ? answer : 0);
    }, 0);

    results.total = {
      rawScore: score,
      interpretation: interpretFromCutoffs(score, spec.scoring.cutoffs || [])
    };
  } else if (spec.scoring.scales) {
    // Multi-scale scoring
    for (const [scaleName, scaleConfig] of Object.entries(spec.scoring.scales)) {
      const scaleItems = scaleConfig.items || [];
      const score = scaleItems.reduce((sum: number, itemId: string) => {
        const answer = answers[itemId];
        return sum + (typeof answer === 'number' ? answer : 0);
      }, 0);

      results[scaleName] = {
        rawScore: score,
        interpretation: interpretFromCutoffs(score, scaleConfig.cutoffs || [])
      };
    }
  }

  return results;
}

export function interpretFromCutoffs(score: number, cutoffs: any[]): string {
  if (!cutoffs || cutoffs.length === 0) {
    return `Score: ${score}`;
  }

  // Sort cutoffs by score in ascending order
  const sortedCutoffs = [...cutoffs].sort((a, b) => a.score - b.score);

  // Find the appropriate interpretation
  for (let i = sortedCutoffs.length - 1; i >= 0; i--) {
    if (score >= sortedCutoffs[i].score) {
      return sortedCutoffs[i].label;
    }
  }

  // If score is below all cutoffs, return the lowest interpretation
  return sortedCutoffs[0]?.label || `Score: ${score}`;
}

export function calculatePercentile(score: number, normData?: any): number {
  // Placeholder for percentile calculation
  // Would need normative data to implement properly
  return 50;
}

export function calculateTScore(score: number, normData?: any): number {
  // Placeholder for T-score calculation
  // Would need normative data to implement properly
  return 50;
}
