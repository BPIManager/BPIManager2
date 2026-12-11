import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { SongTendency } from "@/types/songs/tendency";
import { sharePercent } from "@/utils/songs/chartElements";
import type { GoalCandidate } from "@/utils/goals/tendencyGoal";
import { formatGap } from "@/utils/stats/elementTendency";

/** 追加先の選択肢で「新しい目標」を表す値 */
export const NEW_GOAL = "new";

const QUICK_COUNT = 10;

const goalLabel = (m: OptimizeMemoResponse) => `${new Date(m.createdAt).toLocaleDateString()}に作った${m.kind === "custom" ? "カスタム目標" : "自動生成の目標"}（${m.reportData.steps.length}曲）`;

interface SongRowProps {
  song: GoalCandidate;
  tendency: SongTendency | undefined;
  isSelected: boolean;
  onToggle: () => void;
}

function SongRow({ song, tendency, isSelected, onToggle }: SongRowProps) {
  const { title, difficulty, share, exScore, toExScore, gain } = song;
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-bpim-overlay/60">
        <Checkbox checked={isSelected} onCheckedChange={onToggle} className="shrink-0 border-bpim-border data-[state=checked]:bg-bpim-primary" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="truncate text-sm font-bold text-bpim-text">
            {title} <span className="text-xs text-bpim-muted">{difficulty.charAt(0)}</span>
          </span>
          <span className="flex items-center gap-2 text-xs">
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-bpim-muted/20">
              <span className="block h-full rounded-full bg-bpim-primary" style={{ width: `${(tendency?.ratio ?? 0) * 100}%` }} />
            </span>
            <span className="font-mono text-bpim-muted">{sharePercent(share)}%</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs">
          <span className="font-mono text-bpim-muted">
            {exScore ?? "未プレー"} → <span className="text-sm font-bold text-bpim-text">{toExScore}</span>
          </span>
          {gain !== null && <span className="font-mono font-bold text-bpim-primary">{formatGap(gain)}</span>}
        </span>
      </label>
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

function GoalImportView({ label, candidates, tendencies, selected, onToggle, onSelect, memos, goalId, onGoalChange, isSaving, onSave, onClose }: GoalImportViewProps) {
  const quickPicks = [
    { name: `伸びしろ上位${QUICK_COUNT}曲`, songs: candidates.slice(0, QUICK_COUNT) },
    { name: `${label}が強い${QUICK_COUNT}曲`, songs: [...candidates].sort((a, b) => b.share - a.share).slice(0, QUICK_COUNT) },
    { name: "すべて", songs: candidates },
    { name: "なし", songs: [] },
  ];
  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent placement="bottom-sheet" disableScrollWrapper className="flex flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-bpim-border p-4 pr-12">
          <DialogTitle className="font-bold">{label}の曲を目標に追加</DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">予想スコアを目標にします。まだ予想に届いていない曲を出しています</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-1.5 px-4 pt-3 pb-3">
          {quickPicks.map(({ name, songs }) => (
            <Button key={name} type="button" variant="outline" size="sm" className="border-bpim-border text-xs" onClick={() => onSelect(songs)}>
              {name}
            </Button>
          ))}
        </div>

        <ul className="flex min-h-0 flex-1 flex-col divide-y divide-bpim-border overflow-y-auto border-y border-bpim-border">
          {candidates.map((song) => (
            <SongRow key={song.songId} song={song} tendency={tendencies.get(song.songId)} isSelected={selected.has(song.songId)} onToggle={() => onToggle(song.songId)} />
          ))}
        </ul>

        <div className="flex flex-col gap-3 p-4">
          <Select value={goalId} onValueChange={onGoalChange}>
            <SelectTrigger className="h-9 w-full border-bpim-border bg-bpim-bg text-bpim-text" aria-label="追加先">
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
          <Button className="w-full font-bold" disabled={selected.size === 0 || isSaving} onClick={onSave}>
            {isSaving ? <LoadingSpinner size="sm" /> : `${selected.size}曲を追加`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default GoalImportView;
