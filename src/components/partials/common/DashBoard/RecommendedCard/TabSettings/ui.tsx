import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RankingTabEntry } from "@/lib/dashboard/rankingTabs";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const BUILTIN_LABELS: Record<string, TranslationKey> = {
  weapons: "dashboard.ranking.weapons",
  potential: "dashboard.ranking.potential",
  nearLose: "dashboard.ranking.nearLose",
};

export const TabSettingRow = ({
  entry,
  onToggle,
  onTargetChange,
  isOverlay = false,
}: {
  entry: RankingTabEntry;
  onToggle: (visible: boolean) => void;
  onTargetChange: (index: number) => void;
  /** DragOverlay 内の見た目専用（ソート対象にしない） */
  isOverlay?: boolean;
}) => {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.key, disabled: isOverlay });
  const style = isOverlay
    ? {}
    : { transform: CSS.Transform.toString(transform), transition };
  const label = entry.comparison
    ? entry.comparison.name
    : t(BUILTIN_LABELS[entry.key]);
  const targets = entry.comparison?.targets ?? [];

  return (
    <Flex
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      select="none"
      direction="col"
      gap={2}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg={isOverlay ? "bpim-surface" : "bpim-surface-2/60"}
      p={3}
      opacity={
        !entry.visible && !isOverlay
          ? 50
          : isDragging && !isOverlay
            ? 40
            : undefined
      }
      shadow={isOverlay ? "xl" : undefined}
      ring={isOverlay ? 1 : undefined}
      ringColor={isOverlay ? "bpim-primary/40" : undefined}
    >
      <Flex align="center" gap={2}>
        <Box
          as="button"
          {...(isOverlay ? {} : { ...attributes, ...listeners })}
          cursor="grab"
          touch="none"
          color="bpim-muted"
          _active={{ cursor: "grabbing" }}
          aria-label={t("dashboard.layoutSettings.reorderAria")}
          tabIndex={-1}
        >
          <Box as={GripVertical} h={4} w={4} />
        </Box>
        <Text
          minW={0}
          flex={1}
          truncate
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
        >
          {label}
        </Text>
        <Switch
          checked={entry.visible}
          onCheckedChange={onToggle}
          aria-label={t("dashboard.ranking.settings.visible")}
        />
      </Flex>
      {targets.length > 1 && (
        <Flex align="center" gap={2}>
          <Text shrink={0} fontSize="xs" color="bpim-muted">
            {t("dashboard.ranking.settings.target")}
          </Text>
          <Select
            value={String(entry.targetIndex)}
            onValueChange={(v) => onTargetChange(Number(v))}
          >
            <Box asChild h={8} w="full" fontSize="xs">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box asChild borderColor="bpim-border" color="bpim-text">
              <SelectContent>
                {targets.map((target, i) => (
                  <Box asChild key={i} fontSize="xs">
                    <SelectItem value={String(i)}>
                      {target.accessible
                        ? target.label
                        : t("analytics.saved.inaccessible")}
                    </SelectItem>
                  </Box>
                ))}
              </SelectContent>
            </Box>
          </Select>
        </Flex>
      )}
    </Flex>
  );
};
