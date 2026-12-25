/** Text that may be put into a page as it is. Only `html` can make it. */
export class Html {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
}

type Value = Html | string | number | null | undefined | false | Value[];

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function render(value: Value): string {
  if (value === null || value === undefined || value === false) return "";
  if (Array.isArray(value)) return value.map(render).join("");
  if (value instanceof Html) return value.text;
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]!);
}

/** Builds a piece of a page. Every value is escaped, unless it is Html itself. */
export function html(parts: TemplateStringsArray, ...values: Value[]): Html {
  return new Html(parts.reduce((out, part, i) => out + render(values[i - 1]) + part));
}

/**
 * A link to an address that came from data. Anything but https:// is shown as
 * text, because a link like javascript: would run code.
 */
export function link(address: string, text: string): Html {
  if (!URL.canParse(address) || new URL(address).protocol !== "https:") return html`${text} (${address})`;
  return html`<a href="${address}" rel="noopener noreferrer nofollow">${text}</a>`;
}
