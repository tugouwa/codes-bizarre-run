"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/shipsite-events";
import { fmt, type UiStrings } from "@/lib/ui-strings";

export type ToolRow = {
  code: string;
  reward: string;
  observedAt: string;
  sourceUrl?: string;
};

type Props = {
  columns: string[];
  title: string;
  hint?: string;
  caption: string;
  rows: ToolRow[];
  dateText: string;
  strings: UiStrings;
};

function sourceLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const name = host.split(".")[0] ?? host;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return url;
  }
}

// The codes tool: search over the page's own verified rows, per-code copy
// with a visible confirmation, and the one-click "expired?" report that
// drops a message into the owner's queue (the site's contact backend) and
// marks the row "under review" for this visitor at once.
export default function CodesTable({ columns, title, hint, caption, rows, dateText, strings }: Props) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "error" } | null>(null);
  const [reported, setReported] = useState<string[]>([]);
  const startedRef = useRef(false);
  const doneRef = useRef(false);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? rows.filter((row) => `${row.code} ${row.reward}`.toLowerCase().includes(q)) : rows),
    [q, rows],
  );
  const state = q === "" ? "idle" : filtered.length > 0 ? "success" : "empty";

  useEffect(() => {
    if (q && !startedRef.current) {
      startedRef.current = true;
      track("task-start", { operation: "dataset-query" });
    }
  }, [q]);

  useEffect(() => {
    if (state !== "idle" && !doneRef.current) {
      doneRef.current = true;
      track("task-complete", { operation: "dataset-query", result_state: state });
    }
  }, [state]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const copyCode = async (code: string) => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        ok = true;
      }
    } catch {
      /* fall through to the legacy path */
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = code;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(code);
      setNotice({ text: fmt(strings.copiedFor, { code }), tone: "ok" });
      window.setTimeout(() => setCopied((current) => (current === code ? null : current)), 1800);
    } else {
      setNotice({ text: strings.copyError, tone: "error" });
    }
  };

  const reportCode = async (code: string) => {
    if (reported.includes(code)) return;
    try {
      const body = new FormData();
      body.set("name", "");
      body.set("email", "");
      body.set(
        "message",
        `Code ${code} was reported as expired from the codes list on ${new Date().toISOString().slice(0, 10)}.`,
      );
      body.set("context", `report-expired-code:${code}`);
      const response = await fetch("/api/_site/contact", { method: "POST", body });
      if (!response.ok) throw new Error(String(response.status));
      setReported((current) => [...current, code]);
      track("code-reported", { code });
    } catch {
      setNotice({ text: strings.reportFailed, tone: "error" });
    }
  };

  const countText =
    q === ""
      ? fmt(strings.countIdle, { count: rows.length })
      : fmt(strings.countFiltered, { shown: filtered.length, count: rows.length });

  return (
    <div
      className="codes-tool"
      id="live-codes"
      data-capability="codes-table"
      data-operation="dataset-query"
      data-state={state}
    >
      <div className="codes-tool-bar">
        <h2>{title}</h2>
        <input
          type="search"
          maxLength={60}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={strings.searchPlaceholder}
          aria-label={strings.searchLabel}
          data-tool-input="query"
        />
        <p className="ss-count" role="status">
          {countText}
        </p>
      </div>
      <div className="codes-output" data-tool-output>
        {filtered.length > 0 ? (
          <table className="codes">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th scope="col" key={column}>
                  {column}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">{strings.colActions}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const isReported = reported.includes(row.code);
              return (
                <tr key={row.code}>
                  <td className="code-cell" data-label={columns[0]}>
                    {row.code}
                  </td>
                  <td className="reward" data-label={columns[1]}>
                    {row.reward}
                  </td>
                  <td data-label={columns[2]}>
                    <span className={isReported ? "verified review" : "verified ok"}>
                      {isReported ? strings.statusReported : strings.statusWorking}
                    </span>
                  </td>
                  <td data-label={columns[3]}>
                    <div className="checked-cell">
                      <span className="date">{dateText}</span>
                    </div>
                  </td>
                  <td className="actions" data-label={strings.colActions}>
                    <button type="button" className="copy-btn" onClick={() => copyCode(row.code)}>
                      {copied === row.code ? strings.copied : strings.copy}
                    </button>
                    <button
                      type="button"
                      className="report-link"
                      onClick={() => reportCode(row.code)}
                      disabled={isReported}
                    >
                      {isReported ? strings.reportedTag : strings.reportQuestion}
                      <span className="sr-only"> — {fmt(strings.reportLabel, { code: row.code })}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        ) : (
          <div className="codes-empty">
            <strong>{strings.emptyTitle}</strong>
            <p>{strings.emptyBody}</p>
            <button type="button" onClick={() => setQuery("")}>
              {strings.clearSearch}
            </button>
          </div>
        )}
      </div>
      {notice ? (
        <p className={notice.tone === "ok" ? "tool-note ok" : "tool-note error"} role="status">
          {notice.text}
        </p>
      ) : null}
      {rows.some((row) => row.sourceUrl) ? (
        <details className="codes-more">
          <summary>{strings.moreOptions}</summary>
          <ul>
            {rows.map((row) =>
              row.sourceUrl ? (
                <li key={row.code}>
                  <code>{row.code}</code>
                  <a
                    href={row.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={fmt(strings.srcLinkLabel, { source: sourceLabel(row.sourceUrl) })}
                  >
                    {sourceLabel(row.sourceUrl)}
                    <svg className="ext-arrow" viewBox="0 0 10 10" width="9" height="9" aria-hidden="true" focusable="false">
                      <path d="M2.2 7.8 7.8 2.2M7.8 2.2H3.6M7.8 2.2V6.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </details>
      ) : null}
      {hint ? <p className="tool-hint">{hint}</p> : null}
    </div>
  );
}
