import dynamic from "next/dynamic";
import SongChartSkeleton from "./skeleton";

/** 譜面と、要素ごとの強い区間。譜面の解析に使う基準データが大きいので、表示するときだけ読み込む */
const SongChart = dynamic(() => import("./SongChart"), {
  loading: () => <SongChartSkeleton />,
});

export default SongChart;
