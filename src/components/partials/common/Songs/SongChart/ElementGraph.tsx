import { memo, useCallback, useState, type MouseEvent } from "react";
import { ELEMENT_LABELS, STRONG, type ElementId } from "@bpim/chart-detect";
import { ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import type { ChartElements } from "@/services/swr/songs/chart";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

interface ElementGraphProps {
  elements: ChartElements;
  /** 強い順の要素 */
  order: ElementId[];
  /** 強さにかかわらず、はじめから出しておく要素 */
  picked?: ElementId;
  slots: (ElementId | null)[];
  onToggle: (e: ElementId) => void;
  onMeasure: (m: number) => void;
}

/** 主な要素がない譜面で、はじめから出しておく要素の数 */
const TOP = 3;

/** 要素ごとの強弱の推移。横は小節、縦は ☆12 の全小節の中での順位 */
function ElementGraph({
  elements: { analysis, ranks, summary },
  order,
  picked,
  slots,
  onToggle,
  onMeasure,
}: ElementGraphProps) {
  const [hover, setHover] = useState<{ element: ElementId; at: number } | null>(
    null,
  );
  const onHover = useCallback(
    (element: ElementId, at: number) =>
      setHover((h) =>
        h?.element === element && h.at === at ? h : { element, at },
      ),
    [],
  );
  const onPick = useCallback(
    (at: number) => onMeasure(analysis.measures[at]!),
    [analysis, onMeasure],
  );
  const main = summary.filter((s) => s.main).map((s) => s.element);
  const isTop = (e: ElementId, i: number) =>
    (main.length > 0 ? main.includes(e) : i < TOP) || e === picked;
  const row = (e: ElementId) => (
    <Row
      key={e}
      element={e}
      ranks={ranks[e]}
      slot={slots.indexOf(e)}
      onToggle={onToggle}
      onHover={onHover}
      onPick={onPick}
    />
  );
  const rest = order.filter((e, i) => !isTop(e, i));
  const rank = hover ? ranks[hover.element][hover.at]! : 0;

  return (
    <Stack onMouseLeave={() => setHover(null)} gap="md">
      <Text as="p" variant="supporting">
        {hover
          ? `${analysis.measures[hover.at]}小節 ${ELEMENT_LABELS[hover.element]} ${rank > 0 ? `強さ ${rank}` : "なし"}`
          : "要素名を押すと譜面に枠が出ます（3つまで）。グラフを押すとその小節へ移ります。点線より上が強い小節です。"}
      </Text>
      <Collapsible>
        <div className="border-t border-bpim-border">
          {order.filter(isTop).map(row)}
        </div>
        <CollapsibleTrigger className="group flex h-9 w-full items-center gap-1.5 rounded-md px-1 text-xs font-bold text-bpim-muted transition-colors hover:text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary">
          ほかの要素 {rest.length}
          <ChevronDown
            className="h-4 w-4 shrink-0 group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-bpim-border">
          {rest.map(row)}
        </CollapsibleContent>
      </Collapsible>
    </Stack>
  );
}

interface RowProps {
  element: ElementId;
  ranks: number[];
  /** 選んでいないときは -1 */
  slot: number;
  onToggle: (e: ElementId) => void;
  onHover: (e: ElementId, at: number) => void;
  onPick: (at: number) => void;
}

const Row = memo(function Row({
  element,
  ranks,
  slot,
  onToggle,
  onHover,
  onPick,
}: RowProps) {
  const n = ranks.length;
  const strong = ranks.filter((r) => r >= STRONG).length;
  const color = slot >= 0 ? ELEMENT_SLOTS[slot]! : null;
  const at = (ev: MouseEvent<SVGSVGElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    return Math.min(
      n - 1,
      Math.max(0, Math.floor(((ev.clientX - box.left) / box.width) * n)),
    );
  };
  return (
    <Grid
      borderSide="bottom"
      templateColumns="element-chart"
      gap="md"
      align="center"
      border="default"
    >
      <Button
        variant="unstyled"
        type="button"
        aria-pressed={slot >= 0}
        onClick={() => onToggle(element)}
        display={"flex"}
        height={"9"}
        align={"center"}
        gap={"md"}
        radius={"md"}
        paddingX={"xs"}
        textAlign={"left"}
        textSize={"xs"}
        foreground={"text"}
        focusOutline={"primary"}
        textWeight={slot >= 0 ? "bold" : undefined}
      >
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "h-3 w-3 shrink-0 rounded-xs border",
            color?.bg ?? "border-bpim-muted",
          )}
          aria-hidden
        />
        {ELEMENT_LABELS[element]}
      </Button>
      <svg
        viewBox={`0 0 ${n} 100`}
        preserveAspectRatio="none"
        className="h-9 w-full cursor-pointer"
        aria-hidden
        onMouseMove={(ev) => onHover(element, at(ev))}
        onClick={(ev) => onPick(at(ev))}
      >
        {ranks.map(
          (r, i) =>
            r > 0 && (
              <rect
                key={i}
                x={i + 0.06}
                y={100 - r * 0.95}
                width={0.88}
                height={r * 0.95}
                className={
                  r >= STRONG
                    ? (color?.fill ?? "fill-bpim-muted")
                    : "fill-bpim-muted/35"
                }
              />
            ),
        )}
        <line
          x1={0}
          x2={n}
          y1={100 - STRONG * 0.95}
          y2={100 - STRONG * 0.95}
          vectorEffect="non-scaling-stroke"
          strokeDasharray="3 3"
          className="stroke-bpim-muted/60"
        />
      </svg>
      <Text variant="supporting" align="right">
        {strong > 0 ? `${strong}小節` : ""}
      </Text>
    </Grid>
  );
});

export default ElementGraph;
