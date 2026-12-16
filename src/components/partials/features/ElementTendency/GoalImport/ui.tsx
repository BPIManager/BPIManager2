import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { SongTendency } from "@/types/songs/tendency";
import type { GoalCandidate } from "@/utils/goals/tendencyGoal";
import { formatGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 追加先の選択肢で「新しい目標」を表す値 */
export const NEW_GOAL = "new";

const QUICK_COUNT = 10;

const goalLabel = (m: OptimizeMemoResponse) =>
  `${new Date(m.createdAt).toLocaleDateString()}に作った${m.kind === "custom" ? "カスタム目標" : "自動生成の目標"}（${m.reportData.steps.length}曲）`;

interface SongRowProps {
  song: GoalCandidate;
  tendency: SongTendency | undefined;
  isSelected: boolean;
  onToggle: () => void;
}

function SongRow({ song, tendency, isSelected, onToggle }: SongRowProps) {
  const { title, difficulty, exScore, toExScore, gain } = song;
  return (
    <li>
      <Flex
        as="label"
        cursor="pointer"
        align="center"
        gap={3}
        px={4}
        py={2.5}
        transition="colors"
        _hover={{ bg: "bpim-overlay/60" }}
      >
        <Box
          asChild
          shrink={0}
          borderColor="bpim-border"
          _checked={{ bg: "bpim-primary" }}
        >
          <Checkbox checked={isSelected} onCheckedChange={onToggle} />
        </Box>
        <Flex as="span" minW={0} flex={1} direction="col" gap={1.5}>
          <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
            {title}{" "}
            <Text fontSize="xs" color="bpim-muted">
              {difficulty.charAt(0)}
            </Text>
          </Text>
          <Flex as="span" align="center" gap={2} fontSize="xs">
            <Text
              h={1.5}
              w={20}
              overflow="hidden"
              rounded="full"
              bg="bpim-muted/20"
            >
              <Text
                display="block"
                h="full"
                rounded="full"
                bg="bpim-primary"
                style={{ width: `${(tendency?.ratio ?? 0) * 100}%` }}
              />
            </Text>
            <Text fontFamily="mono" color="bpim-muted">
              {Math.round((tendency?.ratio ?? 0) * 100)}%
            </Text>
          </Flex>
        </Flex>
        <Flex
          as="span"
          shrink={0}
          direction="col"
          align="end"
          gap={0.5}
          fontSize="xs"
        >
          <Text fontFamily="mono" color="bpim-muted">
            {exScore ?? "未プレー"} →{" "}
            <Text fontSize="sm" fontWeight="bold" color="bpim-text">
              {toExScore}
            </Text>
          </Text>
          {gain !== null && (
            <Text fontFamily="mono" fontWeight="bold" color="bpim-primary">
              {formatGap(gain)}
            </Text>
          )}
        </Flex>
      </Flex>
    </li>
  );
}

interface GoalImportViewProps {
  label: string;
  candidates: GoalCandidate[];
  tendencies: Map<number, SongTendency>;
  selected: Set<number>;
  onToggle: (songId: number) => void;
  onSelect: (songs: GoalCandidate[]) => void;
  memos: OptimizeMemoResponse[];
  goalId: string;
  onGoalChange: (id: string) => void;
  isSaving: boolean;
  onSave: () => void;
  onClose: () => void;
}

function GoalImportView({
  label,
  candidates,
  tendencies,
  selected,
  onToggle,
  onSelect,
  memos,
  goalId,
  onGoalChange,
  isSaving,
  onSave,
  onClose,
}: GoalImportViewProps) {
  const quickPicks = [
    {
      name: `伸びしろ上位${QUICK_COUNT}曲`,
      songs: candidates.slice(0, QUICK_COUNT),
    },
    {
      name: `${label}が強い${QUICK_COUNT}曲`,
      songs: [...candidates]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, QUICK_COUNT),
    },
    { name: "すべて", songs: candidates },
    { name: "なし", songs: [] },
  ];
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && !isSaving && onClose()}
      dismissible={!isSaving}
      title={`${label}の曲を目標に追加`}
      description="予想スコアを目標にします。まだ予想に届いていない曲を出しています"
      size="lg"
      height="tall"
      gap={0}
      padded={false}
      headerExtra={
        <Flex wrap="wrap" gap={1.5} pt={2}>
          {quickPicks.map(({ name, songs }) => (
            <Box asChild key={name} borderColor="bpim-border" fontSize="xs">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelect(songs)}
              >
                {name}
              </Button>
            </Box>
          ))}
        </Flex>
      }
      footer={
        <Flex w="full" direction="col" gap={3}>
          <Select value={goalId} onValueChange={onGoalChange}>
            <Box
              asChild
              h={9}
              w="full"
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <SelectTrigger aria-label="追加先">
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box
              asChild
              z={1010}
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <SelectContent>
                <SelectItem value={NEW_GOAL}>新しい目標を作る</SelectItem>
                {memos.map((m) => (
                  <SelectItem key={m.reportId} value={m.reportId}>
                    {goalLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Box>
          </Select>
          <Box asChild w="full" fontWeight="bold">
            <Button disabled={selected.size === 0 || isSaving} onClick={onSave}>
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                `${selected.size}曲を追加`
              )}
            </Button>
          </Box>
        </Flex>
      }
    >
      <Flex as="ul" direction="col" divideY divideColor="bpim-border">
        {candidates.map((song) => (
          <SongRow
            key={song.songId}
            song={song}
            tendency={tendencies.get(song.songId)}
            isSelected={selected.has(song.songId)}
            onToggle={() => onToggle(song.songId)}
          />
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

export default GoalImportView;
