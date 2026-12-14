import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Lock } from "lucide-react";
import { SectionLoader } from "@/components/ui/loading-spinner";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import StageProgress from "@/components/partials/features/VideoAnalysis/StageProgress";
import ErrorState from "@/components/ui/complex/status/error-state";
import LoadingStatus from "@/components/ui/complex/status/loading-status";
import ProgressStatus from "@/components/ui/complex/status/progress-status";
import { Default as ProgressExample } from "@/components/ui/complex/status/progress-status.stories";
import { translations } from "@/lib/i18n/translations";
import SongListSkeleton from "@/components/partials/features/Songs/SongList/skeleton";
import ListSkeleton from "@/components/ui/complex/status/list-skeleton";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import { useVideoExampleFrame } from "./video-progress-frame";

function VideoProgressExample({ legacy = false }: { legacy?: boolean }) {
  const frame = useVideoExampleFrame();

  if (legacy) {
    return <StageProgress stage="scan" progress={{ done: 42, total: 100, thumb: frame }} fileName={ProgressExample.args.title} />;
  }

  return (
    <ProgressStatus
      {...ProgressExample.args}
      preview={{ label: translations["videoAnalysis.progress.thumbnail"].ja, frame }}
      metrics={[
        { label: translations["videoAnalysis.progress.frames"].ja, value: "42 / 100" },
        { label: translations["videoAnalysis.progress.speed"].ja, value: translations["videoAnalysis.progress.measuring"].ja },
        { label: translations["videoAnalysis.progress.remaining"].ja, value: translations["videoAnalysis.progress.measuring"].ja },
      ]}
    />
  );
}

const cases: ReviewCase[] = [
  {
    label: "楽曲一覧のスケルトン",
    sources: ["features/Songs/SongList/skeleton.tsx"],
    current: <SongListSkeleton />,
    proposal: <ListSkeleton label="楽曲一覧を読み込んでいます" rows={8} />,
  },
  {
    label: "取得エラー",
    sources: ["common/ErrorStates/FetchErrorState/index.tsx"],
    current: (
      <FetchErrorState error={{ status: 500 }} onRetry={() => {}} />
    ),
    proposal: (
      <ErrorState title={translations["common.error.fetchFailed"].ja} description={translations["common.error.defaultMessage"].ja} code={500} retry={{ label: translations["common.error.retry"].ja, onClick: () => {} }} />
    ),
  },
  {
    label: "アクセス権限がない場合",
    sources: ["common/ErrorStates/FetchErrorState/index.tsx"],
    current: (
      <FetchErrorState error={{ status: 403 }} homeHref="/" />
    ),
    proposal: (
      <ErrorState title={translations["common.error.forbidden.title"].ja} description={translations["common.error.forbidden.description"].ja} icon={Lock} code={403} home={{ label: translations["common.error.backHome"].ja, href: "/" }} />
    ),
  },
  {
    label: "データの読み込み",
    sources: ["src/components/ui/loading-spinner.tsx","common/ListControls/FilterControls/index.tsx"],
    current: (
      <div className="py-6"><SectionLoader /></div>
    ),
    proposal: (
      <LoadingStatus label="スコアを読み込んでいます" />
    ),
  },
  {
    label: "動画解析の進捗",
    sources: ["features/VideoAnalysis/StageProgress/index.tsx", "features/VideoAnalysis/ProgressView/index.tsx"],
    current: <VideoProgressExample legacy />,
    proposal: <VideoProgressExample />,
  },
];

const meta = {
  title: "Review/Status/OtherStates",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="エラー・読み込み・進捗" preview={cases[0].proposal} cases={cases} />,
};
