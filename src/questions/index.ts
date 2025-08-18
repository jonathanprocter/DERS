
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
