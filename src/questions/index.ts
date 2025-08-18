
import bai from "./bai.json";
import bdi from "./bdi.json";
import pss from "./pss.json";
import qles from "./qles.json";
import ders from "./ders.json";
import type { InstrumentSpec } from "@/lib/scoring";

const registry: Record<string, InstrumentSpec> = {
  bai: bai as InstrumentSpec,
  bdi: bdi as InstrumentSpec,
  pss: pss as InstrumentSpec,
  qles: qles as InstrumentSpec,
  ders: ders as InstrumentSpec,
};

export const supportedSlugs = Object.keys(registry);
export function getSpec(slug: string): InstrumentSpec | null {
  return registry[slug] ?? null;
}
import bai from './bai.json';
import bdi from './bdi.json';
import ders from './ders.json';
import pss from './pss.json';
import qles from './qles.json';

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

const assessments: Record<string, AssessmentSpec> = {
  bai,
  bdi,
  ders,
  pss,
  qles
};

export const supportedSlugs = Object.keys(assessments);

export function getSpec(slug: string): AssessmentSpec | null {
  return assessments[slug] || null;
}

export function getAllSpecs(): AssessmentSpec[] {
  return Object.values(assessments);
}
