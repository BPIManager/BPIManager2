import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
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
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <Inline gap="md" align="center">
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
      <Text
        as="label"
        htmlFor={id}
        className="aria-disabled:opacity-50"
        aria-disabled={disabled}
        size="xs"
      >
        {label}
      </Text>
    </Inline>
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
    <Stack gap="xl">
      {tuner}
      {placer}

      <Grid gap="xl" mdColumns={3}>
        <fieldset className="flex flex-col gap-2" disabled={running}>
          <legend className="pb-2 text-xs text-bpim-muted">
            {t("videoAnalysis.export.marks")}
          </legend>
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
        </fieldset>

        <fieldset className="flex flex-col gap-2" disabled={running}>
          <legend className="pb-2 text-xs text-bpim-muted">
            {t("videoAnalysis.export.layers")}
          </legend>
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
        </fieldset>

        <fieldset className="flex flex-col gap-2" disabled={running}>
          <legend className="pb-2 text-xs text-bpim-muted">
            {t("videoAnalysis.export.claps")}
          </legend>
          <Toggle
            id="claps"
            label={t("videoAnalysis.export.claps.enable")}
            checked={options.claps}
            onChange={(v) => onOptions({ ...options, claps: v })}
          />
          <Inline asChild gap="md" align="center" textSize="xs">
            <Text as="label" variant="inherit">
              <Text width="16" variant="inherit" color="muted" noShrink>
                {t("videoAnalysis.export.claps.volume")}
              </Text>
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
                className="w-full accent-bpim-primary"
              />
              <Text
                width="10"
                variant="inherit"
                align="right"
                family="mono"
                tabular
              >
                {Math.round(options.clapVolume * 100)}
              </Text>
            </Text>
          </Inline>
          <Inline asChild gap="md" align="center" textSize="xs">
            <Text as="label" variant="inherit">
              <Text width="16" variant="inherit" color="muted" noShrink>
                {t("videoAnalysis.export.claps.offset")}
              </Text>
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
                className="h-8 w-24 rounded-lg border border-bpim-border bg-bpim-bg px-2 font-mono text-xs"
              />
              <Text variant="inherit" color="muted">
                {t("videoAnalysis.export.claps.offsetUnit")}
              </Text>
            </Text>
          </Inline>
        </fieldset>
      </Grid>

      <Stack gap="md" radius="card" surface="raised" padding="lg">
        <Text variant="inherit" as="p" size="xs" weight="bold">
          {t("videoAnalysis.export.clips.title")}
        </Text>
        <Text as="p" variant="supporting">
          {t("videoAnalysis.export.clips.desc")}
        </Text>
        <Inline gap="xl" wrap align="center">
          <Toggle
            id="clip-good"
            label={t("videoAnalysis.export.clips.good")}
            checked={clip.good}
            onChange={(v) => onClip({ ...clip, good: v })}
          />
          <Inline asChild gap="md" align="center" textSize="xs">
            <Text as="label" variant="inherit">
              <Text variant="inherit" color="muted">
                {t("videoAnalysis.export.clips.pad")}
              </Text>
              <select
                value={clip.padMs}
                onChange={(e) =>
                  onClip({ ...clip, padMs: Number(e.target.value) })
                }
                className="h-8 rounded-lg border border-bpim-border bg-bpim-bg px-2 text-xs"
              >
                {[1000, 1500, 2000].map((v) => (
                  <option key={v} value={v}>
                    {tFormat("videoAnalysis.export.clips.padValue", {
                      n: v / 1000,
                    })}
                  </option>
                ))}
              </select>
            </Text>
          </Inline>
          <Inline asChild gap="md" align="center" textSize="xs">
            <Text as="label" variant="inherit">
              <Text variant="inherit" color="muted">
                {t("videoAnalysis.export.clips.rate")}
              </Text>
              <select
                value={clip.rate}
                onChange={(e) =>
                  onClip({ ...clip, rate: Number(e.target.value) })
                }
                className="h-8 rounded-lg border border-bpim-border bg-bpim-bg px-2 text-xs"
              >
                {[0.5, 0.75, 1].map((v) => (
                  <option key={v} value={v}>
                    {tFormat("videoAnalysis.export.clips.rateValue", { n: v })}
                  </option>
                ))}
              </select>
            </Text>
          </Inline>
        </Inline>
      </Stack>

      <Inline gap="lg" wrap align="center">
        {running ? (
          <Stack gap="lg" fullWidth>
            <ProgressView
              progress={state.progress}
              label={t("videoAnalysis.progress.export")}
            />
            <Button variant="outline" size="sm" self="start" onClick={onCancel}>
              <X aria-hidden />
              {t("videoAnalysis.export.cancel")}
            </Button>
          </Stack>
        ) : (
          <>
            <Button onClick={onFull}>{t("videoAnalysis.export.full")}</Button>
            <Button variant="secondary" onClick={onClips}>
              {t("videoAnalysis.export.clipsButton")}
            </Button>
          </>
        )}
        {state.status === "error" && (
          <Text variant="inherit" as="p" size="xs" color="danger">
            {errorText(state.message)}
          </Text>
        )}
      </Inline>

      {state.status === "done" && (
        <Stack gap="lg">
          <video
            src={state.url}
            controls
            className="w-full rounded-lg bg-black"
          />
          <Button asChild variant="secondary" self="start">
            <a href={state.url} download={state.name}>
              <Download aria-hidden />
              {tFormat("videoAnalysis.export.save", { size: mb(state.size) })}
            </a>
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
