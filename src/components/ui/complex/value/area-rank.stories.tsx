import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { translations } from "@/lib/i18n/translations";
import AreaRank from "./area-rank";

const meta = {
  title: "Complex/value/AreaRank",
  component: AreaRank,
} satisfies Meta<typeof AreaRank>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    area: "東京",
    rank: 5,
    total: 120,
    details: {
      summary: translations["profile.areaRank.tooltip"].ja
        .replace("{area}", "東京").replace("{rank}", "5").replace("{total}", "120"),
      notes: [translations["profile.areaRank.officialNote"].ja, translations["profile.areaRank.exclusionNote"].ja],
      ranking: {
        href: "/ranking/global?area=" + encodeURIComponent("東京"),
        label: translations["profile.areaRank.viewLink"].ja,
      },
    },
  },
} satisfies Story;
