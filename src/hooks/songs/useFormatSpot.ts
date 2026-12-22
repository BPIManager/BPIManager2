import { useTranslation } from "@/hooks/common/useTranslation";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { spotParts } from "@/utils/songs/chartElements";

/** 譜面の上の位置を、ロケールに合わせた「N小節M拍目」にする */
export function useFormatSpot() {
  const { tFormat } = useTranslation();
  return (spot: SongNoteSpot): string =>
    tFormat("songDetail.spot.label", { ...spotParts(spot) });
}
