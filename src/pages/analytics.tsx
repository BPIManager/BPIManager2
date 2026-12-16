import { useCallback, useState } from "react";
import { useRouter } from "next/router";
import { Settings2, ChevronDown, Plus, X } from "lucide-react";

import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { Button } from "@/components/ui/button";
import RequireAuth from "@/components/partials/shell/RequireAuth";
import { useUser } from "@/contexts/users/UserContext";

import { useMultiAnalyticsComparison } from "@/hooks/analytics/useMultiAnalyticsComparison";
import { MAX_ANALYTICS_TARGETS } from "@/constants/logic/analyticsComparison";
import { decodeTarget, encodeTarget } from "@/hooks/analytics/targetCodec";
import type { AnalyticsTarget } from "@/types/analytics";
import TargetSelectorModal from "@/components/partials/features/Analytics/TargetSelector";
import AnalyticsComparisonTable from "@/components/partials/features/Analytics/Table";
import SavedComparisonsActions from "@/components/partials/features/Analytics/SavedComparisons";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const EmptyState = ({ onOpen }: { onOpen: () => void }) => {
  const { t } = useTranslation();
  return (
    <Flex
      direction="col"
      align="center"
      justify="center"
      gap={6}
      py={24}
      px={6}
      textAlign="center"
    >
      <Flex direction="col" gap={2}>
        <Text as="h2" fontSize="lg" fontWeight="bold" color="bpim-text">
          {t("page.analytics.noTarget")}
        </Text>
        <Text as="p" fontSize="sm" color="bpim-muted" maxW="xs">
          {t("page.analytics.targetDesc")}
        </Text>
      </Flex>
      <Box
        asChild
        bg="bpim-primary"
        fontWeight="bold"
        color="white"
        px={8}
        _hover={{ bg: "bpim-primary/80" }}
      >
        <Button onClick={onOpen}>{t("page.analytics.selectTarget")}</Button>
      </Box>
    </Flex>
  );
};

const TargetBadge = ({
  target,
  indexLabel,
  onClick,
  onRemove,
}: {
  target: AnalyticsTarget;
  /** 複数ターゲット時の列名(RIVAL1...)。単一ターゲットでは出さない */
  indexLabel?: string;
  onClick: () => void;
  /** 指定時のみ「外す」ボタンを出す（ターゲットが2件以上のとき） */
  onRemove?: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <Flex
      align="center"
      rounded="full"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      fontSize="sm"
      fontWeight="bold"
      color="bpim-text"
      transition="all"
      _hover={{ borderColor: "bpim-primary/60", bg: "bpim-overlay" }}
    >
      <Flex
        as="button"
        onClick={onClick}
        align="center"
        gap={2}
        py={1.5}
        pl={4}
        pr={onRemove ? 2 : 4}
      >
        {indexLabel && (
          <Text fontSize="2xs" fontWeight="bold" color="bpim-warning">
            {indexLabel}
          </Text>
        )}
        <Text color="bpim-text">{target.label}</Text>
        <Box as={ChevronDown} h={3.5} w={3.5} color="bpim-muted" />
      </Flex>
      {onRemove && (
        <Flex
          as="button"
          onClick={onRemove}
          aria-label={t("page.analytics.removeTarget")}
          mr={2}
          h={5}
          w={5}
          align="center"
          justify="center"
          rounded="full"
          color="bpim-muted"
          transition="colors"
          duration={200}
          _hover={{ bg: "bpim-overlay", color: "bpim-text" }}
        >
          <Box as={X} h={3} w={3} />
        </Flex>
      )}
    </Flex>
  );
};

export default function AnalyticsPage() {
  const router = useRouter();
  const { isLoading: isUserLoading, fbUser } = useUser();
  const { t } = useTranslation();

  /** セレクタの対象: 追加(new) / 既存ターゲットの差し替え(index) / 閉じている(null) */
  const [editing, setEditing] = useState<number | "new" | null>(null);

  // `target`クエリは複数指定(?target=a&target=b)に対応。1件のときは従来の単一指定と同じ形になる
  const targets: AnalyticsTarget[] = (() => {
    if (!router.isReady) return [];
    const raw = router.query.target;
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    return list
      .map((r) => decodeTarget(r))
      .filter((t): t is AnalyticsTarget => t !== null)
      .slice(0, MAX_ANALYTICS_TARGETS);
  })();

  const pushTargets = useCallback(
    (next: AnalyticsTarget[]) => {
      const encoded = next.map(encodeTarget);
      router.push(
        {
          pathname: "/analytics",
          query: {
            ...(encoded.length > 0 && {
              target: encoded.length === 1 ? encoded[0] : encoded,
            }),
            levels: "11,12",
            difficulties: "ANOTHER,LEGGENDARIA,HYPER",
            page: "1",
          },
        },
        undefined,
        { shallow: true },
      );
    },
    [router],
  );

  const handleTargetSelect = useCallback(
    (newTarget: AnalyticsTarget) => {
      if (editing === "new") pushTargets([...targets, newTarget]);
      else if (editing !== null)
        pushTargets(targets.map((t, i) => (i === editing ? newTarget : t)));
    },
    [editing, targets, pushTargets],
  );

  const version = (router.query.version as string) || latestVersion;

  const { songs, isLoading, error, labels, refresh } =
    useMultiAnalyticsComparison(targets, version);
  const canAdd = targets.length < MAX_ANALYTICS_TARGETS;

  return (
    <RequireAuth
      isLoading={!router.isReady || isUserLoading}
      isAuthenticated={!!fbUser}
    >
      <DashboardLayout>
        <Meta title={t("page.analytics.title")} noIndex />

        <PageHeader
          title={t("page.analytics.title")}
          description={t("page.analytics.desc")}
          rightElement={
            targets.length === 0 ? (
              <Flex align="center" gap={2}>
                <SavedComparisonsActions
                  targets={targets}
                  onLoad={pushTargets}
                />
                <Box
                  asChild
                  borderColor="bpim-border"
                  bg="bpim-surface"
                  color="bpim-text"
                  _hover={{ bg: "bpim-overlay" }}
                >
                  <Button onClick={() => setEditing("new")} variant="outline">
                    <Box as={Settings2} mr={2} h={4} w={4} />
                    {t("page.analytics.setTarget")}
                  </Button>
                </Box>
              </Flex>
            ) : undefined
          }
        />

        <PageContainer>
          {targets.length === 0 ? (
            <EmptyState onOpen={() => setEditing("new")} />
          ) : (
            <Flex direction="col" gap={4}>
              <Flex wrap="wrap" align="center" gap={2}>
                {targets.map((target, i) => (
                  <TargetBadge
                    key={`${target.kind}-${target.param ?? ""}-${target.version ?? ""}-${i}`}
                    target={target}
                    indexLabel={
                      targets.length > 1 ? `RIVAL${i + 1}` : undefined
                    }
                    onClick={() => setEditing(i)}
                    onRemove={
                      targets.length > 1
                        ? () => pushTargets(targets.filter((_, j) => j !== i))
                        : undefined
                    }
                  />
                ))}
                <Box
                  asChild
                  rounded="full"
                  borderColor="bpim-border"
                  bg="bpim-surface"
                  color="bpim-text"
                  _hover={{ bg: "bpim-overlay" }}
                >
                  <Button
                    onClick={() => setEditing("new")}
                    disabled={!canAdd}
                    title={
                      canAdd ? undefined : t("page.analytics.addTargetLimit")
                    }
                    variant="outline"
                    size="sm"
                  >
                    <Box as={Plus} mr={1} h={4} w={4} />
                    {t("page.analytics.addTarget")}
                  </Button>
                </Box>
                <SavedComparisonsActions
                  targets={targets}
                  onLoad={pushTargets}
                />
              </Flex>

              <Box asChild p={1} overflow="hidden">
                <DashCard>
                  <AnalyticsComparisonTable
                    songs={songs}
                    isLoading={isLoading}
                    error={error}
                    rivalLabel={labels.join(" / ")}
                    labels={labels}
                    version={version}
                    onScoreSaved={refresh}
                    withBestVersionFilter={
                      targets[0]?.kind === "self-best" ||
                      targets[0]?.kind === "self-best-excl"
                    }
                  />
                </DashCard>
              </Box>
            </Flex>
          )}
        </PageContainer>

        <TargetSelectorModal
          isOpen={editing !== null}
          current={
            typeof editing === "number" ? (targets[editing] ?? null) : null
          }
          onSelect={handleTargetSelect}
          onClose={() => setEditing(null)}
        />
      </DashboardLayout>
    </RequireAuth>
  );
}
