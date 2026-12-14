import { useState } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import SearchField from "@/components/ui/complex/filter/search-field";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/common/useTranslation";
import CurveChart from "../CurveChart";
import FormulaCard from "../FormulaCard";
import ScoreSimulatorCard from "../ScoreSimulatorCard";
import ScoreRateTable from "../ScoreRateTable";
import type { Props } from "../types";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const ChartTab = ({
  curveEligibleRows,
  selectedSongId,
  onSelectedSongIdChange,
  curveData,
  scoreRateRows,
  scoreRateMaxScore,
  selectedSongUserPoint,
  selectedSongFormula,
  selectedSongSimulator,
  selectedSongInitialScore,
}: Pick<
  Props,
  | "curveEligibleRows"
  | "selectedSongId"
  | "onSelectedSongIdChange"
  | "curveData"
  | "scoreRateRows"
  | "scoreRateMaxScore"
  | "selectedSongUserPoint"
  | "selectedSongFormula"
  | "selectedSongSimulator"
  | "selectedSongInitialScore"
>) => {
  const { t } = useTranslation();
  const [songSearch, setSongSearch] = useState("");

  if (curveEligibleRows.length === 0) {
    return (
      <DashboardCard className="text-center text-sm text-muted-foreground">
        {t("newBpi.empty")}
      </DashboardCard>
    );
  }

  const query = songSearch.trim().toLowerCase();
  const filteredSongOptions = query
    ? curveEligibleRows.filter((row) => row.title.toLowerCase().includes(query))
    : curveEligibleRows;

  return (
    <Stack gap="xl">
      <DashboardCard>
        <Stack gap="xs" marginBottom="xl">
          <Text as="p" variant="inherit" size="xs" color="muted-foreground">
            {t("newBpi.chart.desc")}
          </Text>
          <Select
            value={selectedSongId !== null ? String(selectedSongId) : undefined}
            onValueChange={(v) => onSelectedSongIdChange(Number(v))}
            onOpenChange={(open) => {
              if (!open) setSongSearch("");
            }}
          >
            <SelectTrigger size="sm" className="mt-2 w-full sm:w-80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <div className="p-1">
                <SearchField
                  label={t("filter.searchPlaceholder")}
                  placeholder={t("filter.searchPlaceholder")}
                  value={songSearch}
                  onChange={setSongSearch}
                  onKeyDown={(e) => e.stopPropagation()}
                  autoFocus
                  inputClassName="h-8"
                />
              </div>
              {filteredSongOptions.length === 0 ? (
                <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                  {t("newBpi.empty")}
                </div>
              ) : (
                filteredSongOptions.map((row) => (
                  <SelectItem key={row.songId} value={String(row.songId)}>
                    {row.title}（{row.difficultyLevel} {row.difficulty}）
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </Stack>

        {curveData && (
          <CurveChart data={curveData} userPoint={selectedSongUserPoint} />
        )}
      </DashboardCard>

      {scoreRateRows && scoreRateMaxScore !== null && (
        <ScoreRateTable rows={scoreRateRows} maxScore={scoreRateMaxScore} />
      )}

      {selectedSongFormula && <FormulaCard {...selectedSongFormula} />}

      {selectedSongSimulator && (
        <ScoreSimulatorCard
          {...selectedSongSimulator}
          initialScore={selectedSongInitialScore}
        />
      )}
    </Stack>
  );
};

export default ChartTab;
