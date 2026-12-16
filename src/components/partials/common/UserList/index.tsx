"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import UserRecommendationCard from "./Card/ui";
import SortSelector from "./Filter/sortInput";
import SearchInput from "./Filter/searchInput";
import VersionSelect from "./Filter/versionSelect";
import RangeFilterModal from "./Filter/RangeFilterModal/ui";
import Pagination from "@/components/ui/complex/navigation/pagination/pagination";
import UserRecommendationCardSkeleton from "./Card/skeleton";
import UserRecommendationEmpty from "./Card/empty";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/users/UserContext";
import { useUserList } from "@/hooks/users/useUserList";
import { useUserListParams } from "@/hooks/users/useUserListParams";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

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
      <PageHeader
        title={t("page.search.title")}
        description={t("page.search.desc")}
      />
      <PageContainer>
        <Flex w="full" direction="col" gap={6}>
          <Box asChild p={4}>
            <DashCard>
              <Box mb={3}>
                <VersionSelect
                  version={v}
                  onChange={(value) =>
                    updateParams({ v: value, p: 1, seed: null })
                  }
                />
              </Box>
              <Flex mb={3} align="center" gap={2}>
                <Box flex={1} minW={0}>
                  <SortSelector
                    sort={s}
                    order={o}
                    onChange={(val) => {
                      const [sort, order] = val.split("_");
                      updateParams({ s: sort, o: order, p: 1, seed: null });
                    }}
                  />
                </Box>
                {o === "distance" && (
                  <Flex
                    as="button"
                    onClick={handleShuffle}
                    shrink={0}
                    align="center"
                    gap={1.5}
                    rounded="lg"
                    border
                    borderColor="bpim-border"
                    bg="bpim-bg"
                    px={3}
                    py={1.5}
                    fontSize="sm"
                    fontWeight="bold"
                    transition="colors"
                    _hover={{ bg: "bpim-border" }}
                    title={t("rivals.search.shuffleTitle")}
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
                  </Flex>
                )}
                <Box
                  asChild
                  h={9}
                  shrink={0}
                  borderColor="bpim-border"
                  bg="bpim-bg/50"
                  color="bpim-text"
                  _hover={{ bg: "bpim-border" }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFilterModalOpen(true)}
                  >
                    <Box as={SlidersHorizontal} mr={1.5} h={3.5} w={3.5} />
                    {activeFilterCount > 0
                      ? tFormat("rivals.rangeFilter.buttonActive", {
                          count: activeFilterCount,
                        })
                      : t("rivals.rangeFilter.button")}
                  </Button>
                </Box>
              </Flex>
              <Flex gap={4}>
                <SearchInput
                  initialValue={q}
                  onSearch={(val) => updateParams({ q: val, p: 1 })}
                />
              </Flex>
            </DashCard>
          </Box>

          <RangeFilterModal
            isOpen={isFilterModalOpen}
            onClose={() => setIsFilterModalOpen(false)}
            filters={filters}
            onFiltersChange={(next) => updateParams({ filters: next, p: 1 })}
          />

          {isLoading ? (
            <Grid cols={{ base: 1, lg: 2 }} gap={4}>
              {Array.from({ length: 10 }).map((_, i) => (
                <UserRecommendationCardSkeleton key={i} />
              ))}
            </Grid>
          ) : isError ? (
            <FetchErrorState error={isError} />
          ) : data?.users.length === 0 ? (
            <UserRecommendationEmpty onReset={handleReset} />
          ) : (
            <Grid cols={{ base: 1, lg: 2 }} gap={4}>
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
            <Flex mt={4} justify="center">
              <Pagination
                p={p}
                hasMore={data.users.length === 20}
                onPageChange={(next) => updateParams({ p: next })}
              />
            </Flex>
          )}
        </Flex>
      </PageContainer>
    </>
  );
};

export default UserRecommendationList;
