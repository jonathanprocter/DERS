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

    let score = raw;
    if (item.reverse) {
      score = reverseMax - raw;
    }

    if (item.weight) {
      score *= item.weight;
    }

    itemScores[item.id] = score;

    if (item.domain) {
      domainTotals[item.domain] = (domainTotals[item.domain] ?? 0) + score;
      domainCounts[item.domain] = (domainCounts[item.domain] ?? 0) + 1;
    }
  }

  let total: number;
  if (method === "mean") {
    const scores = Object.values(itemScores);
    total = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  } else {
    total = Object.values(itemScores).reduce((a, b) => a + b, 0);
  }

  const domainAverages: Record<string, number> = {};
  for (const domain in domainTotals) {
    domainAverages[domain] = domainTotals[domain] / domainCounts[domain];
  }

  return {
    total,
    itemScores,
    domainTotals,
    domainAverages,
    interpretation: getInterpretation(spec, total)
  };
}

function getInterpretation(spec: InstrumentSpec, score: number): string {
  if (!spec.scoring?.cutoffs) return "";

  for (const cutoff of spec.scoring.cutoffs) {
    if (score >= cutoff.min && score <= cutoff.max) {
      return cutoff.label;
    }
  }

  return "";
}


export function interpretFromCutoffs(score: number, cutoffs?: Cutoff[]): string {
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