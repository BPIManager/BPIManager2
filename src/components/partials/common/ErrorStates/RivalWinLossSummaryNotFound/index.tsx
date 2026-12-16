import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const RivalWinLossSummaryNotFound = () => {
  const { t } = useTranslation();
  return (
    <Flex asChild direction="col" align="center" justify="center" gap={4} p={8}>
      <DashCard>
        <Box as={UserPlus} h={10} w={10} color="bpim-muted" />
        <Flex direction="col" align="center" gap={1} textAlign="center">
          <Text as="p" fontWeight="bold" color="bpim-text">
            {t("dashboard.rivals.noRivals")}
          </Text>
          <Text as="p" fontSize="xs" color="bpim-muted">
            {t("dashboard.rivals.noRivalsDesc")}
          </Text>
        </Flex>
        <Box
          asChild
          mt={2}
          borderColor="yellow-500/50"
          bg="yellow-500/10"
          px={4}
          color="yellow-500"
          transition="colors"
          _hover={{ bg: "yellow-500/20", color: "yellow-400" }}
        >
          <Button asChild variant="outline" size="sm">
            <Link href="/rivals/search">
              {t("dashboard.rivals.findSimilar")}
            </Link>
          </Button>
        </Box>
      </DashCard>
    </Flex>
  );
};

export default RivalWinLossSummaryNotFound;
