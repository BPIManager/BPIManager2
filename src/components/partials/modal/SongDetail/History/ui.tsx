import type { ComponentProps } from "react";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { Separator } from "@/components/ui/separator";
import { History } from "lucide-react";
import HistoryRecordCard from "@/components/partials/common/Songs/HistoryRecordCard";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type HistoryRecord = ComponentProps<typeof HistoryRecordCard>["record"];

interface SongHistoryViewProps {
  historyGroups: Record<string, HistoryRecord[]> | undefined;
  globalMaxScore: number;
  /** 全難易度スコア(BPI未計算)の場合に notes を渡す。BPIの代わりにnotes基準の%を表示する */
  notes?: number;
  maxScore: number;
  /** 渡されたとき（自分の記録）だけ、各記録の使用オプションを選べる */
  onUseOptionChange?: (logId: number, useOption: string | null) => void;
}

const SongHistoryView = ({
  historyGroups,
  globalMaxScore,
  notes,
  maxScore,
  onUseOptionChange,
}: SongHistoryViewProps) => {
  if (!historyGroups || Object.keys(historyGroups).length === 0)
    return (
      <Flex direction="col" align="center" justify="center" gap={3} py={20}>
        <Box as={History} h={10} w={10} color="bpim-subtle" />
        <Text as="p" fontSize="sm" fontWeight="bold" color="bpim-muted">
          履歴データが見つかりません
        </Text>
      </Flex>
    );

  const sortedVersions = Object.keys(historyGroups).sort(
    (a, b) => Number(b) - Number(a),
  );

  return (
    <Flex direction="col" gap={6} maxH="[45svh]" overflowY="auto" pr={2}>
      {sortedVersions.map((version) => {
        const records = historyGroups[version];
        const displayTitle =
          versionTitles.find((v) => v.num === version)?.title ??
          `Ver.${version}`;

        return (
          <Flex key={version} direction="col">
            <Flex mb={3} align="center" gap={4} px={1}>
              <Text fontSize="2xs" fontWeight="black" color="bpim-muted">
                {displayTitle}
              </Text>
              <Box asChild flex={1} bg="bpim-overlay/60">
                <Separator />
              </Box>
            </Flex>

            <Flex direction="col" gap={2.5}>
              {records.map((record, idx) => {
                const prev = records[idx + 1];
                return (
                  <HistoryRecordCard
                    key={record.logId}
                    record={record}
                    scoreDiff={prev ? record.exScore - prev.exScore : null}
                    isGlobalBest={
                      globalMaxScore > 0 && record.exScore === globalMaxScore
                    }
                    notes={notes}
                    maxScore={maxScore}
                    onUseOptionChange={
                      onUseOptionChange
                        ? (v) => onUseOptionChange(record.logId, v)
                        : undefined
                    }
                  />
                );
              })}
            </Flex>
          </Flex>
        );
      })}
    </Flex>
  );
};

export default SongHistoryView;
