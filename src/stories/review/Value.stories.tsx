import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Crown } from "lucide-react";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import LegacyStatTile from "./legacy/stat-tile";
import { DiffBadge, getLampClass } from "@/components/partials/common/Table/ui";
import LegacyDifficultyBadge from "@/components/partials/features/Analytics/BpiOptimizer/ui/DifficultyBadge";
import { Badge } from "@/components/ui/badge";
import { CLEAR_STATES } from "@/constants/iidx/clearLamps";
import { cn } from "@/lib/utils";
import AreaRank from "@/components/ui/complex/value/area-rank";
import { Default as AreaRankExample } from "@/components/ui/complex/value/area-rank.stories";
import ClearLamp from "@/components/ui/complex/value/clear-lamp";
import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import MatchResultBadge from "@/components/ui/complex/value/match-result-badge";
import ScoreDelta from "@/components/ui/complex/value/score-delta";
import StatValue from "@/components/ui/complex/value/stat-value";
import LegacyPrivateAccountBadge from "@/components/partials/common/Badge/PrivateAccountBadge";
import LegacyArenaClassBadge from "./legacy/arena-class-badge";
import PrivateAccountBadge from "@/components/ui/complex/value/private-account-badge";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import Text from "@/components/ui/complex/typography/text";

const cases: ReviewCase[] = [
  {
    label: "プロフィール名の非公開バッジ",
    sources: [
      "common/Badge/PrivateAccountBadge/index.tsx",
      "common/Profile/Sidebar/index.tsx",
      "features/Profile/Follows/ui.tsx",
    ],
    current: (
      <Text
        variant="inherit"
        as="span"
        className="inline-flex items-center gap-2 text-sm"
      >
        DJ SAMPLE <LegacyPrivateAccountBadge size="xs" />
      </Text>
    ),
    proposal: (
      <Text
        variant="inherit"
        as="span"
        className="inline-flex items-center gap-2 text-sm"
      >
        DJ SAMPLE <PrivateAccountBadge label="非公開アカウント" />
      </Text>
    ),
  },
  {
    label: "ARENA クラス",
    sources: [
      "src/stories/review/legacy/arena-class-badge.tsx",
      "common/Profile/Sidebar/index.tsx",
    ],
    current: (
      <div className="flex items-center gap-2">
        <LegacyArenaClassBadge arenaClass="A1" contained />
        <LegacyArenaClassBadge arenaClass="B1" />
      </div>
    ),
    proposal: (
      <div className="flex items-center gap-2">
        <ArenaClassBadge arenaClass="A1" />
        <ArenaClassBadge arenaClass="B1" />
      </div>
    ),
  },
  {
    label: "クリアランプ",
    sources: [
      "common/Table/ui.tsx",
      "common/Rivals/Table/ui.tsx",
      "features/AllSongs/Table/index.tsx",
    ],
    current: (
      <ul className="grid gap-2">
        {["NO PLAY", ...CLEAR_STATES.map((state) => state.value)].map(
          (state) => (
            <li key={state} className="flex items-center gap-1.5 text-xs">
              <Text
                variant="inherit"
                as="span"
                aria-hidden
                className={cn("h-3 w-1", getLampClass(state))}
              />
              {state}
            </li>
          ),
        )}
      </ul>
    ),
    proposal: (
      <ul className="grid gap-2">
        {["NO PLAY", ...CLEAR_STATES.map((state) => state.value)].map(
          (state) => (
            <li key={state}>
              <ClearLamp state={state} />
            </li>
          ),
        )}
      </ul>
    ),
  },
  {
    label: "難易度",
    sources: [
      "features/Analytics/BpiOptimizer/ui/DifficultyBadge.tsx",
      "common/Table/ui.tsx",
      "features/Timeline/Card/ui.tsx",
    ],
    current: (
      <div className="flex flex-wrap gap-2">
        {["HYPER", "ANOTHER", "LEGGENDARIA"].map((difficulty) => (
          <LegacyDifficultyBadge key={difficulty} difficulty={difficulty} />
        ))}
      </div>
    ),
    proposal: (
      <div className="flex flex-wrap gap-2">
        {["BEGINNER", "NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"].map(
          (difficulty) => (
            <DifficultyBadge key={difficulty} difficulty={difficulty} />
          ),
        )}
      </div>
    ),
  },
  {
    label: "BPI の差分",
    sources: ["common/Table/ui.tsx", "common/DashBoard/CurrentBpi/ui.tsx"],
    current: (
      <div className="flex flex-wrap gap-3">
        {[1.24, 0, -0.75].map((value) => (
          <DiffBadge key={value} diff={value} unit="bpi" />
        ))}
      </div>
    ),
    proposal: (
      <div className="flex flex-wrap gap-3">
        {[1.24, 0, -0.75].map((value) => (
          <ScoreDelta key={value} value={value} unit="bpi" />
        ))}
      </div>
    ),
  },
  {
    label: "タイムラインの勝ち表示",
    sources: ["features/Timeline/Card/ui.tsx"],
    current: (
      <Badge className="gap-1 border-none bg-green-600 text-bpim-text">
        <Crown aria-hidden className="size-2.5" />
        勝利
      </Badge>
    ),
    proposal: <MatchResultBadge result="win" label="勝利" />,
  },
  {
    label: "総合 BPI の数値",
    sources: [
      "src/stories/review/legacy/stat-tile.tsx",
      "common/DashBoard/CurrentBpi/ui.tsx",
    ],
    current: (
      <LegacyStatTile
        label="総合 BPI"
        value="52.38"
        sub="+1.24"
        trend="up"
        size="lg"
      />
    ),
    proposal: (
      <StatValue
        label="総合 BPI"
        value="52.38"
        change={{ value: 1.24, unit: "bpi" }}
      />
    ),
  },
  {
    label: "エリア内順位",
    sources: [
      "src/components/ui/area-rank-badge.tsx",
      "common/DashBoard/CurrentBpi/ui.tsx",
    ],
    current: <AreaRankBadge area="東京" areaRank={5} totalInArea={120} />,
    proposal: <AreaRank {...AreaRankExample.args} />,
  },
];

const meta = {
  title: "Review/Value",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="値・バッジ"
      preview={cases[0].proposal}
      cases={cases}
    />
  ),
};
