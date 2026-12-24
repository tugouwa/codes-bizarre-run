import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Md } from "@/components/native/md";
import { uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

// The redemption guide: the same quiet reading column as the privacy and
// terms pages, the copy agent's own sections in order. The numbered steps
// render as the site's step list (ol.steps); failure messages and rule
// notes render as the prose items the family already uses; the FAQ uses
// the homepage's faq-list details.
export default function HowToRedeemPage({ route, content, config }: PageProps) {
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
            <div className="wrap">
              <h2>{section.title}</h2>
              {section.body ? (
                <p>
                  <Md text={section.body} />
                </p>
              ) : null}
              {section.id === "finding-the-menu" ? (
                <figure className="screen-map">
                  <div className="screen-frame">
                    <span className="screen-tag">Game screen</span>
                    <span className="menu-glyph" aria-hidden="true"><i /><i /><i /></span>
                  </div>
                  <div className="screen-frame">
                    <span className="screen-tag">Settings panel</span>
                    <span className="code-slot">Code redemption box ↓</span>
                  </div>
                  <figcaption>
                    The three-line menu icon stays in the bottom-right corner on mobile and PC alike; the code box sits at the bottom of the Settings panel.
                  </figcaption>
                </figure>
              ) : null}
              {section.items?.length ? (
                section.id === "redemption-steps" ? (
                  <ol className="steps">
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <p>
                          <Md text={item.body} />
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  section.items.map((item) => (
                    <div className="item" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>
                        <Md text={item.body} />
                      </p>
                    </div>
                  ))
                )
              ) : null}
              {section.table ? (
                <table className="guide-table">
                  {section.table.caption ? <caption>{section.table.caption}</caption> : null}
                  <thead>
                    <tr>
                      {section.table.columns.map((column) => (
                        <th key={column} scope="col">{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row.cells.join("|")}>
                        {row.cells.map((cell, index) => (
                          <td key={index}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </div>
          </section>
        ))}

        {content.faq?.length ? (
          <section className="ss-section prose" id="faq">
            <div className="wrap">
              <h2>Frequently asked questions</h2>
              <div className="faq-list">
                {content.faq.map((entry) => (
                  <details key={entry.question} className="faq-item">
                    <summary>{entry.question}</summary>
                    <p>
                      <Md text={entry.answer} />
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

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
