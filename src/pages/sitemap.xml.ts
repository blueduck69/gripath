import { loadSource } from "../data/roadmaps.mjs";
import { POPULAR } from "../data/roadmaps.mjs";

const BASE = "https://gripath.freebuff.site";

export function GET() {
  const R = loadSource().R;
  const urls = [
    { loc: BASE + "/", pri: "1.0" },
    { loc: BASE + "/tools/compare", pri: "0.9" },
    { loc: BASE + "/roadmaps/", pri: "0.8" },
  ];
  for (const [a, b] of POPULAR) urls.push({ loc: `${BASE}/tools/compare/${a}-vs-${b}`, pri: "0.7" });
  for (const r of R) urls.push({ loc: `${BASE}/roadmaps/${r[0]}/`, pri: "0.7" });
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u.loc}</loc><priority>${u.pri}</priority></url>`).join("\n") +
    "\n</urlset>\n";
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
