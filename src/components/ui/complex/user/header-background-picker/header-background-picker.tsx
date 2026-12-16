import { useState, type ReactNode } from "react";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { HEADER_GRADIENTS } from "@/constants/profile/headerGradients";
import type {
  HeaderBackground,
  HeaderBackgroundType,
} from "@/types/users/headerBackground";
import { resolveHeaderBackground } from "@/utils/profile/headerBackground";
import {
  HeaderBackdrop,
  headerInkClass,
} from "@/components/ui/complex/user/profile-header/profile-header";

type Choice = HeaderBackgroundType | "none";

export interface HeaderBackgroundPickerProps {
  value: HeaderBackground | null;
  onChange: (value: HeaderBackground | null) => void;
  /** 画像を選ぶ（切り抜き・アップロードの画面を開く） */
  onPickImage: () => void;
  /** 見本の帯に置くアイコンと名前 */
  avatar?: ReactNode;
  name: string;
  labels: Record<Choice, string> & { change: string };
}

const DEFAULT_COLOR = "#2563eb";

/**
 * ユーザーページ上部の帯の背景を、なし・単色・グラデーション・画像から選ぶ。上に実際の見え方の見本を置く
 */
export default function HeaderBackgroundPicker({
  value,
  onChange,
  onPickImage,
  avatar,
  name,
  labels,
}: HeaderBackgroundPickerProps) {
  // 種類を切り替えて戻ったとき、前に選んでいた色・画像に戻す
  const [last, setLast] = useState<
    Partial<Record<HeaderBackgroundType, string>>
  >({});
  const remembered = value ? { ...last, [value.type]: value.value } : last;
  const choice: Choice = value?.type ?? "none";

  const set = (next: HeaderBackground) => {
    setLast(remembered);
    onChange(next);
  };

  const select = (next: Choice) => {
    if (next === "none") {
      setLast(remembered);
      return onChange(null);
    }
    if (next === "color") {
      return set({ type: next, value: remembered.color ?? DEFAULT_COLOR });
    }
    if (next === "gradient") {
      return set({
        type: next,
        value: remembered.gradient ?? HEADER_GRADIENTS[0].key,
      });
    }
    if (remembered.image) {
      return set({ type: "image", value: remembered.image });
    }
    onPickImage();
  };

  const resolved = value ? resolveHeaderBackground(value) : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative isolate flex h-20 items-center gap-3 overflow-hidden rounded-lg border border-bpim-border px-4">
        <HeaderBackdrop resolved={resolved} />
        {avatar && <div className="h-10 w-10 shrink-0">{avatar}</div>}
        <span
          className={cn(
            "truncate text-lg font-black text-bpim-text",
            headerInkClass(resolved),
          )}
        >
          {name}
        </span>
      </div>

      <SegmentedControl
        options={(["none", "color", "gradient", "image"] as const).map((v) => ({
          value: v,
          label: labels[v],
        }))}
        value={choice}
        onChange={select}
        label={labels.none}
        size="sm"
        fullWidth
      />

      {value?.type === "color" && (
        <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-bpim-border px-2 py-1.5 focus-within:outline-2 focus-within:outline-bpim-primary">
          <input
            type="color"
            value={value.value}
            onChange={(e) => set({ type: "color", value: e.target.value })}
            className="h-6 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <span className="font-mono text-xs text-bpim-text">
            {value.value.toUpperCase()}
          </span>
        </label>
      )}

      {value?.type === "gradient" && (
        <div
          role="radiogroup"
          aria-label={labels.gradient}
          className="grid grid-cols-4 gap-2"
        >
          {HEADER_GRADIENTS.map((g) => {
            const active = g.key === value.value;
            return (
              <button
                key={g.key}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={g.key}
                onClick={() => set({ type: "gradient", value: g.key })}
                style={{ background: g.css }}
                className={cn(
                  "h-10 rounded-lg border-2 transition-[border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary",
                  active
                    ? "border-bpim-primary shadow-md shadow-bpim-primary/20"
                    : "border-transparent",
                )}
              />
            );
          })}
        </div>
      )}

      {value?.type === "image" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPickImage}
          className="w-fit"
        >
          <ImagePlus className="h-4 w-4" aria-hidden />
          {labels.change}
        </Button>
      )}
    </div>
  );
}
