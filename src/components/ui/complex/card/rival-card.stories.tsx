import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RivalCard from "./rival-card";
import { rival, candidate } from "@/stories/review/rival-card-fixtures";

const meta = { title: "Complex/card/RivalCard", component: RivalCard } satisfies Meta<typeof RivalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const player = { name: rival.userName, iidxId: rival.iidxId, arenaClass: rival.arenaClass, totalBpi: candidate.totalBpi, updatedText: "最終更新: 2日前" };
const radar = { viewerRadar: rival.viewerRadar, radar: rival.radar };

export const Following = {
  args: { player, comparison: { ...radar, results: rival.stats }, onOpen: () => {} },
} satisfies Story;

export const Discovery = {
  args: {
    ...Following.args,
    comparison: { ...radar, comment: candidate.profileText, metric: { label: "SCRATCH BPI", value: rival.radar.scratch, difference: rival.radar.scratch - rival.viewerRadar.scratch } },
  },
} satisfies Story;

export const Supporter = {
  args: {
    ...Following.args,
    player: {
      ...player,
      role: {
        role: "coffee",
        description: "Coffee",
        grantedAt: "2026-10-02",
        label: "サポーター Coffee",
        detail: "2026-10-02 からサポート",
        href: "/support",
        linkLabel: "サポーターについて",
      },
    },
  },
} satisfies Story;
