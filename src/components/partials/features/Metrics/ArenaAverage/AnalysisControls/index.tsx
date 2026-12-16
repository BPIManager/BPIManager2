import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const AnalysisControls = ({
  version,
  onVersionChange,
  rank,
  onRankChange,
  level,
  onLevelChange,
}: {
  version: string;
  onVersionChange: (v: string) => void;
  rank: string;
  onRankChange: (r: string) => void;
  level: string;
  onLevelChange: (l: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Box asChild p={4}>
      <DashCard>
        <Grid cols={{ base: 1, sm: 3 }} gap={4}>
          <Flex direction="col" gap={2}>
            <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
              Version
            </Text>
            <Select value={version} onValueChange={onVersionChange}>
              <Box
                asChild
                h={9}
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                fontSize="xs"
                color="bpim-text"
                _focus={{ ringColor: "blue-500" }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box asChild borderColor="bpim-border" bg="bpim-bg">
                <SelectContent>
                  {versionsNonDisabledCollection.map((v) => (
                    <Box asChild key={v.value} fontSize="xs">
                      <SelectItem value={v.value}>{v.label}</SelectItem>
                    </Box>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>

          <Flex direction="col" gap={2}>
            <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
              {t("page.arenaAverage.rank")}
            </Text>
            <Select value={rank} onValueChange={onRankChange}>
              <Box
                asChild
                h={9}
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                fontSize="sm"
                fontWeight="bold"
                color="bpim-text"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box asChild borderColor="bpim-border" bg="bpim-bg">
                <SelectContent>
                  {A_RANKS.map((r) => (
                    <Box asChild key={r} fontSize="sm" fontWeight="bold">
                      <SelectItem value={r}>{r}</SelectItem>
                    </Box>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>

          <Flex direction="col" gap={2}>
            <Text fontSize="2xs" fontWeight="black" color="bpim-muted" px={1}>
              Level
            </Text>
            <Flex asChild h={9} align="center" gap={8}>
              <RadioGroup value={level} onValueChange={onLevelChange}>
                {["11", "12"].map((lv) => (
                  <Flex key={lv} align="center" gap={2}>
                    <Box asChild borderColor="bpim-primary">
                      <RadioGroupItem value={lv} id={`analysis-lv-${lv}`} />
                    </Box>
                    <Box
                      asChild
                      cursor="pointer"
                      fontSize="sm"
                      fontWeight="bold"
                      color="bpim-text"
                    >
                      <Label htmlFor={`analysis-lv-${lv}`}>☆{lv}</Label>
                    </Box>
                  </Flex>
                ))}
              </RadioGroup>
            </Flex>
          </Flex>
        </Grid>
      </DashCard>
    </Box>
  );
};

export default AnalysisControls;
