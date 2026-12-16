import {
  HelpCircle,
  BarChart2,
  ArrowUpDown,
  Ticket,
  ThumbsUp,
  ExternalLink,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const METHOD_URL = {
  ja: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README-ja.md",
  other: "https://github.com/BPIManager/BPIM-lane-ticket/blob/master/README.md",
};

function LabeledList({ items }: { items: { label: string; desc: string }[] }) {
  return (
    <Flex as="ul" direction="col" gap={2}>
      {items.map(({ label, desc }) => (
        <Flex as="li" key={label} direction="col" gap={0.5}>
          <Text fontSize="xs" fontWeight="bold" color="bpim-text">
            {label}
          </Text>
          <Text fontSize="xs" leading="relaxed" color="bpim-muted">
            {desc}
          </Text>
        </Flex>
      ))}
    </Flex>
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
    <Flex
      direction="col"
      gap={5}
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface/40"
      p={6}
      backdropBlur="sm"
    >
      <Flex align="center" gap={3} borderB borderColor="bpim-border" pb={4}>
        <Box as={HelpCircle} h={5} w={5} color="bpim-primary" />
        <Text as="h3" fontSize="base" fontWeight="bold" color="bpim-text">
          {t("tickets.feature.title")}
        </Text>
      </Flex>

      <Grid gap={6} cols={{ md: 2 }}>
        <Flex direction="col" gap={3}>
          <Flex align="center" gap={2}>
            <Box as={Ticket} h={4} w={4} color="bpim-primary" />
            <Text as="h4" fontSize="sm" fontWeight="bold" color="bpim-text">
              {t("tickets.feature.whatYouCan")}
            </Text>
          </Flex>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("tickets.feature.whatYouCanDesc1")}
          </Text>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("tickets.feature.whatYouCanDesc2Pre")}
            <br />
            {t("tickets.feature.whatYouCanDesc2Post")}
          </Text>
        </Flex>

        <Flex direction="col" gap={3}>
          <Flex align="center" gap={2}>
            <Box as={BarChart2} h={4} w={4} color="bpim-primary" />
            <Text as="h4" fontSize="sm" fontWeight="bold" color="bpim-text">
              {t("tickets.feature.readingTitle")}
            </Text>
          </Flex>
          <LabeledList items={readingItems} />
          <Flex
            as="a"
            inline
            href={locale === "ja" ? METHOD_URL.ja : METHOD_URL.other}
            target="_blank"
            rel="noopener noreferrer"
            align="center"
            gap={1}
            self="start"
            fontSize="xs"
            fontWeight="medium"
            color="bpim-primary"
            _hover={{ underline: true }}
          >
            {t("tickets.feature.methodLink")}
            <Box as={ExternalLink} h={3} w={3} aria-hidden />
          </Flex>
        </Flex>

        <Flex direction="col" gap={3}>
          <Flex align="center" gap={2}>
            <Box as={ArrowUpDown} h={4} w={4} color="bpim-primary" />
            <Text as="h4" fontSize="sm" fontWeight="bold" color="bpim-text">
              {t("tickets.feature.sortTitle")}
            </Text>
          </Flex>
          <LabeledList items={sortOptions} />
        </Flex>

        <Flex direction="col" gap={3}>
          <Flex align="center" gap={2}>
            <Box as={ThumbsUp} h={4} w={4} color="bpim-primary" />
            <Text as="h4" fontSize="sm" fontWeight="bold" color="bpim-text">
              {t("tickets.feature.voteTitle")}
            </Text>
          </Flex>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("tickets.feature.voteDesc1")}
            <br />
            {t("tickets.feature.voteNote")}
          </Text>
          <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
            {t("tickets.feature.voteDesc2")}
          </Text>
        </Flex>
      </Grid>

      <Text
        as="p"
        borderT
        borderColor="bpim-border"
        pt={4}
        fontSize="xs"
        color="bpim-muted"
      >
        {t("tickets.feature.disclaimer")}
      </Text>
    </Flex>
  );
}

export default TicketFeatureDescription;
