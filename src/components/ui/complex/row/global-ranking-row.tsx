import { memo } from "react";
import PlayerRankingRow from "./player-ranking-row";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { RankingEntry } from "@/types/users/ranking";
import ArenaClassBadge from "../value/arena-class-badge";
import Text from "@/components/ui/complex/typography/text";

interface RankingRowProps {
  entry: RankingEntry;
  onClick?: (userId: string) => void;
}

const RankingRowComponent = ({ entry, onClick }: RankingRowProps) => {
  const { t } = useTranslation();
  const bpiStyle = getBpiColorStyle(entry.totalBpi);

  return (
    <PlayerRankingRow
      entry={entry}
      privateLabel={t("common.privateUser")}
      onSelect={onClick}
      size="md"
      details={entry.arenaClass && <ArenaClassBadge arenaClass={entry.arenaClass} />}
    >
      <Text
        variant="strong-small"
        family="mono"
        className="min-w-18 rounded-sm border px-2 py-0.5 text-center"
        style={{ borderColor: bpiStyle.bg, backgroundColor: bpiStyle.bg + "22" }}
      >
        {entry.totalBpi.toFixed(2)}
      </Text>
    </PlayerRankingRow>
  );
};

const RankingRow = memo(RankingRowComponent);

export default RankingRow;
