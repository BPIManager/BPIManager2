import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useVideoExampleFrame } from "@/stories/review/video-progress-frame";
import { translations } from "@/lib/i18n/translations";
import ProgressStatus from "./progress-status";

const meta = {
  title: "Complex/status/ProgressStatus",
  component: ProgressStatus,
} satisfies Meta<typeof ProgressStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { title: "play.mp4", currentStep: "scan", percent: 42, steps: [{ id: "layout", label: "画面の検出" }, { id: "confirm", label: "プレーサイド確認" }, { id: "scan", label: "動画の読み取り" }, { id: "chart", label: "譜面の確認" }, { id: "analyze", label: "解析" }] },
  render: function Preview(args) {
    const frame = useVideoExampleFrame();
    return <ProgressStatus {...args} preview={{ label: translations["videoAnalysis.progress.thumbnail"].ja, frame }} />;
  },
} satisfies Story;
