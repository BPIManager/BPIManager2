import { usePlaySide } from "@/hooks/songs/usePlaySide";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import type { PlaySide } from "@/utils/songs/laneLayout";

const SIDES = [
  { value: "1P", label: "1P" },
  { value: "2P", label: "2P" },
] as const satisfies readonly { value: PlaySide; label: string }[];

/** 1P / 2P の切り替え。選んだサイドは保存され、譜面を出すすべての画面で使われる */
function PlaySideToggle({ className }: { className?: string }) {
  const [side, setSide] = usePlaySide();
  return (
    <SegmentedControl
      size="sm"
      label="プレーサイド"
      value={side}
      onChange={setSide}
      options={SIDES}
      className={className}
    />
  );
}

export default PlaySideToggle;
