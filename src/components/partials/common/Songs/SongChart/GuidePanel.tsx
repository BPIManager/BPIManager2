import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import ChartMarkLegend from "@/components/ui/complex/data/chart-mark-legend/chart-mark-legend";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { useTranslation } from "@/hooks/common/useTranslation";
import { markMeasure, type ChartGuide } from "@/utils/songs/chartMarks";
import { ticketOf } from "@/utils/songs/laneLayout";

export type GuideLayout = "hit" | "normal";

interface GuidePanelProps {
  guide: ChartGuide;
  layout: GuideLayout;
  onLayout: (layout: GuideLayout) => void;
  onMeasure: (measure: number) => void;
}

/** リンクで開いた当たり配置の案内。押すと判別箇所・難所へ移り、正規の配置と見比べられる */
export default function GuidePanel({
  guide: { pattern, marks },
  layout,
  onLayout,
  onMeasure,
}: GuidePanelProps) {
  const { t, tFormat } = useTranslation();
  const [side] = usePlaySide();
  return (
    <Flex direction="col" gap={3}>
      <Flex wrap="wrap" align="center" gap={3}>
        <SegmentedControl
          size="sm"
          label={t("songDetail.guide.layout")}
          value={layout}
          onChange={onLayout}
          options={[
            {
              value: "hit",
              label: tFormat("songDetail.guide.hit", {
                pattern: ticketOf(pattern, side),
              }),
            },
            { value: "normal", label: t("songDetail.guide.normal") },
          ]}
        />
      </Flex>
      <Flex wrap="wrap" align="center" gap={2}>
        {marks.map((mark) => (
          <Surface
            key={`${mark.kind}-${mark.from}-${mark.to}`}
            as="button"
            type="button"
            display="inline-flex"
            align="center"
            gap={2}
            variant="tint"
            interactive
            padding="xs"
            textStyle="body"
            tone="default"
            onClick={() => onMeasure(markMeasure(mark))}
          >
            <ChartMarkLegend kind={mark.kind} />
            {tFormat(`songDetail.guide.${mark.kind}`, {
              range:
                mark.from === mark.to ? mark.from : `${mark.from}〜${mark.to}`,
            })}
            {mark.keys.length > 0 && (
              <Text textStyle="bodyStrong" numeric>
                {tFormat("songDetail.guide.keys", {
                  keys: mark.keys.join(" "),
                })}
              </Text>
            )}
          </Surface>
        ))}
      </Flex>
    </Flex>
  );
}
