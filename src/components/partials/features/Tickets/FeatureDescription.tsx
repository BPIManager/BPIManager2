import {
  HelpCircle,
  BarChart2,
  ArrowUpDown,
  Ticket,
  ThumbsUp,
  ExternalLink,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

const METHOD_URL = {
  ja: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README-ja.md",
  other: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README.md",
};

function LabeledList({ items }: { items: { label: string; desc: string }[] }) {
  return (
    <Stack asChild gap="md">
      <ul>
        {items.map(({ label, desc }) => (
          <Stack asChild gap="micro">
            <li key={label}>
              <Text variant="inherit" size="11px" weight="bold" color="text">
                {label}
              </Text>
              <Text variant="field-hint" leading="relaxed">
                {desc}
              </Text>
            </li>
          </Stack>
        ))}
      </ul>
    </Stack>
  );
}

function TicketFeatureDescription() {
  const { t, locale } = useTranslation();

  const readingItems = [
    {
      label: t("tickets.feature.topRatioLabel"),
      desc: t("tickets.feature.topRatioDesc"),
    },
    {
      label: t("tickets.feature.rankLabel"),
      desc: t("tickets.feature.rankDesc"),
    },
    {
      label: t("tickets.feature.sideLabel"),
      desc: t("tickets.feature.sideDesc"),
    },
    {
      label: t("tickets.feature.focusLabel"),
      desc: t("tickets.feature.focusDesc"),
    },
    {
      label: t("tickets.feature.pointLabel"),
      desc: t("tickets.feature.pointDesc"),
    },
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
    <Stack
      backdropBlur="sm"
      background="surface-faint"
      gap="2xl"
      radius="card"
      border="default"
      padding="3xl"
    >
      <Inline
        borderSide="bottom"
        paddingBottom="xl"
        gap="lg"
        align="center"
        border="default"
      >
        <HelpCircle className="h-5 w-5 text-bpim-primary" />
        <Text variant="inherit" as="h3" size="base" weight="bold" color="text">
          {t("tickets.feature.title")}
        </Text>
      </Inline>

      <Grid gap="3xl" mdColumns={2}>
        <Stack gap="lg">
          <Inline gap="md" align="center">
            <Ticket className="h-4 w-4 text-bpim-primary" />
            <Text as="h4" variant="strong">
              {t("tickets.feature.whatYouCan")}
            </Text>
          </Inline>
          <Text as="p" variant="supporting-relaxed">
            {t("tickets.feature.whatYouCanDesc1")}
          </Text>
          <Text as="p" variant="supporting-relaxed">
            {t("tickets.feature.whatYouCanDesc2Pre")}
            <br />
            {t("tickets.feature.whatYouCanDesc2Post")}
          </Text>
        </Stack>

        <Stack gap="lg">
          <Inline gap="md" align="center">
            <BarChart2 className="h-4 w-4 text-bpim-primary" />
            <Text as="h4" variant="strong">
              {t("tickets.feature.readingTitle")}
            </Text>
          </Inline>
          <LabeledList items={readingItems} />
          <Inline asChild inline align="center" gap="xs">
            <Text
              href={locale === "ja" ? METHOD_URL.ja : METHOD_URL.other}
              target="_blank"
              rel="noopener noreferrer"
              hoverUnderline
              className="self-start"
              variant="inherit"
              as="a"
              size="11px"
              weight="medium"
              color="primary"
            >
              {t("tickets.feature.methodLink")}
              <ExternalLink className="h-3 w-3" aria-hidden />
            </Text>
          </Inline>
        </Stack>

        <Stack gap="lg">
          <Inline gap="md" align="center">
            <ArrowUpDown className="h-4 w-4 text-bpim-primary" />
            <Text as="h4" variant="strong">
              {t("tickets.feature.sortTitle")}
            </Text>
          </Inline>
          <LabeledList items={sortOptions} />
        </Stack>

        <Stack gap="lg">
          <Inline gap="md" align="center">
            <ThumbsUp className="h-4 w-4 text-bpim-primary" />
            <Text as="h4" variant="strong">
              {t("tickets.feature.voteTitle")}
            </Text>
          </Inline>
          <Text as="p" variant="supporting-relaxed">
            {t("tickets.feature.voteDesc1")}
            <br />
            {t("tickets.feature.voteNote")}
          </Text>
          <Text as="p" variant="supporting-relaxed">
            {t("tickets.feature.voteDesc2")}
          </Text>
        </Stack>
      </Grid>

      <Text
        className="border-t border-bpim-border pt-4"
        as="p"
        variant="field-hint"
      >
        {t("tickets.feature.disclaimer")}
      </Text>
    </Stack>
  );
}

export default TicketFeatureDescription;
