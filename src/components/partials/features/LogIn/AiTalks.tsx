import type { CSSProperties, ReactNode } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { Rich } from "./parts";
import styles from "./ai.module.css";

/** 道具を使い始めてから、終わりの印に変わるまでの秒数 */
const TOOL_SECONDS = 0.7;

interface BarRow {
  label: string;
  value: string;
  /** 塗る幅と、左端からの位置（%） */
  width: number;
  offset?: number;
  color: string;
  mine?: boolean;
}

const OTHERS = "#5f7196";
const MINE = "#3c83f6";
const SCRATCH = "#e5484d";
const KEYS = "#5b8def";
const STRONG = "#3aa6e8";
const WEAK = "#f5a524";

const Item = ({
  now,
  at,
  className,
  children,
}: {
  now: number;
  /** 出てくる秒 */
  at: number;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn(styles.item, className)} data-in={now >= at}>
    {children}
  </div>
);

const Tools = ({
  now,
  tools,
}: {
  now: number;
  tools: [TranslationKey, number][];
}) => {
  const { t } = useTranslation();
  return (
    <div className={styles.tools}>
      {tools.map(([key, at]) => {
        const done = now > at + TOOL_SECONDS;
        const Icon = done ? Check : LoaderCircle;
        return (
          <span
            key={key}
            className={cn(styles.item, styles.tool)}
            data-in={now >= at}
            data-done={done}
          >
            <Icon aria-hidden="true" />
            {t(key)}
          </span>
        );
      })}
    </div>
  );
};

const Bars = ({
  now,
  at,
  title,
  rows,
}: {
  now: number;
  at: number;
  title: string;
  rows: BarRow[];
}) => (
  <Item now={now} at={at} className={styles.rows}>
    <h4>{title}</h4>
    {rows.map(({ label, value, width, offset = 0, color, mine }) => (
      <div key={label} className={cn(styles.row, mine && styles.mine)}>
        <span>{label}</span>
        <i
          className={styles.bar}
          style={
            {
              "--w": `${width}%`,
              "--x": `${offset}%`,
              "--c": color,
            } as CSSProperties
          }
        />
        <em>{value}</em>
      </div>
    ))}
  </Item>
);

export const SongTalk = ({ now }: { now: number }) => {
  const { t, tFormat } = useTranslation();
  const points = (n: number) => tFormat("login.bpi.label.points", { n });
  const top = (n: number) => tFormat("login.ai.top", { n });
  return (
    <>
      <Item now={now} at={2.2} className={styles.question}>
        {t("login.ai.song.question")}
      </Item>
      <Tools
        now={now}
        tools={[
          ["login.ai.song.tool1", 2.8],
          ["login.ai.song.tool2", 3.2],
          ["login.ai.song.tool3", 3.6],
          ["login.ai.song.tool4", 4],
        ]}
      />
      <Item now={now} at={5}>
        <Rich>{t("login.ai.song.answer")}</Rich>
      </Item>
      <Bars
        now={now}
        at={5.6}
        title={t("login.ai.song.chart")}
        rows={[
          {
            label: "SAMPLE.K",
            value: points(2911),
            width: 91.1,
            color: OTHERS,
          },
          {
            label: t("login.ai.you"),
            value: points(2343),
            width: 34.3,
            color: MINE,
            mine: true,
          },
          { label: "TESTER7", value: points(2343), width: 34.3, color: OTHERS },
          {
            label: "PLAYER-E",
            value: points(2297),
            width: 29.7,
            color: OTHERS,
          },
        ]}
      />
      <Bars
        now={now}
        at={6.6}
        title={t("login.ai.song.elements")}
        rows={[
          {
            label: t("login.ai.element.scratch"),
            value: top(6),
            width: 94,
            color: SCRATCH,
          },
          {
            label: t("login.ai.element.scratchCombo"),
            value: top(8),
            width: 92,
            color: SCRATCH,
          },
          {
            label: t("login.ai.element.trill"),
            value: top(10),
            width: 90.5,
            color: KEYS,
          },
        ]}
      />
      <Item now={now} at={7.6}>
        <Rich>{t("login.ai.song.advice")}</Rich>
      </Item>
    </>
  );
};

const HISTORY =
  "M4 67.1L47.6 61.5L91.1 55.9L134.7 43.9L178.2 36.7L221.8 35.1L265.3 33.5L308.9 32.4L352.4 19.1L396 14.8";

export const StatsTalk = ({ now }: { now: number }) => {
  const { t } = useTranslation();
  return (
    <>
      <Item now={now} at={2.2} className={styles.question}>
        {t("login.ai.stats.question")}
      </Item>
      <Tools
        now={now}
        tools={[
          ["login.ai.stats.tool1", 2.8],
          ["login.ai.stats.tool2", 3.4],
        ]}
      />
      <Item now={now} at={4.4}>
        <Rich>{t("login.ai.stats.answer")}</Rich>
      </Item>
      <Item now={now} at={5} className={styles.rows}>
        <h4>{t("login.ai.stats.history")}</h4>
        <svg
          className={styles.spark}
          viewBox="0 0 400 84"
          preserveAspectRatio="none"
          role="img"
          aria-label={t("login.ai.stats.history.alt")}
        >
          <path d={`${HISTORY}L396 84L4 84Z`} fill={MINE} fillOpacity=".18" />
          <path
            d={HISTORY}
            fill="none"
            stroke="#6aa3ff"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      </Item>
      <Bars
        now={now}
        at={6}
        title={t("login.ai.stats.gaps")}
        rows={[
          {
            label: t("login.ai.element.stairs"),
            value: "+6.91",
            width: 28.8,
            offset: 50,
            color: STRONG,
          },
          {
            label: t("login.ai.element.chord"),
            value: "+4.53",
            width: 18.9,
            offset: 50,
            color: STRONG,
          },
          {
            label: t("login.ai.element.scratch"),
            value: "−11.06",
            width: 46.1,
            offset: 3.9,
            color: WEAK,
          },
          {
            label: t("login.ai.element.scratchCombo"),
            value: "−11.47",
            width: 47.8,
            offset: 2.2,
            color: WEAK,
          },
        ]}
      />
      <Item now={now} at={7}>
        <Rich>{t("login.ai.stats.advice")}</Rich>
      </Item>
    </>
  );
};
