# auditmatch web

**A website where anyone can paste a Stellar contract address and see whether the audited code is still the code that runs.**

![Status](https://img.shields.io/badge/status-planned-lightgrey.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** planned. There is no code or data here yet. Work starts when the main tool can print its results as JSON. The main project is [auditmatch/auditmatch](https://github.com/auditmatch/auditmatch).

## Why this exists

The [auditmatch](https://github.com/auditmatch/auditmatch) command line serves developers. The people most at risk are ordinary users who read "audited" on a website and have no way to check it. This site is for them.

## What we are building

| Page | What it shows |
|---|---|
| Search | One box for a contract address |
| Contract | The result in plain words, both fingerprints, the audit, and the evidence |
| Copies | Other contracts that run identical code |
| Label | A small image that a project can place on its own site |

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

## First version

It is finished when all of these are true:

- [ ] A visitor can find a contract and read its result.
- [ ] All three results are designed: same, changed and unknown.
- [ ] Each page shows when it was checked and links to the evidence.
- [ ] It works on a phone, with a keyboard and with a screen reader.
- [ ] It can be built from saved results without a network.

Planned layout:

```text
src/pages/        search, contract, copies
src/components/   result, evidence, label
sample/           saved results for development
```

The planned language is TypeScript. The framework will be chosen in the first design issue.

## Roadmap

| Stage | Work |
|---|---|
| 1 | Contract page from saved results |
| 2 | Search and list |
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
