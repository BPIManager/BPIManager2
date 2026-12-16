import { SearchX, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  onReset: () => void;
}

const UserRecommendationEmpty = ({ onReset }: Props) => {
  const { t } = useTranslation();

  return (
    <Flex
      w="full"
      direction="col"
      align="center"
      justify="center"
      gap={4}
      rounded="2xl"
      border
      borderStyle="dashed"
      borderColor="bpim-border"
      bg="bpim-bg/20"
      py={10}
    >
      <Box as={SearchX} h={12} w={12} tone="subtle" />
      <Flex direction="col" align="center" gap={1} textAlign="center">
        <Text as="p" textStyle="title" tone="default">
          {t("rivals.search.empty.title")}
        </Text>
        <Text as="p" textStyle="lead" tone="muted">
          {t("rivals.search.empty.hint")}
        </Text>
      </Flex>
      <Box
        asChild
        tone="primary"
        _hover={{ bg: "bpim-primary/10", color: "bpim-primary" }}
      >
        <Button variant="ghost" size="sm" onClick={onReset}>
          <Box as={RefreshCcw} mr={2} h={4} w={4} />
          {t("rivals.search.empty.reset")}
        </Button>
      </Box>
    </Flex>
  );
};

export default UserRecommendationEmpty;
