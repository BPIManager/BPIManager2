import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GalleryGrid, {
  GalleryPhoto,
  GalleryVideo,
} from "@/components/ui/complex/media/gallery-grid/gallery-grid";

// リザルト画面の写真の代わり
const sample = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="hsl(${hue} 60% 30%)"/><text x="400" y="320" font-size="64" text-anchor="middle" fill="white" font-family="sans-serif">RESULT</text></svg>`,
  )}`;

const kinds = [
  "image",
  "video",
  "image",
  "article",
  "image",
  "article",
  "video",
] as const;

const items = [20, 80, 140, 200, 260, 320, 30].map((h, i) => ({
  id: String(i),
  kind: kinds[i],
  thumbnail: i === 5 || i === 3 ? null : sample(h),
  avatar: i === 3 ? sample(300) : null,
  title: [
    "冥",
    "灼熱 Pt.2 Long Train Running 手元動画",
    "Verflucht",
    "BPI 50 までの記録",
    "子供の落書き帳",
    "皆伝を取るまでにやった練習のまとめ",
    "ライブ配信のアーカイブ",
  ][i],
  meta:
    kinds[i] === "image"
      ? ["ANOTHER 12", "EX 3456", "2026-12-17"]
      : ["2026-12-16"],
  href: kinds[i] === "article" ? "https://example.com" : null,
}));

const meta = {
  title: "Media/GalleryGrid",
  component: GalleryGrid,
  args: {
    items,
    onOpen: () => undefined,
    fallbackAlt: "リザルト画像",
    kindLabels: { image: "画像", video: "動画", article: "記事" },
  },
} satisfies Meta<typeof GalleryGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Row: Story = { args: { layout: "row" } };

export const Photo: Story = {
  render: () => (
    <div className="max-w-xl">
      <GalleryPhoto
        url={sample(200)}
        alt="リザルト画像"
        title="冥"
        caption="自己ベスト"
        meta={["ANOTHER 12", "EX 3456", "2026-12-17"]}
      />
    </div>
  ),
};

export const Video: Story = {
  render: () => (
    <div className="max-w-xl">
      <GalleryVideo videoId="dQw4w9WgXcQ" title="動画" />
    </div>
  ),
};
