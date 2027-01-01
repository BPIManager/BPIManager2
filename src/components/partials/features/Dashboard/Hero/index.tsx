import { useRef, useState, type Ref } from "react";
import { ChartSplineIcon, Share2 } from "lucide-react";
import { HERO_LEVELS } from "@/constants/dashboard/heroLevels";
import { useSwipePages } from "@/hooks/common/useSwipePages";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useSwipeTip } from "@/hooks/dashboard/useSwipeTip";
import type { TotalBpiHero } from "@/hooks/dashboard/useTotalBpiHero";
import { useTotalBpiHistory } from "@/hooks/stats/useTotalBPIHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import { totalBpiScopeLabel } from "@/utils/stats/totalBpiScope";
import RatchetHistoryDialog from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory";
import BpiHero, {
  BpiHeroAction,
} from "@/components/ui/complex/iidx/bpi-hero/bpi-hero";
import BpiHeroDelta from "@/components/ui/complex/iidx/bpi-hero/bpi-hero-delta";
import Shortcuts from "../Shortcuts";
import CompareDatePicker from "./CompareDatePicker";

interface HeroProps {
  ref: React.RefObject<HTMLElement | null>;
  userId: string;
  hero: TotalBpiHero;
  /** 背景の推移を描くか（本文に隠れている間は消す） */
  isTrailOn: boolean;
  /** 上に別の面が出ている間は、横に払う案内を待たせる */
  isTipHeld: boolean;
  /** スコアが 1 件も無いか。値の代わりに、登録すると出ることを伝える */
  isEmpty: boolean;
  onShare: () => void;
}

/** 総合BPIの面。横に払うとレベルが替わる */
const Hero = ({
  ref,
  userId,
  hero,
  isTrailOn,
  isTipHeld,
  isEmpty,
  onShare,
}: HeroProps) => {
  const { t, tFormat } = useTranslation();
  const body = useRef<HTMLDivElement>(null);
  const { scope, version, level, growth, compare } = hero;
  const stats = isEmpty ? undefined : hero.stats;

  const tip = useSwipeTip(body, !!stats && !isTipHeld);
  const goToLevel = useSwipePages({
    area: ref,
    body,
    index: level.index,
    count: HERO_LEVELS.length,
    onChange: (i) => {
      level.onChange(i);
      tip.dismiss();
    },
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [groupBy, setGroupBy] = useState<StatsGroupBy>("day");
  const history = useTotalBpiHistory(
    isHistoryOpen ? userId : undefined,
    version,
    scope,
    groupBy,
  );

  const scopeLabel = totalBpiScopeLabel(scope);
  const rankUnit = t("dashboard.currentBpi.rankUnit");
  const historyLabel = t("dashboard.currentBpi.ratchetHistory.trigger");

  return (
    <>
      <BpiHero
        ref={ref as Ref<HTMLElement>}
        bodyRef={body}
        label={tFormat("dashboard.currentBpi.label", { scope: scopeLabel })}
        bpi={stats?.totalBpi}
        stale={hero.isStale}
        trail={isTrailOn && !isEmpty ? hero.trail : undefined}
        levels={{
          label: t("filter.label.level"),
          items: HERO_LEVELS.map((l) => l.map((v) => `☆${v}`).join("+")),
          index: level.index,
          onChange: goToLevel,
          tip: tip.isShown ? t("dashboard.hero.swipeTip") : undefined,
        }}
        deltas={[
          growth.month && (
            <BpiHeroDelta
              key="month"
              label={t("dashboard.hero.sinceMonth")}
              value={isEmpty ? undefined : growth.month.value}
            />
          ),
          growth.version && (
            <BpiHeroDelta
              key="version"
              label={
                compare.version
                  ? tFormat("dashboard.hero.sinceVersion", {
                      version: compare.version,
                    })
                  : t("dashboard.hero.sincePrevVersion")
              }
              value={growth.version.value}
            />
          ),
          <CompareDatePicker
            key="date"
            compare={compare}
            value={growth.date.value}
          />,
        ].filter(Boolean)}
        facts={
          isEmpty
            ? [{ label: t("firstScore.heroNote"), value: "", unit: "" }]
            : stats
              ? [
                  {
                    label: t("dashboard.currentBpi.estimatedRank"),
                    value: String(stats.estimatedRank),
                    unit: rankUnit,
                  },
                  ...(stats.area && stats.areaRank && stats.totalInArea
                    ? [
                        {
                          label: stats.area,
                          value: String(stats.areaRank),
                          unit: `${rankUnit}/${stats.totalInArea}`,
                        },
                      ]
                    : []),
                ]
              : []
        }
        actions={
          !isEmpty && (
            <>
              <BpiHeroAction
                icon={<ChartSplineIcon aria-hidden />}
                label={
                  hero.hasGap
                    ? `${historyLabel}: ${t("dashboard.currentBpi.ratchetHistory.gapAlert")}`
                    : historyLabel
                }
                alert={hero.hasGap}
                onClick={() => setIsHistoryOpen(true)}
              />
              <BpiHeroAction
                icon={<Share2 aria-hidden />}
                label={t("share.totalBpi.title")}
                onClick={onShare}
              />
            </>
          )
        }
        shortcuts={
          <Shortcuts userId={userId} version={version} scope={scope} />
        }
      />

      <RatchetHistoryDialog
        scopeLabel={scopeLabel}
        isOpen={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        data={history.history}
        isLoading={history.isLoading}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
      />
    </>
  );
};

export default Hero;
