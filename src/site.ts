/** Everything about this site that is the same on each page. */
export const site = {
  name: "auditmatch",
  toolName: "auditmatch",
  tool: "https://github.com/auditmatch/auditmatch",
  source: "https://github.com/auditmatch/web",
  /** After this many days a page says that its results are old. */
  oldAfterDays: 8,
  limits: "They say nothing about whether a contract is safe.",
  menu: [
    ["index.html", "Contracts"],
    ["method.html", "What the results mean"],
  ] as [path: string, text: string][],
};
