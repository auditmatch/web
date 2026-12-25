// Checks that hold for every page, whatever it shows.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { test } from "node:test";
import { render } from "../src/build.ts";
import { html, link } from "../src/html.ts";

const sample = readFileSync(new URL("../sample/results.json", import.meta.url), "utf8");
const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: true };
const files = render(sample, context);

test("every page has one heading, a time and the sample notice", () => {
  for (const [path, page] of files) {
    assert.equal(page.match(/<h1>/g)?.length, 1, path);
    assert.match(page, /<html lang="en">/, path);
    assert.match(page, /Checked on <time datetime="2026-12-24T08:00:00\.000Z">2026-12-24<\/time>/, path);
    assert.match(page, /<strong>Sample\.<\/strong>/, path);
    // Headings do not jump from h1 to h3.
    const levels = [...page.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]));
    levels.forEach((level, i) => assert.ok(level <= (levels[i - 1] ?? 0) + 1, `${path}: h${level} after h${levels[i - 1]}`));
  }
});

test("real results do not carry the sample notice", () => {
  for (const page of render(sample, { ...context, sample: false }).values()) assert.doesNotMatch(page, /Sample\./);
});

test("every link inside the site leads somewhere", () => {
  for (const [path, page] of files) {
    for (const [, target] of page.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (target!.startsWith("https://")) continue;
      const file = normalize(join(dirname(path), target!));
      assert.ok(files.has(file) || existsSync(new URL(`../public/${file}`, import.meta.url)), `${path} links to ${target}`);
    }
  }
});

test("text from results cannot become part of the page", () => {
  const attack = `"><script>alert(1)</script>`;
  // Replace every text value that has no fixed meaning.
  const poisoned = JSON.stringify(JSON.parse(sample), (key, value) =>
    typeof value === "string" && ["reason", "evidence", "auditor", "found", "expected"].includes(key) ? attack : key === "reasons" || key === "old" || key === "new" ? value && [attack] : value,
  );
  assert.notEqual(poisoned, JSON.stringify(JSON.parse(sample)));
  // The pages have a script of their own. Bad text must not add another one.
  const scripts = (page = "") => page.match(/<script/gi)?.length ?? 0;
  const normal = new Map(render(sample, context));
  for (const [path, page] of render(poisoned, context)) assert.equal(scripts(page), scripts(normal.get(path)), path);
});

test("html escapes values, and link refuses anything but https", () => {
  assert.equal(html`<b title="${`a"b`}">${"<i>"}${html`<u>`}${null}</b>`.text, `<b title="a&quot;b">&lt;i&gt;<u></b>`);
  assert.match(link("https://example.org/a?b&c", "x").text, /^<a href="https:\/\/example\.org\/a\?b&amp;c"/);
  for (const bad of ["javascript:alert(1)", "http://example.org", "nonsense"]) assert.doesNotMatch(link(bad, "x").text, /<a/);
});

test("results that we do not understand stop the build", () => {
  for (const bad of ["null", "{}", "[1]", '"text"', '[{"result":"perfect"}]']) assert.throws(() => render(bad, context), bad);
});
