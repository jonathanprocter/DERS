import ders from "./ders.json";
import type { InstrumentSpec } from "@/lib/scoring";

const registry: Record<string, InstrumentSpec> = {
  ders: ders as InstrumentSpec,
};

export function getSpec(slug: string): InstrumentSpec | null {
  return registry[slug] || null;
}

export function getAllSpecs(): InstrumentSpec[] {
  return Object.values(registry);
}

export default registry;