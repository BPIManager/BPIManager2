import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SongList from "@/components/partials/common/Table/ui";
import { AllSongList } from "@/components/partials/features/AllSongs/Table";
import ScoreList from "@/components/ui/complex/list/score-list";
import AllSongsScoreList from "@/components/ui/complex/list/all-songs-score-list";
import ReviewComparison from "./ReviewComparison";
import SharingDiagram, { otherGroups } from "./SharingDiagram";
import { previousVersionLabels, songs } from "./score-comparison-fixtures";
import LegacyNotificationItem from "@/components/partials/common/Notifications/item";
import NotificationList from "@/components/ui/complex/list/notification-list";
import { notifications, proposedNotifications } from "./notification-comparison-fixtures";
import { rankingCases } from "./ranking-list-cases";

const meta = { title: "Review/List", parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => {
    const proposal = <ScoreList caption="スコア一覧" songs={songs} comparison={previousVersionLabels} onSongSelect={() => {}} />;
    return (
      <ReviewComparison
        title="一覧"
        diagram={<SharingDiagram groups={otherGroups.slice(0, 2)} />}
        preview={proposal}
        cases={[
          {
            label: "スコア一覧",
            sources: ["common/Table/ui.tsx", "common/Table/index.tsx"],
            current: <SongList songs={songs} compareVersion="33" onSongSelect={() => {}} />,
            proposal,
          },
          {
            label: "全曲のスコア一覧",
            sources: ["features/AllSongs/Table/index.tsx", "features/AllSongs/index.tsx"],
            current: <AllSongList songs={songs} onSongSelect={() => {}} />,
            proposal: <AllSongsScoreList caption="全曲のスコア一覧" songs={songs} onSongSelect={() => {}} />,
          },
          {
            label: "通知一覧",
            sources: ["common/Notifications/index.tsx", "common/Notifications/item.tsx"],
            current: <div>{notifications.map((item) => <LegacyNotificationItem key={item.senderId} n={item} />)}</div>,
            proposal: <NotificationList label="通知" items={proposedNotifications} empty={{ title: "通知はありません" }} />,
          },
          ...rankingCases,
        ]}
      />
    );
  },
};
