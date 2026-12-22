import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageImage, PageSection, PageTable } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import CodesTable, { type ToolRow } from "@/components/native/CodesTable";
import ExpiredCodesTable, { type ExpiredRow } from "@/components/native/ExpiredCodesTable";
import { Md } from "@/components/native/md";
import { fmt, uiStringsFor } from "@/lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

function CheckSeal() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M2.5 8.5l3.5 3.5 7-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function formatDate(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

function toToolRows(table: PageTable): ToolRow[] {
  return table.rows
    .filter((row) => row.status !== "expired")
    .map((row) => ({
      code: row.cells[0] ?? "",
      reward: row.cells[1] ?? "",
      observedAt: row.observedAt ?? "",
      sourceUrl: row.sourceUrl,
    }));
}

function toExpiredRows(table: PageTable): ExpiredRow[] {
  return table.rows
    .filter((row) => row.status === "expired")
    .map((row) => ({
      code: row.cells[0] ?? "",
      reward: row.cells[1] ?? "",
      observedAtText: formatDate(row.observedAt) || formatDate(table.lastCheckedAt),
      sourceUrl: row.sourceUrl,
    }));
}

function isWorkingTable(table: PageTable): boolean {
  return table.rows.some((row) => row.status !== "expired");
}

function Figure({ image }: { image: PageImage }) {
  return (
    <figure className="hero-fig">
      <img src={image.src} alt={image.alt} loading="lazy" width={2560} height={1374} />
      {image.credit ? (
        <figcaption>
          {image.sourceUrl ? (
            <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
              {image.credit}
            </a>
          ) : (
            image.credit
          )}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default function HomePage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language);

  const liveSection = content.sections.find((section) => section.table && isWorkingTable(section.table));
  const liveTable = liveSection?.table;
  const liveRows = liveTable ? toToolRows(liveTable) : [];
  const checkedText = formatDate(liveTable?.lastCheckedAt);
  // The strategy commits to showing the last-updated marker on the homepage:
  // the stamp row renders the check date as a visible <time dateTime> element
  // (the JSON-LD dateModified alone was not a rendered marker).
  const stampParts =
    liveTable && checkedText
      ? fmt(strings.stamp, { date: checkedText, count: liveRows.length }).split(checkedText)
      : null;
  const figure = content.sections.find((section) => section.image)?.image;

  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className="ss-hero">
          <div className="wrap">
            <div className="ss-hero-head">
              <h1>{content.h1}</h1>
              {stampParts ? (
                  <p className="seal ss-stamp-row">
                    <CheckSeal />
                    {stampParts[0]}
                    <time dateTime={liveTable?.lastCheckedAt}>{checkedText}</time>
                    {stampParts[1]}
                  </p>
                ) : null}
            </div>
            {liveSection && liveTable ? (
              <CodesTable
                columns={liveTable.columns}
                title={liveSection.title}
                caption={liveTable.caption ?? liveSection.title}
                rows={liveRows}
                dateText={checkedText}
                strings={strings}
              />
            ) : null}
            <div className="ss-hero-intro">
              {liveSection ? <p><Md text={liveSection.body} /></p> : null}
              <p><Md text={content.heroText} /></p>
            </div>
          </div>
        </div>

        {content.sections.map((section: PageSection) => {
          if (section.table && isWorkingTable(section.table)) {
            // Already rendered as the hero tool above.
            return null;
          }
          if (section.table) {
            return (
              <section className="ss-section" key={section.id} id={section.id}>
                <div className="wrap">
                  <h2>{section.title}</h2>
                  {section.body ? (
                    <p className="ss-lede">
                      <Md text={section.body} />
                    </p>
                  ) : null}
                  {section.table.caption ? <p className="sec-caption">{section.table.caption}</p> : null}
                  <ExpiredCodesTable columns={section.table.columns} rows={toExpiredRows(section.table)} strings={strings} />
                </div>
              </section>
            );
          }
          if (section.steps) {
            return (
              <section className="ss-section" key={section.id} id={section.id}>
                <div className="wrap">
                  <h2>{section.title}</h2>
                  {section.body ? (
                    <p className="ss-lede">
                      <Md text={section.body} />
                    </p>
                  ) : null}
                  <div className="split">
                    <ol className="steps">
                      {section.steps.map((step) => (
                        <li key={step.title}>
                          <h3>{step.title}</h3>
                          <p>
                            <Md text={step.body} />
                          </p>
                        </li>
                      ))}
                    </ol>
                    {figure ? <Figure image={figure} /> : null}
                  </div>
                </div>
              </section>
            );
          }
          if (content.faq?.length && section.id === "faq") {
            return (
              <section className="ss-section" key={section.id} id={section.id}>
                <div className="wrap">
                  <h2>{section.title}</h2>
                  {section.body ? (
                    <p className="ss-lede">
                      <Md text={section.body} />
                    </p>
                  ) : null}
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
            );
          }
          return (
            <section className="ss-section strip-section" key={section.id} id={section.id}>
              <div className="wrap">
                <div className="strip-box">
                  <h2>{section.title}</h2>
                  {section.body ? (
                    <p>
                      <Md text={section.body} />
                    </p>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}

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
