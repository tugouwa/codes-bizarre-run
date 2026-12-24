import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Md } from "@/components/native/md";
import { uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

// The cookie policy: the site stores nothing on the device, so the page is
// a plain explanation — no consent banner, no toggles — with the contact
// form as the one place data is given.
export default function CookiesPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language);

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="page-head">
          <div className="wrap">
            <h1>{content.h1}</h1>
            <p className="page-lede">
              <Md text={content.heroText} />
            </p>
          </div>
        </div>

        {content.sections.map((section: PageSection) => (
          <section className="ss-section prose" key={section.id} id={section.id}>
            <div className={section.aside ? "wrap split-cols" : "wrap"}>
              <div className="section-main">
                <h2>{section.title}</h2>
                {section.body ? (
                  <p>
                    <Md text={section.body} />
                  </p>
                ) : null}
                {section.items?.map((item) => (
                  <div className="item" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>
                      <Md text={item.body} />
                    </p>
                  </div>
                ))}
              </div>
              {section.aside ? (
                <aside className="side-note" aria-labelledby={`${section.id}-aside`}>
                  {section.aside.title ? <h3 id={`${section.id}-aside`}>{section.aside.title}</h3> : null}
                  <ul>
                    {section.aside.points.map((point) => (
                      <li key={point}>
                        <Md text={point} />
                      </li>
                    ))}
                  </ul>
                </aside>
              ) : null}
            </div>
          </section>
        ))}

        {content.ctas.length > 0 ? (
          <div className="closing-band">
            <div className="wrap">
              <div className="closing-card">
                {content.ctas
                  .filter((cta) => cta.primary)
                  .map((cta) => (
                    <a className="btn-primary" key={cta.href} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                {content.ctas
                  .filter((cta) => !cta.primary)
                  .map((cta) => (
                    <a className="closing-secondary" key={cta.href} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
