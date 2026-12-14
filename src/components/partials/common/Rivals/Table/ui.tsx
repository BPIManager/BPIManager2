"use client";

import { Fragment } from "react";

import { SongWithRival, TargetComparison } from "@/types/songs/score";
import { cn } from "@/lib/utils";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { clickableProps } from "@/utils/common/clickableProps";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

const f = (val: number | null | undefined, p?: number) => {
  if (val === null || val === undefined || !Number.isFinite(val)) return "---";
  return p !== undefined ? val.toFixed(p) : val.toString();
};

const SongInfo = ({ song }: { song: SongWithRival }) => (
  <Stack gap="xs" align="start" minWidth="0" fullWidth>
    <Text width="full" as="h3" variant="strong" leading="tight" truncate>
      {song.title}
    </Text>
    <Inline gap="md" align="center">
      <div
        className={cn(
          "w-8 h-4.5 flex items-center justify-center rounded-sm",
          diffColors[song.difficulty] || "bg-bpim-surface-2",
        )}
      >
        <Text
          variant="inherit"
          size="11px"
          weight="bold"
          color="white"
          leading="none"
        >
          {song.difficultyLevel}
        </Text>
      </div>
      <Text variant="muted-strong-small" leading="none">
        {song.difficulty.charAt(0)}
      </Text>
    </Inline>
  </Stack>
);

interface DiffBoxProps {
  exDiff: number | null;
  bpiDiff: number | null;
  isMobile?: boolean;
}

const DiffBox = ({ exDiff, bpiDiff, isMobile }: DiffBoxProps) => {
  const hasDiff = exDiff !== null && Number.isFinite(exDiff);
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-0 transition-opacity",
        !hasDiff && "opacity-10",
      )}
    >
      <Text
        variant="inherit"
        size="8px"
        weight="bold"
        color="subtle"
        tracking="tighter"
        transform="uppercase"
      >
        DIFF
      </Text>
      <Text
        variant="inherit"
        as="span"
        className={cn(
          "font-bold leading-none",
          isMobile ? "text-[11px]" : "text-xs",
          (exDiff ?? 0) > 0
            ? "text-bpim-success"
            : (exDiff ?? 0) < 0
              ? "text-bpim-danger"
              : "text-bpim-muted",
        )}
      >
        {(exDiff ?? 0) > 0 ? `+${exDiff}` : (exDiff ?? "---")}
      </Text>
      <Text
        variant="inherit"
        as="span"
        className={cn(
          "text-[10px] font-bold leading-none mt-0.5",
          (bpiDiff ?? 0) > 0
            ? "text-green-300"
            : (bpiDiff ?? 0) < 0
              ? "text-red-300"
              : "text-bpim-subtle",
        )}
      >
        {(bpiDiff ?? 0) > 0
          ? `+${bpiDiff!.toFixed(2)}`
          : (bpiDiff?.toFixed(2) ?? "---")}
      </Text>
    </div>
  );
};

interface ScoreBoxProps {
  label: string;
  ex: number | null;
  bpi: number | null;
  clearState: string | null;
  colorClass?: TextColor;
  isRival?: boolean;
}

const ScoreBox = ({
  label,
  ex,
  bpi,
  clearState,
  colorClass,
  isRival,
}: ScoreBoxProps) => {
  const lampClass = getLampClass(clearState);
  return (
    <div
      className={cn(
        "relative flex flex-col justify-center px-5",
        isRival ? "bg-bpim-bg/40 items-start" : "items-end",
      )}
    >
      <div
        className={cn(
          "absolute top-0 bottom-0 w-0.75",
          isRival ? "left-0" : "right-0",
          lampClass,
        )}
      />

      <Text
        as="span"
        variant="inherit"
        size="9px"
        weight="bold"
        marginBottom="xs"
        color={colorClass}
      >
        {label}
      </Text>
      <Inline textFamily="mono" gap="xl" align="baseline">
        <div
          className={cn("flex flex-col", isRival ? "items-start" : "items-end")}
        >
          <Text
            variant="inherit"
            size="8px"
            color="muted"
            transform="uppercase"
          >
            EX
          </Text>
          <Text variant="strong" leading="none">
            {f(ex)}
          </Text>
        </div>
        <div
          className={cn("flex flex-col", isRival ? "items-start" : "items-end")}
        >
          <Text
            variant="inherit"
            size="8px"
            color="muted"
            transform="uppercase"
          >
            BPI
          </Text>
          <Text variant="strong" leading="none">
            {f(bpi, 2)}
          </Text>
        </div>
      </Inline>
    </div>
  );
};

interface MobileScoreViewProps {
  label: string;
  ex: number | null;
  bpi: number | null;
  clearState: string | null;
  align?: string;
}

const MobileScoreView = ({
  label,
  ex,
  bpi,
  clearState,
  align,
}: MobileScoreViewProps) => {
  const lampClass = getLampClass(clearState);
  return (
    <div
      className={cn(
        "flex flex-col gap-1 flex-1 min-w-0",
        align === "end" ? "items-end" : "items-start",
      )}
    >
      <Inline gap="md" align="center">
        <div className={cn("w-0.75 h-2.5 rounded-full", lampClass)} />
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "text-[10px] font-bold",
            label === "YOU" ? "text-bpim-primary" : "text-bpim-warning",
          )}
        >
          {label}
        </Text>
      </Inline>
      <div
        className={cn(
          "flex flex-col",
          align === "end" ? "items-end" : "items-start",
        )}
      >
        <Text variant="strong" leading="none" family="mono">
          {f(ex)}
        </Text>
        <Text variant="caption" family="mono" marginTop="micro">
          {f(bpi, 1)}
        </Text>
      </div>
    </div>
  );
};

const DESKTOP_YOU_COL = "140px";
const DESKTOP_TARGET_COLS = "100px 140px";
const MOBILE_TARGET_COLS = "80px minmax(0,1fr)";

/** ターゲット数に応じた、行の最小幅(px)。これより画面が狭いと呼び出し側で横スクロールさせる */
export const rivalRowMinWidth = (targetCount: number) => ({
  desktop: 180 + 140 + 240 * targetCount,
  mobile: 120 + 120 * targetCount + 80 * targetCount,
});

const RivalSongItem = ({
  song,
  onClick,
  labels,
}: {
  song: SongWithRival;
  onClick: () => void;
  /** 複数ターゲット比較時の各ターゲット名（2件以上で RIVAL1, RIVAL2... 表示になる） */
  labels?: string[];
}) => {
  const isMulti = !!labels && labels.length > 1 && !!song.targets;
  const comparisons: TargetComparison[] = isMulti
    ? song.targets!
    : [{ rival: song.rival, exDiff: song.exDiff, bpiDiff: song.bpiDiff }];
  const labelOf = (i: number) => (isMulti ? `RIVAL${i + 1}` : "RIVAL");
  const desktopCols = `minmax(180px,1fr) ${DESKTOP_YOU_COL}${comparisons.map(() => ` ${DESKTOP_TARGET_COLS}`).join("")}`;
  const mobileCols = `minmax(0,1fr)${comparisons.map(() => ` ${MOBILE_TARGET_COLS}`).join("")}`;

  return (
    <div
      {...clickableProps(onClick)}
      className="group relative w-full cursor-pointer border-b border-bpim-border bg-bpim-surface transition-colors hover:bg-bpim-overlay/50"
    >
      <div
        className="hidden lg:grid h-17 items-stretch"
        style={{ gridTemplateColumns: desktopCols }}
      >
        <Inline gap="none" align="center" paddingX="xl" minWidth="0">
          <SongInfo song={song} />
        </Inline>
        <ScoreBox
          label="YOU"
          ex={song.exScore}
          bpi={song.bpi ?? null}
          clearState={song.clearState}
          colorClass="primary"
        />
        {comparisons.map((c, i) => (
          <Fragment key={i}>
            <DiffBox exDiff={c.exDiff ?? null} bpiDiff={c.bpiDiff ?? null} />
            <ScoreBox
              label={labelOf(i)}
              ex={c.rival?.exScore ?? null}
              bpi={c.rival?.bpi ?? null}
              clearState={c.rival?.clearState ?? null}
              colorClass="warning"
              isRival
            />
          </Fragment>
        ))}
      </div>

      <Stack lgDisplay="hidden" gap="none" paddingY="xl" paddingX="lg">
        <Text as="div" variant="inherit" marginBottom="lg">
          <SongInfo song={song} />
        </Text>
        <Grid
          style={{ gridTemplateColumns: mobileCols }}
          gap="md"
          align="center"
        >
          <MobileScoreView
            label="YOU"
            ex={song.exScore}
            bpi={song.bpi ?? null}
            clearState={song.clearState}
            align="start"
          />
          {comparisons.map((c, i) => (
            <Fragment key={i}>
              <DiffBox
                exDiff={c.exDiff ?? null}
                bpiDiff={c.bpiDiff ?? null}
                isMobile
              />
              <MobileScoreView
                label={labelOf(i)}
                ex={c.rival?.exScore ?? null}
                bpi={c.rival?.bpi ?? null}
                clearState={c.rival?.clearState ?? null}
                align="end"
              />
            </Fragment>
          ))}
        </Grid>
      </Stack>
    </div>
  );
};

export default RivalSongItem;
