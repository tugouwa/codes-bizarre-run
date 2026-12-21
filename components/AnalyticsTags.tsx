"use client";
// The owner's analytics tags, from lib/site-config.json → analyticsTags.
// Renders nothing: in a useEffect, and only on a production build
// (NEXT_PUBLIC_BUILD_ENV=production), it appends one <script> per configured
// tag to document.head. The vendors' bootstrap stubs are ordinary code here,
// never script text, so the CSP never needs unsafe-inline. Every address this
// file names is one of the vendors' own; Plausible's loader URL comes from
// the config (never written here) and is accepted only over https.
import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

type AnalyticsTags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

function loaded(src: string): boolean {
  return document.head.querySelector(`script[src="${CSS.escape(src)}"]`) !== null;
}

function append(src: string): HTMLScriptElement {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
  return script;
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags as AnalyticsTags | undefined;
    if (!tags) return;
    const w = window as any;

    if (typeof tags.ga4 === "string" && tags.ga4) {
      // Google Analytics 4 (gtag.js).
      const src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`;
      if (!loaded(src)) {
        w.dataLayer = w.dataLayer || [];
        w.gtag = function gtag() {
          w.dataLayer.push(arguments);
        };
        w.gtag("js", new Date());
        w.gtag("config", tags.ga4);
        append(src);
      }
    }

    if (typeof tags.gtm === "string" && tags.gtm) {
      // Google Tag Manager.
      const src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`;
      if (!loaded(src)) {
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        append(src);
      }
    }

    if (typeof tags.clarity === "string" && tags.clarity) {
      // Microsoft Clarity.
      const src = `https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`;
      if (!loaded(src)) {
        w.clarity =
          w.clarity ||
          function (...args: unknown[]) {
            (w.clarity.q = w.clarity.q || []).push(args);
          };
        w.clarity.l = +new Date();
        w.clarity.q = w.clarity.q || [];
        append(src);
      }
    }

    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      // Cloudflare Web Analytics.
      const src = "https://static.cloudflareinsights.com/beacon.min.js";
      if (!loaded(src)) {
        const script = append(src);
        script.setAttribute(
          "data-cf-beacon",
          JSON.stringify({ token: tags.cloudflare })
        );
      }
    }

    if (tags.plausible?.src) {
      // Plausible (the loader URL ships in the config; never written here).
      try {
        const url = new URL(tags.plausible.src);
        if (url.protocol !== "https:") return;
        if (loaded(url.href)) return;
        const script = append(url.href);
        if (typeof tags.plausible.domain === "string" && tags.plausible.domain) {
          script.setAttribute("data-domain", tags.plausible.domain);
        }
      } catch {
        // An invalid configured address is skipped, not thrown.
      }
    }
  }, []);

  return null;
}
