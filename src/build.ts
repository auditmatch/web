// Writes the site: node src/build.ts [--results FILE --checked-at TIME] [--out FOLDER]
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Context, type Page, frame } from "./layout.ts";
import { pages, read } from "./pages.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Makes every file of the site in memory. */
export function render(json: string, context: Context): Map<string, string> {
  const files = new Map<string, string>();
  for (const page of pages(read(JSON.parse(json))) satisfies Page[]) {
    // Some names come from results. They must stay inside the site.
    if (!/^([a-z0-9-]+\/)?[A-Za-z0-9][A-Za-z0-9.-]*\.html$/.test(page.path)) throw new Error(`bad page name: ${page.path}`);
    if (files.has(page.path)) throw new Error(`two pages have the name ${page.path}`);
    files.set(page.path, frame(page, context));
  }
  return files;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { results: { type: "string" }, "checked-at": { type: "string" }, out: { type: "string", default: "dist" } },
  });
  // The time is not optional. Without it, old results would look new.
  if ((values.results === undefined) !== (values["checked-at"] === undefined)) {
    throw new Error("give --results and --checked-at together, or neither to use the sample");
  }
  const sample = values.results === undefined;
  const checkedAt = new Date(values["checked-at"] ?? "2026-12-24T08:00:00Z");
  if (Number.isNaN(checkedAt.getTime())) throw new Error("--checked-at must be a time like 2026-12-24T08:00:00Z");
  if (checkedAt.getTime() > Date.now() + 60_000 && !sample) throw new Error("--checked-at is in the future");

  const json = await readFile(values.results ?? join(root, "sample", "results.json"), "utf8");
  // Everything is rendered before the old site is deleted, so that bad results
  // never leave a half-finished site.
  const files = render(json, { checkedAt, sample });

  const out = resolve(values.out);
  if (root === out || root.startsWith(out + sep)) throw new Error("--out would delete this project");
  await rm(out, { recursive: true, force: true });
  await cp(join(root, "public"), out, { recursive: true });
  for (const [path, text] of files) {
    await mkdir(dirname(join(out, path)), { recursive: true });
    await writeFile(join(out, path), text);
  }
  console.log(`${files.size} pages in ${values.out}. Open ${join(values.out, "index.html")} in a browser.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
