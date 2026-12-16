import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ExportState } from "@/hooks/videoAnalysis/useExportVideo";
import type {
  ClipOptions,
  ExportOptions,
  Layers,
  MarkFilter,
} from "@/types/videoAnalysis/export";
import type { TranslationKey } from "@/lib/i18n/translations";
import ProgressView from "../ProgressView";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const MARKS: (keyof MarkFilter)[] = ["miss", "good", "great", "timing"];
const LAYERS: (keyof Layers)[] = [
  "stats",
  "laneHitErrors",
  "keyLabels",
  "emptyPoor",
  "summary",
];

type Props = {
  /** 落ちてくる枠の位置を合わせる欄 */
  tuner: React.ReactNode;
  /** 統計のパネルを置く位置と大きさを決める欄 */
  placer: React.ReactNode;
  options: ExportOptions;
  onOptions: (o: ExportOptions) => void;
  clip: ClipOptions;
  onClip: (c: ClipOptions) => void;
  state: ExportState;
  errorText: (message: string) => string;
  onFull: () => void;
  onClips: () => void;
  onCancel: () => void;
};

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)}MB`;

function Toggle({
  id,
  label,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Flex align="center" gap={2}>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
      <Box asChild textStyle="body" _ariaDisabled={{ opacity: 50 }}>
        <Label htmlFor={id} aria-disabled={disabled}>
          {label}
        </Label>
      </Box>
    </Flex>
  );
}

/** 書き出しの設定と、書き出した動画の確認・保存（モーダルの中身） */
export default function ExportPanelView({
  tuner,
  placer,
  options,
  onOptions,
  clip,
  onClip,
  state,
  errorText,
  onFull,
  onClips,
  onCancel,
}: Props) {
  const { t, tFormat } = useTranslation();
  const running = state.status === "running";
  return (
    <Flex direction="col" gap={4}>
      {tuner}
      {placer}

      <Grid gap={4} cols={{ md: 3 }}>
        <Flex as="fieldset" direction="col" gap={2} disabled={running}>
          <Text as="legend" padB="sm" textStyle="body" tone="muted">
            {t("videoAnalysis.export.marks")}
          </Text>
          {MARKS.map((k) => (
            <Toggle
              key={k}
              id={`mark-${k}`}
              label={t(`videoAnalysis.export.marks.${k}` as TranslationKey)}
              checked={options.marks[k]}
              onChange={(v) =>
                onOptions({ ...options, marks: { ...options.marks, [k]: v } })
              }
            />
          ))}
        </Flex>

        <Flex as="fieldset" direction="col" gap={2} disabled={running}>
          <Text as="legend" padB="sm" textStyle="body" tone="muted">
            {t("videoAnalysis.export.layers")}
          </Text>
          {LAYERS.map((k) => (
            <Toggle
              key={k}
              id={`layer-${k}`}
              label={t(`videoAnalysis.export.layers.${k}` as TranslationKey)}
              checked={options.layers[k]}
              // レーン別の履歴は統計の中に出すので、統計を出さないときは選べない
              disabled={k === "laneHitErrors" && !options.layers.stats}
              onChange={(v) =>
                onOptions({ ...options, layers: { ...options.layers, [k]: v } })
              }
            />
          ))}
        </Flex>

        <Flex as="fieldset" direction="col" gap={2} disabled={running}>
          <Text as="legend" padB="sm" textStyle="body" tone="muted">
            {t("videoAnalysis.export.claps")}
          </Text>
          <Toggle
            id="claps"
            label={t("videoAnalysis.export.claps.enable")}
            checked={options.claps}
            onChange={(v) => onOptions({ ...options, claps: v })}
          />
          <Flex as="label" align="center" gap={2} textStyle="body">
            <Text w={16} shrink={0} tone="muted">
              {t("videoAnalysis.export.claps.volume")}
            </Text>
            <Box asChild w="full" accent="bpim-primary">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={options.clapVolume}
                disabled={!options.claps}
                onChange={(e) =>
                  onOptions({ ...options, clapVolume: Number(e.target.value) })
                }
              />
            </Box>
            <Text w={10} textAlign="right" numeric>
              {Math.round(options.clapVolume * 100)}
            </Text>
          </Flex>
          <Flex as="label" align="center" gap={2} textStyle="body">
            <Text w={16} shrink={0} tone="muted">
              {t("videoAnalysis.export.claps.offset")}
            </Text>
            <Box
              asChild
              h={8}
              w={24}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-bg"
              padX="sm"
              textStyle="body"
              numeric
            >
              <input
                type="number"
                step={5}
                value={options.clapOffsetMs}
                disabled={!options.claps}
                onChange={(e) =>
                  onOptions({
                    ...options,
                    clapOffsetMs: Number(e.target.value),
                  })
                }
              />
            </Box>
            <Text tone="muted">
              {t("videoAnalysis.export.claps.offsetUnit")}
            </Text>
          </Flex>
        </Flex>
      </Grid>

      <Surface
        display="flex"
        variant="tint"
        padding="md"
        direction="col"
        gap={2}
      >
        <Text as="p" textStyle="bodyStrong">
          {t("videoAnalysis.export.clips.title")}
        </Text>
        <Text as="p" textStyle="body" tone="muted">
          {t("videoAnalysis.export.clips.desc")}
        </Text>
        <Flex wrap="wrap" align="center" gap={4}>
          <Toggle
            id="clip-good"
            label={t("videoAnalysis.export.clips.good")}
            checked={clip.good}
            onChange={(v) => onClip({ ...clip, good: v })}
          />
          <Flex as="label" align="center" gap={2} textStyle="body">
            <Text tone="muted">{t("videoAnalysis.export.clips.pad")}</Text>
            <Box
              asChild
              h={8}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-bg"
              padX="sm"
              textStyle="body"
            >
              <select
                value={clip.padMs}
                onChange={(e) =>
                  onClip({ ...clip, padMs: Number(e.target.value) })
                }
              >
                {[1000, 1500, 2000].map((v) => (
                  <option key={v} value={v}>
                    {tFormat("videoAnalysis.export.clips.padValue", {
                      n: v / 1000,
                    })}
                  </option>
                ))}
              </select>
            </Box>
          </Flex>
          <Flex as="label" align="center" gap={2} textStyle="body">
            <Text tone="muted">{t("videoAnalysis.export.clips.rate")}</Text>
            <Box
              asChild
              h={8}
              rounded="lg"
              border
              borderColor="bpim-border"
              bg="bpim-bg"
              padX="sm"
              textStyle="body"
            >
              <select
                value={clip.rate}
                onChange={(e) =>
                  onClip({ ...clip, rate: Number(e.target.value) })
                }
              >
                {[0.5, 0.75, 1].map((v) => (
                  <option key={v} value={v}>
                    {tFormat("videoAnalysis.export.clips.rateValue", { n: v })}
                  </option>
                ))}
              </select>
            </Box>
          </Flex>
        </Flex>
      </Surface>

      <Flex wrap="wrap" align="center" gap={3}>
        {running ? (
          <Flex w="full" direction="col" gap={3}>
            <ProgressView
              progress={state.progress}
              label={t("videoAnalysis.progress.export")}
            />
            <Box asChild self="start">
              <Button variant="outline" size="sm" onClick={onCancel}>
                <X aria-hidden />
                {t("videoAnalysis.export.cancel")}
              </Button>
            </Box>
          </Flex>
        ) : (
          <>
            <Button onClick={onFull}>{t("videoAnalysis.export.full")}</Button>
            <Button variant="secondary" onClick={onClips}>
              {t("videoAnalysis.export.clipsButton")}
            </Button>
          </>
        )}
        {state.status === "error" && (
          <Text as="p" textStyle="body" tone="danger">
            {errorText(state.message)}
          </Text>
        )}
      </Flex>

      {state.status === "done" && (
        <Flex direction="col" gap={3}>
          <Box asChild w="full" rounded="lg" bg="black">
            <video src={state.url} controls />
          </Box>
          <Box asChild self="start">
            <Button asChild variant="secondary">
              <a href={state.url} download={state.name}>
                <Download aria-hidden />
                {tFormat("videoAnalysis.export.save", { size: mb(state.size) })}
              </a>
            </Button>
          </Box>
        </Flex>
      )}
    </Flex>
  );
}
