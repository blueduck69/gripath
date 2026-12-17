import fs from "node:fs";
import path from "node:path";
import Script from "next/script";

// The app markup lives in app/body.html and its logic in public/gripath.js.
// The markup is read at build time, so the exported page already has content before JS loads.
export default function Page() {
  const html = fs.readFileSync(path.join(process.cwd(), "app", "body.html"), "utf8");
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/gripath.js" strategy="afterInteractive" />
    </>
  );
}
