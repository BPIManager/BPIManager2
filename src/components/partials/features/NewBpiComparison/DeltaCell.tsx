import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/layout/box/text";

/** 新方式BPI−現行BPIの差分を色付きで表示する。値はBPIそのものの差分。 */
export default function DeltaCell({ delta }: { delta: number | null }) {
  const { t } = useTranslation();
  if (delta === null) {
    return <Text color="bpim-muted">{t("newBpi.table.noParam")}</Text>;
  }
  return (
    <Text
      fontWeight="bold"
      color={delta < 0 ? "rose-600" : delta > 0 ? "emerald-600" : undefined}
      _dark={{
        color: delta < 0 ? "rose-400" : delta > 0 ? "emerald-400" : undefined,
      }}
    >
      {delta > 0 ? "+" : ""}
      {delta.toFixed(2)}
    </Text>
  );
}
