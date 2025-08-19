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

// BDI-II Scoring
export interface BDIScores {
  total: number;
  cognitive_affective: number;
  somatic: number;
  cognitive: number;
  affective: number;
  interpretation: string;
  severity: string;
  clinical_alert?: string;
}

export function calculateBDIScores(answers: Record<string, number>): BDIScores {
  if (!answers || typeof answers !== 'object') {
    return {
      total: 0,
      cognitive_affective: 0,
      somatic: 0,
      cognitive: 0,
      affective: 0,
      interpretation: 'No responses provided',
      severity: 'minimal'
    };
  }

  // Convert string keys to numbers and sum total
  let total = 0;
  for (let i = 1; i <= 21; i++) {
    const value = answers[`q${i}`] || answers[i] || 0;
    total += typeof value === 'number' ? value : 0;
  }

  // Two-factor model subscales
  const cognitiveAffectiveItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const somaticItems = [15, 16, 17, 18, 19, 20, 21];

  const cognitive_affective = cognitiveAffectiveItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const somatic = somaticItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  // Three-factor model
  const cognitiveItems = [1, 2, 3, 5, 6, 7, 8, 9, 14];
  const affectiveItems = [4, 10, 11, 12, 13];

  const cognitive = cognitiveItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const affective = affectiveItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  // Determine severity and interpretation
  let severity: string;
  let interpretation: string;

  if (total <= 13) {
    severity = 'minimal';
    interpretation = 'Minimal depression';
  } else if (total <= 19) {
    severity = 'mild';
    interpretation = 'Mild depression';
  } else if (total <= 28) {
    severity = 'moderate';
    interpretation = 'Moderate depression';
  } else {
    severity = 'severe';
    interpretation = 'Severe depression';
  }

  // Check for clinical alerts
  let clinical_alert: string | undefined;
  const suicidalIdeation = answers['q9'] || answers[9] || 0;
  if (suicidalIdeation >= 2) {
    clinical_alert = 'ALERT: Suicidal ideation present - immediate clinical attention required';
  } else if (total >= 29) {
    clinical_alert = 'ALERT: Severe depression - immediate clinical attention recommended';
  }

  return {
    total,
    cognitive_affective,
    somatic,
    cognitive,
    affective,
    interpretation,
    severity,
    clinical_alert
  };
}

// BAI Scoring
export interface BAIScores {
  total: number;
  somatic: number;
  cognitive: number;
  subjective: number;
  neurophysiological: number;
  autonomic: number;
  panic_related: number;
  interpretation: string;
  severity: string;
  clinical_alert?: string;
}

export function calculateBAIScores(answers: Record<string, number>): BAIScores {
  if (!answers || typeof answers !== 'object') {
    return {
      total: 0,
      somatic: 0,
      cognitive: 0,
      subjective: 0,
      neurophysiological: 0,
      autonomic: 0,
      panic_related: 0,
      interpretation: 'No responses provided',
      severity: 'minimal'
    };
  }

  // Sum total score
  let total = 0;
  for (let i = 1; i <= 21; i++) {
    const value = answers[`q${i}`] || answers[i] || 0;
    total += typeof value === 'number' ? value : 0;
  }

  // Two-factor model
  const somaticItems = [1, 2, 3, 6, 7, 8, 11, 12, 13, 15, 18, 19, 20, 21];
  const cognitiveItems = [4, 5, 9, 10, 14, 16, 17];

  const somatic = somaticItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const cognitive = cognitiveItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  // Four-factor model
  const subjectiveItems = [4, 5, 9, 10, 14, 17];
  const neurophysiologicalItems = [1, 6, 8, 12, 13, 19];
  const autonomicItems = [2, 7, 11, 20, 21];
  const panicItems = [3, 15, 16, 18];

  const subjective = subjectiveItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const neurophysiological = neurophysiologicalItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const autonomic = autonomicItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  const panic_related = panicItems.reduce((sum, i) => {
    const value = answers[`q${i}`] || answers[i] || 0;
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);

  // Determine severity and interpretation
  let severity: string;
  let interpretation: string;

  if (total <= 7) {
    severity = 'minimal';
    interpretation = 'Minimal anxiety';
  } else if (total <= 15) {
    severity = 'mild';
    interpretation = 'Mild anxiety';
  } else if (total <= 25) {
    severity = 'moderate';
    interpretation = 'Moderate anxiety';
  } else {
    severity = 'severe';
    interpretation = 'Severe anxiety';
  }

  // Check for clinical alerts
  let clinical_alert: string | undefined;
  if (total >= 26) {
    clinical_alert = 'ALERT: Severe anxiety - immediate clinical attention recommended';
  }

  return {
    total,
    somatic,
    cognitive,
    subjective,
    neurophysiological,
    autonomic,
    panic_related,
    interpretation,
    severity,
    clinical_alert
  };
}

// PSS-10 Scoring
export interface PSSScores {
  total: number;
  interpretation: string;
  severity: string;
  percentile: number;
  clinical_alert?: string;
}

export function calculatePSSScores(answers: Record<string, number>): PSSScores {
  if (!answers || typeof answers !== 'object') {
    return {
      total: 0,
      interpretation: 'No responses provided',
      severity: 'low',
      percentile: 0
    };
  }

  const reverseItems = [4, 5, 7, 8];
  let total = 0;

  for (let i = 1; i <= 10; i++) {
    let value = answers[`q${i}`] || answers[i] || 0;
    if (typeof value !== 'number') value = 0;

    // Apply reverse scoring for items 4, 5, 7, 8
    if (reverseItems.includes(i)) {
      value = 4 - value;
    }

    total += value;
  }

  // Determine severity and interpretation
  let severity: string;
  let interpretation: string;

  if (total <= 13) {
    severity = 'low';
    interpretation = 'Low perceived stress';
  } else if (total <= 26) {
    severity = 'moderate';
    interpretation = 'Moderate perceived stress';
  } else {
    severity = 'high';
    interpretation = 'High perceived stress';
  }

  // Calculate approximate percentile based on normative data
  const mean = 13.02;
  const sd = 6.35;
  const zScore = (total - mean) / sd;
  // Rough percentile approximation
  let percentile = 50;
  if (zScore <= -1) percentile = 25;
  else if (zScore <= 0) percentile = 40;
  else if (zScore <= 1) percentile = 75;
  else percentile = 90;

  // Check for clinical alerts
  let clinical_alert: string | undefined;
  if (total >= 27) {
    clinical_alert = 'ALERT: Very high stress level - intervention recommended';
  }

  return {
    total,
    interpretation,
    severity,
    percentile,
    clinical_alert
  };
}

// Q-LES-Q-SF Scoring
export interface QLESScores {
  raw_total: number;
  percentage_score: number;
  interpretation: string;
  severity: string;
  item_15_score?: number;
  item_16_score?: number;
  clinical_alert?: string;
}

export function calculateQLESScores(answers: Record<string, number>): QLESScores {
  if (!answers || typeof answers !== 'object') {
    return {
      raw_total: 14,
      percentage_score: 0,
      interpretation: 'No responses provided',
      severity: 'poor'
    };
  }

  // Sum items 1-14 for total score
  let raw_total = 0;
  for (let i = 1; i <= 14; i++) {
    const value = answers[`q${i}`] || answers[i] || 1; // Default to 1 (minimum) if no answer
    raw_total += typeof value === 'number' ? value : 1;
  }

  // Calculate percentage score: ((sum - 14) / 56) × 100
  const percentage_score = ((raw_total - 14) / 56) * 100;

  // Items 15 and 16 scored separately
  const item_15_score = answers['q15'] || answers[15];
  const item_16_score = answers['q16'] || answers[16];

  // Determine severity and interpretation
  let severity: string;
  let interpretation: string;

  if (percentage_score <= 30) {
    severity = 'poor';
    interpretation = 'Severely impaired quality of life';
  } else if (percentage_score <= 50) {
    severity = 'below_average';
    interpretation = 'Below average quality of life';
  } else if (percentage_score <= 70) {
    severity = 'average';
    interpretation = 'Average quality of life';
  } else if (percentage_score <= 85) {
    severity = 'good';
    interpretation = 'Good quality of life';
  } else {
    severity = 'excellent';
    interpretation = 'Excellent quality of life';
  }

  // Check for clinical alerts
  let clinical_alert: string | undefined;
  if (percentage_score < 50) {
    clinical_alert = 'ALERT: Significantly impaired quality of life - comprehensive assessment recommended';
  }

  return {
    raw_total,
    percentage_score,
    interpretation,
    severity,
    item_15_score: item_15_score as number,
    item_16_score: item_16_score as number,
    clinical_alert
  };
}

export function calculateDERSScores(answers: Record<string, number>): any {
  if (!answers || Object.keys(answers).length === 0) {
    throw new Error('No answers provided for DERS assessment');
  }

  // DERS-16 reverse scored items: 2, 6, 7, 8, 10
  const reverseItems = [2, 6, 7, 8, 10];
  let total = 0;

  for (let i = 1; i <= 16; i++) {
    const key = `q${i}`;
    let value = answers[key] || answers[i] || 0;
    
    if (reverseItems.includes(i)) {
      value = 6 - value; // Reverse score (1->5, 2->4, 3->3, 4->2, 5->1)
    }
    
    total += value;
  }

  let interpretation: string;
  if (total <= 32) {
    interpretation = 'Low emotion regulation difficulties';
  } else if (total <= 48) {
    interpretation = 'Moderate emotion regulation difficulties';
  } else if (total <= 64) {
    interpretation = 'High emotion regulation difficulties';
  } else {
    interpretation = 'Very high emotion regulation difficulties';
  }

  return {
    total_score: total,
    interpretation,
    severity: total > 48 ? 'elevated' : 'normal'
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

  // Safety check for parameters
  if (!assessmentSlug) {
    throw new Error('Assessment slug is required');
  }

  if (!answers) {
    answers = {};
  }

  try {
    switch (assessmentSlug) {
      case 'ders':
        return calculateDERSScores(answers);
      case 'bdi':
        return calculateBDIScores(answers);
      case 'bai':
        return calculateBAIScores(answers);
      case 'pss':
        return calculatePSSScores(answers);
      case 'qles':
        return calculateQLESScores(answers);
      default:
        throw new Error(`Unknown assessment: ${assessmentSlug}`);
    }
  } catch (error) {
    console.error(`Error calculating scores for ${assessmentSlug}:`, error);
    throw error;
  }
}