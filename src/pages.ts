import { type Fields, list, object, oneOf, optional, text } from "./check.ts";
import { type Html, html, link } from "./html.ts";
import { type Page, badge } from "./layout.ts";

const RESULTS = ["same code", "changed since audit", "unknown"] as const;
type Result = (typeof RESULTS)[number];

/** Public code that the running code was compiled from, proven by a rebuild. */
interface Source {
  repository: string;
  commit: string;
  path: string;
  recipe: string;
}

interface Finding {
  project: string;
  auditor: string;
  reportUrl: string;
  reportDate: string;
  network: string;
  contract: string;
  auditedHash: string;
  evidence: string;
  confidence: string;
  result: Result;
  liveHash: string;
  managedBy: string;
  reason: string;
  sources: Source[];
}

/** Reads the output of "auditmatch check --json". */
export function read(json: unknown): Finding[] {
  return list(json, "the results").map((item) => {
    const from = object(item, "a result");
    const record: Fields = object(from.record, "record");
    const contract = text(record, "contract_id");
    // The address becomes a file name.
    if (!/^C[A-Z2-7]{55}$/.test(contract)) throw new Error("contract_id is not a contract address");
    return {
      project: text(record, "project"),
      auditor: text(record, "auditor"),
      reportUrl: text(record, "report_url"),
      reportDate: text(record, "report_date"),
      network: text(record, "network"),
      contract,
      auditedHash: text(record, "audited_wasm_hash"),
      evidence: text(record, "evidence"),
      confidence: text(record, "confidence"),
      result: oneOf(from, "result", RESULTS),
      liveHash: optional(from, "live_wasm_hash"),
      managedBy: optional(from, "code_managed_by"),
      reason: text(from, "reason"),
      // Older versions of the main tool do not know this field.
      sources: from.sources === undefined ? [] : list(from.sources, "sources").map(source),
    };
  });
}

/** These parts become a link, so only plain ones are accepted. */
function source(item: unknown): Source {
  const from = object(item, "a source");
  const part = (key: string, shape: RegExp): string => {
    const value = text(from, key);
    if (!shape.test(value)) throw new Error(`${key} of a source is not usable: ${JSON.stringify(value)}`);
    return value;
  };
  return {
    repository: part("repository", /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/),
    commit: part("commit", /^[0-9a-f]{40}$/),
    path: part("path", /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/),
    recipe: part("recipe", /^[A-Za-z0-9_-][A-Za-z0-9._-]*\.json$/),
  };
}

/** The words that a visitor reads. They must never say more than auditmatch does. */
const WORDS: Record<Result, { tone: "good" | "look" | "unsure"; title: string; meaning: string }> = {
  "same code": {
    tone: "good",
    title: "Same code as audited",
    meaning: "The code running now is exactly the code that was reviewed. This does not mean that it has no mistakes.",
  },
  "changed since audit": {
    tone: "look",
    title: "Changed since audit",
    meaning: "The code running now is not the code that was reviewed. This does not mean it is dangerous. It means that this audit does not cover it.",
  },
  unknown: {
    tone: "unsure",
    title: "Unknown",
    meaning: "The two versions could not be compared. This is neither good nor bad news.",
  },
};

function answer(result: Result): Html {
  return badge(WORDS[result].tone, WORDS[result].title);
}

export function pages(findings: Finding[]): Page[] {
  // One contract can have several audits. They share a page.
  const contracts = new Map<string, Finding[]>();
  for (const f of findings) contracts.set(f.contract, [...(contracts.get(f.contract) ?? []), f]);
  return [
    { path: "index.html", title: "Is the audited code still running?", body: index(contracts) },
    { path: "method.html", title: "What the results mean", body: method() },
    ...[...contracts].map(([id, audits]) => ({ path: `contract/${id}.html`, title: audits[0]!.project, body: contract(id, audits) })),
  ];
}

function index(contracts: Map<string, Finding[]>): Html {
  return html`<p>An audit is about one version of the code. A contract can be changed afterwards, and the word “audited” stays on the website. Here you can see whether both still belong together.</p>
<div data-search="No contract on this list has that name or address. That says nothing about the contract." hidden>
<label for="search">Name or contract address</label>
<input id="search" type="search" autocomplete="off" spellcheck="false">
<p role="status"></p>
</div>
<h2>Contracts</h2>
<ul class="cards">
${[...contracts].map(([id, audits]) => html`<li data-words="${audits[0]!.project} ${id}">
<h3><a href="contract/${id}.html">${audits[0]!.project}</a></h3>
${audits.map((f) => html`<p>${answer(f.result)} <span class="soft">– ${f.auditor}, ${f.reportDate}</span></p>
`)}${f0(audits).sources.length > 0 && html`<p>Public source code: known</p>
`}<p class="soft"><code>${id}</code> (${f0(audits).network})</p>
</li>
`)}</ul>`;
}

const f0 = (audits: Finding[]): Finding => audits[0]!;

function contract(id: string, audits: Finding[]): Html {
  const { network, liveHash, managedBy, sources } = f0(audits);
  return html`${audits.map((f) => html`<h2>Audit by ${f.auditor}, ${f.reportDate}</h2>
<p class="answer">${answer(f.result)}</p>
<p>${WORDS[f.result].meaning}</p>
<dl>
<dt>Why</dt><dd>${f.reason}</dd>
<dt>Audited code</dt><dd>${f.auditedHash === "" ? "not recorded" : html`<code>${f.auditedHash}</code> (${f.confidence})`}</dd>
<dt>Evidence</dt><dd>${f.evidence === "" ? "none recorded" : f.evidence}</dd>
<dt>Report</dt><dd>${link(f.reportUrl, "Read the report")}</dd>
</dl>
`)}<h2>The contract</h2>
<dl>
<dt>Address</dt><dd><code>${id}</code></dd>
<dt>Network</dt><dd>${network}</dd>
<dt>Running code</dt><dd>${liveHash === "" ? "could not be read" : html`<code>${liveHash}</code>`}</dd>
${managedBy !== "" && html`<dt>Who can change it</dt><dd>Another contract can replace this code: <code>${managedBy}</code></dd>
`}</dl>${sources.length > 0 && html`
<h2>The source code of this contract</h2>
<p>The running code was compiled from public source code. We compiled that source again and got exactly the same code. Anybody can read it and repeat the test.</p>
${sources.map((s) => html`<dl>
<dt>Source code</dt><dd>${link(`${s.repository}/tree/${s.commit}/${s.path}`, `${s.repository.slice("https://github.com/".length)}, ${s.path}`)}</dd>
<dt>Version</dt><dd><code>${s.commit}</code></dd>
<dt>Proof</dt><dd>${link(`https://github.com/auditmatch/audit-links/blob/main/rebuilds/${s.recipe}`, "How to repeat the test")}</dd>
</dl>
`)}<p><strong>This is not an audit.</strong> It shows which code runs, and not whether anybody reviewed it.</p>`}`;
}

function method(): Html {
  return html`<p>Every version of a contract has a fingerprint, called a hash. If one character of the code changes, the hash changes. We compare the hash of the audited code with the hash of the code running now.</p>
${RESULTS.map((r) => html`<h2>${answer(r)}</h2>
<p>${WORDS[r].meaning}</p>
`)}<h2>When the source code is known</h2>
<p>For some contracts we also know the public source code. We compiled it again, and the result was exactly the running code. This does not change the result above, because a known source is not an audit.</p>
<h2>What we do not check</h2>
<p>We do not read the code, judge the audit, or know whether the problems in a report were fixed. A contract may also depend on other contracts that nobody audited.</p>`;
}
