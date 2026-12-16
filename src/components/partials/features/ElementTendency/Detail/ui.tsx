import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ChevronDown, ChevronRight, Dumbbell, Target } from "lucide-react";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import { Button } from "@/components/ui/button";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";
import { RankText, VerdictBadge } from "../parts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

/** 練習曲の一覧と、目標への追加 */
export function SongListActions({
  needsMoreScores,
  onPractice,
  onImport,
}: {
  needsMoreScores: boolean;
  onPractice: () => void;
  onImport?: () => void;
}) {
  return (
    <Flex wrap="wrap" align="center" justify="end" gap={2}>
      {needsMoreScores && (
        <Text as="p" mr="auto" fontSize="xs" color="bpim-muted">
          ☆12のスコアが20曲以上になると、予想スコアが出ます
        </Text>
      )}
      <Box asChild borderColor="bpim-border" fontWeight="bold">
        <Button size="sm" variant="outline" onClick={onPractice}>
          <Box as={Dumbbell} h={4} w={4} aria-hidden="true" />
          練習曲一覧
        </Button>
      </Box>
      {onImport && (
        <Box asChild fontWeight="bold">
          <Button size="sm" onClick={onImport}>
            <Box as={Target} h={4} w={4} aria-hidden="true" />
            目標に追加
          </Button>
        </Box>
      )}
    </Flex>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Flex minW={0} direction="col" gap={0.5}>
      <Text fontSize="xs" color="bpim-muted">
        {label}
      </Text>
      <Flex
        as="span"
        align="center"
        gap={1.5}
        fontSize="base"
        fontWeight="bold"
        color="bpim-text"
      >
        {children}
      </Flex>
    </Flex>
  );
}

/** 押すと詳しく見られる値 */
function StatButton({
  onClick,
  ...stat
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <Flex
      as="button"
      type="button"
      onClick={onClick}
      align="center"
      justify="between"
      gap={2}
      rounded="lg"
      bg="bpim-surface-2"
      px={3}
      py={2}
      textAlign="left"
      transition="colors"
      _hover={{ bg: "bpim-overlay" }}
      _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
    >
      <Stat {...stat} />
      <Box
        as={ChevronRight}
        h={4}
        w={4}
        shrink={0}
        color="bpim-muted"
        aria-hidden="true"
      />
    </Flex>
  );
}

interface TendencyDetailViewProps {
  data: ElementTendencyResponse;
  element: ElementId;
  onRanking: () => void;
  onContribution: () => void;
  onPick: () => void;
}

function TendencyDetailView({
  data,
  element,
  onRanking,
  onContribution,
  onPick,
}: TendencyDetailViewProps) {
  const tendency = data.elements.find((e) => e.element === element);
  if (!tendency) return null;
  const { totalBpi, rank, total, verdict, playedCount, songCount } = tendency;
  return (
    <Box asChild container p={0}>
      <DashCard as="section">
        <Flex
          direction={{ base: "col", "@3xl": "row" }}
          align={{ "@3xl": "stretch" }}
        >
          <Flex
            as="button"
            type="button"
            onClick={onPick}
            aria-haspopup="dialog"
            fx="element-preview-host"
            align="center"
            gap={4}
            roundedT="2xl"
            p={4}
            textAlign="left"
            transition="colors"
            roundedL={{ "@3xl": "2xl" }}
            roundedTR={{ "@3xl": "none" }}
            _hover={{ bg: "bpim-overlay/60" }}
            _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
          >
            <Box asChild h={20}>
              <ElementPreview element={element} />
            </Box>
            <Flex direction="col" align="start" gap={1.5}>
              <Flex
                as="span"
                align="center"
                gap={1}
                fontSize="base"
                fontWeight="bold"
                color="bpim-text"
              >
                {ELEMENT_LABELS[element]}
                <Box
                  as={ChevronDown}
                  h={4}
                  w={4}
                  color="bpim-muted"
                  aria-hidden="true"
                />
              </Flex>
              <VerdictBadge verdict={verdict} />
            </Flex>
          </Flex>
          <Grid
            flex={1}
            cols={{ base: 2, "@3xl": 3 }}
            align="center"
            gap={4}
            borderT={{ base: true, "@3xl": 0 }}
            borderColor="bpim-border"
            p={4}
            borderL={{ "@3xl": true }}
            px={{ "@3xl": 6 }}
          >
            {playedCount === 0 ? (
              <Stat label="eBPI">-</Stat>
            ) : (
              <StatButton label="eBPI" onClick={onContribution}>
                <Text fontFamily="mono">{totalBpi.toFixed(2)}</Text>
              </StatButton>
            )}
            {rank === null ? (
              <Stat label="順位">-</Stat>
            ) : (
              <StatButton label="順位" onClick={onRanking}>
                <RankText rank={rank} total={total} />
              </StatButton>
            )}
            <Box px={3}>
              <Stat label="プレー済み">
                {playedCount}/{songCount}曲
              </Stat>
            </Box>
          </Grid>
        </Flex>
      </DashCard>
    </Box>
  );
}

export default TendencyDetailView;
