import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ScreenTour from "./screen-tour";

const meta: Meta<typeof ScreenTour> = {
  title: "Media/ScreenTour",
  component: ScreenTour,
  args: {
    active: true,
    load: true,
    replayLabel: "もう一度見る",
    tour: {
      seconds: 5,
      shots: [
        { src: "/intro/find_a.webp", height: 1036, scroll: [[3.6, 300]] },
      ],
      taps: [[3, 150, 262]],
      notes: [
        {
          from: 0.6,
          to: 2.6,
          x: 90,
          y: 300,
          text: "総合BPIが近いユーザーを探す",
        },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
};
export default meta;

export const Default: StoryObj<typeof ScreenTour> = {};
