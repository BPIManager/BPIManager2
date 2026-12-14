import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SongList from "@/components/partials/common/Table/ui";
import { AllSongItem } from "@/components/partials/features/AllSongs/Table";
import ScoreRow from "@/components/ui/complex/row/score-row";
import AllSongsScoreRow from "@/components/ui/complex/row/all-songs-score-row";
import ReviewComparison from "./ReviewComparison";
import SharingDiagram, { otherGroups } from "./SharingDiagram";
import { previousVersionLabels, songs } from "./score-comparison-fixtures";
import LegacyNotificationItem from "@/components/partials/common/Notifications/item";
import NotificationRow from "@/components/ui/complex/row/notification-row";
import { notifications, proposedNotifications } from "./notification-comparison-fixtures";
import CurrentGlobalRankingRow from "@/components/partials/features/Ranking/row";
import { SongRankingListRow } from "@/components/partials/common/Songs/SongRankingListRow";
import GlobalRankingRow from "@/components/ui/complex/row/global-ranking-row";
import { SongRankingRow } from "@/components/ui/complex/row/song-ranking-row";
import { globalEntries, songEntries, songRankingLabels } from "./ranking-fixtures";

const meta = { title: "Review/Row", parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => {
    const first = <ScoreRow song={songs[0]} comparison={previousVersionLabels} onSelect={() => {}} />;
    return (
      <ReviewComparison
        title="一覧の行"
        diagram={<SharingDiagram groups={otherGroups.slice(0, 2)} />}
        preview={first}
        cases={[
          {
            label: "前作比較をオンにしたスコア行",
            sources: ["common/Table/ui.tsx"],
            current: <SongList songs={[songs[0]]} compareVersion="33" onSongSelect={() => {}} />,
            proposal: first,
          },
          {
            label: "BPI 算出対象外の全曲スコア行",
            sources: ["features/AllSongs/Table/index.tsx"],
            current: <AllSongItem song={songs[1]} onClick={() => {}} />,
            proposal: <AllSongsScoreRow song={songs[1]} onSelect={() => {}} />,
          },
          ...notifications.map((item, index) => ({
            label: item.type === "overtaken" ? "追い抜かれた通知" : "フォロー承認の通知",
            sources: ["common/Notifications/item.tsx", "common/Notifications/index.tsx"],
            current: <LegacyNotificationItem n={item} />,
            proposal: <NotificationRow {...proposedNotifications[index]} />,
          })),
          {
            label: "全体ランキングの自分の行",
            sources: ["features/Ranking/row.tsx"],
            current: <CurrentGlobalRankingRow entry={globalEntries[29]} />,
            proposal: <GlobalRankingRow entry={globalEntries[29]} />,
          },
          {
            label: "楽曲ランキングのスコア差",
            sources: ["common/Songs/SongRankingListRow/index.tsx"],
            current: <SongRankingListRow index={2} rankings={songEntries} selfExScore={songEntries[29].exScore} onNavigate={() => {}} style={{ height: 48 }} ariaAttributes={{ role: "listitem", "aria-posinset": 3, "aria-setsize": songEntries.length }} />,
            proposal: <div className="h-12"><SongRankingRow row={songEntries[2]} selfExScore={songEntries[29].exScore} onNavigate={() => {}} labels={songRankingLabels} /></div>,
          },
        ]}
      />
    );
  },
};
