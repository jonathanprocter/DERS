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
  if (!spec || !spec.scale || !spec.items) {
    throw new Error('Invalid assessment specification');
  }
  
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
    overall: total,
    domains: domainAverages,
    itemScores,
    interpretation: getInterpretation(spec, total)
  };
}

function getInterpretation(spec: InstrumentSpec, score: number): string {
  if (!spec.scoring?.cutoffs) return "No interpretation available";

  // Sort cutoffs to ensure proper order
  const sortedCutoffs = [...spec.scoring.cutoffs].sort((a, b) => a.min - b.min);

  for (const cutoff of sortedCutoffs) {
    if (score >= cutoff.min && score <= cutoff.max) {
      return cutoff.label;
    }
  }

  // Handle scores outside defined ranges
  const lastCutoff = sortedCutoffs[sortedCutoffs.length - 1];
  if (score > lastCutoff.max) {
    return lastCutoff.label;
  }

  const firstCutoff = sortedCutoffs[0];
  if (score < firstCutoff.min) {
    return firstCutoff.label;
  }

  return "Score out of range";
}

export function interpretFromCutoffs(score: number, cutoffs: Cutoff[]): string {
  if (!cutoffs || cutoffs.length === 0) {
    return "No interpretation available";
  }

  // Sort cutoffs by min value to ensure proper order
  const sortedCutoffs = [...cutoffs].sort((a, b) => a.min - b.min);

  // Find the appropriate cutoff range
  for (const cutoff of sortedCutoffs) {
    if (score >= cutoff.min && score <= cutoff.max) {
      return cutoff.label;
    }
  }

  // If no range matches exactly, find the closest one
  const lastCutoff = sortedCutoffs[sortedCutoffs.length - 1];
  if (score > lastCutoff.max) {
    return lastCutoff.label;
  }

  const firstCutoff = sortedCutoffs[0];
  if (score < firstCutoff.min) {
    return firstCutoff.label;
  }

  return "Score out of range";
}

export function calculatePercentile(score: number, normData?: any): number {
  return 50;
}

export function calculateTScore(score: number, normData?: any): number {
  return 50;
}