import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

type DomainScore = Record<string, number>;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "OPENAI_API_KEY missing on server" });

  const { assessmentTitle, overall, domains, answersCount } = req.body as {
    assessmentTitle: string;
    overall: number;
    domains: DomainScore;
    answersCount: number;
  };

  try {
    const client = new OpenAI({ apiKey });
    const model = process.env.REPORT_MODEL || "gpt-4o-mini";
    const domainEntries = Object.entries(domains).map(([k,v])=>`${k}: ${v.toFixed(2)}`).join("\n");

    const system = [
      "You are a licensed clinician writing a clear, inclusive, psychoeducational report for a client.",
      "Audience: a non-clinical client; use supportive, non-judgmental language; avoid jargon or define it briefly.",
      "Tone: validating, strengths-based, practical. Avoid making diagnostic claims. Include gentle normalization.",
      "Structure:",
      "1) Overview: purpose of the assessment and a quick summary of results.",
      "2) Subscale Sections: for each domain, explain what it measures, why it matters, and what this score may suggest.",
      "3) Overall Narrative: synthesize patterns across domains; highlight strengths and growth areas.",
      "4) Practical Strategies: list 5-8 concrete, evidence-informed skills (e.g., mindfulness, grounding, values-based actions).",
      "5) Next Steps & Resources: therapy topics, crisis resources note if applicable, and a brief disclaimer.",
    ].join("\n");

    const user = [
      `Assessment Title: ${assessmentTitle}`,
      `Overall Score: ${overall.toFixed(2)}`,
      `Subscale Scores:\n${domainEntries}`,
      `Items answered: ${answersCount}`,
      "Write in short paragraphs with readability at 8th–10th grade level.",
      "Use headings and bullet lists sparingly and only where helpful.",
      "Do not include any personally identifying information."
    ].join("\n\n");

    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ],
      temperature: 0.7
    });

    const text = completion.choices?.[0]?.message?.content?.trim() || "";
    return res.status(200).json({ narrative: text });
  } catch (err: any) {
    console.error("Narrative generation failed:", err?.message || err);
    return res.status(500).json({ error: "Failed to generate narrative" });
  }
}
