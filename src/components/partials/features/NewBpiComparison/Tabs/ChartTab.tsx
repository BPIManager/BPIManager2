import { useState } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Input } from "@/components/ui/input";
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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box asChild textAlign="center" fontSize="sm" color="bpim-muted">
        <DashCard>{t("newBpi.empty")}</DashCard>
      </Box>
    );
  }

  const query = songSearch.trim().toLowerCase();
  const filteredSongOptions = query
    ? curveEligibleRows.filter((row) => row.title.toLowerCase().includes(query))
    : curveEligibleRows;

  return (
    <Flex direction="col" gap={4}>
      <DashCard>
        <Flex mb={4} direction="col" gap={1}>
          <Text as="p" fontSize="xs" color="bpim-muted">
            {t("newBpi.chart.desc")}
          </Text>
          <Select
            value={selectedSongId !== null ? String(selectedSongId) : undefined}
            onValueChange={(v) => onSelectedSongIdChange(Number(v))}
            onOpenChange={(open) => {
              if (!open) setSongSearch("");
            }}
          >
            <Box asChild mt={2} w={{ base: "full", sm: 80 }}>
              <SelectTrigger size="sm">
                <SelectValue />
              </SelectTrigger>
            </Box>
            <SelectContent>
              <Box p={1}>
                <Box asChild h={8}>
                  <Input
                    value={songSearch}
                    onChange={(e) => setSongSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder={t("newBpi.chart.songSearchPlaceholder")}
                    autoFocus
                  />
                </Box>
              </Box>
              {filteredSongOptions.length === 0 ? (
                <Box
                  px={2}
                  py={4}
                  textAlign="center"
                  fontSize="xs"
                  color="bpim-muted"
                >
                  {t("newBpi.empty")}
                </Box>
              ) : (
                filteredSongOptions.map((row) => (
                  <SelectItem key={row.songId} value={String(row.songId)}>
                    {row.title}（{row.difficultyLevel} {row.difficulty}）
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </Flex>

        {curveData && (
          <CurveChart data={curveData} userPoint={selectedSongUserPoint} />
        )}
      </DashCard>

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
    </Flex>
  );
};

export default ChartTab;
