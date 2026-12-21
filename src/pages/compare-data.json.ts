import { buildCompareData } from "../data/roadmaps.mjs";

export function GET() {
  const data = buildCompareData();
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });
}
