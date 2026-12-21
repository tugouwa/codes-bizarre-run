"use client";

import { useMemo, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export type ExpiredRow = {
  code: string;
  reward: string;
  observedAtText: string;
  sourceUrl?: string;
};

type Props = {
  columns: string[];
  rows: ExpiredRow[];
  strings: UiStrings;
};

type SortKey = 0 | 1 | 2;
type Sort = { key: SortKey; dir: 1 | -1 };

function sourceLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const name = host.split(".")[0] ?? host;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return url;
  }
}

// The real expired-codes table: code, last reward, status and the day each
// code was found dead, sortable by clicking a column header (aria-sort).
export default function ExpiredCodesTable({ columns, rows, strings }: Props) {
  const [sort, setSort] = useState<Sort | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = sort.key === 0 ? a.code : sort.key === 1 ? a.reward : a.observedAtText;
      const bv = sort.key === 0 ? b.code : sort.key === 1 ? b.reward : b.observedAtText;
      return av.localeCompare(bv, "en", { sensitivity: "base", numeric: true }) * sort.dir;
    });
    return copy;
  }, [rows, sort]);

  const toggle = (key: SortKey) =>
    setSort((current) =>
      current && current.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 },
    );

  const columnsDef: ({ label: string; key: SortKey } | null)[] = [
    { label: columns[0] ?? "Code", key: 0 },
    { label: columns[1] ?? "Last reward", key: 1 },
    null,
    { label: strings.expiredFound, key: 2 },
  ];

  return (
    <table className="codes expired-codes">
      <thead>
        <tr>
          {columnsDef.map((column, index) => {
            const active = sort && column && sort.key === column.key;
            return (
              <th
                scope="col"
                key={index}
                aria-sort={active ? (sort?.dir === 1 ? "ascending" : "descending") : undefined}
              >
                {column ? (
                  <button type="button" className="sort-btn" onClick={() => toggle(column.key)}>
                    {column.label}
                    <span className="arrow" aria-hidden="true">
                      <svg viewBox="0 0 10 16" width="9" height="14" focusable="false">
                        {(!active || sort?.dir === 1) ? (
                          <path d="M5 1 8.5 5.4H1.5L5 1Z" fill={active && sort?.dir === 1 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                        ) : null}
                        {(!active || sort?.dir === -1) ? (
                          <path d="M5 15 1.5 10.6H8.5L5 15Z" fill={active && sort?.dir === -1 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                        ) : null}
                      </svg>
                    </span>
                  </button>
                ) : (
                  <span>{columns[2] ?? strings.statusExpired}</span>
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => (
          <tr key={row.code}>
            <td className="code-cell" data-label={columns[0] ?? "Code"}>
              {row.code}
            </td>
            <td className="reward" data-label={columns[1] ?? "Last reward"}>
              {row.reward}
            </td>
            <td data-label={columns[2] ?? strings.statusExpired}>
              <span className="verified dead">{strings.statusExpired}</span>
            </td>
            <td data-label={strings.expiredFound}>
              <div className="checked-cell">
                <span className="date">{row.observedAtText}</span>
                {row.sourceUrl ? (
                  <a
                    className="src-link"
                    href={row.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Source: ${sourceLabel(row.sourceUrl)}`}
                  >
                    {sourceLabel(row.sourceUrl)}{" "}
                    <svg className="ext-arrow" viewBox="0 0 10 10" width="9" height="9" aria-hidden="true" focusable="false">
                      <path d="M2.2 7.8 7.8 2.2M7.8 2.2H3.6M7.8 2.2V6.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                ) : null}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
