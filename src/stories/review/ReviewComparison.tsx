import type { ReactNode } from "react";
import Text from "@/components/ui/complex/typography/text";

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
      <Text variant="inherit" as="h1" className="text-base font-bold">
        {title}の比較
      </Text>
      {scope && (
        <Text variant="inherit" as="p" className="text-sm leading-relaxed">
          {scope}
        </Text>
      )}
      {diagram}
      <section aria-label="提案の見本" className="flex flex-col gap-4">
        <Text variant="inherit" as="h2" className="text-sm font-bold">
          提案の見本
        </Text>
        {preview}
      </section>
      <section
        aria-label="現行実装と置き換え後"
        className="flex flex-col gap-6"
      >
        <div className="hidden gap-4 md:grid md:grid-cols-2">
          <Text variant="inherit" as="h2" className="text-sm font-bold">
            現行実装（置き換え対象）
          </Text>
          <Text variant="inherit" as="h2" className="text-sm font-bold">
            置き換え後（提案）
          </Text>
        </div>
        {cases.map(({ label, sources, current, proposal }) => (
          <article
            key={sources[0] + label}
            className="flex flex-col gap-3 border-t border-bpim-border pt-4"
          >
            <Text variant="inherit" as="h3" className="text-sm font-bold">
              {label}
            </Text>
            <ul className="flex flex-col gap-1 text-xs text-bpim-muted">
              {sources.map((source) => (
                <li key={source} className="wrap-anywhere">
                  {source.startsWith("src/")
                    ? source
                    : "src/components/partials/" + source}
                </li>
              ))}
            </ul>
            <div className="grid items-start gap-4 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <Text
                  variant="inherit"
                  as="h4"
                  className="text-xs font-bold md:sr-only"
                >
                  現行実装（置き換え対象）
                </Text>
                {current}
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Text
                  variant="inherit"
                  as="h4"
                  className="text-xs font-bold md:sr-only"
                >
                  置き換え後（提案）
                </Text>
                {proposal}
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
