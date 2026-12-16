import { Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SupporterListView } from "@/components/partials/common/UserList/Supporters/ui";
import UserRecommendationCardSkeleton from "@/components/partials/common/UserList/Card/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useSupporters } from "@/hooks/users/useSupporters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

type UseSupportersResult = ReturnType<typeof useSupporters>;

const SupportersListSection = ({
  data,
  isLoading,
  isError,
}: UseSupportersResult) => {
  const { t } = useTranslation();

  return (
    <Flex as="section" direction="col" gap={8}>
      <Flex
        borderL={4}
        borderColor="bpim-primary"
        pl={4}
        direction="col"
        gap={1}
      >
        <Text as="p" color="bpim-muted" fontWeight="bold">
          {t("support.supportersTitle")}
        </Text>
      </Flex>
      <Flex
        align="start"
        gap={3}
        rounded="xl"
        border
        borderColor="bpim-info/30"
        bg="bpim-surface"
        p={4}
        fontSize="sm"
        leading="relaxed"
        color="bpim-muted"
        shadow="sm"
      >
        <Box as={Info} mt={0.5} h={4} w={4} shrink={0} color="bpim-info" />
        <p>
          {t("support.supportersInfoPart1")}
          <Box as="br" display={{ base: "hidden", md: "block" }} />
          {t("support.supportersInfoPart2")}
        </p>
      </Flex>

      <Box py={1}>
        {isLoading ? (
          <Grid cols={{ base: 1, sm: 2 }} gap={4}>
            {Array.from({ length: 6 }).map((_, i) => (
              <UserRecommendationCardSkeleton key={i} />
            ))}
          </Grid>
        ) : isError ? (
          <FetchErrorState error={isError} />
        ) : (
          <SupporterListView users={data?.supporters ?? []} />
        )}
      </Box>
    </Flex>
  );
};

export default SupportersListSection;
