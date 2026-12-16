import { Pencil, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OptimizationStep } from "@/types/bpi-optimizer";
import BpiChangeChips from "./BpiChangeChips";
import DifficultyBadge from "./DifficultyBadge";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const OptimizationStepCard = ({
  step,
  maxGain,
  onEdit,
  onRemove,
}: {
  step: OptimizationStep;
  maxGain: number;
  /** 指定すると曲名の右側にランク数字の代わりに編集・削除ボタンを出す（目標曲編集用） */
  onEdit?: () => void;
  onRemove?: () => void;
}) => {
  const { t } = useTranslation();
  const impactWidth = Math.min(100, (step.bpiGain / maxGain) * 100);

  return (
    <Flex asChild group direction="col" gap={3} p={4} transition="all">
      <DashCard>
        <Flex align="start" justify="between" gap={4}>
          <Flex gap={3} minW={0}>
            {onEdit || onRemove ? (
              <Flex shrink={0} align="start" gap={1}>
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onEdit}
                    aria-label={t("common.edit")}
                  >
                    <Box as={Pencil} h={3.5} w={3.5} />
                  </Button>
                )}
                {onRemove && (
                  <Box
                    asChild
                    color="bpim-muted"
                    _hover={{ color: "bpim-danger", bg: "bpim-danger/10" }}
                  >
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={onRemove}
                      aria-label={t("common.delete")}
                    >
                      <Box as={Trash2} h={3.5} w={3.5} />
                    </Button>
                  </Box>
                )}
              </Flex>
            ) : (
              <Flex
                h={10}
                w={10}
                rounded="xl"
                bg="bpim-bg"
                align="center"
                justify="center"
                shrink={0}
                border
                borderColor="bpim-border"
                fontWeight="black"
                color="bpim-muted"
                transition="colors"
              >
                {step.rank}
              </Flex>
            )}
            <Flex minW={0} direction="col" gap={1}>
              <Text
                as="h3"
                fontSize="sm"
                fontWeight="black"
                color="bpim-text"
                truncate
                leading="tight"
              >
                {step.title}
              </Text>
              <Flex align="center" gap={2}>
                <DifficultyBadge difficulty={step.difficulty} />
                {step.radarCategory && (
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-subtle"
                    px={2}
                    py={0.5}
                    bg="bpim-bg"
                    rounded="full"
                    border
                    borderColor="bpim-border"
                  >
                    {RADAR_LABELS[step.radarCategory]}
                  </Text>
                )}
                {step.isRadarStrength && (
                  <Box
                    asChild
                    bg="bpim-warning/15"
                    color="bpim-warning"
                    borderColor="bpim-warning/30"
                    fontSize="xs"
                    h={4}
                  >
                    <Badge>
                      <Box as={Star} h={2} w={2} mr={1} fill="bpim-warning" />{" "}
                      {t("optimizer.step.mightBeStrong")}
                    </Badge>
                  </Box>
                )}
              </Flex>
            </Flex>
          </Flex>

          <Box textAlign="right" shrink={0}>
            <Box fontSize="xs" fontWeight="black" color="bpim-primary">
              EX +{step.exScoreGap}
            </Box>
            <Box fontSize="xs" color="bpim-muted" fontWeight="bold">
              {t("optimizer.step.targetLabel")}: {step.toExScore}
            </Box>
          </Box>
        </Flex>

        <Flex direction="col" gap={1.5}>
          <Flex justify="between" align="end">
            <Text fontSize="xs" fontWeight="black" color="bpim-subtle">
              {t("optimizer.step.impact")}
            </Text>
            <Text
              fontSize="xs"
              fontFamily="mono"
              fontWeight="bold"
              color="bpim-primary"
            >
              +{step.bpiGain.toFixed(2)}
            </Text>
          </Flex>
          <Box
            h={1.5}
            w="full"
            bg="bpim-bg"
            rounded="full"
            overflow="hidden"
            border
            borderColor="bpim-border/50"
          >
            <Box
              h="full"
              bg="bpim-primary"
              transition="all"
              duration={1000}
              style={{ width: `${impactWidth}%` }}
            />
          </Box>
        </Flex>
        <Flex
          align="center"
          justify="between"
          pt={2}
          borderT
          borderColor="bpim-border/50"
        >
          <Flex direction="col" gap={1}>
            <Text
              fontSize="xs"
              fontWeight="black"
              color="bpim-subtle"
              leading="none"
            >
              {t("optimizer.step.bpiChange")}
            </Text>
            <Flex align="center" gap={2}>
              <BpiChangeChips fromBpi={step.fromBpi} toBpi={step.toBpi} />
              <Text fontSize="xs" fontWeight="bold" color="bpim-primary" ml={1}>
                (+{(step.toBpi - step.fromBpi).toFixed(1)})
              </Text>
            </Flex>
          </Flex>

          <Flex textAlign="right" direction="col" justify="end">
            <Text
              fontSize="xs"
              fontWeight="black"
              color="bpim-subtle"
              leading="none"
            >
              {t("optimizer.step.totalBpiAfter")}
            </Text>
            <Box
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
              fontFamily="mono"
              leading="tight"
              mt={1}
            >
              {step.cumulativeTotalBpi.toFixed(2)}
            </Box>
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default OptimizationStepCard;
