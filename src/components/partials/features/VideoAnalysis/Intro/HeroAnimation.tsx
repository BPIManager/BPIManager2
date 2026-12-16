import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

/** 1 枚あたりの秒数。globals.css の va-hero-* は 4 枚 × この秒数を 1 周として組んである */
const SLIDE = 4;
const SLIDES = ["chart", "marks", "timing", "measures"] as const;

/** 1 枚目: 落ちてくるノーツ。判定ラインまで、1 枚の時間の 6 割で落ちる */
const JUDGE_Y = 270;
const SCRATCH = { x: 176, w: 48 };
const KEY_W = 30;
const PLAY_RIGHT = SCRATCH.x + SCRATCH.w + KEY_W * 7;
const lane = (l: number) =>
  l === 0 ? SCRATCH : { x: SCRATCH.x + SCRATCH.w + (l - 1) * KEY_W, w: KEY_W };
/** [レーン（0 が皿）, 落ち始める時点（0〜1）, 取りこぼしなら判定とずれ] */
const NOTES: [number, number, [string, string]?][] = [
  [1, 0.0],
  [5, 0.05],
  [0, 0.1],
  [3, 0.16],
  [6, 0.24],
  [2, 0.3],
  [7, 0.36],
  [4, 0.44],
  [1, 0.52],
  [0, 0.58],
  [5, 0.64],
  [3, 0.72],
  [6, 0.85, ["GOOD", "SLOW +18ms"]],
  [2, 0.88],
];
/** 止める設定のときの位置（1 枚目が出た瞬間。取りこぼしたノーツは囲みが見える位置に置く） */
const stillNote = (at: number, miss: boolean): CSSProperties =>
  miss
    ? { transform: `translateY(${JUDGE_Y * 0.7}px)` }
    : at < 0.6
      ? { transform: `translateY(${(JUDGE_Y * at) / 0.6}px)` }
      : { transform: `translateY(${JUDGE_Y}px)`, opacity: 0 };

/** 2 枚目: 判定のずれ（ms、負が FAST）。遠いものは失点 */
const OFFSETS = [-6, 11, -14, 3, 24, -9, -38, 7, -2, 16, -21, 41, 5, -11, 9];
/** 小節ごとのグラフ: 棒の高さはその小節のノーツ数。下から、失点したノーツを判定の色で積む（poor は BAD・POOR、good は GREAT・GOOD） */
const MEASURES = [
  12, 16, 14, 18, 20, 16, 24, 22, 14, 18, 20, 26, 30, 24, 18, 16, 22, 26, 20,
  28, 32, 24, 18, 14,
].map((notes, i) => {
  const loss: Record<number, [number, number]> = {
    3: [1, 0],
    6: [2, 1],
    12: [3, 2],
    13: [1, 0],
    16: [2, 0],
    19: [3, 1],
    20: [2, 2],
    22: [1, 0],
  };
  const [good, poor] = loss[i] ?? [0, 0];
  return { notes, good, poor };
});
const MEASURE_BOX = { x0: 120, w: 400, base: 250, h: 170 };
/** 再生位置の線が 1 小節進む秒数（globals.css の vaHeroSweep と合わせる） */
const MEASURE_STEP = 0.115;

/** 4 枚目: 譜面（textage の 1 列ぶん × 3）。乱数は固定の種から作り、毎回同じ譜面にする */
const CHART = (() => {
  let s = 7;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  return [0, 1, 2].flatMap((col) =>
    Array.from({ length: 22 }, (_, i) => ({
      col,
      lane: Math.floor(rnd() * 8),
      y: 40 + ((i + rnd() * 0.6) / 22) * 220,
    })),
  );
})();
const MARKED = [5, 17, 30, 41, 58];
const CHART_COL = { x0: 150, gap: 120, scratch: 14, key: 10 };
const chartX = (col: number, l: number) =>
  CHART_COL.x0 +
  col * CHART_COL.gap +
  (l === 0 ? 0 : CHART_COL.scratch + (l - 1) * CHART_COL.key);

/** 枚の中の要素を、その枚が出てから順に出す */
const pop = (
  slide: (typeof SLIDES)[number],
  i: number,
  step = 0.12,
): CSSProperties => ({
  animationDelay: `${SLIDES.indexOf(slide) * SLIDE + 0.4 + i * step}s`,
});

function Field({ children }: { children: ReactNode }) {
  return (
    <Box asChild display="block" h="auto" w="full">
      <svg viewBox="0 0 640 320" aria-hidden>
        {children}
      </svg>
    </Box>
  );
}

function Marks() {
  return (
    <Field>
      <defs>
        <clipPath id="va-hero-field">
          <rect x="0" y="16" width="640" height={JUDGE_Y - 14} />
        </clipPath>
      </defs>
      <Box asChild fill="bpim-surface">
        <rect
          x={SCRATCH.x}
          y="16"
          width={PLAY_RIGHT - SCRATCH.x}
          height={JUDGE_Y - 16}
        />
      </Box>
      {Array.from({ length: 9 }, (_, i) => {
        const x = i === 0 ? SCRATCH.x : SCRATCH.x + SCRATCH.w + (i - 1) * KEY_W;
        return (
          <Box asChild key={i} stroke="bpim-border">
            <line x1={x} x2={x} y1="16" y2={JUDGE_Y} strokeWidth="1" />
          </Box>
        );
      })}
      <g clipPath="url(#va-hero-field)">
        {NOTES.map(([l, at, miss], i) => {
          const { x, w } = lane(l);
          return (
            <Box asChild key={i} fx="va-hero-note">
              <g
                style={{
                  ...stillNote(at, !!miss),
                  animationDelay: `${-at * SLIDE}s`,
                }}
              >
                <Box
                  asChild
                  fill={
                    l === 0
                      ? "bpim-muted"
                      : l % 2
                        ? "bpim-text"
                        : "bpim-primary"
                  }
                >
                  <rect x={x + 3} y="-8" width={w - 6} height="8" rx="1.5" />
                </Box>
                {miss && (
                  <>
                    <Box asChild stroke="bpim-warning">
                      <rect
                        x={x}
                        y="-14"
                        width={w}
                        height="20"
                        rx="3"
                        fill="none"
                        strokeWidth="2"
                      />
                    </Box>
                    <Box asChild fill="bpim-warning">
                      <text
                        x={PLAY_RIGHT + 10}
                        y="-6"
                        fontSize="13"
                        fontWeight="700"
                      >
                        {miss[0]}
                      </text>
                    </Box>
                    <Box asChild fill="bpim-muted">
                      <text x={PLAY_RIGHT + 10} y="10" fontSize="12">
                        {miss[1]}
                      </text>
                    </Box>
                  </>
                )}
              </g>
            </Box>
          );
        })}
      </g>
      <Box asChild fill="bpim-primary">
        <rect
          x={SCRATCH.x}
          y={JUDGE_Y}
          width={PLAY_RIGHT - SCRATCH.x}
          height="3"
        />
      </Box>
      <Box asChild stroke="bpim-border">
        <circle
          cx={SCRATCH.x + SCRATCH.w / 2}
          cy="296"
          r="14"
          fill="none"
          strokeWidth="1.5"
        />
      </Box>
      {[1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Box asChild key={k} fill={k % 2 ? "bpim-surface-2" : "bpim-border"}>
          <rect
            x={lane(k).x + 6}
            y={k % 2 ? 290 : 282}
            width={KEY_W - 12}
            height="16"
            rx="2"
          />
        </Box>
      ))}
    </Field>
  );
}

function Timing() {
  const cx = 320;
  return (
    <Field>
      <Box asChild fill="bpim-muted">
        <text x="120" y="112" fontSize="14">
          FAST
        </text>
      </Box>
      <Box asChild fill="bpim-muted">
        <text x="520" y="112" fontSize="14" textAnchor="end">
          SLOW
        </text>
      </Box>
      <Box asChild stroke="bpim-border">
        <line x1="120" x2="520" y1="160" y2="160" strokeWidth="1" />
      </Box>
      <Box asChild stroke="bpim-muted">
        <line x1={cx} x2={cx} y1="132" y2="188" strokeWidth="2" />
      </Box>
      {OFFSETS.map((d, i) => (
        <Box
          asChild
          key={i}
          fx="va-hero-pop"
          fill={Math.abs(d) > 30 ? "bpim-warning" : "bpim-primary"}
        >
          <rect
            x={cx + d * 4.2 - 1.5}
            y="140"
            width="3"
            height="40"
            rx="1"
            style={pop("timing", i, 0.18)}
          />
        </Box>
      ))}
      <Box asChild fill="bpim-subtle">
        <text x={cx} y="226" fontSize="12" textAnchor="middle">
          ±0ms
        </text>
      </Box>
    </Field>
  );
}

function Measures() {
  const { x0, w, base, h } = MEASURE_BOX;
  const bw = w / MEASURES.length;
  const unit = h / Math.max(...MEASURES.map((m) => m.notes));
  return (
    <Field>
      {MEASURES.map((m, i) => {
        const x = x0 + i * bw + 1.5;
        const style = pop("measures", i, MEASURE_STEP);
        let y = base;
        return (
          <g key={i}>
            <Box asChild fill="bpim-subtle" opacity={30}>
              <rect
                x={x}
                y={base - m.notes * unit}
                width={bw - 3}
                height={m.notes * unit}
              />
            </Box>
            <Box asChild fx="va-hero-pop" fill="bpim-subtle" opacity={70}>
              <rect
                x={x}
                y={base - m.notes * unit}
                width={bw - 3}
                height={m.notes * unit}
                style={style}
              />
            </Box>
            {(["poor", "good"] as const).map((k) => {
              const n = m[k];
              if (!n) return null;
              y -= n * unit;
              return (
                <Box
                  asChild
                  key={k}
                  fx="va-hero-pop"
                  fill={k === "poor" ? "bpim-danger" : "bpim-warning"}
                >
                  <rect
                    x={x}
                    y={y}
                    width={bw - 3}
                    height={n * unit}
                    style={style}
                  />
                </Box>
              );
            })}
          </g>
        );
      })}
      <Box asChild stroke="bpim-border">
        <line
          x1={x0}
          x2={x0 + w}
          y1={base + 0.5}
          y2={base + 0.5}
          strokeWidth="1"
        />
      </Box>
      {[1, 8, 16, 24].map((n) => (
        <Box asChild key={n} fill="bpim-subtle">
          <text
            x={x0 + (n - 0.5) * bw}
            y={base + 20}
            fontSize="11"
            textAnchor="middle"
          >
            {n}
          </text>
        </Box>
      ))}
      <Box asChild fx="va-hero-sweep" fill="bpim-text">
        <rect
          x={x0 - 1}
          y={base - h - 6}
          width="2"
          height={h + 10}
          style={{
            transform: `translateX(${w}px)`,
            animationDelay: `${SLIDES.indexOf("measures") * SLIDE}s`,
          }}
        />
      </Box>
    </Field>
  );
}

function Chart() {
  const colW = CHART_COL.scratch + CHART_COL.key * 7;
  return (
    <Field>
      {[0, 1, 2].map((c) => (
        <g key={c}>
          <Box asChild fill="bpim-surface">
            <rect x={chartX(c, 0)} y="30" width={colW} height="240" />
          </Box>
          {[0, 1, 2, 3, 4].map((m) => (
            <Box asChild key={m} stroke="bpim-border">
              <line
                x1={chartX(c, 0)}
                x2={chartX(c, 0) + colW}
                y1={30 + m * 60}
                y2={30 + m * 60}
                strokeWidth="1"
              />
            </Box>
          ))}
        </g>
      ))}
      {CHART.map((n, i) => (
        <Box
          asChild
          key={i}
          fill={
            n.lane === 0
              ? "bpim-muted"
              : n.lane % 2
                ? "bpim-text"
                : "bpim-primary"
          }
        >
          <rect
            x={chartX(n.col, n.lane) + 1}
            y={n.y}
            width={(n.lane === 0 ? CHART_COL.scratch : CHART_COL.key) - 2}
            height="3"
          />
        </Box>
      ))}
      {MARKED.map((idx, i) => {
        const n = CHART[idx]!;
        const w = n.lane === 0 ? CHART_COL.scratch : CHART_COL.key;
        return (
          <Box asChild key={idx} fx="va-hero-pop" stroke="bpim-warning">
            <rect
              x={chartX(n.col, n.lane) - 2}
              y={n.y - 4}
              width={w + 2}
              height="11"
              rx="2"
              fill="none"
              strokeWidth="2"
              style={pop("chart", i, 0.35)}
            />
          </Box>
        );
      })}
    </Field>
  );
}

const SCENES = {
  marks: Marks,
  timing: Timing,
  measures: Measures,
  chart: Chart,
};

/**
 * 読み込む前の画面の右上に置く、解析のイメージ。4 枚を順に出し、それぞれ何を示すかを添える。
 * 動きを減らす設定では、4 枚を並べて止めて見せる
 */
export default function HeroAnimation() {
  const { t } = useTranslation();
  return (
    <Flex
      as="figure"
      aria-label={t("videoAnalysis.intro.illustration")}
      minW={0}
      direction="col"
      gap={3}
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg"
      p={4}
    >
      <Grid fx="va-hero-progress" cols={4} gap={1.5} aria-hidden>
        {SLIDES.map((s, i) => (
          <Text
            key={s}
            h={0.5}
            overflow="hidden"
            rounded="full"
            bg="bpim-border"
          >
            <Text
              fx="va-hero-progress-bar"
              display="block"
              h="full"
              origin="left"
              bg="bpim-primary"
              style={{ animationDelay: `${i * SLIDE}s` }}
            />
          </Text>
        ))}
      </Grid>
      <Box fx="va-hero-slides">
        {SLIDES.map((s, i) => {
          const Scene = SCENES[s];
          return (
            <Flex
              key={s}
              fx="va-hero-slide"
              minW={0}
              direction="col"
              gap={2}
              style={{ animationDelay: `${i * SLIDE}s` }}
            >
              <Scene />
              <Flex
                as="p"
                fx="va-hero-caption"
                align="baseline"
                gap={3}
                fontSize="sm"
                fontWeight="bold"
                textWrap="balance"
                style={{ animationDelay: `${i * SLIDE + 0.2}s` }}
              >
                <Text
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="normal"
                  color="bpim-subtle"
                  tabularNums
                >
                  {i + 1}/{SLIDES.length}
                </Text>
                <span>
                  {t(`videoAnalysis.intro.slide.${s}` as TranslationKey)}
                </span>
              </Flex>
            </Flex>
          );
        })}
      </Box>
    </Flex>
  );
}
