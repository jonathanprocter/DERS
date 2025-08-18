
export type ScaleOption = { label: string; value: number };
export type Item = { id: string; text: string; reverse?: boolean; weight?: number; domain?: string };
export type Cutoff = { min: number; max: number; label: string; note?: string };
export type Scoring = {
  reverseMax?: number;
  method?: "sum" | "mean";
  cutoffs?: Cutoff[];
  domains?: string[];
  type?: string;
  scales?: Record<string, any>;
};
export type InstrumentSpec = {
  slug: string;
  title: string;
  description?: string;
  scale: ScaleOption[];
  items: Item[];
  scoring?: Scoring;
};
export type Answers = Record<string, number>;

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
  if (!cutoffs || !cutoffs.length) return `Score: ${score}`;

  // Sort cutoffs by score in ascending order
  const sortedCutoffs = [...cutoffs].sort((a, b) => a.min - b.min);

  // Find the appropriate interpretation
  for (const c of sortedCutoffs) {
    if (score >= c.min && score <= c.max) return c.label;
  }

  return `Score: ${score}`;
}

export function calculatePercentile(score: number, normData?: any): number {
  // Placeholder for percentile calculation
  return 50;
}

export function calculateTScore(score: number, normData?: any): number {
  // Placeholder for T-score calculation
  return 50;
}
