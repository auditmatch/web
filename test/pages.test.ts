import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { render } from "../src/build.ts";

const sample = JSON.parse(readFileSync(new URL("../sample/results.json", import.meta.url), "utf8"));
const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: false };
const site = render(JSON.stringify(sample), context);
const page = (result: string) => site.get(`contract/${sample.find((f: any) => f.result === result).record.contract_id}.html`)!;

test("each result has its own words, and they are careful", () => {
  assert.match(page("same code"), /does not mean that it has no mistakes/);
  assert.match(page("changed since audit"), /does not mean it is dangerous/);
  assert.match(page("unknown"), /neither good nor bad news/);
  for (const text of site.values()) assert.doesNotMatch(text, /\b(verified|trusted|hacked|unsafe)\b/i);
});

test("a contract page shows both hashes", () => {
  const f = sample.find((f: any) => f.result === "changed since audit");
  assert.ok(page("changed since audit").includes(f.record.audited_wasm_hash));
  assert.ok(page("changed since audit").includes(f.live_wasm_hash));
});

test("two audits of one contract share a page", () => {
  const second = structuredClone(sample[0]);
  second.record.auditor = "Another Auditor";
  const both = render(JSON.stringify([sample[0], second]), context);
  assert.equal(both.size, 3);
  assert.match(both.get(`contract/${second.record.contract_id}.html`)!, /Another Auditor/);
});

test("an address that is not an address stops the build", () => {
  const bad = structuredClone(sample);
  bad[0].record.contract_id = "../../index";
  assert.throws(() => render(JSON.stringify(bad), context), /not a contract address/);
});
