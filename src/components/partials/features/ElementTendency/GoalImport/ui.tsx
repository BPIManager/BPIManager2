import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
      <Inline
        asChild
        gap="lg"
        align="center"
        paddingX="xl"
        paddingY="comfortable"
        hoverBackground="overlay"
      >
        <Text as="label" variant="inherit" cursor="pointer" transition="colors">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggle}
            className="shrink-0 border-bpim-border data-[state=checked]:bg-bpim-primary"
          />
          <Stack asChild gap="sm" minWidth="0" grow>
            <span>
              <Text variant="strong" truncate>
                {title} <Text variant="supporting">{difficulty.charAt(0)}</Text>
              </Text>
              <Inline asChild align="center" gap="md">
                <Text variant="inherit" size="xs">
                  <Text
                    variant="inherit"
                    as="span"
                    width="20"
                    className="h-1.5 overflow-hidden rounded-full bg-bpim-muted/20"
                  >
                    <Text
                      variant="inherit"
                      as="span"
                      display="block"
                      className="h-full rounded-full bg-bpim-primary"
                      style={{ width: `${(tendency?.ratio ?? 0) * 100}%` }}
                    />
                  </Text>
                  <Text variant="inherit" color="muted" family="mono">
                    {Math.round((tendency?.ratio ?? 0) * 100)}%
                  </Text>
                </Text>
              </Inline>
            </span>
          </Stack>
          <Stack asChild align="end" gap="micro">
            <Text variant="inherit" size="xs" noShrink>
              <Text variant="inherit" color="muted" family="mono">
                {exScore ?? "未プレー"} →{" "}
                <Text variant="strong">{toExScore}</Text>
              </Text>
              {gain !== null && (
                <Text
                  variant="inherit"
                  weight="bold"
                  color="primary"
                  family="mono"
                >
                  {formatGap(gain)}
                </Text>
              )}
            </Text>
          </Stack>
        </Text>
      </Inline>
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
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent
        placement="bottom-sheet"
        disableScrollWrapper
        className="flex flex-col gap-0 overflow-hidden p-0"
      >
        <DialogHeader className="border-b border-bpim-border p-4 pr-12">
          <DialogTitle className="font-bold">
            {label}の曲を目標に追加
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            予想スコアを目標にします。まだ予想に届いていない曲を出しています
          </DialogDescription>
        </DialogHeader>

        <Inline
          paddingTop="lg"
          paddingBottom="lg"
          gap="sm"
          wrap
          align="stretch"
          paddingX="xl"
        >
          {quickPicks.map(({ name, songs }) => (
            <Button
              key={name}
              type="button"
              variant="outline"
              size="sm"
              borderColor="default"
              onClick={() => onSelect(songs)}
            >
              {name}
            </Button>
          ))}
        </Inline>

        <ul className="flex min-h-0 flex-1 flex-col divide-y divide-bpim-border overflow-y-auto border-y border-bpim-border">
          {candidates.map((song) => (
            <SongRow
              key={song.songId}
              song={song}
              tendency={tendencies.get(song.songId)}
              isSelected={selected.has(song.songId)}
              onToggle={() => onToggle(song.songId)}
            />
          ))}
        </ul>

        <Stack gap="lg" padding="xl">
          <Select value={goalId} onValueChange={onGoalChange}>
            <SelectTrigger
              className="h-9 w-full border-bpim-border bg-bpim-bg text-bpim-text"
              aria-label="追加先"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-1010 border-bpim-border bg-bpim-bg text-bpim-text">
              <SelectItem value={NEW_GOAL}>新しい目標を作る</SelectItem>
              {memos.map((m) => (
                <SelectItem key={m.reportId} value={m.reportId}>
                  {goalLabel(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={selected.size === 0 || isSaving}
            onClick={onSave}
            fullWidth
            weight="bold"
          >
            {isSaving ? (
              <LoadingSpinner size="sm" />
            ) : (
              `${selected.size}曲を追加`
            )}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default GoalImportView;
