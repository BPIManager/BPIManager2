import { Settings2 } from "lucide-react";
import type { Ref } from "react";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { DashBoardFilter } from "@/components/partials/common/DashBoard/Filter";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import BpiHeroBar from "@/components/ui/complex/iidx/bpi-hero/bpi-hero-bar";
import FilterChip from "@/components/ui/complex/form/filter-chip/filter-chip";
import Box from "@/components/ui/complex/layout/box/box";
import {
  resolveTotalBpiScope,
  totalBpiScopeLabel,
} from "@/utils/stats/totalBpiScope";

interface FilterBarProps {
  ref: Ref<HTMLDivElement>;
  isStuck: boolean;
  bpi?: number;
  onEditLayout: () => void;
}

/** 絞り込みとレイアウト変更の帯。狭い画面では、絞り込みを 1 つのボタンにまとめる */
const FilterBar = ({ ref, isStuck, bpi, onEditLayout }: FilterBarProps) => {
  const { t } = useTranslation();
  const { version, compareVersion, levels, diffs } = useStatsFilter();
  const title = versionTitles.find((v) => v.num === version)?.title ?? version;
  // 総合BPIと並ぶときは、作品名を省いて短くする
  const name = isStuck && version !== "INF" ? `IIDX ${version}` : title;
  const editLabel = t("page.dashboard.editLayout");

  return (
    <BpiHeroBar
      ref={ref}
      stuck={isStuck}
      label={t("dashboard.hero.total")}
      bpi={bpi}
    >
      <Box display={{ base: "hidden", lg: "block" }} flex={1} minW={0}>
        <DashBoardFilter withCompare />
      </Box>
      <Popover>
        <Box asChild display={{ lg: "hidden" }}>
          <PopoverTrigger asChild>
            <FilterChip
              label={compareVersion ? `${name} / ${compareVersion}` : name}
              detail={totalBpiScopeLabel(resolveTotalBpiScope(levels, diffs))}
            />
          </PopoverTrigger>
        </Box>
        <Box asChild w="[min(24rem,calc(100vw-1.5rem))]" pad="md">
          <PopoverContent
            arrow
            align="start"
            sideOffset={2}
            collisionPadding={12}
          >
            <DashBoardFilter withCompare />
          </PopoverContent>
        </Box>
      </Popover>
      <Box asChild ml="auto" shrink={0} tone="muted">
        <Button
          variant="ghost"
          size="sm"
          aria-label={editLabel}
          onClick={onEditLayout}
        >
          <Box as={Settings2} size={4} />
          <Box as="span" display={{ base: "hidden", lg: "inline" }}>
            {editLabel}
          </Box>
        </Button>
      </Box>
    </BpiHeroBar>
  );
};

export default FilterBar;
