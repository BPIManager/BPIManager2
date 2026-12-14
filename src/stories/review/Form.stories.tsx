import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import FileDropField from "@/components/ui/complex/form/file-drop-field";
import TextField from "@/components/ui/complex/form/text-field";
import { translations } from "@/lib/i18n/translations";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import Text from "@/components/ui/complex/typography/text";

function UserNameExample({ legacy = false }: { legacy?: boolean }) {
  const [value, setValue] = useState("");
  return legacy ? (
    <Text variant="inherit" as="label" className="flex flex-col gap-2 text-xs">
      アカウント名を入力
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="DJ SAMPLE"
      />
    </Text>
  ) : (
    <TextField
      label="アカウント名を入力"
      name="userName"
      value={value}
      onChange={setValue}
      required
    />
  );
}

const cases: ReviewCase[] = [
  {
    label: "動画ファイルの選択欄",
    sources: ["features/VideoAnalysis/ImportPanel/index.tsx"],
    current: (
      <Text
        variant="inherit"
        as="label"
        className="flex cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-bpim-primary/40 bg-bpim-primary/5 px-6 py-10 text-center"
      >
        <Text
          variant="inherit"
          as="span"
          className="grid size-14 place-items-center rounded-full bg-bpim-primary/15 text-bpim-primary"
        >
          <Upload aria-hidden className="size-6" />
        </Text>
        <Text variant="inherit" as="span" className="text-base font-black">
          {translations["videoAnalysis.import.drop"].ja}
        </Text>
        <Text
          variant="inherit"
          as="span"
          className={cn(
            buttonVariants({ size: "lg" }),
            "pointer-events-none px-5",
          )}
        >
          {translations["videoAnalysis.import.title"].ja}
        </Text>
        <Text variant="inherit" as="span" className="text-xs text-bpim-muted">
          {translations["videoAnalysis.import.desc"].ja}
        </Text>
        <input
          aria-label={translations["videoAnalysis.import.title"].ja}
          type="file"
          accept="video/*"
          className="sr-only"
        />
      </Text>
    ),
    proposal: (
      <FileDropField
        label={translations["videoAnalysis.import.title"].ja}
        description={translations["videoAnalysis.import.desc"].ja}
        accept="video/*"
        onFile={() => {}}
      />
    ),
  },
  {
    label: "アカウント名の確認入力",
    sources: ["features/Settings/AccountDeletion/index.tsx"],
    current: <UserNameExample legacy />,
    proposal: <UserNameExample />,
  },
];

const meta = {
  title: "Review/Form",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="入力部品"
      preview={cases[0].proposal}
      cases={cases}
    />
  ),
};
