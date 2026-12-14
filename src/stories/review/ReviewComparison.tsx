import type { ReactNode } from "react";

export interface ReviewCase {
  label: string;
  sources: readonly string[];
  current: ReactNode;
  proposal: ReactNode;
}

export default function ReviewComparison({
  title,
  preview,
  cases,
  scope,
  diagram,
}: {
  title: string;
  preview: ReactNode;
  cases: readonly ReviewCase[];
  scope?: string;
  diagram?: ReactNode;
}) {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 text-bpim-text">
      <h1 className="text-base font-bold">{title}の比較</h1>
      {scope && <p className="text-sm leading-relaxed">{scope}</p>}
      {diagram}
      <section aria-label="提案の見本" className="flex flex-col gap-4">
        <h2 className="text-sm font-bold">提案の見本</h2>
        {preview}
      </section>
      <section aria-label="現行実装と置き換え後" className="flex flex-col gap-6">
        <div className="hidden gap-4 md:grid md:grid-cols-2">
          <h2 className="text-sm font-bold">現行実装（置き換え対象）</h2>
          <h2 className="text-sm font-bold">置き換え後（提案）</h2>
        </div>
        {cases.map(({ label, sources, current, proposal }) => (
          <article key={sources[0] + label} className="flex flex-col gap-3 border-t border-bpim-border pt-4">
            <h3 className="text-sm font-bold">{label}</h3>
            <ul className="flex flex-col gap-1 text-xs text-bpim-muted">
              {sources.map((source) => (
                <li key={source} className="wrap-anywhere">
                  {source.startsWith("src/") ? source : "src/components/partials/" + source}
                </li>
              ))}
            </ul>
            <div className="grid items-start gap-4 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <h4 className="text-xs font-bold md:sr-only">現行実装（置き換え対象）</h4>
                {current}
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <h4 className="text-xs font-bold md:sr-only">置き換え後（提案）</h4>
                {proposal}
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
