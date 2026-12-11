import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import type { SongElements } from "@/types/songs/songElements";
import { elementRadar } from "@/utils/songs/chartElements";

interface ElementRadarProps {
  elements: SongElements;
  /** 一覧の行に置く小さい表示（軸の名前とツールチップなし） */
  isMini?: boolean;
}

/** 譜面の要素のレーダー */
function ElementRadar({ elements, isMini }: ElementRadarProps) {
  return <RadarSectionChart data={elementRadar(elements)} isMini={isMini} miniHeight={100} songAttr labels={{ me: "濃さ", rival: "", digits: 0, hideBest: true }} />;
}

export default ElementRadar;
