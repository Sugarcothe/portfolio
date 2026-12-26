import { Fragment, type ReactNode } from "react";
import { slugify } from "./slug";

/*
 * A small, safe Markdown renderer for articles. It builds React elements
 * (never raw HTML), so post content cannot inject markup or scripts.
 *
 * Blocks: paragraphs, # headings, lists, > quotes, --- rules, ``` code fences.
 * Inline: `code`, **bold**, *italic*, [links](https://…), ![images](https://…)
 * and bare https:// links. Plain-text posts work too: blank lines separate
 * paragraphs and single line breaks are kept.
 */

type Block =
  | { type: "code"; lang: string; text: string }
  | { type: "heading"; level: 2 | 3 | 4; text: string }
  | { type: "list"; ordered: boolean; start: number; items: string[] }
  | { type: "quote"; text: string }
  | { type: "rule" }
  | { type: "paragraph"; text: string };

const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([\w+#.-]*)\s*$/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^\s{0,3}>\s?/;
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/;
const ORDERED = /^\s{0,3}(\d{1,9})[.)]\s+(.*)$/;

function startsBlock(line: string): boolean {
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || BULLET.test(line) || ORDERED.test(line);
}

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1];
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) body.push(lines[i++]);
      i++; // the closing fence
      blocks.push({ type: "code", lang: fence[2], text: body.join("\n") });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const depth = heading[1].length;
      blocks.push({ type: "heading", level: depth <= 2 ? 2 : depth === 3 ? 3 : 4, text: heading[2] });
      i++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: "rule" });
      i++;
      continue;
    }

    if (QUOTE.test(line)) {
      const body: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) body.push(lines[i++].replace(QUOTE, ""));
      blocks.push({ type: "quote", text: body.join("\n") });
      continue;
    }

    const ordered = ORDERED.exec(line);
    if (ordered || BULLET.test(line)) {
      const pattern = ordered ? ORDERED : BULLET;
      const items: string[] = [];
      while (i < lines.length) {
        const match = pattern.exec(lines[i]);
        if (match) {
          items.push(ordered ? match[2] : match[1]);
          i++;
        } else if (lines[i].trim() && /^\s+/.test(lines[i]) && !startsBlock(lines[i])) {
          // An indented line continues the previous item.
          items[items.length - 1] += `\n${lines[i].trim()}`;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "list", ordered: Boolean(ordered), start: ordered ? Number(ordered[1]) : 1, items });
      continue;
    }

    const body = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) body.push(lines[i++]);
    blocks.push({ type: "paragraph", text: body.join("\n") });
  }

  return blocks;
}

/** Links may point to the web, an email address, or a page or anchor on this site. */
function safeHref(url: string): string | null {
  const value = url.trim();
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (value.startsWith("/") || value.startsWith("#")) return value;
  return null;
}

/** Images must be served over https, or from this site. */
function safeImageSrc(url: string): string | null {
  const value = url.trim();
  if (/^https:\/\//i.test(value)) return value;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return null;
}

const isExternal = (href: string) => /^(https?:)?\/\//i.test(href);

const INLINE = new RegExp(
  [
    "`([^`\\n]+)`", // 1 code
    "!\\[([^\\]]*)\\]\\(\\s*([^\\s)]+)(?:\\s+\"[^\"]*\")?\\s*\\)", // 2 alt, 3 src
    "\\[([^\\]]+)\\]\\(\\s*([^\\s)]+)(?:\\s+\"[^\"]*\")?\\s*\\)", // 4 text, 5 href
    "\\*\\*(?=\\S)([\\s\\S]*?\\S)\\*\\*", // 6 bold
    "__(?=\\S)([\\s\\S]*?\\S)__", // 7 bold
    "\\*(?=[^\\s*])([^*]*?[^\\s*])?\\*", // 8 italic (one character allowed: *a*)
    "(?<![\\w])_(?=[^\\s_])([^_]*?[^\\s_])?_(?![\\w])", // 9 italic
    "(https?:\\/\\/[^\\s<]+[^\\s<.,:;\"')\\]!?])", // 10 bare link
    "(\\n)", // 11 line break
  ].join("|"),
  "g",
);

function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;

  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const key = `${keyPrefix}-${index++}`;
    const [whole, code, alt, src, linkText, href, bold1, bold2, italic1, italic2, bare, lineBreak] = match;

    if (code !== undefined) {
      nodes.push(<code key={key}>{code}</code>);
    } else if (src !== undefined) {
      const safe = safeImageSrc(src);
      // Article images can come from anywhere, so a plain <img> is used rather than next/image.
      // eslint-disable-next-line @next/next/no-img-element
      nodes.push(safe ? <img key={key} src={safe} alt={alt ?? ""} loading="lazy" decoding="async" /> : alt ?? "");
    } else if (href !== undefined) {
      const safe = safeHref(href);
      const children = renderInline(linkText ?? "", key);
      nodes.push(
        safe ? (
          <a key={key} href={safe} {...(isExternal(safe) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {children}
          </a>
        ) : (
          <Fragment key={key}>{children}</Fragment>
        ),
      );
    } else if (bold1 !== undefined || bold2 !== undefined) {
      nodes.push(<strong key={key}>{renderInline(bold1 ?? bold2 ?? "", key)}</strong>);
    } else if (whole.startsWith("*") || (whole.startsWith("_") && !whole.startsWith("__"))) {
      const inner = italic1 ?? italic2 ?? whole.slice(1, -1);
      nodes.push(<em key={key}>{renderInline(inner, key)}</em>);
    } else if (bare !== undefined) {
      nodes.push(
        <a key={key} href={bare} target="_blank" rel="noopener noreferrer">
          {bare}
        </a>,
      );
    } else if (lineBreak !== undefined) {
      nodes.push(<br key={key} />);
    } else {
      nodes.push(whole);
    }
    last = start + whole.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Text of a heading without Markdown punctuation, for its anchor id. */
function headingId(text: string, used: Map<string, number>): string {
  const base = slugify(text.replace(/[`*_[\]()!]/g, "")) || "section";
  const count = used.get(base) ?? 0;
  used.set(base, count + 1);
  return count ? `${base}-${count + 1}` : base;
}

/** Renders article Markdown (or plain text) to React elements. */
export function renderMarkdown(source: string): ReactNode {
  const used = new Map<string, number>();
  return parseBlocks(source).map((block, index) => {
    const key = `b${index}`;
    switch (block.type) {
      case "code":
        return (
          <pre key={key} data-lang={block.lang || undefined}>
            <code>{block.text}</code>
          </pre>
        );
      case "heading": {
        const Heading = `h${block.level}` as "h2" | "h3" | "h4";
        return (
          <Heading key={key} id={headingId(block.text, used)}>
            {renderInline(block.text, key)}
          </Heading>
        );
      }
      case "list": {
        const items = block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item, `${key}-${itemIndex}`)}</li>);
        return block.ordered ? (
          <ol key={key} start={block.start === 1 ? undefined : block.start}>
            {items}
          </ol>
        ) : (
          <ul key={key}>{items}</ul>
        );
      }
      case "quote":
        return (
          <blockquote key={key}>
            {block.text.split(/\n{2,}/).map((part, partIndex) => (
              <p key={partIndex}>{renderInline(part, `${key}-${partIndex}`)}</p>
            ))}
          </blockquote>
        );
      case "rule":
        return <hr key={key} />;
      default:
        return <p key={key}>{renderInline(block.text, key)}</p>;
    }
  });
}
