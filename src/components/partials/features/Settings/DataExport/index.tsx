"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Download, FileArchive } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { IIDX_VERSIONS } from "@/constants/iidx/iidxVersions";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import {
  useDataExport,
  EXPORT_FIELDS,
  ExportField,
} from "@/hooks/export/useDataExport";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export default function DataExportUi() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  const {
    selectedVersions,
    toggleVersion,
    selectAll,
    clearAll,
    selectedFields,
    toggleField,
    selectAllFields,
    clearAllFields,
    isExporting,
    progress,
    handleExport,
  } = useDataExport();

  const onExport = async () => {
    await handleExport();
    if (!isExporting) setIsOpen(false);
  };

  return (
    <>
      <Stack
        gap="3xl"
        radius="card"
        border="default"
        surface="background"
        padding="3xl"
        marginTop="xl"
        rowAt="md"
        rowAlign="center"
        rowJustify="between"
      >
        <Stack gap="xs">
          <Inline foreground="primary" gap="md" align="center">
            <FileArchive className="h-4 w-4" />
            <Text variant="inherit" weight="bold">
              {t("settings.export.title")}
            </Text>
          </Inline>
          <Text as="p" variant="muted">
            {t("settings.export.desc")}
          </Text>
        </Stack>
        <Button
          variant="outline"
          onClick={() => setIsOpen(true)}
          gap="md"
          responsiveWidth="md"
        >
          <Download className="h-4 w-4" />
          {t("settings.export.title")}
        </Button>
      </Stack>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => !isExporting && setIsOpen(open)}
      >
        <DialogContent className="max-w-[90vw] sm:max-w-xl border-bpim-border bg-bpim-bg p-0 overflow-hidden shadow-2xl rounded-2xl">
          <DialogHeader className="p-6 pb-4 border-b border-bpim-border">
            <DialogTitle className="text-lg font-bold text-bpim-text">
              {t("settings.export.title")}
            </DialogTitle>
            <Text as="p" variant="supporting" marginTop="xs">
              {t("settings.export.zipNote")}
            </Text>
          </DialogHeader>

          <Stack maxHeight="65vh" gap="3xl" scrollable padding="3xl">
            <Stack asChild gap="lg">
              <section>
                <Inline gap="none" align="center" justify="between">
                  <Text variant="strong">{t("settings.export.version")}</Text>
                  <Inline gap="md" align="stretch">
                    <Button
                      variant="unstyled"
                      textSize="11px"
                      foreground="primary"
                      hoverUnderline
                      onClick={selectAll}
                    >
                      {t("common.selectAll")}
                    </Button>
                    <Text variant="field-hint">/</Text>
                    <Button
                      variant="unstyled"
                      textSize="11px"
                      foreground="muted"
                      hoverUnderline
                      onClick={clearAll}
                    >
                      {t("common.deselectAll")}
                    </Button>
                  </Inline>
                </Inline>
                <Inline gap="md" wrap align="stretch">
                  {IIDX_VERSIONS.map((v) => {
                    const checked = selectedVersions.has(v);
                    const name = getVersionNameFromNumber(v);
                    return (
                      <Text
                        variant="inherit"
                        as="label"
                        key={v}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-bpim-border bg-bpim-surface px-3 py-2 hover:bg-bpim-overlay transition-colors"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleVersion(v)}
                          className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
                          id={`ver-${v}`}
                        />
                        <Text
                          as="label"
                          htmlFor={`ver-${v}`}
                          cursor="pointer"
                          size="xs"
                          weight="bold"
                        >
                          {name}
                        </Text>
                      </Text>
                    );
                  })}
                </Inline>
              </section>
            </Stack>

            <Stack asChild gap="lg">
              <section>
                <Inline gap="none" align="center" justify="between">
                  <Text variant="strong">{t("settings.export.fields")}</Text>
                  <Inline gap="md" align="stretch">
                    <Button
                      variant="unstyled"
                      textSize="11px"
                      foreground="primary"
                      hoverUnderline
                      onClick={selectAllFields}
                    >
                      {t("common.selectAll")}
                    </Button>
                    <Text variant="field-hint">/</Text>
                    <Button
                      variant="unstyled"
                      textSize="11px"
                      foreground="muted"
                      hoverUnderline
                      onClick={clearAllFields}
                    >
                      {t("common.deselectAll")}
                    </Button>
                  </Inline>
                </Inline>
                <Inline gap="md" wrap align="stretch">
                  {EXPORT_FIELDS.map((f) => {
                    const checked = selectedFields.has(f as ExportField);
                    return (
                      <Text
                        variant="inherit"
                        as="label"
                        key={f}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-bpim-border bg-bpim-surface px-3 py-2 hover:bg-bpim-overlay transition-colors"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleField(f as ExportField)}
                          className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
                          id={`field-${f}`}
                        />
                        <Text
                          as="label"
                          htmlFor={`field-${f}`}
                          cursor="pointer"
                          size="xs"
                          weight="bold"
                          family="mono"
                        >
                          {f}
                        </Text>
                      </Text>
                    );
                  })}
                </Inline>
                {selectedFields.size > 0 && (
                  <Inline
                    gap="xs"
                    wrap
                    align="stretch"
                    radius="lg"
                    border="default"
                    surface="subtle"
                    padding="lg"
                  >
                    {EXPORT_FIELDS.filter((f) =>
                      selectedFields.has(f as ExportField),
                    ).map((f) => (
                      <Badge
                        key={f}
                        variant="secondary"
                        className="text-[10px] font-mono py-0 bg-bpim-overlay"
                      >
                        {f}
                      </Badge>
                    ))}
                  </Inline>
                )}
              </section>
            </Stack>
          </Stack>

          <DialogFooter className="flex flex-col items-stretch gap-2 p-6 border-t border-bpim-border sm:flex-row sm:items-center sm:justify-between">
            {isExporting && progress && (
              <Text
                className="animate-pulse sm:flex-1"
                as="p"
                variant="supporting"
              >
                {progress}
              </Text>
            )}
            <Inline smMarginLeft="auto" gap="md" align="stretch">
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                disabled={isExporting}
                foreground="muted"
                hoverForeground="text"
                hoverBackground="overlay-muted"
                size="lg"
              >
                {t("common.cancel")}
              </Button>
              <Button
                onClick={onExport}
                disabled={
                  isExporting ||
                  selectedVersions.size === 0 ||
                  selectedFields.size === 0
                }
                paddingX="3xl"
                gap="md"
                size="lg"
              >
                {isExporting ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isExporting
                  ? t("settings.export.exporting")
                  : t("common.download")}
              </Button>
            </Inline>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
