import { useTranslation } from "@/hooks/common/useTranslation";
import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface RankingVersionSelectorProps {
  version: string;
  onChange: (v: string) => void;
}

export function RankingVersionSelector({
  version,
  onChange,
}: RankingVersionSelectorProps) {
  const { t } = useTranslation();
  return (
    <Inline gap="md" align="center" justify="end">
      <Text variant="muted-strong-small">{t("filter.version")}</Text>
      <SelectControl
        label={t("filter.version")}
        value={version}
        onValueChange={onChange}
        tone="background"
        className="h-7 w-36 text-xs"
        options={versionsNonDisabledCollection}
      />
    </Inline>
  );
}

interface RankingSelfRankCardProps {
  selfRank: number;
  totalCount: number;
}

export function RankingSelfRankCard({
  selfRank,
  totalCount,
}: RankingSelfRankCardProps) {
  return (
    <div className="rounded-xl border border-bpim-muted/20 bg-bpim-overlay/40 p-3">
      <Inline gap="none" align="center" justify="between">
        <Text as="p" variant="muted">
          全 {totalCount} 人中
        </Text>
        <Text as="div" variant="inherit" align="right">
          <Text variant="supporting">あなたの順位</Text>
          <Text
            as="div"
            variant="inherit"
            family="mono"
            size="lg"
            weight="bold"
            color="text"
          >
            <Text variant="inherit" color="primary">
              {selfRank}
            </Text>
            <Text variant="inherit" size="xs" marginStart="micro">
              位
            </Text>
          </Text>
        </Text>
      </Inline>
    </div>
  );
}
