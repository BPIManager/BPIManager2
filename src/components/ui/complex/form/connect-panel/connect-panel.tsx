import Link from "next/link";
import { Check, Copy } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { cn } from "@/lib/utils";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-bg";

export interface ConnectOption {
  id: string;
  label: string;
}

export interface ConnectPanelProps {
  title: string;
  lead: string;
  /** つなぐ相手のアプリの切り替え */
  apps: {
    label: string;
    options: readonly ConnectOption[];
    value: string;
    onChange: (id: string) => void;
  };
  /** アプリに貼り付ける URL・コマンド */
  field: {
    value: string;
    copyLabel: string;
    copied?: boolean;
    onCopy: () => void;
  };
  steps: readonly { title: string; body: string }[];
  /** 手順で使う画面へのリンク */
  link?: { label: string; href: string; external?: boolean };
  note?: string;
}

/** ページの先頭に置く、外部アプリとのつなぎ方。テーマの色で塗り、コピーする値と手順を1つの面で見せる */
export default function ConnectPanel({
  title,
  lead,
  apps,
  field,
  steps,
  link,
  note,
}: ConnectPanelProps) {
  const Icon = field.copied ? Check : Copy;
  return (
    <DashCard as="section" variant="poster" padding="xl" gap={6}>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-black text-balance md:text-4xl">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-pretty md:text-base">
          {lead}
        </p>
      </div>
      <div role="group" aria-label={apps.label} className="flex flex-wrap gap-1">
        {apps.options.map((o) => {
          const selected = o.id === apps.value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected}
              onClick={() => apps.onChange(o.id)}
              className={cn(
                "min-h-11 cursor-pointer rounded-lg px-3 text-sm font-bold",
                selected
                  ? "bg-bpim-bg text-bpim-ink"
                  : "hover:bg-bpim-overlay",
                FOCUS,
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-3 md:flex-row">
        <code className="flex min-w-0 flex-1 items-center rounded-lg bg-bpim-bg px-4 py-3 font-mono text-sm leading-relaxed wrap-anywhere text-bpim-ink md:text-lg">
          {field.value}
        </code>
        <button
          type="button"
          onClick={field.onCopy}
          className={cn(
            "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg bg-bpim-ink px-6 text-base font-black text-bpim-bg transition-colors duration-200 hover:bg-bpim-ink/90 md:min-w-52",
            FOCUS,
          )}
        >
          <Icon aria-hidden className="h-4 w-4 shrink-0" />
          {field.copyLabel}
        </button>
      </div>
      <ol className="grid gap-x-6 gap-y-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="w-6 shrink-0 font-num text-4xl leading-none font-extrabold">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-base font-black">{step.title}</h2>
              <p className="text-sm leading-relaxed text-pretty">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      {(link || note) && (
        <div className="flex flex-col items-start gap-2 text-sm leading-relaxed">
          {link && (
            <Link
              href={link.href}
              {...(link.external && {
                target: "_blank",
                rel: "noopener noreferrer",
              })}
              className={cn(
                "inline-flex min-h-11 items-center rounded-sm font-bold underline underline-offset-4",
                FOCUS,
              )}
            >
              {link.label}
            </Link>
          )}
          {note && <p className="text-pretty">{note}</p>}
        </div>
      )}
    </DashCard>
  );
}
