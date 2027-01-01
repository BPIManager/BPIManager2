export interface CodeListProps {
  items: readonly { code: string; description: string }[];
}

/** コード名（ツール名・項目名等）と、その説明の一覧。狭い画面では縦に積む */
export default function CodeList({ items }: CodeListProps) {
  return (
    <dl className="flex flex-col gap-3">
      {items.map(({ code, description }) => (
        <div key={code} className="grid gap-x-6 gap-y-1 lg:grid-cols-3">
          <dt className="min-w-0 font-mono text-xs leading-relaxed font-bold wrap-anywhere text-bpim-text">
            {code}
          </dt>
          <dd className="min-w-0 text-xs leading-relaxed text-pretty text-bpim-muted lg:col-span-2">
            {description}
          </dd>
        </div>
      ))}
    </dl>
  );
}
