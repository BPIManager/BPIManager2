import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex align="center" justify="end" gap={2}>
      <Text textStyle="label" tone="muted">
        {t("filter.label.version")}
      </Text>
      <Select value={version} onValueChange={onChange}>
        <Box asChild h={7} w={36} textStyle="body" tone="default">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild tone="default">
          <SelectContent>
            {versionsNonDisabledCollection.map((v) => (
              <SelectItem key={v.value} value={v.value}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Box>
      </Select>
    </Flex>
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
    <Surface padding="md">
      <Flex align="center" justify="between">
        <Text as="p" textStyle="lead" tone="muted">
          全 {totalCount} 人中
        </Text>
        <Box textAlign="right">
          <Text textStyle="body" tone="muted">
            あなたの順位
          </Text>
          <Box textStyle="title" numeric tone="default">
            <Text tone="primary">{selfRank}</Text>
            <Text ml={0.5} textStyle="body">
              位
            </Text>
          </Box>
        </Box>
      </Flex>
    </Surface>
  );
}
