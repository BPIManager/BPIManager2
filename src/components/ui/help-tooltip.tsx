import type { ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import SharedHelpTooltip from "@/components/ui/complex/dialog/help-tooltip";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface HelpTooltipProps {
  children: ReactNode;
  /** ？アイコンの読み上げ名。省略時は「ヘルプ」 */
  label?: string;
  /** パネルをアイコンの左右どちらに揃えるか。画面の右端に置くときは "right" */
  align?: "left" | "right";
}

/**
 * ラベル横の ？ アイコン。クリック（タップ）で文章だけの説明をパネル表示する。図や表が要る説明には使わない。
 */
export default function HelpTooltip({
  children,
  label,
  align = "left",
}: HelpTooltipProps) {
  const { t } = useTranslation();
  return (
    <SharedHelpTooltip
      label={label ?? t("common.help")}
      closeLabel={t("common.close")}
      align={align}
    >
      {children}
    </SharedHelpTooltip>
  );
}

/** HelpTooltip の中身を項目ごとに区切る小見出し付きのまとまり */
export function HelpSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Stack asChild gap="xs">
      <section>
        <Text
          variant="inherit"
          as="p"
          className="border-b border-bpim-primary/30 font-bold text-bpim-primary"
        >
          {title}
        </Text>
        {children}
      </section>
    </Stack>
  );
}
