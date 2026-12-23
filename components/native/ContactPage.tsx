import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import ContactForm from "@/components/native/ContactForm";
import { Md } from "@/components/native/md";
import { uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function formatDate(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

// The contact page's job: a genuine, working way to reach the owner — the
// form lands first, right under the headline; the copy explains what to
// send and what this fan reference cannot do.
export default function ContactPage({ route, content, config }: PageProps) {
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
            {/* The freshness strategy commits to show_last_updated: a rendered
                <time> marker, not a JSON-LD dateModified alone. */}
            {content.lastUpdated ? (
              <p className="page-updated">
                Last updated <time dateTime={content.lastUpdated}>{formatDate(content.lastUpdated)}</time>
              </p>
            ) : null}
            <ContactForm strings={strings} />
          </div>
        </div>

        {content.sections.map((section: PageSection) => (
          <section className="ss-section prose" key={section.id} id={section.id}>
            <div className="wrap">
              <h2>{section.title}</h2>
              {section.body ? (
                <p className="ss-lede">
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
