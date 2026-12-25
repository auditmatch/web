# auditmatch web

**A website where anyone can paste a Stellar contract address and see whether the audited code is still the code that runs.**

[![CI](https://github.com/auditmatch/web/actions/workflows/ci.yml/badge.svg)](https://github.com/auditmatch/web/actions/workflows/ci.yml) [![Malware check](https://github.com/auditmatch/web/actions/workflows/malware.yml/badge.svg)](https://github.com/auditmatch/web/actions/workflows/malware.yml) ![Status](https://img.shields.io/badge/status-early%20version-yellow.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** the site is online at **[auditmatch.github.io/web](https://auditmatch.github.io/web/)** with real results, renewed every day. The main project is [auditmatch/auditmatch](https://github.com/auditmatch/auditmatch).

![The first page of the site, with invented sample results](docs/screenshot.png)

*The first page, built from invented sample results.*

## Why this exists

The [auditmatch](https://github.com/auditmatch/auditmatch) command line serves developers. The people most at risk are ordinary users who read "audited" on a website and have no way to check it. This site is for them.

## Try it

You need [Node.js](https://nodejs.org) 22.18 or newer. There is nothing to install.

```bash
git clone https://github.com/auditmatch/web auditmatch-web
cd auditmatch-web
npm run build
```

Open `dist/index.html` in a browser. Here the results are invented, and every page says so.

### With real results

You also need [Go](https://go.dev/dl/) 1.25 or newer. Start in the folder above this one:

```bash
git clone https://github.com/auditmatch/auditmatch
git clone https://github.com/auditmatch/audit-links
(cd auditmatch && go run ./cmd/auditmatch check --json --rebuilds ../audit-links/rebuilds ../audit-links/records/mainnet/*.json) > results.json
cd auditmatch-web
npm run build -- --results ../results.json --checked-at "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

[publish.yml](.github/workflows/publish.yml) does this every day and puts the result online. If anything fails, the old site stays, and its pages say how old they are.

## The pages

| Page | What it shows |
|---|---|
| Search | One box for a contract address |
| Contract | The result in plain words, both fingerprints, the audit, and the evidence |
| What the results mean | Each result, and what we do not check |
| Copies (planned) | Other contracts that run identical code |
| Label (planned) | A small image that a project can place on its own site |

A result should be clear to someone who has never seen a contract:

> **Changed since audit.** The code running today is not the code that was reviewed on 1 May 2026. This does not mean it is dangerous. It means the audit does not cover it.

## How it fits together

```mermaid
flowchart LR
    A[audit-links] --> B[auditmatch]
    C[Stellar network] --> B
    B -->|JSON| D[web]
    D --> E[Visitor]
```

## Decisions and why

- **The site shows results and never calculates them.** All decisions stay in the main tool, so both always agree.
- **Start with ready-made pages, not a server.** They are cheap to host and hard to break. The cost is that results are as old as the last run, so every page shows when it was checked.
- **Words before colours.** Colour alone fails colour-blind visitors, and a green tick would promise safety that we cannot promise.
- **No framework.** A visitor gets plain pages, and a contributor can read the whole program in an hour. Development uses TypeScript and nothing else.
- **Unknown values stop the build.** If the main tool changes its output, we keep the old page and do not publish a wrong one.

## What works and what does not

| Works | Not yet |
|---|---|
| Contract list with search, contract pages and an explanation of the results | More records with a proven hash |
| The public source code of a contract, where a [rebuild](https://github.com/auditmatch/audit-links/tree/main/rebuilds) proves it | Rebuilds of more contracts |
| Pages that work without JavaScript, with a keyboard, on a phone, and in light and dark | A test with a real screen reader |
| A warning when the results are more than a few days old | An automatic accessibility check |
| Text from results is always escaped, and no script from another site can run | More languages |

## Project structure

```text
src/pages.ts     what each page says; most work happens here
src/site.ts      name, menu and links
src/layout.ts    the frame around every page
src/html.ts      builds HTML and escapes every value
src/check.ts     checks the results of the main tool
src/build.ts     writes the files
public/          styles and one small script
sample/          invented results, the same as the main tool's own sample
test/            rules for every page, and rules for what this site may say
```

## Tests

```bash
npm run check
npm test
```

The tests build every page and check it: values are escaped, links work, and the site never says more than the main tool does. GitHub also checks that the sample here equals the sample of the main tool.

## Roadmap

| Stage | Work |
|---|---|
| 1 (done) | Contract pages and a list with search, from saved results |
| 2 (done) | Publish the real results every day |
| 3 | Copies page and label |
| 4 | More languages |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short: pick an open issue, say you are taking it, keep the pull request to that one issue, and include a test.

We plan to apply to the [Stellar Wave on Drips](https://www.drips.network/wave/stellar), where contributors earn points for finished issues. **This repository is not listed there yet.** Until it is, contributions are welcome but earn no Drips points.

## Security

Please do not open a public issue about a security problem. [SECURITY.md](SECURITY.md) explains what to do.

## Related projects

This is one of six open-source projects that help people check whether the Stellar software they depend on is safe. Each one works alone.

| Project | Problem it looks at |
|---|---|
| [impostorwatch](https://github.com/impostorwatch/impostorwatch) | Fake packages that imitate official ones |
| [domainwarden](https://github.com/domainwarden/domainwarden) | Project websites taken over by attackers |
| [forkready](https://github.com/forkready/forkready) | Apps that break when the network upgrades |
| [ledgersentry](https://github.com/ledgersentry/ledgersentry) | Ledger data that no longer adds up |
| [contractcontact](https://github.com/contractcontact/contractcontact) | Contracts with no way to reach their owner |

## License

[Apache License 2.0](LICENSE)
