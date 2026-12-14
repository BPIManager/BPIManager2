"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import UserRecommendationCard from "./Card/ui";
import SortSelector from "./Filter/sortInput";
import SearchInput from "./Filter/searchInput";
import VersionSelect from "./Filter/versionSelect";
import RangeFilterModal from "./Filter/RangeFilterModal/ui";
import Pagination from "./pagination";
import UserRecommendationCardSkeleton from "./Card/skeleton";
import UserRecommendationEmpty from "./Card/empty";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/users/UserContext";
import { useUserList } from "@/hooks/users/useUserList";
import { useUserListParams } from "@/hooks/users/useUserListParams";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Search as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const UserRecommendationList = () => {
  const { t, tFormat } = useTranslation();
  const { user, isLoading: isCredentialLoading } = useUser();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const { q, p, s, o, v, seed, filters, updateParams, handleReset } =
    useUserListParams();
  const { data, isLoading, isError } = useUserList(
    q,
    p,
    s,
    o,
    seed,
    v,
    filters,
  );
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const handleShuffle = () => {
    updateParams({ seed: Math.floor(Math.random() * 1_000_000), p: 1 });
  };

  const handleCardClick = (userId: string) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  };

  if (!user && !isCredentialLoading) {
    return <LoginRequiredCard />;
  }

  return (
    <>
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.search.title")}
        description={t("page.search.desc")}
      />
      <PageContainer>
        <Stack gap="3xl" fullWidth>
          <div className="rounded-xl border border-bpim-border bg-bpim-bg/40 p-4 shadow-sm">
            <Text as="div" variant="inherit" marginBottom="lg">
              <VersionSelect
                version={v}
                onChange={(value) =>
                  updateParams({ v: value, p: 1, seed: null })
                }
              />
            </Text>
            <Inline gap="md" align="center" marginBottom="lg">
              <div className="flex-1 min-w-0">
                <SortSelector
                  sort={s}
                  order={o}
                  onChange={(val) => {
                    const [sort, order] = val.split("_");
                    updateParams({ s: sort, o: order, p: 1, seed: null });
                  }}
                />
              </div>
              {o === "distance" && (
                <Button
                  variant="unstyled"
                  radius="control"
                  onClick={handleShuffle}
                  borderSide="all"
                  borderColor="default"
                  surface="background"
                  textSize="sm"
                  transition="colors"
                  hoverBackground="border"
                  noShrink
                  display="flex"
                  align="center"
                  gap="sm"
                  paddingX="lg"
                  paddingY="sm"
                  title={t("rivals.search.shuffleTitle")}
                  weight="bold"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                  </svg>
                  {t("rivals.search.shuffle")}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                borderColor="default"
                background="background-soft-50"
                foreground="text"
                hoverBackground="border"
                height="9"
                noShrink
                onClick={() => setIsFilterModalOpen(true)}
              >
                <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                {activeFilterCount > 0
                  ? tFormat("rivals.rangeFilter.buttonActive", {
                      count: activeFilterCount,
                    })
                  : t("rivals.rangeFilter.button")}
              </Button>
            </Inline>
            <Inline gap="xl" align="stretch">
              <SearchInput
                initialValue={q}
                onSearch={(val) => updateParams({ q: val, p: 1 })}
              />
            </Inline>
          </div>

          <RangeFilterModal
            isOpen={isFilterModalOpen}
            onClose={() => setIsFilterModalOpen(false)}
            filters={filters}
            onFiltersChange={(next) => updateParams({ filters: next, p: 1 })}
          />

          {isLoading ? (
            <Grid gap="xl" columns={1} lgColumns={2}>
              {Array.from({ length: 10 }).map((_, i) => (
                <UserRecommendationCardSkeleton key={i} />
              ))}
            </Grid>
          ) : isError ? (
            <FetchErrorState error={isError} />
          ) : data?.users.length === 0 ? (
            <UserRecommendationEmpty onReset={handleReset} />
          ) : (
            <Grid gap="xl" columns={1} lgColumns={2}>
              {data?.users.map((u) => (
                <UserRecommendationCard
                  key={u.userId}
                  user={u}
                  viewerRadar={data.viewer.radar}
                  viewerTotalBpi={data.viewer.totalBpi}
                  currentSort={s}
                  onClick={() => handleCardClick(u.userId)}
                />
              ))}
            </Grid>
          )}

          {selectedUserId && (
            <RivalComparisonModal
              rivalId={selectedUserId}
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              viewerRadar={data?.viewer.radar ?? {}}
            />
          )}

          {!isLoading && data && (
            <Inline gap="none" align="stretch" justify="center" marginTop="xl">
              <Pagination
                p={p}
                hasMore={data.users.length === 20}
                onPageChange={(next) => updateParams({ p: next })}
              />
            </Inline>
          )}
        </Stack>
      </PageContainer>
    </>
  );
};

export default UserRecommendationList;
