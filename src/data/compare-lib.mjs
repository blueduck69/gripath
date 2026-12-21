// Loads public/compare.js at build time so static pages and the browser
// use the exact same renderer.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

export function loadCompareLib() {
  const code = fs.readFileSync(path.resolve(process.cwd(), "public/compare.js"), "utf8");
  const icons = fs.readFileSync(path.resolve(process.cwd(), "public/icons.js"), "utf8");
  const sandbox = { console };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(icons + "\n" + code, sandbox);
  return sandbox.GPC;
}
