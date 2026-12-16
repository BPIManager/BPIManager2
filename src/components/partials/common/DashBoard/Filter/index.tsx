import {
  IIDX_LEVELS,
  IIDX_DIFFICULTIES,
} from "@/constants/iidx/bpiDifficulties";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const DashBoardFilter = ({ withCompare }: { withCompare?: boolean }) => {
  const { t } = useTranslation();
  const {
    levels,
    diffs,
    version,
    compareVersion,
    toggleLevel,
    toggleDiff,
    setVersion,
    setCompareVersion,
  } = useStatsFilter();

  return (
    <Box asChild p={4}>
      <DashCard>
        <Flex
          direction={{ base: "col", lg: "row" }}
          align={{ base: "start", lg: "center" }}
          gap={2}
        >
          <Flex
            w={{ base: "full", lg: "auto" }}
            direction="col"
            gap={2}
            minW={{ lg: 60 }}
          >
            <Text
              fontSize={{ base: "2xs", md: "xs" }}
              fontWeight="bold"
              color="bpim-muted"
            >
              VERSION
            </Text>
            <Select value={version} onValueChange={(val) => setVersion(val)}>
              <Box
                asChild
                h={8}
                w="full"
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                fontSize="xs"
                _hover={{ bg: "bpim-overlay" }}
                _focus={{ ring: 0 }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select version" />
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

          {withCompare && (
            <Flex
              w={{ base: "full", lg: "auto" }}
              direction="col"
              gap={2}
              minW={{ lg: 60 }}
            >
              <Text
                fontSize={{ base: "2xs", md: "xs" }}
                fontWeight="bold"
                color="bpim-muted"
              >
                COMPARE
              </Text>
              <Select
                value={compareVersion}
                onValueChange={(val) =>
                  setCompareVersion(val === "_none" ? "" : val)
                }
              >
                <Box
                  asChild
                  h={8}
                  w="full"
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  fontSize="xs"
                  _hover={{ bg: "bpim-overlay" }}
                  _focus={{ ring: 0 }}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={t("dashboard.filter.noCompare")}
                    />
                  </SelectTrigger>
                </Box>
                <Box asChild borderColor="bpim-border" bg="bpim-bg">
                  <SelectContent>
                    <Box asChild fontSize="xs" color="bpim-muted">
                      <SelectItem value="_none">
                        {t("dashboard.filter.noCompare")}
                      </SelectItem>
                    </Box>
                    {versionsNonDisabledCollection
                      .filter((v) => v.value !== version)
                      .map((v) => (
                        <Box asChild key={v.value} fontSize="xs">
                          <SelectItem value={v.value}>{v.label}</SelectItem>
                        </Box>
                      ))}
                  </SelectContent>
                </Box>
              </Select>
            </Flex>
          )}

          <Flex w="full" direction="col" gap={2}>
            <Text
              fontSize={{ base: "2xs", md: "xs" }}
              fontWeight="bold"
              color="bpim-muted"
            >
              LEVEL
            </Text>
            <Flex h={8} align="center" wrap="wrap" gapX={4} gapY={2}>
              {IIDX_LEVELS.map((l) => (
                <Flex key={l} align="center" gap={2}>
                  <Box
                    asChild
                    h={4}
                    w={4}
                    borderColor="bpim-border"
                    _checked={{ bg: "bpim-primary" }}
                  >
                    <Checkbox
                      id={`level-${l}`}
                      checked={levels.includes(l)}
                      onCheckedChange={() => toggleLevel(l)}
                    />
                  </Box>
                  <Box
                    asChild
                    cursor="pointer"
                    fontSize={{ base: "xs", md: "sm" }}
                    fontWeight="medium"
                    leading="none"
                    color="bpim-text"
                  >
                    <Label htmlFor={`level-${l}`}>☆{l}</Label>
                  </Box>
                </Flex>
              ))}
            </Flex>
          </Flex>

          <Flex w="full" direction="col" gap={2}>
            <Text
              fontSize={{ base: "2xs", md: "xs" }}
              fontWeight="bold"
              color="bpim-muted"
            >
              DIFFICULTY
            </Text>
            <Flex h={8} align="center" wrap="wrap" gapX={4} gapY={2}>
              {IIDX_DIFFICULTIES.map((d) => (
                <Flex key={d} align="center" gap={2}>
                  <Box
                    asChild
                    h={4}
                    w={4}
                    borderColor="bpim-border"
                    _checked={{ bg: "bpim-primary" }}
                  >
                    <Checkbox
                      id={`diff-${d}`}
                      checked={diffs.includes(d)}
                      onCheckedChange={() => toggleDiff(d)}
                    />
                  </Box>
                  <Box
                    asChild
                    cursor="pointer"
                    fontSize={{ base: "xs", md: "sm" }}
                    fontWeight="medium"
                    leading="none"
                    color="bpim-text"
                  >
                    <Label htmlFor={`diff-${d}`}>
                      {d.slice(0, 1).toUpperCase()}
                    </Label>
                  </Box>
                </Flex>
              ))}
            </Flex>
          </Flex>
        </Flex>
      </DashCard>
    </Box>
  );
};

export { DashBoardFilter };
