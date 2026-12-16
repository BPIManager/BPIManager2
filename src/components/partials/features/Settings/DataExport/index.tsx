"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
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
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <SettingRow
        icon={FileArchive}
        title={t("settings.export.title")}
        description={t("settings.export.desc")}
      >
        <Box asChild w={{ base: "full", md: "auto" }} gap={2}>
          <Button variant="outline" onClick={() => setIsOpen(true)}>
            <Box as={Download} h={4} w={4} />
            {t("settings.export.title")}
          </Button>
        </Box>
      </SettingRow>

      <ResponsiveSheet
        size="lg"
        open={isOpen}
        onOpenChange={(open) => !isExporting && setIsOpen(open)}
        title={t("settings.export.title")}
        description={t("settings.export.zipNote")}
        footer={
          <>
            {isExporting && progress && (
              <Text
                as="p"
                fontSize="xs"
                color="bpim-muted"
                animate="pulse"
                flex={{ sm: 1 }}
              >
                {progress}
              </Text>
            )}
            <Flex gap={2} ml={{ sm: "auto" }}>
              <Box
                asChild
                h={9}
                px={4}
                color="bpim-muted"
                _hover={{ color: "bpim-text", bg: "bpim-overlay/50" }}
              >
                <Button
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  disabled={isExporting}
                >
                  {t("common.cancel")}
                </Button>
              </Box>
              <Box asChild h={9} px={6} fontWeight="bold" gap={2}>
                <Button
                  onClick={onExport}
                  disabled={
                    isExporting ||
                    selectedVersions.size === 0 ||
                    selectedFields.size === 0
                  }
                >
                  {isExporting ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <Box as={Download} h={4} w={4} />
                  )}
                  {isExporting
                    ? t("settings.export.exporting")
                    : t("common.download")}
                </Button>
              </Box>
            </Flex>
          </>
        }
      >
        <Flex overflowY="auto" maxH="[65vh]" p={6} direction="col" gap={6}>
          <Flex as="section" direction="col" gap={3}>
            <Flex align="center" justify="between">
              <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                {t("settings.export.version")}
              </Text>
              <Flex gap={2}>
                <Box
                  as="button"
                  fontSize="xs"
                  color="bpim-primary"
                  _hover={{ underline: true }}
                  onClick={selectAll}
                >
                  {t("common.selectAll")}
                </Box>
                <Text fontSize="xs" color="bpim-muted">
                  /
                </Text>
                <Box
                  as="button"
                  fontSize="xs"
                  color="bpim-muted"
                  _hover={{ underline: true }}
                  onClick={clearAll}
                >
                  {t("common.deselectAll")}
                </Box>
              </Flex>
            </Flex>
            <Flex wrap="wrap" gap={2}>
              {IIDX_VERSIONS.map((v) => {
                const checked = selectedVersions.has(v);
                const name = getVersionNameFromNumber(v);
                return (
                  <Flex
                    as="label"
                    key={v}
                    cursor="pointer"
                    align="center"
                    gap={2}
                    rounded="lg"
                    border
                    borderColor="bpim-border"
                    bg="bpim-surface"
                    px={3}
                    py={2}
                    transition="colors"
                    _hover={{ bg: "bpim-overlay" }}
                  >
                    <Box
                      asChild
                      h={4}
                      w={4}
                      borderColor="bpim-border"
                      _checked={{ bg: "bpim-primary" }}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleVersion(v)}
                        id={`ver-${v}`}
                      />
                    </Box>
                    <Box
                      asChild
                      cursor="pointer"
                      fontSize="xs"
                      fontWeight="bold"
                    >
                      <Label htmlFor={`ver-${v}`}>{name}</Label>
                    </Box>
                  </Flex>
                );
              })}
            </Flex>
          </Flex>

          <Flex as="section" direction="col" gap={3}>
            <Flex align="center" justify="between">
              <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                {t("settings.export.fields")}
              </Text>
              <Flex gap={2}>
                <Box
                  as="button"
                  fontSize="xs"
                  color="bpim-primary"
                  _hover={{ underline: true }}
                  onClick={selectAllFields}
                >
                  {t("common.selectAll")}
                </Box>
                <Text fontSize="xs" color="bpim-muted">
                  /
                </Text>
                <Box
                  as="button"
                  fontSize="xs"
                  color="bpim-muted"
                  _hover={{ underline: true }}
                  onClick={clearAllFields}
                >
                  {t("common.deselectAll")}
                </Box>
              </Flex>
            </Flex>
            <Flex wrap="wrap" gap={2}>
              {EXPORT_FIELDS.map((f) => {
                const checked = selectedFields.has(f as ExportField);
                return (
                  <Flex
                    as="label"
                    key={f}
                    cursor="pointer"
                    align="center"
                    gap={2}
                    rounded="lg"
                    border
                    borderColor="bpim-border"
                    bg="bpim-surface"
                    px={3}
                    py={2}
                    transition="colors"
                    _hover={{ bg: "bpim-overlay" }}
                  >
                    <Box
                      asChild
                      h={4}
                      w={4}
                      borderColor="bpim-border"
                      _checked={{ bg: "bpim-primary" }}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleField(f as ExportField)}
                        id={`field-${f}`}
                      />
                    </Box>
                    <Box
                      asChild
                      cursor="pointer"
                      fontFamily="mono"
                      fontSize="xs"
                      fontWeight="bold"
                    >
                      <Label htmlFor={`field-${f}`}>{f}</Label>
                    </Box>
                  </Flex>
                );
              })}
            </Flex>
            {selectedFields.size > 0 && (
              <Flex
                rounded="lg"
                border
                borderColor="bpim-border"
                bg="bpim-surface-2/60"
                p={3}
                wrap="wrap"
                gap={1}
              >
                {EXPORT_FIELDS.filter((f) =>
                  selectedFields.has(f as ExportField),
                ).map((f) => (
                  <Box
                    asChild
                    key={f}
                    fontSize="2xs"
                    fontFamily="mono"
                    py={0}
                    bg="bpim-overlay"
                  >
                    <Badge variant="secondary">{f}</Badge>
                  </Box>
                ))}
              </Flex>
            )}
          </Flex>
        </Flex>
      </ResponsiveSheet>
    </>
  );
}
