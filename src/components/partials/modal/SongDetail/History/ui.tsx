import type { ComponentProps } from "react";
import { versionTitles } from "@/constants/iidx/versionTitles";
import { Separator } from "@/components/ui/separator";
import { History } from "lucide-react";
import HistoryRecordCard from "@/components/partials/common/Songs/HistoryRecordCard";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
      <Stack paddingY="9xl" gap="lg" align="center" justify="center">
        <History className="h-10 w-10 text-bpim-subtle" />
        <Text variant="inherit" as="p" size="sm" weight="bold" color="muted">
          履歴データが見つかりません
        </Text>
      </Stack>
    );

  const sortedVersions = Object.keys(historyGroups).sort(
    (a, b) => Number(b) - Number(a),
  );

  return (
    <Stack
      paddingRight="md"
      scrollbar="custom"
      maxHeight="45svh"
      gap="3xl"
      scrollable
    >
      {sortedVersions.map((version) => {
        const records = historyGroups[version];
        const displayTitle =
          versionTitles.find((v) => v.num === version)?.title ??
          `Ver.${version}`;

        return (
          <Stack key={version} gap="none">
            <Inline gap="xl" align="center" paddingX="xs" marginBottom="lg">
              <Text
                variant="inherit"
                size="10px"
                weight="black"
                color="muted"
                tracking="widest"
                transform="uppercase"
              >
                {displayTitle}
              </Text>
              <Separator className="flex-1 bg-bpim-overlay/60" />
            </Inline>

            <Stack gap="comfortable">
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
            </Stack>
          </Stack>
        );
      })}
    </Stack>
  );
};

export default SongHistoryView;
