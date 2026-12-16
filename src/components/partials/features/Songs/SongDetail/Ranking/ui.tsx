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
import Text from "@/components/ui/complex/layout/box/text";

interface RankingVersionSelectorProps {
  version: string;
  onChange: (v: string) => void;
}

export function RankingVersionSelector({
  version,
  onChange,
}: RankingVersionSelectorProps) {
  return (
    <Flex align="center" justify="end" gap={2}>
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        Version
      </Text>
      <Select value={version} onValueChange={onChange}>
        <Box
          asChild
          h={7}
          w={36}
          borderColor="bpim-border"
          bg="bpim-bg"
          color="bpim-text"
          fontSize="xs"
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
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
    <Box
      rounded="xl"
      border
      borderColor="bpim-muted/20"
      bg="bpim-overlay/40"
      p={3}
    >
      <Flex align="center" justify="between">
        <Text as="p" fontSize="sm" color="bpim-muted">
          全 {totalCount} 人中
        </Text>
        <Box textAlign="right">
          <Text fontSize="xs" color="bpim-muted">
            あなたの順位
          </Text>
          <Box
            fontFamily="mono"
            fontSize="lg"
            fontWeight="bold"
            color="bpim-text"
          >
            <Text color="bpim-primary">{selfRank}</Text>
            <Text ml={0.5} fontSize="xs">
              位
            </Text>
          </Box>
        </Box>
      </Flex>
    </Box>
  );
}
