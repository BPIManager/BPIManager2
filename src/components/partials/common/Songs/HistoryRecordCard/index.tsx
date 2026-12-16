import dayjs from "@/lib/dayjs";
import { Badge } from "@/components/ui/badge";
import { Crown, TrendingUp, Calendar, AlertCircle } from "lucide-react";
import type { Score } from "@/types/db";
import { getDJRank } from "@/utils/songs/djRank";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { USE_OPTION_CHOICES } from "@/schemas/scores/useOption";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 使用オプションが未設定のときの、選択肢の値 */
const UNSET = "unset";

/** 使用オプション。選べるとき（自分の記録）は選択、そうでなければ値があるときだけ出す（#708） */
const UseOptionField = ({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange?: (v: string | null) => void;
}) => {
  if (!onChange)
    return value ? (
      <Text
        fontFamily="mono"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        {value}
      </Text>
    ) : null;
  // 読み取った値が選択肢に無い（DP の組など）ときは、その値も選べるようにする
  const choices: readonly string[] =
    value && !USE_OPTION_CHOICES.includes(value as never)
      ? [...USE_OPTION_CHOICES, value]
      : USE_OPTION_CHOICES;
  return (
    <Select
      value={value ?? UNSET}
      onValueChange={(v) => onChange(v === UNSET ? null : v)}
    >
      <Box
        asChild
        h={5}
        w={24}
        px={1.5}
        py={0}
        fontSize="2xs"
        fontWeight="bold"
      >
        <SelectTrigger aria-label="使用オプション">
          <SelectValue />
        </SelectTrigger>
      </Box>
      <SelectContent>
        <Box asChild fontSize="xs" color="bpim-muted">
          <SelectItem value={UNSET}>オプション未設定</SelectItem>
        </Box>
        {choices.map((c) => (
          <Box asChild key={c} fontSize="xs">
            <SelectItem value={c}>{c}</SelectItem>
          </Box>
        ))}
      </SelectContent>
    </Select>
  );
};

const djRankText = (
  mode: "current" | "next",
  exScore: number,
  maxScore: number,
) =>
  `${getDJRank(exScore, maxScore, { mode, output: "label" })}${getDJRank(exScore, maxScore, { mode, output: "value" })}`;

const HistoryRecordCard = ({
  record,
  scoreDiff,
  isGlobalBest,
  notes,
  maxScore,
  onUseOptionChange,
}: {
  record: Score;
  /** 渡されたとき（自分の記録）だけ、使用オプションを選べる。選んだら呼ぶ */
  onUseOptionChange?: (useOption: string | null) => void;
  scoreDiff: number | null;
  isGlobalBest: boolean;
  /** 理論値(notes*2)。渡された場合のみDJランク表記(例: AAA+12 / MAX-34)を出す */
  maxScore?: number;
  /** 全難易度スコア(BPI未計算)の場合に渡す。渡された場合はBPIの代わりにnotes基準の%を表示する */
  notes?: number;
}) => {
  const scoreColor = isGlobalBest ? "text-bpim-warning" : "text-bpim-text";

  return (
    <Flex
      group
      position="relative"
      direction="col"
      gap={2}
      rounded="lg"
      borderL={3}
      bg="bpim-surface-2/60"
      p={3}
      transition="colors"
      borderColor={isGlobalBest ? "yellow-500" : "bpim-border"}
      shadow={isGlobalBest ? "[0_0_15px_rgba(234,179,8,0.1)]" : undefined}
      _hover={{ bg: "bpim-overlay" }}
    >
      <Flex align="center" justify="between">
        <Flex align="center" gap={1.5} color="bpim-muted">
          <Box as={Calendar} h={3} w={3} />
          <Text fontFamily="mono" fontSize="2xs" fontWeight="bold">
            {dayjs(record.lastPlayed).tz().format("YYYY/MM/DD HH:mm")}
          </Text>
          <UseOptionField
            value={record.useOption}
            onChange={onUseOptionChange}
          />
        </Flex>
        <Flex align="center" gap={2}>
          {scoreDiff !== null && scoreDiff > 0 && (
            <Box
              asChild
              h={4}
              bg="green-500/10"
              color="bpim-success"
              borderColor="green-500/20"
              px={1.5}
              fontSize="2xs"
              fontWeight="bold"
            >
              <Badge variant="secondary">
                <Box as={TrendingUp} mr={0.5} h={2.5} w={2.5} />+{scoreDiff}
              </Badge>
            </Box>
          )}
          {isGlobalBest && (
            <Box
              asChild
              h={4}
              bg="bpim-warning"
              px={1.5}
              fontSize="2xs"
              fontWeight="black"
              borderStyle="none"
            >
              <Badge>
                <Box as={Crown} mr={0.5} h={2.5} w={2.5} />
                BEST
              </Badge>
            </Box>
          )}
        </Flex>
      </Flex>

      <Flex align="end" justify="between">
        <Flex direction="col" gap={0}>
          <Text
            fontFamily="mono"
            fontSize="lg"
            fontWeight="black"
            leading="none"
            className={scoreColor}
          >
            {record.exScore}
          </Text>
          {notes != null ? (
            <Text
              fontFamily="mono"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
              mt={0.5}
            >
              {((record.exScore / (notes * 2)) * 100).toFixed(1)}%{"  "}
              {record.clearState || "NO PLAY"}
            </Text>
          ) : (
            <Text
              fontFamily="mono"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              BPI: {(record.bpi || -15).toFixed(2)}
            </Text>
          )}
          {maxScore != null && maxScore > 0 && (
            <Text
              fontFamily="mono"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {djRankText("current", record.exScore, maxScore)} /{" "}
              {djRankText("next", record.exScore, maxScore)}
            </Text>
          )}
        </Flex>

        <Flex direction="col" align="end" gap={0.5}>
          {notes != null ? (
            record.missCount !== null && (
              <Flex align="center" gap={1}>
                <Box as={AlertCircle} h={2.5} w={2.5} color="bpim-danger" />
                <Text
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="bold"
                  color={
                    record.missCount === 0 ? "bpim-success" : "bpim-danger"
                  }
                >
                  MISS: {record.missCount}
                </Text>
              </Flex>
            )
          ) : (
            <>
              <Text fontSize="2xs" fontWeight="black" color="bpim-text">
                {record.clearState || "NO PLAY"}
              </Text>
              {record.missCount !== null && (
                <Text
                  fontFamily="mono"
                  fontSize="2xs"
                  fontWeight="bold"
                  color="bpim-danger/80"
                >
                  MISS: {record.missCount}
                </Text>
              )}
            </>
          )}
        </Flex>
      </Flex>
    </Flex>
  );
};

export default HistoryRecordCard;
