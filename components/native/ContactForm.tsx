"use client";

import { useEffect, useRef, useState } from "react";
import { fmt, type UiStrings } from "@/lib/ui-strings";

type Status = { text: string; tone: "ok" | "error" };

// The site's contact form: posts to the site's own Worker
// (/api/_site/contact), which validates, rate-limits and stores the message
// in D1, and writes whether the message was stored into the status line.
// A ?code=… query (from a row's report link) pre-fills the message.
export default function ContactForm({ strings }: { strings: UiStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [context, setContext] = useState("contact-page");
  const [status, setStatus] = useState<Status | null>(null);
  const [sending, setSending] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      setContext(`report-expired-code:${code}`);
      setMessage(fmt(strings.reportPrefill, { code }));
      messageRef.current?.focus();
    }
    // strings.reportPrefill is a stable literal from uiStrings.
  }, [strings.reportPrefill]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const trimmed = message.trim();
    if (trimmed.length < 10) {
      setStatus({ text: strings.errMissing, tone: "error" });
      return;
    }
    const reply = email.trim();
    if (reply && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply)) {
      setStatus({ text: strings.errEmail, tone: "error" });
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const body = new FormData();
      body.set("name", name.trim());
      body.set("email", reply);
      body.set("message", trimmed);
      body.set("context", context);
      const response = await fetch("/api/_site/contact", { method: "POST", body });
      if (response.ok) {
        const data = (await response.json().catch(() => null)) as { ok?: boolean } | null;
        setStatus(
          data?.ok
            ? { text: strings.storedOk, tone: "ok" }
            : { text: strings.errServer, tone: "error" },
        );
      } else if (response.status === 429) {
        setStatus({ text: strings.errRateLimited, tone: "error" });
      } else if (response.status === 400) {
        setStatus({ text: strings.errMissing, tone: "error" });
      } else {
        setStatus({ text: strings.errServer, tone: "error" });
      }
    } catch {
      setStatus({ text: strings.errNetwork, tone: "error" });
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="contact-card"
      data-shipsite-contact
      onSubmit={submit}
      noValidate
      aria-label={strings.contactFormLabel}
    >
      <h2>{strings.contactHeading}</h2>
      <div className="form-field">
        <label htmlFor="contact-name">{strings.fieldName}</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="form-field">
        <label htmlFor="contact-email">{strings.fieldEmail}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={200}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby="contact-email-hint"
        />
        <p className="hint" id="contact-email-hint">
          {strings.fieldEmailHint}
        </p>
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">{strings.fieldMessage}</label>
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={4000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          ref={messageRef}
          aria-describedby="contact-message-hint"
        />
        <p className="hint" id="contact-message-hint">
          {strings.messageHint}
        </p>
      </div>
      <input type="hidden" name="context" value={context} />
      <button type="submit" className="btn-primary" disabled={sending} aria-busy={sending}>
        {sending ? strings.sending : strings.send}
      </button>
      {status ? (
        <p
          data-shipsite-status
          role="status"
          aria-live="polite"
          className={status.tone === "ok" ? "form-status ok" : "form-status error"}
        >
          {status.text}
        </p>
      ) : null}
    </form>
  );
}
