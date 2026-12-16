import { Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SupporterListView } from "@/components/partials/common/UserList/Supporters/ui";
import UserRecommendationCardSkeleton from "@/components/partials/common/UserList/Card/skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useSupporters } from "@/hooks/users/useSupporters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
        padL="lg"
        direction="col"
        gap={1}
      >
        <Text as="p" textStyle="strong" tone="muted">
          {t("support.supportersTitle")}
        </Text>
      </Flex>
      <Surface
        display="flex"
        variant="floating"
        padding="lg"
        align="start"
        gap={3}
        textStyle="lead"
        prose
        tone="muted"
      >
        <Box as={Info} mt={0.5} h={4} w={4} shrink={0} tone="info" />
        <p>
          {t("support.supportersInfoPart1")}
          <Box as="br" display={{ base: "hidden", md: "block" }} />
          {t("support.supportersInfoPart2")}
        </p>
      </Surface>

      <Box padY="xs">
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
