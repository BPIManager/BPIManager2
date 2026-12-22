import { useId, type ReactNode, type Ref } from "react";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { RECOMMENDED_OPTION_LEVELS } from "@/hooks/songs/useRecommendedOptionsFilter";
import type { TranslationKey } from "@/lib/i18n/translations";
import {
  PLAY_OPTIONS,
  type PlayOption,
  type PlayOptionResult,
} from "@/types/songs/playOptions";
import type {
  OptionReason,
  RecommendedOptionSong,
} from "@/types/songs/recommendedOptions";
import { formatTopRatio } from "@/utils/songs/patternUtils";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import LevelCheckboxes from "@/components/partials/common/Songs/LevelCheckboxes";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import HelpTooltip, {
  HelpSection,
} from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
import SongInfoRow, {
  SongInfoLine,
  SongInfoTag,
} from "@/components/ui/complex/iidx/song-info-row/song-info-row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

interface RecommendedOptionsFilterProps {
  option: PlayOption;
  levels: readonly number[];
  difficulties: readonly string[];
  onOption: (option: PlayOption) => void;
  onToggleLevel: (level: number) => void;
  onToggleDifficulty: (difficulty: string) => void;
}

/** オプション・レベル・難易度・プレーサイドの絞り込み */
export function RecommendedOptionsFilter({
  option,
  levels,
  difficulties,
  onOption,
  onToggleLevel,
  onToggleDifficulty,
}: RecommendedOptionsFilterProps) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <Flex asChild direction="col" gap={3}>
      <DashCard padding="md">
        <Flex align="start" justify="between" gap={2}>
          <Flex
            wrap="wrap"
            gap={1.5}
            role="group"
            aria-label={t("songDetail.pattern.option")}
          >
            {PLAY_OPTIONS.map((o) => (
              <ToggleChip
                key={o}
                appearance="choice"
                pressed={o === option}
                onClick={() => onOption(o)}
              >
                {o}
              </ToggleChip>
            ))}
          </Flex>
          <HelpTooltip align="right">
            <HelpSection title={t("recommendedOptions.help.laneTitle")}>
              <p>{t("recommendedOptions.help.lane")}</p>
            </HelpSection>
            <HelpSection title={t("recommendedOptions.help.gainTitle")}>
              <p>{t("recommendedOptions.help.gain")}</p>
            </HelpSection>
            <HelpSection title="S-RANDOM">
              <p>{t("recommendedOptions.help.sRandom")}</p>
            </HelpSection>
          </HelpTooltip>
        </Flex>
        <Flex wrap="wrap" align="end" gapX={6} gapY={3}>
          <FilterField label={t("filter.label.level")}>
            <LevelCheckboxes
              levels={RECOMMENDED_OPTION_LEVELS}
              selected={levels}
              onToggle={onToggleLevel}
            />
          </FilterField>
          <FilterField label={t("filter.label.difficulty")}>
            <Surface
              display="flex"
              variant="outline"
              padding="sm"
              w="fit"
              align="center"
              gap={4}
            >
              {IIDX_DIFFICULTIES.map((d) => (
                <Flex key={d} align="center" gap={2}>
                  <Box asChild h={4} w={4}>
                    <Checkbox
                      id={`${id}-${d}`}
                      checked={difficulties.includes(d)}
                      onCheckedChange={() => onToggleDifficulty(d)}
                    />
                  </Box>
                  <Box
                    asChild
                    cursor="pointer"
                    textStyle="bodyStrong"
                    tone="default"
                  >
                    <Label htmlFor={`${id}-${d}`}>{d.charAt(0)}</Label>
                  </Box>
                </Flex>
              ))}
            </Surface>
          </FilterField>
          <PlaySideToggle />
        </Flex>
      </DashCard>
    </Flex>
  );
}

const signed = (ex: number) =>
  `${ex < 0 ? "−" : "+"}${Math.round(Math.abs(ex))}`;

/** 良し悪しの理由を 1 つずつ札で並べる */
function Reasons({ reasons }: { reasons: OptionReason[] }) {
  const { t, tFormat } = useTranslation();
  const [side] = usePlaySide();
  // 皿から遠い 2 鍵。2P は左右が逆になる
  const keys = tFormat("recommendedOptions.keys", {
    keys: side === "1P" ? "6・7" : "1・2",
  });
  return reasons.map(({ rule, ex }) => {
    const key: TranslationKey = `recommendedOptions.${rule}.${ex < 0 ? "bad" : "good"}`;
    return (
      <SongInfoTag key={rule}>
        {rule === "trill67" ? tFormat(key, { keys }) : t(key)} {signed(ex)}
      </SongInfoTag>
    );
  });
}

/** 1 つのオプションの、出る並びの良さ */
function OptionValue({
  result,
  selected,
}: {
  result: PlayOptionResult;
  selected: boolean;
}) {
  const { tFormat } = useTranslation();
  if ("tier" in result) return null;
  const value =
    "topRatio" in result
      ? tFormat("songDetail.playOption.top", {
          value: formatTopRatio(result.topRatio),
        })
      : tFormat("songDetail.playOption.hit", {
          value: Math.round(result.hitRate * 100),
        });
  return (
    <Text
      tone={selected ? "default" : "muted"}
      textStyle={selected ? "strong" : undefined}
      whitespace="nowrap"
      mr={1}
    >
      {result.option} <Text numeric>{value}</Text>
    </Text>
  );
}

/** すすめる譜面の 1 行。理由と、オプションごとの並びの良さ */
export function RecommendedOptionRow({
  song,
  option,
  onOpen,
}: {
  song: RecommendedOptionSong;
  option: PlayOption;
  onOpen: () => void;
}) {
  const { t, tFormat } = useTranslation();
  const { sRandom, gain } = song;
  const hasGain = gain !== null && Math.round(gain) > 0;
  return (
    <li>
      <SongInfoRow
        type="button"
        onClick={onOpen}
        title={song.title}
        difficulty={song.difficulty}
        difficultyLevel={song.difficultyLevel}
        notes={song.notes}
        bpm={song.bpm}
        footer={
          <>
            {sRandom && (
              <SongInfoLine label={t("recommendedOptions.reason")}>
                <SongInfoTag>
                  {tFormat("recommendedOptions.bursts", {
                    count: sRandom.bursts,
                  })}
                </SongInfoTag>
                <SongInfoTag>
                  {tFormat("recommendedOptions.scratch", {
                    value: sRandom.scratch,
                  })}
                </SongInfoTag>
              </SongInfoLine>
            )}
            {song.reasons.length > 0 && (
              <SongInfoLine
                label={t(
                  option === "RANDOM"
                    ? "recommendedOptions.reasonFixed"
                    : "recommendedOptions.reason",
                )}
              >
                <Reasons reasons={song.reasons} />
              </SongInfoLine>
            )}
            {!sRandom && (
              <SongInfoLine label={t("recommendedOptions.compare")}>
                {song.options.map((r) => (
                  <OptionValue
                    key={r.option}
                    result={r}
                    selected={r.option === option}
                  />
                ))}
              </SongInfoLine>
            )}
            {song.ties.length > 0 && (
              <SongInfoLine label={t("recommendedOptions.ties")}>
                <Text tone="default">{song.ties.join("・")}</Text>
              </SongInfoLine>
            )}
          </>
        }
        trailing={
          (sRandom || hasGain) && (
            <Text textStyle="heading" tone="primary" numeric whitespace="nowrap">
              {sRandom
                ? tFormat("songDetail.playOption.tier", { tier: sRandom.tier })
                : tFormat("recommendedOptions.gain", {
                    value: Math.round(gain!),
                  })}
            </Text>
          )
        }
      />
    </li>
  );
}

/** 件数と、S-RANDOM のときだけ難易度表を開くボタン */
export function ListSummary({
  total,
  onOpenTable,
}: {
  total: number;
  onOpenTable?: () => void;
}) {
  const { t, tFormat } = useTranslation();
  return (
    <Flex align="center" justify="between" gap={2} minH={8}>
      <Text textStyle="body" tone="muted" numeric>
        {tFormat("recommendedOptions.count", { count: total })}
      </Text>
      {onOpenTable && (
        <Button type="button" variant="outline" size="sm" onClick={onOpenTable}>
          {t("sRandomTable.title")}
        </Button>
      )}
    </Flex>
  );
}

export const Message = ({ children }: { children: ReactNode }) => (
  <Text as="p" padY="3xl" textAlign="center" textStyle="lead" tone="muted">
    {children}
  </Text>
);

/** 一覧の末尾。画面に入ると続きを読む */
export const ListEnd = ({ ref }: { ref: Ref<HTMLDivElement> }) => (
  <Flex ref={ref} justify="center" padY="lg">
    <LoadingSpinner size="md" />
  </Flex>
);
