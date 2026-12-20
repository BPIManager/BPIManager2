import {
  CHART_ZOOM_MAX,
  CHART_ZOOM_MIN,
  useChartZoom,
} from "@/hooks/songs/useChartZoom";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Box from "@/components/ui/complex/layout/box/box";
import { Slider } from "@/components/ui/slider";

/** 譜面の縦の縮尺。左へ寄せると譜面が詰まり、右へ寄せると広がる */
function ChartZoomSlider() {
  const [zoom, setZoom] = useChartZoom();
  return (
    <Flex align="center" gap={2}>
      <Text textStyle="body" tone="muted">
        詰める
      </Text>
      <Box w={32}>
        <Slider
          aria-label="譜面の縦の広さ"
          min={CHART_ZOOM_MIN}
          max={CHART_ZOOM_MAX}
          step={0.1}
          value={[zoom]}
          onValueChange={([v]) => setZoom(v!)}
        />
      </Box>
      <Text textStyle="body" tone="muted">
        広げる
      </Text>
    </Flex>
  );
}

export default ChartZoomSlider;
