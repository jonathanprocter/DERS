// Import the types from scoring to ensure compatibility
import type { InstrumentSpec } from '../lib/scoring';

// Assessment specifications - make it compatible with InstrumentSpec
export interface AssessmentSpec extends InstrumentSpec {
  // Any additional properties specific to assessments can go here
}

// Supported assessment slugs
export const supportedSlugs = ['ders', 'bdi', 'bai', 'pss', 'qles'];

// Get specification by slug
export function getSpec(slug: string): AssessmentSpec | null {
  const specs: { [key: string]: any } = {};
  
  // Load available JSON specs from the questions folder
  try {
    specs['ders'] = require('./ders.json');
  } catch (e) {}
  
  try {
    specs['bdi'] = require('./bdi.json');
  } catch (e) {}
  
  try {
    specs['bai'] = require('./bai.json');
  } catch (e) {}
  
  try {
    specs['pss'] = require('./pss.json');
  } catch (e) {}
  
  try {
    specs['qles'] = require('./qles.json');
  } catch (e) {}

  const specData = specs[slug];
  if (!specData) {
    return null;
  }

  // Convert to the expected format
  const scale = specData.responseOptions || specData.scale || [
    { label: "Never", value: 1 },
    { label: "Rarely", value: 2 },
    { label: "Sometimes", value: 3 },
    { label: "Often", value: 4 },
    { label: "Always", value: 5 }
  ];

  // Convert questions to items format
  const items = (specData.questions || specData.items || []).map((q: any) => ({
    id: q.id,
    text: q.text,
    reverse: q.reverse || false
  }));

  return {
    slug,
    title: specData.title || slug.toUpperCase(),
    description: specData.description || `${slug.toUpperCase()} Assessment`,
    scale: scale.map((option: any) => ({
      label: option.label,
      value: option.value
    })),
    items,
    scoring: specData.scoring
  };
}
