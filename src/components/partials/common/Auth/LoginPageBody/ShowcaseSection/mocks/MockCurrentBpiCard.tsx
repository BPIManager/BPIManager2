import { TrendingUp } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MockCurrentBpiCard = () => {
  const { t } = useTranslation();
  return (
    <DashCard>
      <Text textStyle="label" tone="muted">
        {t("login.showcase.growth.cardTitle")}
      </Text>
      <Flex mt={4} direction="row" align="end" gap={6}>
        <Text textStyle="hero" numeric tone="default">
          47.83
        </Text>
        <Flex direction="col" gap={1}>
          <Text textStyle="label" tone="muted">
            {t("login.showcase.growth.rankLabel")}
          </Text>
          <Text textStyle="title" tone="default">
            ~62
            <Text ml={1} textStyle="body" tone="muted">
              {t("login.showcase.growth.rankUnit")}
            </Text>
          </Text>
        </Flex>
      </Flex>
      <Flex
        mt={4}
        align="center"
        gap={2}
        rounded="lg"
        border
        borderColor="bpim-primary/30"
        bg="bpim-primary/5"
        px={3}
        py={2}
      >
        <Text textStyle="caption" numeric tone="muted">
          2025-04-01
        </Text>
        <Text textStyle="lead" numeric tone="muted">
          38.21
        </Text>
        <Flex
          as="span"
          ml="auto"
          align="center"
          gap={1}
          textStyle="heading"
          numeric
          tone="success"
        >
          <Box as={TrendingUp} h={3} w={3} />
          +9.62
        </Flex>
      </Flex>
    </DashCard>
  );
};
