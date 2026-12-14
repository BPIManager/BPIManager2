import { Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SupporterListView } from "@/components/partials/common/UserList/Supporters/ui";
import UserRecommendationCardSkeleton from "@/components/partials/common/UserList/Card/skeleton";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useSupporters } from "@/hooks/users/useSupporters";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

type UseSupportersResult = ReturnType<typeof useSupporters>;

const SupportersListSection = ({
  data,
  isLoading,
  isError,
}: UseSupportersResult) => {
  const { t } = useTranslation();

  return (
    <Stack asChild gap="4xl">
      <section>
        <Stack asChild gap="xs">
          <div className="border-l-4 border-bpim-primary pl-4">
            <Text
              as="p"
              variant="inherit"
              size="base"
              color="muted"
              weight="bold"
            >
              {t("support.supportersTitle")}
            </Text>
          </div>
        </Stack>
        <Inline
          asChild
          align="start"
          gap="lg"
          radius="card"
          border="default"
          surface="base"
          padding="xl"
        >
          <Text
            className="border-bpim-info/30 shadow-sm"
            as="div"
            variant="muted"
            leading="relaxed"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-bpim-info" />
            <p>
              {t("support.supportersInfoPart1")}
              <br className="hidden md:block" />
              {t("support.supportersInfoPart2")}
            </p>
          </Text>
        </Inline>

        <div className="py-1">
          {isLoading ? (
            <Grid gap="xl" columns={1} smColumns={2}>
              {Array.from({ length: 6 }).map((_, i) => (
                <UserRecommendationCardSkeleton key={i} />
              ))}
            </Grid>
          ) : isError ? (
            <FetchErrorState error={isError} />
          ) : (
            <SupporterListView users={data?.supporters ?? []} />
          )}
        </div>
      </section>
    </Stack>
  );
};

export default SupportersListSection;
