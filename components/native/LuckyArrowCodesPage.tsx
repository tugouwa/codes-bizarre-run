import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import CodesTable, { type ToolRow } from "@/components/native/CodesTable";
import ExpiredCodesTable, { type ExpiredRow } from "@/components/native/ExpiredCodesTable";
import { Md } from "@/components/native/md";
import { uiStringsFor } from "@/lib/ui-strings";
import homeContent from "@/content/home.json";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

// The Lucky Arrow guide: the same quiet reading column as the redemption
// guide, with the homepage's audited tables filtered to arrow rewards so
// the arrow data never forks from the homepage's single source.
type HomeTableRow = { status?: string; cells?: string[]; observedAt?: string; sourceUrl?: string };
type HomeTable = { columns?: string[]; lastCheckedAt?: string; rows?: HomeTableRow[] };

const homeTables = ((homeContent as unknown as { sections?: { id?: string; table?: HomeTable }[] }).sections ?? []).reduce<
  Record<string, HomeTable>
>((acc, section) => {
  if (section.table && section.id) acc[section.id] = section.table;
  return acc;
}, {});

const isArrowReward = (reward: string): boolean => reward.toLowerCase().includes("lucky arrow");

function arrowToolRows(table: HomeTable | undefined): ToolRow[] {
  return (table?.rows ?? [])
    .filter((row) => row.status !== "expired" && isArrowReward(row.cells?.[1] ?? ""))
    .map((row) => ({
      code: row.cells?.[0] ?? "",
      reward: row.cells?.[1] ?? "",
      observedAt: row.observedAt ?? "",
      sourceUrl: row.sourceUrl,
    }));
}

function arrowExpiredRows(table: HomeTable | undefined): ExpiredRow[] {
  return (table?.rows ?? [])
    .filter((row) => row.status === "expired" && isArrowReward(row.cells?.[1] ?? ""))
    .map((row) => ({
      code: row.cells?.[0] ?? "",
      reward: row.cells?.[1] ?? "",
      observedAtText: formatDate(row.observedAt) || formatDate(table?.lastCheckedAt),
      sourceUrl: row.sourceUrl,
    }));
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function formatDate(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

export default function LuckyArrowCodesPage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language);
  const arrowLive = arrowToolRows(homeTables["live-codes"]);
  const arrowExpired = arrowExpiredRows(homeTables["expired-codes"]);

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
              {section.id === "working-arrow-codes" && arrowLive.length > 0 ? (
                <CodesTable
                  columns={homeTables["live-codes"]?.columns ?? []}
                  title={section.title}
                  caption={section.title}
                  rows={arrowLive}
                  dateText={formatDate(homeTables["live-codes"]?.lastCheckedAt)}
                  strings={strings}
                />
              ) : null}
              {section.id === "expired-arrow-codes" && arrowExpired.length > 0 ? (
                <ExpiredCodesTable
                  columns={homeTables["expired-codes"]?.columns ?? []}
                  rows={arrowExpired}
                  strings={strings}
                />
              ) : null}
              {section.items?.length
                ? section.items.map((item) => (
                    <div className="item" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>
                        <Md text={item.body} />
                      </p>
                    </div>
                  ))
                : null}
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
