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
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        {t("login.showcase.growth.cardTitle")}
      </Text>
      <Flex mt={4} direction="row" align="end" gap={6}>
        <Text
          fontFamily="mono"
          fontSize="4xl"
          fontWeight="bold"
          tabularNums
          leading="none"
          color="bpim-text"
        >
          47.83
        </Text>
        <Flex direction="col" gap={1}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
            {t("login.showcase.growth.rankLabel")}
          </Text>
          <Text fontSize="lg" fontWeight="bold" color="bpim-text">
            ~62
            <Text ml={1} fontSize="xs" fontWeight="normal" color="bpim-muted">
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
        <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
          2025-04-01
        </Text>
        <Text fontFamily="mono" fontSize="sm" color="bpim-muted">
          38.21
        </Text>
        <Flex
          as="span"
          ml="auto"
          align="center"
          gap={1}
          fontFamily="mono"
          fontSize="sm"
          fontWeight="bold"
          color="bpim-success"
        >
          <Box as={TrendingUp} h={3} w={3} />
          +9.62
        </Flex>
      </Flex>
    </DashCard>
  );
};
