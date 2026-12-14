"use client";

import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { Settings } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

/**
 * 「最も伸びた曲」「レーダー別成長」共通の設定UI（歯車→Popover）。比較先バージョン選択と「新規プレイを除く」を、渡されたprop に応じて出し分ける。
 */
const CompareVersionConfig = ({
  currentVersion,
  compareVersion,
  onChange,
  excludeNewPlays,
  onExcludeNewPlaysChange,
}: {
  currentVersion: string | undefined;
  compareVersion?: string;
  onChange?: (version: string) => void;
  excludeNewPlays?: boolean;
  onExcludeNewPlaysChange?: (excludeNewPlays: boolean) => void;
}) => {
  const { t } = useTranslation();
  const options = (IIDX_VERSIONS as readonly string[]).filter(
    (v) => v !== currentVersion,
  );
  const showVersionPicker = compareVersion && onChange;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="unstyled"
          transition="colors"
          hoverBackground="white-soft"
          marginLeft="auto"
          display="flex"
          align="center"
          justify="center"
          padding="xs"
          style={{ color: "rgba(255,255,255,0.4)" }}
          aria-label={t("monthlyReview.topSongs.compareVersionLabel")}
        >
          <Settings className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-40 p-2"
        style={{
          background: "rgba(14,14,22,0.97)",
          border: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        {onExcludeNewPlaysChange && (
          <>
            <Inline asChild gap="md" align="center" paddingX="xs" paddingY="sm">
              <Text as="label" variant="inherit">
                <Checkbox
                  checked={!!excludeNewPlays}
                  onCheckedChange={(checked) =>
                    onExcludeNewPlaysChange(checked === true)
                  }
                />
                <Text
                  style={{ color: "rgba(255,255,255,0.7)" }}
                  variant="inherit"
                  size="xs"
                  weight="bold"
                >
                  {t("monthlyReview.topSongs.excludeNewPlays")}
                </Text>
              </Text>
            </Inline>
            {showVersionPicker && (
              <div
                className="my-2 h-px"
                style={{ background: "rgba(255,255,255,0.1)" }}
              />
            )}
          </>
        )}
        {showVersionPicker && (
          <>
            <Text
              as="p"
              variant="inherit"
              marginBottom="md"
              size="xs"
              weight="bold"
              tracking="display"
              transform="uppercase"
              paddingX="xs"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              {t("monthlyReview.topSongs.compareVersionLabel")}
            </Text>
            <Stack maxHeight="64" gap="xs" scrollable>
              {options.map((v) => {
                const isSelected = v === compareVersion;
                return (
                  <Button
                    variant="unstyled"
                    key={v}
                    onClick={() => onChange(v)}
                    textSize="xs"
                    transition="all"
                    paddingX="md"
                    paddingY="sm"
                    textAlign="left"
                    style={
                      isSelected
                        ? {
                            background: "rgba(52,211,153,0.2)",
                            border: "1px solid rgba(52,211,153,0.4)",
                            color: "#34d399",
                          }
                        : {
                            border: "1px solid transparent",
                            color: "rgba(255,255,255,0.6)",
                          }
                    }
                    weight="bold"
                  >
                    {v === "INF" ? "INF" : `IIDX${v}`}
                  </Button>
                );
              })}
            </Stack>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CompareVersionConfig;
