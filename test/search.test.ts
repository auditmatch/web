import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { render } from "../src/build.ts";

const sample = JSON.parse(readFileSync(new URL("../sample/results.json", import.meta.url), "utf8"));
const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: false };
const index = render(JSON.stringify(sample), context).get("index.html")!;
const valid: string = sample[0].record.contract_id;
const notListed = "No contract on this list has that name or address. That says nothing about the contract.";
const mistyped =
  "That address looks incomplete or mistyped. A contract address has 56 characters. Check it and try again.";

// Run public/page.js against just enough of a page to search one contract.
function searchBox() {
  let onInput: () => void = () => {};
  const input = {
    value: "",
    addEventListener(_type: string, handler: () => void) {
      onInput = handler;
    },
  };
  const status = { textContent: "" };
  const box = {
    hidden: true,
    dataset: { search: notListed },
    querySelector: (selector: string) => (selector === "input" ? input : status),
  };
  const checked = {
    dataset: { checkedAt: new Date().toISOString(), oldAfterDays: "7" },
    after() {},
  };
  const items = [{ hidden: false, dataset: { words: `Example ${valid}` } }];
  const document = {
    querySelector: (selector: string) => (selector === "[data-checked-at]" ? checked : box),
    querySelectorAll: () => items,
    createElement: () => ({ className: "", textContent: "" }),
  };
  runInNewContext(readFileSync(new URL("../public/page.js", import.meta.url), "utf8"), { document });
  return (value: string) => {
    input.value = value;
    onInput();
    return status.textContent;
  };
}

test("a short, long or wrong address is called mistyped, not missing", () => {
  const search = searchBox();
  assert.equal(search("C" + "A".repeat(20)), mistyped, "short");
  assert.equal(search(valid + "A"), mistyped, "long");
  for (const wrong of ["0", "1", "8", "9", "a"]) {
    assert.equal(search(valid.slice(0, 55) + wrong), mistyped, `wrong character ${wrong}`);
  }
});

test("a name and a well formed address that is not listed keep the old message", () => {
  const search = searchBox();
  assert.equal(search("Comet"), notListed);
  assert.equal(search("C" + "B".repeat(55)), notListed);
  assert.equal(search(""), "");
  assert.equal(search(valid), "1 found");
  assert.equal(search(valid.toLowerCase()), "1 found");
});

test("the search message is announced to screen readers", () => {
  assert.match(index, /<p role="status"><\/p>/);
  assert.ok(index.includes(`data-search="${notListed}"`));
});
