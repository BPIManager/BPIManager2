import {
  HelpCircle,
  BarChart2,
  ArrowUpDown,
  Ticket,
  ThumbsUp,
  ExternalLink,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";

const METHOD_URL = {
  ja: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README-ja.md",
  other: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README.md",
};

function LabeledList({ items }: { items: { label: string; desc: string }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map(({ label, desc }) => (
        <li key={label} className="flex flex-col gap-0.5">
          <span className="text-[11px] font-bold text-bpim-text">{label}</span>
          <span className="text-[11px] leading-relaxed text-bpim-muted">{desc}</span>
        </li>
      ))}
    </ul>
  );
}

function TicketFeatureDescription() {
  const { t, locale } = useTranslation();

  const readingItems = [
    { label: t("tickets.feature.topRatioLabel"), desc: t("tickets.feature.topRatioDesc") },
    { label: t("tickets.feature.rankLabel"), desc: t("tickets.feature.rankDesc") },
    { label: t("tickets.feature.sideLabel"), desc: t("tickets.feature.sideDesc") },
    { label: t("tickets.feature.focusLabel"), desc: t("tickets.feature.focusDesc") },
    { label: t("tickets.feature.pointLabel"), desc: t("tickets.feature.pointDesc") },
  ];

  const sortOptions = [
    {
      label: t("tickets.sortTopRatio"),
      desc: t("tickets.feature.sortTopRatioDesc"),
    },
    {
      label: t("tickets.sortBpiGap"),
      desc: t("tickets.feature.sortBpiGapDesc"),
    },
    {
      label: t("tickets.sortBpi"),
      desc: t("tickets.feature.sortBpiDesc"),
    },
  ];

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-bpim-border bg-bpim-surface/40 p-6 backdrop-blur-sm">
      <div className="flex items-center gap-3 border-b border-bpim-border pb-4">
        <HelpCircle className="h-5 w-5 text-bpim-primary" />
        <h3 className="text-base font-bold text-bpim-text">
          {t("tickets.feature.title")}
        </h3>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-bpim-primary" />
            <h4 className="text-sm font-bold text-bpim-text">
              {t("tickets.feature.whatYouCan")}
            </h4>
          </div>
          <p className="text-xs leading-relaxed text-bpim-muted">
            {t("tickets.feature.whatYouCanDesc1")}
          </p>
          <p className="text-xs leading-relaxed text-bpim-muted">
            {t("tickets.feature.whatYouCanDesc2Pre")}
            <br />
            {t("tickets.feature.whatYouCanDesc2Post")}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-bpim-primary" />
            <h4 className="text-sm font-bold text-bpim-text">
              {t("tickets.feature.readingTitle")}
            </h4>
          </div>
          <LabeledList items={readingItems} />
          <a
            href={locale === "ja" ? METHOD_URL.ja : METHOD_URL.other}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 self-start text-[11px] font-medium text-bpim-primary hover:underline"
          >
            {t("tickets.feature.methodLink")}
            <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-bpim-primary" />
            <h4 className="text-sm font-bold text-bpim-text">
              {t("tickets.feature.sortTitle")}
            </h4>
          </div>
          <LabeledList items={sortOptions} />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <ThumbsUp className="h-4 w-4 text-bpim-primary" />
            <h4 className="text-sm font-bold text-bpim-text">
              {t("tickets.feature.voteTitle")}
            </h4>
          </div>
          <p className="text-xs leading-relaxed text-bpim-muted">
            {t("tickets.feature.voteDesc1")}
            <br />
            {t("tickets.feature.voteNote")}
          </p>
          <p className="text-xs leading-relaxed text-bpim-muted">
            {t("tickets.feature.voteDesc2")}
          </p>
        </div>
      </div>

      <p className="border-t border-bpim-border pt-4 text-[11px] text-bpim-muted">
        {t("tickets.feature.disclaimer")}
      </p>
    </div>
  );
}

export default TicketFeatureDescription;
