import { Html, html } from "./html.ts";
import { site } from "./site.ts";

export interface Page {
  /** File name from the top of the site, such as project/example.org.html. */
  path: string;
  title: string;
  body: Html;
}

export interface Context {
  /** When the main tool ran. */
  checkedAt: Date;
  /** True if the results are invented. Every page then says so. */
  sample: boolean;
}

/** A result: a word and a shape. Colour is only an addition. */
export function badge(tone: "good" | "look" | "unsure", text: string): Html {
  const shape = { good: "●", look: "▲", unsure: "?" }[tone];
  return html`<span class="badge ${tone}"><span aria-hidden="true">${shape}</span> ${text}</span>`;
}

export function day(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Puts a page into the frame that all pages share. */
export function frame(page: Page, context: Context): string {
  // Relative links, so that the site also works in a subfolder or from a disk.
  const top = "../".repeat(page.path.split("/").length - 1);
  const time = context.checkedAt.toISOString();
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'">
<title>${page.title} – ${site.name}</title>
<link rel="stylesheet" href="${top}style.css">
<script src="${top}page.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header>
<a class="name" href="${top}index.html">${site.name}</a>
<nav aria-label="Pages"><ul>
${site.menu.map(([path, text]) => html`<li><a href="${top}${path}"${path === page.path ? html` aria-current="page"` : ""}>${text}</a></li>
`)}</ul></nav>
</header>
${context.sample && html`<p class="notice"><strong>Sample.</strong> The results on this site are invented, to show how it works.</p>
`}<main id="main">
<h1>${page.title}</h1>
<p class="checked" data-checked-at="${time}" data-old-after-days="${site.oldAfterDays}">Checked on <time datetime="${time}">${day(context.checkedAt)}</time>.</p>
${page.body}
</main>
<footer>
<p>These pages show what <a href="${site.tool}">${site.toolName}</a> found. ${site.limits}</p>
<p><a href="${site.tool}/issues/new">Something is wrong here</a> · <a href="${site.source}">Source of this site</a></p>
</footer>
</body>
</html>
`.text;
}
