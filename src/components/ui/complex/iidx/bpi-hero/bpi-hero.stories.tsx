import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartSplineIcon, ListMusic, ScrollText, Share2 } from "lucide-react";
import BpiHero, {
  BpiHeroAction,
  BpiHeroSheet,
  BpiHeroStage,
  type BpiHeroProps,
} from "@/components/ui/complex/iidx/bpi-hero/bpi-hero";
import BpiHeroBar from "@/components/ui/complex/iidx/bpi-hero/bpi-hero-bar";
import BpiHeroDelta, {
  BpiHeroDateDelta,
} from "@/components/ui/complex/iidx/bpi-hero/bpi-hero-delta";
import ShortcutTile, {
  ShortcutRow,
} from "@/components/ui/complex/navigation/shortcut-tile/shortcut-tile";

const LEVELS = ["☆11", "☆12", "☆11+☆12"];
const TONES = ["complement", "base", "between"] as const;

const args: BpiHeroProps = {
  label: "総合BPI(☆12)",
  bpi: 38.42,
  levels: { label: "レベル", items: LEVELS, index: 1, onChange: () => {} },
  deltas: [
    <BpiHeroDelta key="m" label="月初来" value={3.08} />,
    <BpiHeroDelta key="v" label="前作最終比" value={-0.84} />,
    <BpiHeroDateDelta key="d" label="26-11-25" value={3.22} />,
  ],
  facts: [
    { label: "推定順位", value: "139", unit: "位" },
    { label: "東京都", value: "18", unit: "位/214" },
  ],
  actions: (
    <>
      <BpiHeroAction
        icon={<ChartSplineIcon aria-hidden />}
        label="推移"
        alert
      />
      <BpiHeroAction icon={<Share2 aria-hidden />} label="総合BPIをシェア" />
    </>
  ),
  shortcuts: (
    <ShortcutRow aria-label="ショートカット">
      <ShortcutTile
        icon={<ListMusic aria-hidden />}
        label="楽曲一覧"
        href="#"
      />
      <ShortcutTile
        icon={<ScrollText aria-hidden />}
        label="更新ログ"
        href="#"
      />
    </ShortcutRow>
  ),
  trail: [32.4, 33.3, 33.3, 34.6, 36.4, 38.42].map((bpi, time) => ({
    time,
    bpi,
  })),
};

const meta = {
  title: "IIDX/BpiHero",
  component: BpiHero,
  args,
  parameters: { layout: "fullscreen" },
  render: function Render(props) {
    const [index, setIndex] = useState(props.levels.index);
    return (
      <BpiHeroStage title="ダッシュボード" tone={TONES[index]}>
        <BpiHero
          {...props}
          label={`総合BPI(${LEVELS[index]})`}
          levels={{ ...props.levels, index, onChange: setIndex }}
        />
        <BpiHeroSheet>
          <BpiHeroBar stuck={false} label="総合BPI">
            <span className="text-sm font-bold">34 ZINRAI</span>
          </BpiHeroBar>
        </BpiHeroSheet>
      </BpiHeroStage>
    );
  },
} satisfies Meta<typeof BpiHero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 点の代わりに、横に払えることを知らせる */
export const Tip: Story = {
  args: { levels: { ...args.levels, tip: "スワイプで☆11・☆12を切り替え" } },
};
export const Loading: Story = {
  args: {
    bpi: undefined,
    trail: undefined,
    facts: [],
    deltas: [<BpiHeroDelta key="m" label="月初来" />],
  },
};
/** スクロールして上に張り付いた帯 */
export const StuckBar: Story = {
  render: () => (
    <BpiHeroStage title="ダッシュボード" tone="base">
      <BpiHeroBar stuck label="総合BPI" bpi={38.42}>
        <span className="text-sm font-bold">IIDX 34</span>
      </BpiHeroBar>
    </BpiHeroStage>
  ),
};
