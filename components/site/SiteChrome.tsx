"use client";

import { SiteEvents } from "@/components/SiteEvents";
import { usePathname } from "next/navigation";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

// The site's chrome: header and footer, styled in the site's own system
// (app/globals.css). Every page renders <SiteHeader/> first and
// <SiteFooter/> last, so the skip link and the kit's SiteEvents land on
// every page. aria-current comes from usePathname (with the page's route
// as the prerender fallback), so it never depends on a page passing
// currentPath; the footer carries every published page from
// config.footerGroups.

function samePath(a: string, b: string): boolean {
  const clean = (value: string) => {
    let path = value.split("?")[0].split("#")[0];
    if (path.length > 1) path = path.replace(/\/+$/, "");
    return path === "" ? "/" : path;
  };
  return clean(a) === clean(b);
}

export function SiteHeader({
  config,
  route,
  currentPath,
}: {
  config: SiteConfig;
  route: Route;
  currentPath?: string;
}) {
  const strings = uiStringsFor(config.language);
  const pathname = usePathname();
  const path = pathname ?? currentPath ?? route.path;
  return (
    <>
      <a className="ss-skip" href="#main">{strings.skipToContent}</a>
      <SiteEvents />
      <header className="ss-header">
        <div className="wrap ss-header-row">
          <a className="brand" href="/">
            <img src={config.brandLogo ?? "/brand/logo.svg"} alt="" width={30} height={30} />
            <span>{config.brandName}</span>
          </a>
          <nav className="ss-nav" aria-label={strings.navLabel}>
            {config.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={samePath(link.href, path) ? "page" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="ss-footer">
      <div className="wrap">
        <div className="foot-grid">
          {(config.footerGroups ?? []).map((group) => (
            <div className="foot-col" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {config.footerNote ? <p className="foot-note">{config.footerNote}</p> : null}
      </div>
    </footer>
  );
}
