import type { ReactNode } from "react";

import type { KnowledgeTable } from "@/lib/content/types";

const INLINE =
  /\[((?:[^[\]]|\[[^\]]*\])+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|\*\*(.+?)\*\*|`([^`]+)`/g;

/** Cells are stored as plain Markdown text: render links, bold and code. */
function cellContent(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(INLINE)) {
    const [whole, label, href, bold, code] = match;

    if (match.index > last) out.push(text.slice(last, match.index));
    if (href) {
      const external = href.startsWith("http");
      out.push(
        <a
          key={match.index}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer noopener" : undefined}
          className="font-semibold text-[var(--terracotta)] underline decoration-1 underline-offset-4"
        >
          {cellContent(label)}
        </a>,
      );
    } else if (bold) {
      out.push(<strong key={match.index}>{cellContent(bold)}</strong>);
    } else {
      out.push(
        <code
          key={match.index}
          className="bg-[color:rgb(9_41_68_/_7%)] px-1.5 py-0.5 text-[0.9em]"
        >
          {code}
        </code>,
      );
    }
    last = match.index + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Table shared by Knowledge and AI Update bodies. */
export function ArticleTable({ table }: { table: KnowledgeTable }) {
  const [header, ...rows] = table.rows;

  if (!header) return null;

  return (
    <div
      role="region"
      aria-label={table.caption || "Comparison table"}
      tabIndex={0}
      className="my-8 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--terracotta)]"
    >
      <table className="w-full min-w-[480px] border-collapse text-left text-sm leading-7">
        {table.caption ? (
          <caption className="mb-3 text-left font-semibold">
            {table.caption}
          </caption>
        ) : null}
        <thead>
          <tr className="border-y border-[color:rgb(9_41_68_/_25%)] bg-[color:rgb(9_41_68_/_5%)]">
            {header.cells.map((cell, index) => (
              <th key={index} scope="col" className="px-4 py-3 font-semibold">
                {cellContent(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row._key}
              className="border-b border-[color:rgb(9_41_68_/_16%)]"
            >
              {row.cells.map((cell, index) => (
                <td key={index} className="px-4 py-3">
                  {cellContent(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
