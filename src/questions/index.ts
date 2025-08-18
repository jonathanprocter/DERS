
import ders from "./ders.json";
import type { InstrumentSpec } from "@/lib/scoring";

const registry: Record<string, InstrumentSpec> = {
  ders: ders as InstrumentSpec,
};

export { registry };

export const supportedSlugs = Object.keys(registry);

export function getSpec(slug: string): InstrumentSpec | null {
  return registry[slug] ?? null;
}

export function getAllSpecs(): InstrumentSpec[] {
  return Object.values(registry);
}

// Export types for compatibility
export type { InstrumentSpec } from "@/lib/scoring";

export interface ScaleOption {
  value: number;
  label: string;
}

export interface QuestionItem {
  id: string;
  text: string;
}

export interface AssessmentSpec {
  slug: string;
  title: string;
  description: string;
  items: QuestionItem[];
  scale: ScaleOption[];
  scoring: any;
}
