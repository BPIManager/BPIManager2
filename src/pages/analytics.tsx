import { useCallback, useState } from "react";
import { useRouter } from "next/router";
import { Settings2, ChevronDown, Plus, X } from "lucide-react";

import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ChartArea as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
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
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const EmptyState = ({ onOpen }: { onOpen: () => void }) => {
  const { t } = useTranslation();
  return (
    <Stack
      paddingY="10xl"
      gap="3xl"
      align="center"
      justify="center"
      paddingX="3xl"
      textAlign="center"
    >
      <Stack gap="md">
        <Text variant="inherit" as="h2" size="lg" weight="bold" color="text">
          {t("page.analytics.noTarget")}
        </Text>
        <Text maxWidth="xs" as="p" variant="muted">
          {t("page.analytics.targetDesc")}
        </Text>
      </Stack>
      <Button
        variant="primary"
        size="md"
        onClick={onOpen}
        paddingX="4xl"
        weight="bold"
      >
        {t("page.analytics.selectTarget")}
      </Button>
    </Stack>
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
    <div
      className={cn(
        "flex items-center rounded-full border border-bpim-border bg-bpim-surface",
        "text-sm font-bold text-bpim-text transition-all hover:border-bpim-primary/60 hover:bg-bpim-overlay",
      )}
    >
      <Button
        onClick={onClick}
        display="flex"
        align="center"
        gap="md"
        paddingY="sm"
        paddingLeft="xl"
        paddingRight="md"
      >
        {indexLabel && (
          <Text
            variant="inherit"
            size="10px"
            weight="bold"
            color="warning"
            tracking="widest"
          >
            {indexLabel}
          </Text>
        )}
        <Text variant="inherit" color="text">
          {target.label}
        </Text>
        <ChevronDown className="h-3.5 w-3.5 text-bpim-muted" />
      </Button>
      {onRemove && (
        <Button
          onClick={onRemove}
          aria-label={t("page.analytics.removeTarget")}
          foreground="muted"
          transition="colors"
          hoverBackground="overlay-base"
          hoverForeground="text"
          marginRight="md"
          display="flex"
          height="5"
          width="5"
          align="center"
          justify="center"
          transitionDuration="normal"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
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

        <PageHeading
          icon={PageHeadingIcon}
          title={t("page.analytics.title")}
          description={t("page.analytics.desc")}
          rightElement={
            targets.length === 0 ? (
              <Inline gap="md" align="center">
                <SavedComparisonsActions
                  targets={targets}
                  onLoad={pushTargets}
                />
                <Button
                  onClick={() => setEditing("new")}
                  variant="outline"
                  borderColor="default"
                  surface="base"
                  foreground="text"
                  hoverBackground="overlay-base"
                >
                  <Settings2 className="mr-2 h-4 w-4" />
                  {t("page.analytics.setTarget")}
                </Button>
              </Inline>
            ) : undefined
          }
        />

        <PageContainer>
          {targets.length === 0 ? (
            <EmptyState onOpen={() => setEditing("new")} />
          ) : (
            <Stack gap="xl">
              <Inline gap="md" wrap align="center">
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
                <Button
                  onClick={() => setEditing("new")}
                  disabled={!canAdd}
                  title={
                    canAdd ? undefined : t("page.analytics.addTargetLimit")
                  }
                  variant="outline"
                  size="sm"
                  borderColor="default"
                  surface="base"
                  foreground="text"
                  hoverBackground="overlay-base"
                >
                  <Plus className="mr-1 h-4 w-4" />
                  {t("page.analytics.addTarget")}
                </Button>
                <SavedComparisonsActions
                  targets={targets}
                  onLoad={pushTargets}
                />
              </Inline>

              <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-1 shadow-xl backdrop-blur-md overflow-hidden">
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
              </div>
            </Stack>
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
