import ders from "./ders.json";
import type { InstrumentSpec } from "@/lib/scoring";

const registry: Record<string, InstrumentSpec> = {
  ders: ders as InstrumentSpec,
};

export function getSpec(slug: string): InstrumentSpec | null {
  if (!slug || typeof slug !== 'string') {
    return null;
  }

  const spec = registry[slug];
  return spec || null;
}

export function listSlugs(): string[] {
  return Object.keys(registry).filter(key => registry[key] != null);
}

// Ensure all registry entries are properly defined
Object.keys(registry).forEach(key => {
  if (!registry[key]) {
    console.warn(`Warning: Assessment ${key} is undefined in registry`);
    delete registry[key];
  }
});

export default registry;