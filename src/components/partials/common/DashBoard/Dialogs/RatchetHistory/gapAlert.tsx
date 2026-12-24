import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiGapCause, BpiHistoryItem } from "@/types/stats/bpiHistory";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { formatChange } from "./types";

const K = "dashboard.currentBpi.ratchetHistory";

/** 推定値がベスト値を下回っていることと、下げていると想定される曲（右端は下げている幅）。想定できないときは BPI の低い曲 */
export const GapAlert = ({
  causes,
  suggestions,
}: {
  causes: BpiGapCause[];
  suggestions: NonNullable<BpiHistoryItem["gapSuggestions"]>;
}) => {
  const { t } = useTranslation();
  const songs: (Omit<BpiGapCause, "loss"> & { loss?: number })[] =
    causes.length > 0 ? causes : suggestions;

  return (
    <Notice tone="warning" title={t(`${K}.gapAlert`)}>
      {songs.length > 0 && (
        <Text textStyle="body" tone="muted">
          {t(`${K}.${causes.length > 0 ? "gapCauses" : "gapSuggestions"}`)}
        </Text>
      )}
      {songs.map((song) => (
        <Flex key={song.title} align="center" gap={3} padY="xs">
          <Flex direction="col" flex={1} minW={0}>
            <Text textStyle="bodyStrong" tone="default" truncate>
              {song.title}
            </Text>
            <Flex gap={3} textStyle="caption" numeric tone="muted">
              <span>EX {song.exScore}</span>
              <span>BPI {song.bpi.toFixed(2)}</span>
            </Flex>
          </Flex>
          {song.loss !== undefined && (
            <Text textStyle="heading" numeric tone="danger">
              {formatChange(-song.loss, "bpi")}
            </Text>
          )}
        </Flex>
      ))}
    </Notice>
  );
};
