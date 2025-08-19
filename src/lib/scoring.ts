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

export interface DERSScores {
  nonacceptance: number;
  goals: number;
  impulse: number;
  awareness: number;
  strategies: number;
  clarity: number;
  total: number;
}

export function calculateDERSScores(answers: Record<string, number>): DERSScores {
  // Ensure answers is not null/undefined
  if (!answers || typeof answers !== 'object') {
    return {
      nonacceptance: 0,
      goals: 0,
      impulse: 0,
      awareness: 0,
      strategies: 0,
      clarity: 0,
      total: 0
    };
  }

  const reversedItems = [1, 2, 6, 7, 8, 10, 17, 20, 22, 24, 34];

  // Convert answers and apply reverse scoring
  const processedAnswers: Record<number, number> = {};
  Object.entries(answers).forEach(([key, value]) => {
    const itemNum = parseInt(key);
    if (isNaN(itemNum) || isNaN(value)) return; // Skip invalid entries

    if (reversedItems.includes(itemNum)) {
      // Reverse score: 1->5, 2->4, 3->3, 4->2, 5->1
      processedAnswers[itemNum] = 6 - value;
    } else {
      processedAnswers[itemNum] = value;
    }
  });

  const nonacceptance = (processedAnswers[1] || 0) + (processedAnswers[2] || 0) + (processedAnswers[3] || 0) + (processedAnswers[4] || 0) + (processedAnswers[5] || 0);
  const goals = (processedAnswers[6] || 0) + (processedAnswers[7] || 0) + (processedAnswers[8] || 0) + (processedAnswers[9] || 0) + (processedAnswers[10] || 0);
  const impulse = (processedAnswers[11] || 0) + (processedAnswers[12] || 0) + (processedAnswers[13] || 0) + (processedAnswers[14] || 0) + (processedAnswers[15] || 0);
  const awareness = (processedAnswers[16] || 0) + (processedAnswers[17] || 0) + (processedAnswers[18] || 0) + (processedAnswers[19] || 0) + (processedAnswers[20] || 0);
  const strategies = (processedAnswers[21] || 0) + (processedAnswers[22] || 0) + (processedAnswers[23] || 0) + (processedAnswers[24] || 0) + (processedAnswers[25] || 0);
  const clarity = (processedAnswers[26] || 0) + (processedAnswers[27] || 0) + (processedAnswers[28] || 0) + (processedAnswers[29] || 0) + (processedAnswers[30] || 0) + (processedAnswers[31] || 0) + (processedAnswers[32] || 0) + (processedAnswers[33] || 0) + (processedAnswers[34] || 0);

  const total = nonacceptance + goals + impulse + awareness + strategies + clarity;

  return {
    nonacceptance,
    goals,
    impulse,
    awareness,
    strategies,
    clarity,
    total
  };
}

export function calculateScores(assessmentSlug: string, answers: Record<string, number>): any {
  // Safety check for parameters
  if (!assessmentSlug) {
    throw new Error('Assessment slug is required');
  }

  if (!answers) {
    answers = {};
  }

  switch (assessmentSlug) {
    case 'ders':
      return calculateDERSScores(answers);
    case 'bai':
    case 'pss':
    case 'qles':
      // Placeholder implementations for assessments without questions
      return { total: 0, message: `${assessmentSlug.toUpperCase()} scoring not yet implemented` };
    default:
      throw new Error(`Unknown assessment: ${assessmentSlug}`);
  }
}